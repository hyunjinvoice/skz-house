/* ==========================================================================
   하우스 메인 · 방 불 켜기 / 잠금 안내 / 스탬프
   ========================================================================== */
(function () {
  'use strict';
  const CFG = window.HOUSE_CFG;
  const KEY = CFG.storageKey;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const P = CFG.poster;

  /* ── 공유 저장소 (Supabase) ─────────────────────────────
     관리자(3311)가 켠 방 상태를 서버(house_state)에서 읽어 모든 방문자 화면에 똑같이 보여 줍니다.
     공유 저장소를 쓰는 동안에는 이 브라우저에 열림 상태를 저장하지 않아,
     계속 다시 들어와도 항상 서버의 최신 상태만 보입니다. (방문 스탬프만 브라우저에 남김) */
  const REMOTE = Object.assign({
    url: '', key: '', table: 'house_state', rpc: 'house_set_state', pollMs: 20000
  }, CFG.remote || {});
  const remoteReady = !!(REMOTE.url && REMOTE.key);
  let remoteLive = false;      /* 서버에서 상태를 읽어 왔는지 */
  let remoteErr = '';
  let pushTimer = 0, pollTimer = 0, holdUntil = 0;

  /* ── 날짜 도우미 (한국 시간 기준) ─────────────────── */
  function kstYmd(d) {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
    return f.format(d || new Date());
  }
  const today = kstYmd();                       // 'YYYY-MM-DD'
  const todayMs = Date.parse(today + 'T00:00:00+09:00');

  function birthdayIn(year, md) {
    const [mm, dd] = md.split('.');
    return `${year}-${mm}-${dd}`;
  }
  /* 이번 주기(cycleStart부터 1년)에 생일이 이미 지났는지 */
  function passedThisCycle(md) {
    const cyc = CFG.defaults.cycleStart || '2026-12-06';
    let y = Number(cyc.slice(0, 4));
    let b = birthdayIn(y, md);
    if (b < cyc) { y += 1; b = birthdayIn(y, md); }
    const next = birthdayIn(y + 1, md);
    return { date: b, next, passed: today >= b && today < next };
  }
  /* 다음 생일까지 남은 날 */
  function dday(md) {
    let y = Number(today.slice(0, 4));
    let b = birthdayIn(y, md);
    if (b < today) b = birthdayIn(y + 1, md);
    if (b === today) return { n: 0, date: b, label: 'D-DAY' };
    const n = Math.round((Date.parse(b + 'T00:00:00+09:00') - todayMs) / 86400000);
    return { n, date: b, label: 'D-' + n };
  }

  /* ── 상태 ─────────────────────────────────────────── */
  const DEF = Object.assign({ mode: 'manual', opened: [], allowPreview: true }, CFG.defaults || {});
  let state = load();

  function load() {
    /* 공유 저장소 모드: 브라우저에 저장된 옛 상태를 쓰지 않고 항상 서버 값을 기다립니다 */
    if (remoteReady) return { mode: DEF.mode, opened: [], allowPreview: !!DEF.allowPreview };
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { mode: DEF.mode, opened: (DEF.opened || []).slice(), allowPreview: !!DEF.allowPreview };
      const s = JSON.parse(raw);
      return {
        mode: s.mode === 'auto' ? 'auto' : 'manual',
        opened: Array.isArray(s.opened) ? s.opened.filter((id) => byId(id)) : [],
        allowPreview: s.allowPreview !== false
      };
    } catch (e) {
      return { mode: DEF.mode, opened: (DEF.opened || []).slice(), allowPreview: !!DEF.allowPreview };
    }
  }
  function save() {
    if (remoteReady) return;      /* 공유 저장소가 기준 — 브라우저에 굳어 남는 값이 없도록 */
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function byId(id) { return CFG.members.find((m) => m.id === id); }

  function remoteHeaders() {
    /* sb_publishable_… 키는 apikey 헤더만으로 인증됩니다 (Authorization 을 붙이면 401) */
    const h = { apikey: REMOTE.key, 'Content-Type': 'application/json' };
    return h;
  }
  const remoteRoot = () => REMOTE.url.replace(/\/$/, '');

  function rowToState(row) {
    if (!row || typeof row !== 'object') return null;
    return {
      mode: row.mode === 'auto' ? 'auto' : 'manual',
      opened: Array.isArray(row.opened) ? row.opened.filter((id) => byId(id)) : [],
      allowPreview: row.allow_preview !== false
    };
  }
  function sameState(a, b) {
    if (!a || !b) return false;
    return a.mode === b.mode && a.allowPreview === b.allowPreview &&
      a.opened.slice().sort().join(',') === b.opened.slice().sort().join(',');
  }

  /* 서버 값을 화면에 적용 (처음 받아올 때는 깜빡임 없이) */
  function applyRemote(row) {
    const next = rowToState(row);
    if (!next) return false;
    const first = !remoteLive;
    remoteLive = true;
    remoteErr = '';
    if (!sameState(state, next)) {
      state = next;
      save();
      render(first ? { silent: true } : undefined);
      syncNote();
      return true;
    }
    syncNote();
    return false;
  }

  /* 서버에서 지금 상태 읽기 */
  function pullRemote() {
    if (!remoteReady) { syncNote(); return Promise.resolve(null); }
    /* 브라우저·중간 캐시를 타지 않게 cache: 'no-store' 로 요청합니다.
       (PostgREST 는 모르는 쿼리 파라미터를 필터로 읽어 400 을 내므로 _ts 파라미터는 쓸 수 없습니다) */
    const url = remoteRoot() + '/rest/v1/' + REMOTE.table +
      '?id=eq.1&select=id,mode,opened,allow_preview,updated_at';
    return fetch(url, { headers: remoteHeaders(), cache: 'no-store' })
      .then((res) => res.text().then((txt) => {
        if (!res.ok) throw new Error('GET ' + res.status + ' ' + String(txt).slice(0, 140));
        let rows = null;
        try { rows = txt ? JSON.parse(txt) : null; } catch (e) { rows = null; }
        const row = Array.isArray(rows) ? (rows[0] || null) : rows;
        if (!row) { remoteLive = false; syncNote(); return null; }
        applyRemote(row);
        return row;
      }))
      .catch((err) => {
        remoteErr = String((err && err.message) || err);
        remoteLive = false;
        syncNote();
        return null;
      });
  }

  /* 관리자 상태를 서버에 저장 (PIN 검증은 서버 함수가 합니다) */
  function pushRemote(pin) {
    if (!remoteReady) return Promise.reject(new Error('공유 저장소 설정이 없어요'));
    const body = {
      p_pin: String(pin == null ? (CFG.adminPin || '') : pin),
      p_mode: state.mode,
      p_opened: state.opened.slice(),
      p_allow_preview: !!state.allowPreview
    };
    clearTimeout(pushTimer); pushTimer = 0;
    holdUntil = Date.now() + 6000;          /* 저장 직후 폴링이 덮어쓰지 않게 */
    return fetch(remoteRoot() + '/rest/v1/rpc/' + REMOTE.rpc, {
      method: 'POST', headers: remoteHeaders(), body: JSON.stringify(body)
    }).then((res) => res.text().then((txt) => {
      if (!res.ok) throw new Error('RPC ' + res.status + ' ' + String(txt).slice(0, 160));
      let row = null;
      try { row = txt ? JSON.parse(txt) : null; } catch (e) { row = null; }
      if (Array.isArray(row)) row = row[0] || null;
      if (row) applyRemote(row);
      else { remoteLive = true; remoteErr = ''; syncNote(); }
      return row;
    }));
  }

  /* 관리자 조작이 끝난 뒤 한 번만 서버에 저장 (연속 클릭·순서대로 켜기 대비) */
  function schedulePush(delay) {
    if (!remoteReady) return;
    clearTimeout(pushTimer);
    const d = delay == null ? 700 : delay;
    holdUntil = Date.now() + d + 6000;
    pushTimer = setTimeout(() => {
      pushTimer = 0;
      pushRemote(CFG.adminPin).then(() => {
        toast('서버에 저장했어요 · 모든 방문자 화면에도 똑같이 보여요 ✨');
      }).catch((err) => {
        console.warn('[HOUSE] 공유 저장소 저장 실패', err);
        toast('서버에 저장하지 못했어요 · 지금은 이 브라우저에만 보여요');
      });
    }, d);
  }

  /* 관리자 화면에만 보이는 연결 상태 한 줄 */
  function syncNote() {
    const el = document.getElementById('syncNote');
    if (!el) return;
    let admin = false;
    try { admin = sessionStorage.getItem(KEY + '.admin') === '1'; } catch (e) { admin = false; }
    el.textContent = !admin ? '' : (!remoteReady ? '공유 저장소 설정 없음 · 이 브라우저에만 저장'
      : remoteLive ? '공유 저장소 연결됨 · 켜 둔 방이 모든 방문자에게 똑같이 보여요'
      : '공유 저장소 연결 전 · 지금은 이 브라우저에 저장된 상태로 보여요');
  }

  function startSync() {
    syncNote();
    if (!remoteReady) return;
    /* 예전 버전이 이 브라우저에 남겨 둔 열림 상태가 있으면 지웁니다 (방문 스탬프는 그대로) */
    try { localStorage.removeItem(KEY); } catch (e) {}
    pullRemote();
    if (pollTimer) return;
    pollTimer = setInterval(() => {
      if (document.hidden || Date.now() < holdUntil) return;
      pullRemote();
    }, REMOTE.pollMs || 20000);
    window.addEventListener('focus', () => { if (Date.now() >= holdUntil) pullRemote(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Date.now() >= holdUntil) pullRemote();
    });
  }

  /* 실제로 불이 켜진 방 = 자동이면 날짜, 수동이면 저장된 목록 */
  function openSet() {
    if (state.mode === 'auto') {
      return CFG.members.filter((m) => passedThisCycle(m.date).passed).map((m) => m.id);
    }
    return state.opened.slice();
  }
  function isOpen(id) { return openSet().indexOf(id) > -1; }

  /* ── 좌표 ─────────────────────────────────────────── */
  function box(id) {
    const r = CFG.rooms[id];
    return {
      left: (r.x0 / P.w) * 100,
      top: (r.y0 / P.h) * 100,
      width: ((r.x1 - r.x0) / P.w) * 100,
      height: ((r.y1 - r.y0) / P.h) * 100
    };
  }
  const pct = (v, d) => v.toFixed(d == null ? 3 : d) + '%';

  /* ── 렌더 ─────────────────────────────────────────── */
  const roomsEl = $('#rooms'), spotsEl = $('#spots'), pillsEl = $('#pills');
  const nodes = {};

  function build() {
    CFG.members.forEach((m, i) => {
      const b = box(m.id);

      /* 불 켜지는 그림 */
      const room = document.createElement('div');
      room.className = 'room';
      room.dataset.id = m.id;
      room.style.left = pct(b.left); room.style.top = pct(b.top);
      room.style.width = pct(b.width); room.style.height = pct(b.height);
      const img = document.createElement('img');
      img.src = 'assets/rooms/' + m.id + '.webp';
      img.alt = ''; img.loading = i < 4 ? 'eager' : 'lazy'; img.decoding = 'async';
      const bloom = document.createElement('span');
      bloom.className = 'bloom';
      room.append(img, bloom);
      roomsEl.appendChild(room);

      /* 클릭 영역 */
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'spot';
      spot.dataset.id = m.id;
      spot.style.left = pct(b.left - 0.6); spot.style.top = pct(b.top - 0.4);
      spot.style.width = pct(b.width + 1.2); spot.style.height = pct(b.height + 1.6);
      spot.addEventListener('click', () => act(m.id));
      spotsEl.appendChild(spot);

      /* 명패 */
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'pill';
      pill.dataset.id = m.id;
      pill.style.left = pct(m.cx * 100); pill.style.top = pct((m.cy / P.h) * 100);
      pill.style.setProperty('--pc', m.color);
      pill.style.setProperty('--pt', m.text);
      pill.style.setProperty('--pe', m.edge);
      pill.addEventListener('click', () => act(m.id));
      pillsEl.appendChild(pill);

      nodes[m.id] = { room, spot, pill };
    });

    /* 방 목록(데스크톱) */
    const list = $('#roomList');
    if (list) {
      CFG.members.forEach((m) => {
        const li = document.createElement('li');
        li.className = 'rl-item'; li.dataset.id = m.id;
        li.style.setProperty('--mc', m.color);
        li.innerHTML = '<button class="rl-btn" type="button">' +
          '<span class="rl-dot"></span>' +
          '<span><span class="rl-name">' + m.name + '</span> <span class="rl-date">' + m.date + '</span></span>' +
          '<span class="rl-state">SECRET</span></button>';
        li.querySelector('button').addEventListener('click', () => act(m.id));
        list.appendChild(li);
      });
    }

    render({ silent: true });
  }

  function render(opts) {
    opts = opts || {};
    const o = openSet();
    CFG.members.forEach((m) => {
      const n = nodes[m.id];
      if (!n) return;
      const on = o.indexOf(m.id) > -1;
      const wasOn = n.room.classList.contains('on');
      n.room.classList.toggle('on', on);
      n.pill.classList.toggle('on', on);
      n.pill.textContent = on ? m.label : m.date + ' · SECRET';
      n.spot.classList.toggle('locked', !on);
      n.spot.setAttribute('aria-label', m.name + '의 방 · ' + (on ? '불이 켜졌어요. 생일카페로 이동' : '아직 잠겨 있어요'));
      const li = document.querySelector('.rl-item[data-id="' + m.id + '"]');
      if (li) {
        li.classList.toggle('on', on);
        li.querySelector('.rl-state').textContent = on ? 'OPEN' : dday(m.date).label;
      }
      if (on && !wasOn && !opts.silent) {
        n.room.classList.remove('flash');
        void n.room.offsetWidth;
        n.room.classList.add('flash');
        n.pill.classList.remove('pop');
        void n.pill.offsetWidth;
        n.pill.classList.add('pop');
      }
    });
    renderStamp();
    if (typeof window.HOUSE_ON_CHANGE === 'function') window.HOUSE_ON_CHANGE();
  }

  /* ── 스탬프 ──────────────────────────────────────── */
  function visited() {
    try { return JSON.parse(localStorage.getItem(KEY + '.visited') || '[]'); } catch (e) { return []; }
  }
  function markVisited(id) {
    const v = visited();
    if (v.indexOf(id) === -1) { v.push(id); try { localStorage.setItem(KEY + '.visited', JSON.stringify(v)); } catch (e) {} }
  }
  function renderStamp() {
    const el = $('#stamp'), txt = $('#stampTxt');
    if (!el) return;
    const o = openSet(), v = visited();
    el.innerHTML = '';
    CFG.members.forEach((m) => {
      const i = document.createElement('i');
      i.style.setProperty('--mc', m.color);
      if (o.indexOf(m.id) > -1) i.classList.add('on');
      if (v.indexOf(m.id) > -1) i.classList.add('visited');
      i.title = m.name + ' · ' + (o.indexOf(m.id) > -1 ? '불 켜짐' : '잠김');
      el.appendChild(i);
    });
    const vOpen = v.filter((id) => o.indexOf(id) > -1).length;
    txt.innerHTML = '불이 켜진 방 <b>' + o.length + '</b> / 8 · 방문한 방 <b>' + vOpen + '</b>';
  }

  /* ── 동작 ─────────────────────────────────────────── */
  function act(id) {
    const m = byId(id);
    if (isOpen(id)) {
      markVisited(id);
      renderStamp();
      const url = (CFG.sites || {})[id];
      if (url) { location.href = url; }
      else { toast(m.name + '의 생일카페 주소가 아직 없어요'); }
    } else {
      openLock(m);
    }
  }

  /* 잠긴 방 모달 */
  const lockModal = $('#lockModal');
  let previewing = null;

  function openLock(m) {
    const d = dday(m.date);
    $('#lockDate').textContent = m.date;
    $('#lockTitle').innerHTML = '아직 생일이 오지 않아<br />문이 잠겨 있어요';
    $('#lockDday').textContent = d.n === 0 ? 'D-DAY' : d.label;
    const [mm, dd] = m.date.split('.');
    $('#lockBody').innerHTML = m.name + '의 생일은 <b>' + Number(mm) + '월 ' + Number(dd) + '일</b>이에요.<br />' +
      (state.mode === 'auto' ? '그날이 되면 이 방의 불이 저절로 켜져요.' : '그날 문이 열리면 이 방으로 들어갈 수 있어요.');
    const pv = $('#previewBtn');
    const can = state.allowPreview && !isOpen(m.id);
    pv.hidden = !can;
    pv.onclick = () => {
      previewing = m.id;
      closeLock();
      const n = nodes[m.id];
      n.room.classList.add('on', 'flash');
      n.pill.classList.add('on', 'pop');
      n.pill.textContent = m.label;
      toast(m.name + '의 방을 미리 켜 봤어요 · 실제로는 생일날 열려요');
      setTimeout(() => {
        /* 미리보기는 잠시 뒤 다시 잠깁니다 */
        if (previewing === m.id && !isOpen(m.id)) {
          n.room.classList.remove('on', 'flash');
          n.pill.classList.remove('on', 'pop');
          n.pill.textContent = m.date + ' · SECRET';
          previewing = null;
        }
      }, 4200);
    };
    lockModal.hidden = false;
    document.body.style.overflow = 'hidden';
    const b = lockModal.querySelector('.btn.ghost'); if (b) b.focus();
  }
  function closeLock() {
    lockModal.hidden = true;
    document.body.style.overflow = '';
  }

  /* 토스트 */
  let toastTimer;
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ── 공개 API (관리자 패널에서 사용) ─────────────── */
  function ensureManual() {
    if (state.mode === 'auto') {
      state.mode = 'manual';
      save();
      toast('수동 제어로 바꿨어요');
    }
  }

  window.HOUSE = {
    cfg: CFG,
    get state() { return state; },
    today, dday, isOpen, openSet, byId,
    setMode(mode) {
      state.mode = mode === 'auto' ? 'auto' : 'manual';
      save(); render(); schedulePush();
    },
    toggle(id) {
      ensureManual();
      const i = state.opened.indexOf(id);
      if (i > -1) state.opened.splice(i, 1); else state.opened.push(id);
      save(); render(); schedulePush();
    },
    setOpened(ids) {
      ensureManual();
      state.opened = ids.filter((id, i, a) => byId(id) && a.indexOf(id) === i);
      save(); render(); schedulePush();
    },
    allOn() { this.setOpened(CFG.members.map((m) => m.id)); },
    allOff() { this.setOpened([]); },
    sequence() {
      ensureManual();
      const ids = CFG.members.map((m) => m.id);
      this.setOpened([]);
      ids.forEach((id, i) => setTimeout(() => {
        const cur = state.opened.slice(); cur.push(id); this.setOpened(cur);
      }, 620 * i));
    },
    setAllowPreview(v) { state.allowPreview = !!v; save(); render(); schedulePush(); },
    render, toast,
    onchange(fn) { window.HOUSE_ON_CHANGE = fn; },
    /* 공유 저장소 상태 (관리자 패널·확인용) */
    remote: {
      ready: remoteReady,
      live() { return remoteLive; },
      error() { return remoteErr; },
      pull: pullRemote,
      push: pushRemote,
      syncNow() { holdUntil = 0; return pullRemote(); }
    }
  };

  /* ── 이벤트 바인딩 ───────────────────────────────── */
  $$('[data-close]').forEach((b) => b.addEventListener('click', closeLock));
  lockModal.addEventListener('click', (e) => { if (e.target === lockModal) closeLock(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lockModal.hidden) closeLock();
  });

  build();
  startSync();          /* 관리자가 켠 방 상태를 서버에서 받아 옵니다 */

  /* 이미지 미리 받아 두기 */
  window.addEventListener('load', () => {
    CFG.members.forEach((m) => { const i = new Image(); i.src = 'assets/rooms/' + m.id + '.webp'; });
  });
})();
