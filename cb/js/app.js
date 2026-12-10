/* ==========================================================================
   창빈 BOSS LEVEL 0811 · 앱 셸 (화면 이동 · 초대장 · 토스트 · 관리자 열기)
   + 브라우저/폰 뒤로가기 처리 (history.pushState · popstate)
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, V = IN.Views;
  const el = (id) => document.getElementById(id);
  const VIEWS = ['hub', 'game', 'wall', 'gallery', 'perks', 'cams', 'playlist', 'share'];
  let current = 'hub';
  let gameLoaded = false;

  /* ── 히스토리(뒤로가기) 상태 ──────────────────────────
     nav      : 지금 히스토리 칸이 가리키는 화면 · 모달
     modalStack: 열려 있는 모달 이름 (아래→위)
     뒤로가기 → popstate → 모달 하나 닫기 또는 이전 화면으로 이동
     (사이트가 곧바로 꺼지지 않는다) */
  let nav = { v: 'hub', m: null };
  const modalStack = [];
  const modalClosers = {};
  let skipHashChange = false;

  function urlFor(view) {
    return view === 'hub' ? location.pathname + location.search : '#' + view;
  }
  function pushNav(view, modal) {
    if (nav.v === view && nav.m === modal) return;
    nav = { v: view, m: modal };
    const before = location.hash;
    try { history.pushState({ cb: { v: view, m: modal } }, '', urlFor(view)); } catch (e) { /* 무시 */ }
    if (location.hash !== before) skipHashChange = true;   /* pushState 때문에 생긴 hashchange는 넘긴다 */
  }
  function registerModal(name, closeFn) { if (name && typeof closeFn === 'function') modalClosers[name] = closeFn; }
  /* 모달을 열 때 호출 — 히스토리 한 칸을 쌓아 뒤로가기로 닫을 수 있게 한다 */
  function pushModal(name) {
    if (modalStack[modalStack.length - 1] === name) return;
    modalStack.push(name);
    pushNav(current, name);
  }
  /* 화면만 닫기 (히스토리는 popstate 쪽에서 정리) */
  function hideModal(name) {
    const fn = modalClosers[name];
    if (fn) fn();
  }
  /* 닫기 버튼·ESC·바깥 클릭 → 히스토리를 한 칸 되돌려 닫는다 */
  function closeModal(name) {
    const i = modalStack.lastIndexOf(name);
    if (i < 0) { hideModal(name); return; }
    while (modalStack.length - 1 >= i) {
      const top = modalStack[modalStack.length - 1];
      if (top === name && nav.m === name) { history.back(); return; }
      modalStack.pop();
      hideModal(top);
    }
  }
  function onPopState(e) {
    const st = (e.state && e.state.cb) ? e.state.cb : { v: 'hub', m: null };
    while (modalStack.length && modalStack[modalStack.length - 1] !== st.m) {
      const name = modalStack.pop();
      hideModal(name);
    }
    nav = { v: st.v, m: st.m };
    if (VIEWS.indexOf(st.v) >= 0 && st.v !== current) go(st.v, { fromHistory: true, keepScroll: true });
  }

  /* 버튼 하나로 모달을 닫고 다른 화면으로 — 히스토리를 한 칸만 쓴다 */
  function switchFromModal(name, view) {
    const i = modalStack.lastIndexOf(name);
    if (i >= 0) { while (modalStack.length > i) hideModal(modalStack.pop()); }
    if (VIEWS.indexOf(view) < 0) view = 'hub';
    nav = { v: view, m: null };
    try { history.replaceState({ cb: { v: view, m: null } }, '', urlFor(view)); } catch (e) { /* 무시 */ }
    go(view, { fromHistory: true, keepScroll: true });
  }

  /* 주소창에 #화면 을 직접 넣거나 링크로 들어온 경우 */
  function onHashChange() {
    if (skipHashChange) { skipHashChange = false; return; }
    const h = location.hash.replace('#', '');
    const v = VIEWS.indexOf(h) >= 0 ? h : 'hub';
    nav = { v: v, m: null };
    if (h === 'admin') { openAdmin(); return; }
    if (v !== current) go(v, { fromHistory: true, keepScroll: true });
  }

  /* ── 토스트 ──────────────────────────────────────────── */
  function toast(msg) {
    const wrap = el('toastWrap');
    if (!wrap) return;
    const n = document.createElement('div');
    n.className = 'toast';
    n.textContent = msg;
    wrap.appendChild(n);
    setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 320); }, 2400);
  }

  /* ── D-day ───────────────────────────────────────────── */
  function setDday() {
    const now = new Date();
    let target = new Date(now.getFullYear(), CFG.SITE.birthday.month - 1, CFG.SITE.birthday.day);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (target < today) target = new Date(now.getFullYear() + 1, CFG.SITE.birthday.month - 1, CFG.SITE.birthday.day);
    const days = Math.round((target - today) / 86400000);
    const badge = el('dday');
    if (!badge) return;
    badge.textContent = days === 0 ? '오늘은 창빈 생일! 💜' : 'D-' + days;
    if (days === 0) badge.classList.add('badge-today');
  }

  /* ── 게임 프레임 ─────────────────────────────────────── */
  function mountGame() {
    const fr = el('gameIframe');
    if (!fr) return;
    if (!gameLoaded) {
      fr.src = 'game/index.html?v=20261206a';
      gameLoaded = true;
    }
  }
  /* 게임 화면을 떠나면 진행 중인 판을 일시정지해 두고,
     다시 들어오면 「이어서 하기 / 처음부터 다시 시작」을 고르게 한다.
     (홈 · 상단 메뉴 · 로고 · 브라우저 뒤로가기 어디로 나가도 같다) */
  function syncGame(onGame) {
    const fr = el('gameIframe');
    try {
      const w = fr && fr.contentWindow;
      if (!w || !w.BL) return;
      if (onGame) {
        if (w.APP && typeof w.APP.onEnter === 'function') w.APP.onEnter();
      } else {
        if (w.APP && typeof w.APP.onLeave === 'function') w.APP.onLeave();
        else if (w.BL.state === 'play' && w.APP && w.APP.togglePause) w.APP.togglePause();
      }
    } catch (e) { /* 무시 */ }
  }

  function toggleFull() {
    const box = el('gameFrame');
    if (!box) return;
    const isFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (isFs) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    const fn = box.requestFullscreen || box.webkitRequestFullscreen;
    if (fn) fn.call(box).catch(() => toast('전체화면을 열 수 없어요'));
    else toast('이 브라우저는 전체화면을 지원하지 않아요');
  }

  /* ── 화면 이동 ───────────────────────────────────────── */
  function go(id, opts) {
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const fromHistory = !!(opts && opts.fromHistory);
    current = id;
    document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== 'view-' + id; });
    document.querySelectorAll('[data-go]').forEach((b) => {
      if (!b.classList.contains('hub-tile') && !b.classList.contains('menu-item')) return;
      b.classList.toggle('is-on', b.dataset.go === id);
    });
    const c = S.content();
    const label = id === 'hub' ? '전체 메뉴' : (c.menu[id] ? c.menu[id].icon + ' ' + c.menu[id].label : id);
    const nowEl = el('menuNow');
    if (nowEl) nowEl.textContent = label;
    const menuCard = document.querySelector('.menu-card');
    if (menuCard) menuCard.classList.toggle('is-hub', id === 'hub');
    /* 게임 화면에서는 사이트 장식을 접고 게임에 화면을 내준다 */
    document.body.classList.toggle('game-mode', id === 'game');

    if (id === 'game') mountGame();
    syncGame(id === 'game');
    if (id === 'wall') IN.Wall.render();
    if (id === 'gallery') V.renderGallery();
    if (id === 'perks') V.renderPerks();
    if (id === 'cams') V.renderYt('cams', 'camGrid');
    if (id === 'playlist') V.renderYt('playlist', 'playGrid');
    if (id === 'share') V.renderShare();

    if (!fromHistory) {
      pushNav(id, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (!(opts && opts.keepScroll)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInvite(force) {
    const seen = sessionStorage.getItem('cb0811.invited');
    if (seen && !force) return;
    el('inviteModal').hidden = false;
    document.body.classList.add('modal-open');
    pushModal('invite');
    setTimeout(() => { const b = el('inviteEnter'); if (b) b.focus(); }, 60);
  }
  function hideInvite() {
    el('inviteModal').hidden = true;
    const anyModal = Array.prototype.some.call(document.querySelectorAll('.modal, .lightbox'), (m) => !m.hidden);
    if (!anyModal) document.body.classList.remove('modal-open');
    sessionStorage.setItem('cb0811.invited', '1');
  }
  function closeInvite() { closeModal('invite'); }

  /* ── 관리자 ──────────────────────────────────────────── */
  function openAdmin() {
    el('adminModal').hidden = false;
    document.body.classList.add('modal-open');
    pushModal('admin');
    if (sessionStorage.getItem('cb0811.admin') === '1') {
      el('adminLogin').hidden = true;
      el('adminPanel').hidden = false;
      IN.Admin.open();
    } else {
      el('adminLogin').hidden = false;
      el('adminPanel').hidden = true;
      setTimeout(() => { const b = el('adminPw'); if (b) b.focus(); }, 80);
    }
  }
  function hideAdmin() {
    el('adminModal').hidden = true;
    const anyModal = Array.prototype.some.call(document.querySelectorAll('.modal, .lightbox'), (m) => !m.hidden);
    if (!anyModal) document.body.classList.remove('modal-open');
  }
  function closeAdmin() { closeModal('admin'); }
  function submitAdmin(e) {
    e.preventDefault();
    const pw = el('adminPw').value.trim();
    if (pw !== CFG.ADMIN_PASSWORD) {
      el('adminErr').hidden = false;
      el('adminPw').value = '';
      el('adminPw').focus();
      return;
    }
    el('adminErr').hidden = true;
    el('adminPw').value = '';
    sessionStorage.setItem('cb0811.admin', '1');
    el('adminLogin').hidden = true;
    el('adminPanel').hidden = false;
    IN.Admin.open();
  }

  /* ── 초기화 ──────────────────────────────────────────── */
  /* 공유 서버(Supabase)의 글이 바뀌면 화면을 다시 그립니다 */
  function dataChanged() {
    try { V.renderAll(); } catch (e) { console.warn(e); }
    try { IN.Wall.render(); } catch (e) { console.warn(e); }
    try { if (IN.Zone) IN.Zone.render(); } catch (e) { console.warn(e); }
    try {
      const m = el('adminModal');
      if (m && !m.hidden && IN.Admin) IN.Admin.renderTab();
    } catch (e) { console.warn(e); }
  }


  function init() {
    /* 공유 저장소(Supabase) 연결 — 방문자끼리 글을 나눕니다 (shared/db.js) */
    if (window.SKZDB) SKZDB.boot({ room: 'cb', store: S, cfg: CFG, onChange: dataChanged });

    setDday();
    V.init();
    IN.Wall.init();
    V.renderAll();

    registerModal('invite', hideInvite);
    registerModal('admin', hideAdmin);

    document.querySelectorAll('[data-go]').forEach((b) => {
      if (b.closest('#hubGrid') || b.closest('#menuList')) return;
      b.addEventListener('click', () => go(b.dataset.go));
    });
    document.querySelectorAll('.home-btn').forEach((b) => b.addEventListener('click', () => go('hub')));
    el('btnHub').addEventListener('click', () => go('hub'));
    el('cafeBanner').addEventListener('click', () => showInvite(true));
    el('btnFull').addEventListener('click', toggleFull);
    el('btnGameReload').addEventListener('click', () => {
      const fr = el('gameIframe');
      if (fr) { fr.src = 'game/index.html?r=' + Date.now() + '&v=20261206a'; gameLoaded = true; }
      toast('게임을 처음부터 다시 불러왔어요');
    });

    el('inviteEnter').addEventListener('click', closeInvite);
    el('inviteModal').querySelectorAll('[data-close="invite"]').forEach((b) => b.addEventListener('click', closeInvite));

    el('adminLink').addEventListener('click', (e) => { e.preventDefault(); openAdmin(); });
    el('logo').addEventListener('click', () => { logoClicks += 1; if (logoClicks >= 5) { logoClicks = 0; openAdmin(); } });
    el('adminForm').addEventListener('submit', submitAdmin);
    el('adminModal').querySelectorAll('[data-close="admin"]').forEach((b) => b.addEventListener('click', closeAdmin));

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el('adminModal').hidden) closeAdmin();
        else if (!el('inviteModal').hidden) closeInvite();
      }
    });

    /* 첫 칸 — 지금 화면을 기준으로 다시 기록하고, 주소에 #화면이 있으면 그 화면으로 */
    const h = location.hash.replace('#', '');
    const startView = VIEWS.indexOf(h) >= 0 ? h : 'hub';
    nav = { v: startView, m: null };
    try { history.replaceState({ cb: { v: startView, m: null } }, '', urlFor(startView)); } catch (e) { /* 무시 */ }
    go(startView, { fromHistory: true, keepScroll: true });
    if (h === 'admin') openAdmin();
    else setTimeout(() => showInvite(false), 260);
  }
  let logoClicks = 0;

  IN.App = {
    init, go, toast, openAdmin, closeAdmin, toggleFull,
    pushModal, closeModal, registerModal, switchFromModal,
    showInvite, closeInvite,
    get view() { return current; }
  };
  document.addEventListener('DOMContentLoaded', init);
})();
