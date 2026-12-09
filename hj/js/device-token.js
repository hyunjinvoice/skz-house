/* ==========================================================================
   PICK! 0320 · 기기 ID · 1회용 토큰 충전 코드
   --------------------------------------------------------------------------
   · 브라우저마다 'P0320-XXXX' 기기 ID를 자동 발급해 토큰 창에 보여 줍니다.
   · 관리자(3311)가 [기기 ID + 수량]으로 그 기기 전용 1회용 코드를 만들고,
     받은 사람이 [🎟️ 코드 입력]에 넣으면 기기 ID 일치·서명·미사용을 확인한 뒤
     토큰을 바로 넣어 줍니다. (다른 기기에서는 쓸 수 없어요)
   · 정식 오픈(Supabase)에서는 코드 없이 기기 ID만으로 원격 충전합니다.
     → supabase-schema.sql 의 pick_admin_grant_device 참고
   ========================================================================== */
window.PickDeviceToken = (function () {
  const LS_CODE = 'pick0320.devicecode.v1';
  const LS_USED = 'pick0320.usedcodes.v1';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  /* 코드 서명용 열쇠 — 팬 이벤트용 짧은 서명이라 완전한 보안 장치는 아니에요.
     (기기 ID가 맞아야 하고 1회만 쓸 수 있게 막는 용도) */
  const KEY = ['PICK0320', 'HYUNJIN', '0320', 'TOKEN'].join('|');

  const el = (id) => document.getElementById(id);

  function randChars(n) {
    const buf = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    let s = '';
    for (let i = 0; i < n; i++) s += ALPHA[buf[i] % ALPHA.length];
    return s;
  }

  /* ── 기기 ID ─────────────────────────────────────────── */
  function deviceCode() {
    let code = '';
    try { code = localStorage.getItem(LS_CODE) || ''; } catch (e) { code = ''; }
    if (!/^P0320-[A-Z2-9]{4}$/.test(code)) {
      code = 'P0320-' + randChars(4);
      try { localStorage.setItem(LS_CODE, code); } catch (e) { /* 사생활 보호 모드 */ }
    }
    return code;
  }
  function deviceShort(code) {
    const m = /^P0320-([A-Z2-9]{4})$/.exec(String(code || '').trim().toUpperCase());
    return m ? m[1] : '';
  }
  function normalizeDevice(v) {
    const s = String(v || '').trim().toUpperCase().replace(/\s+/g, '');
    if (/^P0320-[A-Z2-9]{4}$/.test(s)) return s;
    if (/^[A-Z2-9]{4}$/.test(s)) return 'P0320-' + s;
    return '';
  }

  /* ── 서명 ─────────────────────────────────────────────
     같은 입력이면 언제나 같은 4글자가 나오는 짧은 해시(FNV-1a). */
  function hash4(str) {
    let h = 2166136261;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h = h >>> 0;
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += ALPHA[h & 31];
      h = (h >>> 5) ^ (h * 33 + 17);
      h = h >>> 0;
    }
    return out;
  }
  function sign(payload) { return hash4(KEY + '|' + payload); }

  /* ── 코드 만들기 / 확인 ──────────────────────────────── */
  function makeCode(device, tokens) {
    const dev = normalizeDevice(device);
    const n = Math.max(1, Math.min(999, parseInt(tokens, 10) || 0));
    if (!dev || !n) return { ok: false, error: 'bad_input' };
    const nonce = randChars(4);
    const payload = dev + ':' + n + ':' + nonce;
    return {
      ok: true,
      code: 'TOKEN-' + deviceShort(dev) + '-' + n + '-' + nonce + '-' + sign(payload),
      device: dev,
      tokens: n
    };
  }

  function parseCode(raw) {
    const s = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
    const m = /^TOKEN-([A-Z2-9]{4})-(\d{1,3})-([A-Z2-9]{4})-([A-Z2-9]{4})$/.exec(s);
    if (!m) return null;
    const device = 'P0320-' + m[1];
    const tokens = parseInt(m[2], 10);
    const nonce = m[3];
    const sig = m[4];
    if (!tokens || tokens > 999) return null;
    if (sign(device + ':' + tokens + ':' + nonce) !== sig) return null;
    return { code: s, device: device, tokens: tokens, nonce: nonce };
  }

  function usedList() {
    try {
      const raw = localStorage.getItem(LS_USED);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function markUsed(code) {
    const list = usedList();
    if (list.indexOf(code) < 0) list.push(code);
    try { localStorage.setItem(LS_USED, JSON.stringify(list.slice(-300))); } catch (e) { /* 무시 */ }
  }

  /** 코드 → 토큰 충전. 지금 기기에서만, 한 번만. */
  async function redeem(raw) {
    /* 정식 오픈(Supabase) — 서버가 기기 ID 일치·미사용을 확인하고 넣어 줍니다. */
    if (window.PickStore && window.PickStore.mode === 'supabase' && window.PickStore.redeemCode) {
      const res = await window.PickStore.redeemCode(String(raw || '').trim(), deviceCode());
      if (res && res.ok) {
        await window.PickStore.refresh();
        return { ok: true, tokens: res.tokens || 0, total: res.total || 0 };
      }
      return { ok: false, error: (res && res.error) || 'server' };
    }
    const parsed = parseCode(raw);
    if (!parsed) return { ok: false, error: 'bad_code' };
    if (parsed.device !== deviceCode()) return { ok: false, error: 'device_mismatch' };
    if (usedList().indexOf(parsed.code) >= 0) return { ok: false, error: 'used' };
    const res = await window.PickStore.addTokens(parsed.tokens);
    if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'store' };
    markUsed(parsed.code);
    return { ok: true, tokens: parsed.tokens, total: res.tokens };
  }

  /* ── 토큰 창 ─────────────────────────────────────────── */
  function toast(msg, kind) {
    if (window.PickApp) window.PickApp.toast(msg, kind);
  }
  function copyText(text, doneMsg) {
    const s = String(text || '');
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = s;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        toast(doneMsg || '복사했어요', 'good');
      } catch (e) { toast('길게 눌러 복사해 주세요', 'warn'); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toast(doneMsg || '복사했어요', 'good'), fallback);
    } else fallback();
  }

  function paint() {
    const code = deviceCode();
    const dev = el('tkDevice');
    if (dev) dev.textContent = code;
    const st = window.PickStore && window.PickStore.state;
    const me = st && st.me;
    const n = me ? me.tokens : 0;
    if (el('tkCount')) el('tkCount').textContent = String(n);
    const adm = el('admDeviceCode');
    if (adm) adm.textContent = code;
  }

  let inited = false;
  function init() {
    if (inited) return;
    inited = true;

    const openers = ['btnTokenOpen', 'btnTokenCode', 'menuTokenTop'];
    openers.forEach((id) => {
      const b = el(id);
      if (!b) return;
      b.addEventListener('click', (ev) => { ev.preventDefault(); open(); });
    });
    document.querySelectorAll('[data-close="token"]').forEach((n) => n.addEventListener('click', close));

    const copy = el('tkCopy');
    if (copy) copy.addEventListener('click', () => copyText(deviceCode(), '기기 ID를 복사했어요 · 관리자에게 보내 주세요'));

    const form = el('tkCodeForm');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = el('tkCode');
        const msg = el('tkMsg');
        const btn = form.querySelector('button[type="submit"]');
        const code = input ? input.value : '';
        if (msg) { msg.textContent = ''; msg.className = 'tk-msg'; }
        if (!code.trim()) {
          if (msg) { msg.textContent = '충전 코드를 입력해 주세요.'; msg.className = 'tk-msg is-warn'; }
          return;
        }
        if (btn) btn.disabled = true;
        const res = await redeem(code);
        if (btn) btn.disabled = false;
        if (res.ok) {
          if (input) input.value = '';
          if (msg) {
            msg.textContent = '🎉 토큰 ' + res.tokens + '개를 받았어요! 지금 ' + res.total + '개 있어요.';
            msg.className = 'tk-msg is-good';
          }
          toast('토큰 ' + res.tokens + '개가 충전됐어요 🎟️', 'good');
          if (window.PickStore) window.PickStore.refresh().catch(() => {});
        } else {
          const text = res.error === 'device_mismatch'
            ? '다른 기기에서만 쓸 수 있는 코드예요. (내 기기 ID와 달라요)'
            : res.error === 'used'
              ? '이미 사용한 코드예요. 코드는 1번만 쓸 수 있어요.'
              : res.error === 'bad_code'
                ? '코드를 다시 확인해 주세요. (예: TOKEN-AB12-3-7K2M-9QX4)'
                : '충전하지 못했어요. 잠시 후 다시 시도해 주세요.';
          if (msg) { msg.textContent = text; msg.className = 'tk-msg is-warn'; }
          toast(text, 'warn');
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el('tokenModal') && !el('tokenModal').hidden) close();
    });
    document.addEventListener('pick:view', paint);
    if (window.PickStore && window.PickStore.subscribe) window.PickStore.subscribe(paint);
    paint();
  }

  function open() {
    paint();
    const m = el('tokenModal');
    if (!m) return;
    const msg = el('tkMsg');
    if (msg) { msg.textContent = ''; msg.className = 'tk-msg'; }
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const i = el('tkCode'); if (i) i.focus(); }, 120);
  }
  function close() {
    const m = el('tokenModal');
    if (!m) return;
    m.hidden = true;
    if (el('resultModal').hidden && el('lightbox').hidden && el('adminModal').hidden) document.body.style.overflow = '';
  }

  /* 관리자에서 쓰는 도구 */
  return {
    init, open, close, paint,
    deviceCode, normalizeDevice, makeCode, parseCode, redeem, copyText, sign
  };
})();
