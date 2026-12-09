/* ==========================================================================
   PICK! 0320 · 🎁 나눔존 (스테이끼리 나눔 게시판)
   --------------------------------------------------------------------------
   · 회원가입 없이 나눔 글 등록 → 관리자(3311) 확인·승인 후에만 목록에 공개
   · 연락은 사이트 안에 주소를 남기지 않고, 등록한 인스타 / X / 스레드 아이디로만
     이어집니다 (아이디 복사 · DM·스레드 열기 버튼)
   · 등록할 때 정한 4자리 비밀번호로 글을 [나눔 마감]으로 바꿀 수 있어요
   · 저장: localStorage 'pick0320.share.v1'
     (이 브라우저에만 저장되는 시뮬레이션 · 서버 없이 동작)
   · 사진: 관리자 업로드와 같은 IndexedDB(PickMedia) 'idb://' 또는 dataURL
   ========================================================================== */
window.PickShare = (function () {
  'use strict';

  const LS_KEY = 'pick0320.share.v1';
  const el = (id) => document.getElementById(id);

  const CONTACTS = {
    insta: {
      label: '인스타그램', ico: '📷', at: true, action: 'DM 보내기',
      url: (id) => 'https://www.instagram.com/' + encodeURIComponent(id) + '/'
    },
    x: {
      label: 'X (트위터)', ico: '✕', at: true, action: 'DM 보내기',
      url: (id) => 'https://x.com/' + encodeURIComponent(id)
    },
    threads: {
      label: '스레드', ico: '🧵', at: true, action: '스레드 열기',
      url: (id) => 'https://www.threads.com/@' + encodeURIComponent(id)
    }
  };
  const STATUS_TEXT = { pending: '승인 대기', approved: '나눔중', closed: '나눔 마감' };
  const SEED_V = 3;   // 예시 글이 바뀌면 올려서 브라우저의 예전 예시를 새 것으로 교체

  /* 체험용 예시 — 처음 열었을 때 목록이 비어 보이지 않도록 넣어 둡니다.
     (실제 나눔 글이 하나라도 저장되면 예시는 더 이상 보이지 않아요)
     · 연락 아이디는 전부 @hyunjinvoice · 인스타 / X / 스레드 3종 시연 */
  const SEED = [
      {
        "id": "seed-1",
        "sample": true,
        "nickname": "뽁아리러버",
        "title": "지니렛 인형 2개 나눔",
        "desc": "현진 생일 기념으로 산 지니렛 인형이에요. 퍼핌·뽁아리 2개 그대로 나눔해요!\n· 수량 2개 (한 분께 1개씩)\n· 배송비는 제가 부담할게요",
        "photo": "assets/share/sample-1.jpg",
        "contactType": "insta",
        "contact": "@hyunjinvoice",
        "password": "0320",
        "status": "approved",
        "createdAt": "2026-12-01T10:12:00+09:00",
        "approvedAt": "2026-12-01T10:40:00+09:00"
      },
      {
        "id": "seed-2",
        "sample": true,
        "nickname": "픽픽이",
        "title": "포토카드 프레임 5장 세트",
        "desc": "중복으로 모인 포카 프레임 5장이에요. 5장 한 세트로 한 분께 드려요.\n· 수량 1세트\n· X DM으로 편하게 연락 주세요!",
        "photo": "assets/share/sample-2.jpg",
        "contactType": "x",
        "contact": "@hyunjinvoice",
        "password": "0320",
        "status": "approved",
        "createdAt": "2026-12-01T15:30:00+09:00",
        "approvedAt": "2026-12-01T16:05:00+09:00"
      },
      {
        "id": "seed-3",
        "sample": true,
        "nickname": "왕만두러버",
        "title": "생일 배지 & 스티커 세트 나눔",
        "desc": "생일카페에서 나눠 드리려고 만든 배지 1개 + 스티커 1장 세트예요.\n· 수량 3세트\n· 스레드로 연락 주세요!",
        "photo": "assets/share/sample-3.jpg",
        "contactType": "threads",
        "contact": "@hyunjinvoice",
        "password": "0320",
        "status": "approved",
        "createdAt": "2026-12-02T08:40:00+09:00",
        "approvedAt": "2026-12-02T08:55:00+09:00"
      }
    ];

  /* ── 작은 도구 ─────────────────────────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg, kind) {
    if (window.PickApp && window.PickApp.toast) window.PickApp.toast(msg, kind);
  }
  function timeLabel(iso) {
    if (window.PickViews && window.PickViews.timeLabel) return window.PickViews.timeLabel(iso);
    return '';
  }
  function nowIso() { return new Date().toISOString(); }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'sh-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }
  function confirmDo(msg) { return window.confirm(msg); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ── 저장소 ───────────────────────────────────────────── */
  function load() {
    let data = null;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) data = JSON.parse(raw);
    } catch (e) { data = null; }
    if (!data || !Array.isArray(data.items)) {
      data = { v: 1, seedV: SEED_V, items: clone(SEED) };
      save(data);
    } else if (data.seedV !== SEED_V) {
      /* 예시 글만 새 버전으로 교체 (사용자가 직접 올린 나눔 글은 그대로 보존) */
      data.items = data.items.filter((it) => !it.sample).concat(clone(SEED));
      data.seedV = SEED_V;
      save(data);
    }
    return data;
  }
  function save(data) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('[PICK] 나눔존 저장 실패', e);
      toast('저장 공간이 부족해요 · 사진을 작게 올려 주세요', 'warn');
      return false;
    }
  }
  function hasSample() {
    return load().items.some((it) => it.sample);
  }
  function findItem(id) {
    return load().items.find((it) => String(it.id) === String(id)) || null;
  }
  function sortItems(list) {
    const rank = { approved: 0, closed: 1, pending: 2 };
    return list.slice().sort((a, b) => {
      const r = (rank[a.status] || 0) - (rank[b.status] || 0);
      if (r) return r;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }
  function contactOf(it) {
    return CONTACTS[it.contactType] || CONTACTS.insta;
  }
  function contactText(it) {
    const c = contactOf(it);
    return c.at ? '@' + String(it.contact || '').replace(/^@/, '') : String(it.contact || '');
  }

  /* ── 사진 ─────────────────────────────────────────────── */
  function paintPhoto(img, src) {
    if (!img || !src) return;
    if (/^idb:\/\//i.test(src) && window.PickMedia) {
      window.PickMedia.resolve(src).then((u) => { if (u) img.src = u; });
    } else {
      img.src = src;
    }
  }
  function photoHtml(it) {
    const src = String(it.photo || '');
    if (!src) return '<div class="sh-photo sh-photo-empty" aria-hidden="true"><span>🎁</span></div>';
    const isRef = /^idb:\/\//i.test(src);
    return '<div class="sh-photo"><img src="' + (isRef ? '' : esc(src)) + '" data-sh-photo="' + esc(src) + '" alt="' + esc(it.title) + ' 나눔 사진" loading="lazy" /></div>';
  }

  /* ── 공개 목록 ─────────────────────────────────────────── */
  function cardHtml(it) {
    const c = contactOf(it);
    const closed = it.status === 'closed';
    const chip = closed
      ? '<span class="sh-chip is-off">🛑 나눔 마감</span>'
      : '<span class="sh-chip is-on">🎁 나눔중</span>';
    const sample = it.sample ? '<span class="sh-chip is-sample">예시</span>' : '';
    const copyVal = contactText(it);
    const copyLabel = c.at ? copyVal + ' 복사' : '링크 복사';
    const href = c.url(c.at ? String(it.contact || '').replace(/^@/, '') : String(it.contact || ''));
    return `
      <article class="sh-card${closed ? ' is-closed' : ''}" data-id="${esc(it.id)}">
        ${photoHtml(it)}
        <div class="sh-body">
          <div class="sh-top">${chip}${sample}<span class="sh-when">${esc(timeLabel(it.createdAt))}</span></div>
          <h3 class="sh-title">${esc(it.title)}</h3>
          <p class="sh-by">by <b>${esc(it.nickname)}</b></p>
          <p class="sh-desc">${esc(it.desc)}</p>
          <div class="sh-contact">
            <span class="sh-contact-tag">${c.ico} ${esc(c.label)} <b>${esc(copyVal)}</b></span>
            <div class="sh-contact-btns">
              <button class="sh-btn ghost" type="button" data-copy="${esc(copyVal)}" data-copy-label="${esc(copyLabel)}">${esc(copyLabel)}</button>
              <a class="sh-btn go" href="${esc(href)}" target="_blank" rel="noopener">${esc(c.action)} →</a>
            </div>
          </div>
          <p class="sh-safe">주소·계좌번호는 사이트에 남기지 말고, ${esc(c.label)}로만 주고받아요 🩷</p>
          ${closed ? '' : `<button class="sh-close-link" type="button" data-sh-close="${esc(it.id)}">🔒 나눔 마감하기 (비밀번호 4자리)</button>`}
        </div>
      </article>`;
  }

  function render() {
    const grid = el('shareGrid');
    if (!grid) return;
    const list = sortItems(load().items).filter((it) => it.status === 'approved' || it.status === 'closed');
    const live = list.filter((it) => it.status === 'approved');
    if (el('shCount')) el('shCount').textContent = live.length;
    if (el('shSampleNote')) el('shSampleNote').hidden = !hasSample();
    if (!list.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🎁</span>아직 올라온 나눔이 없어요. 첫 나눔의 주인공이 되어 주세요!</p>';
      return;
    }
    grid.innerHTML = list.map(cardHtml).join('');
    grid.querySelectorAll('img[data-sh-photo]').forEach((img) => {
      const src = img.getAttribute('data-sh-photo');
      if (/^idb:\/\//i.test(src)) paintPhoto(img, src);
    });
    grid.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-label') + '했어요'));
    });
    grid.querySelectorAll('[data-sh-close]').forEach((btn) => {
      btn.addEventListener('click', () => openClose(btn.getAttribute('data-sh-close')));
    });
    updateBadge();
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg || '복사했어요', 'good');
    } catch (e) {
      toast('복사하지 못했어요 · 길게 눌러 복사해 주세요', 'warn');
    }
  }

  /* ── 나눔 등록 모달 ───────────────────────────────────── */
  let photoRef = '';      // 업로드한 사진 (idb:// 또는 dataURL)

  function openWrite() {
    const m = el('shareModal');
    if (!m) return;
    const form = el('shareForm');
    const done = el('shareDone');
    if (form) { form.reset(); form.hidden = false; }
    if (done) done.hidden = true;
    photoRef = '';
    const prev = el('shPhotoPreview');
    if (prev) { prev.innerHTML = '<i>사진 미리보기</i>'; }
    updateContactField();
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const n = el('shNick'); if (n) n.focus(); }, 120);
  }
  function closeWrite() {
    const m = el('shareModal');
    if (!m) return;
    m.hidden = true;
    document.body.style.overflow = '';
  }

  function contactType() {
    const on = document.querySelector('input[name="shContactType"]:checked');
    return (on && on.value) || 'insta';
  }
  function updateContactField() {
    const type = contactType();
    const c = CONTACTS[type] || CONTACTS.insta;
    const input = el('shContact');
    if (input) {
      input.placeholder = '@아이디';
      input.inputMode = 'text';
    }
    const hint = el('shContactHint');
    if (hint) hint.textContent = c.label + ' 아이디만 적어 주세요 (예: @hyunjinvoice)';
  }

  function compressImage(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = () => reject(fr.error);
      fr.onload = () => {
        const raw = String(fr.result || '');
        const img = new Image();
        img.onload = () => {
          const max = maxSide || 1200;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          if (scale >= 1 && raw.length < 250 * 1024 && /png/i.test(file.type)) { resolve(raw); return; }
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const g = c.getContext('2d');
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, w, h);
          g.drawImage(img, 0, 0, w, h);
          try { resolve(c.toDataURL('image/jpeg', quality || 0.78)); }
          catch (e) { resolve(raw); }
        };
        img.onerror = () => resolve(raw);
        img.src = raw;
      };
      fr.readAsDataURL(file);
    });
  }

  async function storePhoto(dataUrl) {
    if (!window.PickMedia) return dataUrl;
    try {
      const id = 'sh-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      return await window.PickMedia.put(id, dataUrl);
    } catch (e) {
      console.warn('[PICK] 나눔 사진 IndexedDB 저장 실패 → dataURL', e);
      return dataUrl;
    }
  }

  function setError(msg, node) {
    toast(msg, 'warn');
    if (node) { try { node.focus(); } catch (e) { /* 무시 */ } }
  }

  async function submitForm(e) {
    if (e) e.preventDefault();
    const nickname = (el('shNick').value || '').trim();
    const title = (el('shTitle').value || '').trim();
    const desc = (el('shDesc').value || '').trim();
    const contact = (el('shContact').value || '').trim();
    const pw = (el('shPw').value || '').trim();
    const pw2 = (el('shPw2').value || '').trim();
    const agree = el('shAgree').checked;
    const type = contactType();

    if (!nickname) return setError('닉네임을 적어 주세요', el('shNick'));
    if (!title) return setError('나눌 물품명을 적어 주세요', el('shTitle'));
    if (!desc) return setError('설명(수량·조건)을 적어 주세요', el('shDesc'));
    if (!/^\d{4}$/.test(pw)) return setError('비밀번호는 숫자 4자리로 정해 주세요', el('shPw'));
    if (pw !== pw2) return setError('비밀번호가 서로 달라요 · 다시 확인해 주세요', el('shPw2'));
    if (!contact) return setError('연락받을 ' + (CONTACTS[type] || CONTACTS.insta).label + ' 아이디를 적어 주세요', el('shContact'));
    if (!/^@?[A-Za-z0-9._]{2,30}$/.test(contact)) {
      return setError('아이디는 영문·숫자·._ 로 2~30자까지 쓸 수 있어요 (예: @hyunjinvoice)', el('shContact'));
    }
    if (!agree) return setError('개인정보를 본문에 적지 않았다는 확인에 체크해 주세요', el('shAgree'));

    const btn = el('shSubmit');
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>올리는 중…</span>'; }
    try {
      let photo = photoRef;
      const file = el('shPhotoFile') && el('shPhotoFile').files && el('shPhotoFile').files[0];
      if (file) {
        const dataUrl = await compressImage(file, 1200, 0.78);
        photo = await storePhoto(dataUrl);
      }
      const data = load();
      data.items.push({
        id: uid(),
        nickname: nickname.slice(0, 16),
        title: title.slice(0, 40),
        desc: desc.slice(0, 220),
        photo: photo || '',
        contactType: type,
        contact: contact.replace(/^@/, '').slice(0, 30),
        password: pw,
        status: 'pending',
        createdAt: nowIso()
      });
      if (!save(data)) return;
      const form = el('shareForm');
      const done = el('shareDone');
      if (form) form.hidden = true;
      if (done) done.hidden = false;
      render();
      updateBadge();
    } catch (err) {
      console.error(err);
      toast('등록하지 못했어요 · 잠시 후 다시 시도해 주세요', 'warn');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  /* ── 나눔 마감 (4자리 비밀번호) ────────────────────────── */
  let closeTarget = '';

  function openClose(id) {
    const it = findItem(id);
    const m = el('shareCloseModal');
    if (!it || !m) return;
    closeTarget = String(id);
    if (el('shCloseItem')) el('shCloseItem').textContent = it.title;
    if (el('shClosePw')) el('shClosePw').value = '';
    if (el('shCloseErr')) el('shCloseErr').hidden = true;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const p = el('shClosePw'); if (p) p.focus(); }, 120);
  }
  function closeClose() {
    const m = el('shareCloseModal');
    if (!m) return;
    m.hidden = true;
    document.body.style.overflow = '';
    closeTarget = '';
  }
  function submitClose(e) {
    if (e) e.preventDefault();
    const pw = (el('shClosePw').value || '').trim();
    const data = load();
    const it = data.items.find((x) => String(x.id) === String(closeTarget));
    if (!it) { closeClose(); return; }
    if (pw !== String(it.password)) {
      if (el('shCloseErr')) el('shCloseErr').hidden = false;
      el('shClosePw').value = '';
      el('shClosePw').focus();
      return;
    }
    it.status = 'closed';
    it.closedAt = nowIso();
    save(data);
    closeClose();
    render();
    updateBadge();
    toast('나눔을 마감했어요 · 목록에서 [나눔 마감]으로 보여요', 'good');
  }

  /* ── 관리자 · 나눔 승인 ────────────────────────────────── */
  function countPending() {
    return load().items.filter((it) => it.status === 'pending').length;
  }
  function updateBadge() {
    const b = el('shAdminBadge');
    if (!b) return;
    const n = countPending();
    b.textContent = n ? String(n) : '';
    b.hidden = !n;
  }

  function adminRow(it) {
    const c = contactOf(it);
    const acts = [];
    if (it.status === 'pending') {
      acts.push('<button class="btn-primary btn-sm" type="button" data-act="approve" data-id="' + esc(it.id) + '">✅ 승인 (공개)</button>');
      acts.push('<button class="btn-danger btn-sm" type="button" data-act="reject" data-id="' + esc(it.id) + '">🗑 거절 · 삭제</button>');
    } else if (it.status === 'approved') {
      acts.push('<button class="btn-ghost btn-sm" type="button" data-act="close" data-id="' + esc(it.id) + '">🛑 나눔 마감</button>');
      acts.push('<button class="btn-danger btn-sm" type="button" data-act="remove" data-id="' + esc(it.id) + '">🗑 삭제</button>');
    } else {
      acts.push('<button class="btn-ghost btn-sm" type="button" data-act="reopen" data-id="' + esc(it.id) + '">↩️ 다시 게시</button>');
      acts.push('<button class="btn-danger btn-sm" type="button" data-act="remove" data-id="' + esc(it.id) + '">🗑 삭제</button>');
    }
    const src = String(it.photo || '');
    const thumb = src
      ? '<span class="sh-adm-thumb"><img src="' + (/^idb:\/\//i.test(src) ? '' : esc(src)) + '" data-sh-photo="' + esc(src) + '" alt="" loading="lazy" /></span>'
      : '<span class="sh-adm-thumb is-empty">🎁</span>';
    return `
      <li class="sh-adm-row" data-id="${esc(it.id)}">
        ${thumb}
        <div class="sh-adm-body">
          <div class="sh-adm-top">
            <b>${esc(it.title)}</b>
            <span class="sh-chip ${it.status === 'pending' ? 'is-wait' : (it.status === 'approved' ? 'is-on' : 'is-off')}">${esc(STATUS_TEXT[it.status] || '')}</span>
          </div>
          <p class="sh-adm-meta">${esc(it.nickname)} · ${esc(timeLabel(it.createdAt))} · ${c.ico} ${esc(contactText(it))}</p>
          <p class="sh-adm-desc">${esc(it.desc)}</p>
          <div class="sh-adm-btns">${acts.join('')}</div>
        </div>
      </li>`;
  }

  function renderAdminList(node, list) {
    if (!node) return;
    if (!list.length) {
      node.innerHTML = '<li class="adm-empty">' + (node.id === 'shPendingList' ? '승인 대기 중인 나눔이 없어요.' : '해당하는 나눔이 없어요.') + '</li>';
      return;
    }
    node.innerHTML = list.map(adminRow).join('');
    node.querySelectorAll('img[data-sh-photo]').forEach((img) => {
      const src = img.getAttribute('data-sh-photo');
      if (/^idb:\/\//i.test(src)) paintPhoto(img, src);
    });
  }

  function adminRender() {
    const all = load().items;
    const pending = all.filter((it) => it.status === 'pending').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const approved = all.filter((it) => it.status === 'approved').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    const closed = all.filter((it) => it.status === 'closed').sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    renderAdminList(el('shPendingList'), pending);
    renderAdminList(el('shApprovedList'), approved);
    renderAdminList(el('shClosedList'), closed);
    if (el('shPendingCnt')) el('shPendingCnt').textContent = pending.length;
    if (el('shApprovedCnt')) el('shApprovedCnt').textContent = approved.length;
    if (el('shClosedCnt')) el('shClosedCnt').textContent = closed.length;
    if (el('shAdminInfo')) el('shAdminInfo').textContent = '승인 대기 ' + pending.length + '건 · 게시중 ' + approved.length + '건 · 마감 ' + closed.length + '건';
    updateBadge();
  }

  function setStatus(id, status, msg) {
    const data = load();
    const it = data.items.find((x) => String(x.id) === String(id));
    if (!it) return;
    it.status = status;
    if (status === 'approved') it.approvedAt = nowIso();
    if (status === 'closed') it.closedAt = nowIso();
    save(data);
    adminRender();
    render();
    if (msg) toast(msg, 'good');
  }

  function removeItem(id) {
    const data = load();
    const it = data.items.find((x) => String(x.id) === String(id));
    if (!it) return;
    if (!confirmDo('"' + it.title + '" 나눔 글을 삭제할까요?\n삭제하면 되돌릴 수 없어요.')) return;
    if (it.photo && /^idb:\/\//i.test(it.photo) && window.PickMedia) {
      try { window.PickMedia.del(it.photo); } catch (e) { /* 무시 */ }
    }
    data.items = data.items.filter((x) => String(x.id) !== String(id));
    save(data);
    adminRender();
    render();
    toast('나눔 글을 삭제했어요', 'good');
  }

  function bindAdmin() {
    const pane = el('paneShare');
    if (!pane || pane.dataset.bound === '1') return;
    pane.dataset.bound = '1';
    pane.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const act = btn.getAttribute('data-act');
      if (act === 'approve') setStatus(id, 'approved', '승인했어요 · 나눔존에 바로 올라갔어요');
      else if (act === 'reject') {
        const it = findItem(id);
        if (!it) return;
        if (!confirmDo('"' + it.title + '" 신청을 거절하고 삭제할까요?\n등록자에게는 따로 안내되지 않아요.')) return;
        const data = load();
        if (it.photo && /^idb:\/\//i.test(it.photo) && window.PickMedia) { try { window.PickMedia.del(it.photo); } catch (err) {} }
        data.items = data.items.filter((x) => String(x.id) !== String(id));
        save(data);
        adminRender();
        render();
        toast('나눔 신청을 거절했어요', 'good');
      } else if (act === 'close') setStatus(id, 'closed', '나눔을 마감했어요');
      else if (act === 'reopen') setStatus(id, 'approved', '다시 게시했어요');
      else if (act === 'remove') removeItem(id);
    });
    const reload = el('shAdminReload');
    if (reload) reload.addEventListener('click', adminRender);
  }

  /* ── 모달 이벤트 ──────────────────────────────────────── */
  function bindModals() {
    document.querySelectorAll('[data-close="share"]').forEach((n) => n.addEventListener('click', closeWrite));
    document.querySelectorAll('[data-close="shareclose"]').forEach((n) => n.addEventListener('click', closeClose));
    const write = el('shWrite');
    if (write) write.addEventListener('click', openWrite);
    const form = el('shareForm');
    if (form) form.addEventListener('submit', submitForm);
    const doneOk = el('shareDoneOk');
    if (doneOk) doneOk.addEventListener('click', closeWrite);
    document.querySelectorAll('input[name="shContactType"]').forEach((r) => {
      r.addEventListener('change', updateContactField);
    });
    const fileInput = el('shPhotoFile');
    const pick = el('shPhotoPick');
    if (pick && fileInput) pick.addEventListener('click', () => fileInput.click());
    if (fileInput) {
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImage(file, 1200, 0.78);
          photoRef = await storePhoto(dataUrl);
          const prev = el('shPhotoPreview');
          if (prev) prev.innerHTML = '<img src="' + dataUrl + '" alt="나눔 사진 미리보기" />';
          toast('사진을 불러왔어요 (' + Math.round(dataUrl.length / 1024) + 'KB)', 'good');
        } catch (err) {
          console.error(err);
          toast('사진을 읽지 못했어요', 'warn');
        }
      });
    }
    const clear = el('shPhotoClear');
    if (clear) clear.addEventListener('click', () => {
      photoRef = '';
      if (fileInput) fileInput.value = '';
      const prev = el('shPhotoPreview');
      if (prev) prev.innerHTML = '<i>사진 미리보기</i>';
    });
    const closeForm = el('shareCloseForm');
    if (closeForm) closeForm.addEventListener('submit', submitClose);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const w = el('shareModal');
      const c = el('shareCloseModal');
      if (w && !w.hidden) closeWrite();
      else if (c && !c.hidden) closeClose();
    });
    const pw = el('shPw');
    if (pw) pw.addEventListener('input', () => {
      pw.value = pw.value.replace(/[^0-9]/g, '').slice(0, 4);
    });
    const pw2 = el('shPw2');
    if (pw2) pw2.addEventListener('input', () => {
      pw2.value = pw2.value.replace(/[^0-9]/g, '').slice(0, 4);
    });
    const cpw = el('shClosePw');
    if (cpw) cpw.addEventListener('input', () => {
      cpw.value = cpw.value.replace(/[^0-9]/g, '').slice(0, 4);
    });
  }

  function init() {
    if (!el('view-share')) return;
    bindModals();
    bindAdmin();
    updateContactField();
    render();
  }

  /* 스크립트가 본문 끝에서 불리므로 바로 초기화해도 됩니다. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { init, render, adminRender, countPending, load, updateBadge };
})();
