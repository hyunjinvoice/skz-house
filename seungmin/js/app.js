/* ==========================================================================
   승민의 인생네컷 0922 · 앱 셸 (화면 이동 · 초대장 · 토스트 · 관리자 열기)
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, U = IN.U, V = IN.Views;
  const el = (id) => document.getElementById(id);
  const VIEWS = ['hub', 'game', 'wall', 'gallery', 'perks', 'cams', 'playlist', 'share'];
  let current = 'hub';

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
    badge.textContent = days === 0 ? '오늘은 승민이 생일! 🎂' : 'D-' + days;
    if (days === 0) badge.classList.add('badge-today');
  }

  /* ── 모달 스택 · 브라우저 뒤로가기 ───────────────────── */
  const modalStack = [];

  function syncModalBody() {
    document.body.classList.toggle('modal-open', modalStack.length > 0);
  }

  function openModal(id, opts) {
    const n = el(id);
    if (!n || !n.hidden) return;
    n.hidden = false;
    modalStack.push(id);
    syncModalBody();
    if (opts && opts.fromPop) return;
    try {
      history.pushState({ skz: 'modal', modal: id }, '', location.href);
    } catch (e) {}
  }

  function hideTopModal() {
    const id = modalStack.pop();
    if (!id) return null;
    const n = el(id);
    if (n) n.hidden = true;
    syncModalBody();
    return id;
  }

  function closeModal(id) {
    const target = id || modalStack[modalStack.length - 1];
    if (!target) return;
    const n = el(target);
    if (n) n.hidden = true;
    const i = modalStack.lastIndexOf(target);
    if (i >= 0) modalStack.splice(i, 1);
    syncModalBody();
    try {
      const st = history.state || {};
      if (st.skz === 'modal' && st.modal === target) setTimeout(() => { try { history.back(); } catch (e) {} }, 0);
    } catch (e) {}
  }

  function hideAllModals() {
    while (modalStack.length) hideTopModal();
  }

  function onPopState(e) {
    const st = e.state || {};
    if (st.skz === 'modal') {
      // 이 모달보다 위에 열린 모달만 닫기 (아래 모달은 그대로)
      while (modalStack.length && modalStack[modalStack.length - 1] !== st.modal) hideTopModal();
      return;
    }
    hideAllModals();
    if (st.skz === 'view' && VIEWS.indexOf(st.view) >= 0) {
      go(st.view, { fromPop: true });
      return;
    }
    // 첫 진입 가드 — 뒤로가기로 사이트가 꺼지지 않게 허브에 머물러요
    go('hub', { fromPop: true });
  }

  function bootHistory() {
    const base = location.pathname + location.search;
    try {
      history.replaceState({ skz: 'base' }, '', base);
      history.pushState({ skz: 'guard' }, '', base);
    } catch (e) {}
    window.addEventListener('popstate', onPopState);
  }

  /* ── 게임 프레임 ─────────────────────────────────────── */
  /* 게임 화면을 떠나면 하던 판을 일시정지해 두고,
     다시 들어오면 게임이 「이어서 하기 / 처음부터 다시 시작」을 물어본다.
     (🏠 홈 · 상단 메뉴 · 허브 타일 · 로고 · 브라우저 뒤로가기 어디로 나가도 같다) */
  function syncGame(active) {
    const f = el('gameFrame');
    if (!f || !f.contentWindow) return;
    try { f.contentWindow.postMessage({ skzGame: active ? 'enter' : 'leave' }, '*'); } catch (e) {}
  }

  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.skzGame === 'hello') syncGame(current === 'game');
  });

  /* ── 화면 이동 ───────────────────────────────────────── */
  function go(id, opts) {
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const prev = current;
    current = id;
    document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== 'view-' + id; });
    document.querySelectorAll('[data-go]').forEach((b) => {
      if (!b.classList.contains('hub-tile') && !b.classList.contains('menu-item')) return;
      b.classList.toggle('is-on', b.dataset.go === id);
    });
    document.body.classList.toggle('game-open', id === 'game');
    const c = S.content();
    const label = id === 'hub' ? '전체 메뉴' : (c.menu[id] ? c.menu[id].icon + ' ' + c.menu[id].label : id);
    const nowEl = el('menuNow');
    if (nowEl) nowEl.textContent = label;
    const menuCard = document.querySelector('.menu-card');
    if (menuCard) menuCard.classList.toggle('is-hub', id === 'hub');

    if (id === 'wall') IN.Wall.render();
    if (id === 'gallery') V.renderGallery();
    if (id === 'perks') V.renderPerks();
    if (id === 'cams') V.renderYt('cams', 'camGrid', 'cam');
    if (id === 'playlist') V.renderYt('playlist', 'playGrid', 'play');
    if (id === 'share') V.renderShare();
    if (id === 'game') {
      const f = el('gameFrame');
      if (f && !f.getAttribute('src')) f.setAttribute('src', 'game/index.html');
    }
    if (prev !== id && (prev === 'game' || id === 'game')) syncGame(id === 'game');

    if (!opts || !opts.fromPop) {
      if (prev !== id || (opts && opts.replace)) {
        const url = id === 'hub' ? location.pathname + location.search : '#' + id;
        try {
          if (opts && opts.replace) history.replaceState({ skz: 'view', view: id }, '', url);
          else history.pushState({ skz: 'view', view: id }, '', url);
        } catch (e) {}
      }
    }
    if (!opts || !opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function route() {
    const h = location.hash.replace('#', '');
    if (h === 'admin') { go('hub', { replace: true }); openAdmin(); return; }
    go(VIEWS.indexOf(h) >= 0 ? h : 'hub', { replace: true });
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInvite(force) {
    const seen = sessionStorage.getItem('seungmin0922.invited');
    if (seen && !force) return;
    openModal('inviteModal');
    setTimeout(() => el('inviteEnter').focus(), 60);
  }
  function closeInvite() {
    closeModal('inviteModal');
    sessionStorage.setItem('seungmin0922.invited', '1');
  }

  /* ── 관리자 ──────────────────────────────────────────── */
  function openAdmin() {
    openModal('adminModal');
    if (sessionStorage.getItem('seungmin0922.admin') === '1') {
      el('adminLogin').hidden = true;
      el('adminPanel').hidden = false;
      IN.Admin.open();
    } else {
      el('adminLogin').hidden = false;
      el('adminPanel').hidden = true;
      setTimeout(() => el('adminPw').focus(), 80);
    }
  }
  function closeAdmin() {
    closeModal('adminModal');
    if (location.hash === '#admin') {
      try { history.replaceState({ skz: 'view', view: current }, '', location.pathname); } catch (e) {}
    }
  }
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
    sessionStorage.setItem('seungmin0922.admin', '1');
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
    if (window.SKZDB) SKZDB.boot({ room: 'seungmin', store: S, cfg: CFG, onChange: dataChanged });

    bootHistory();
    setDday();
    V.init();
    IN.Wall.init();
    V.renderAll();

    if (window.SKBGM) window.SKBGM.init({ toast: toast, host: true });

    document.querySelectorAll('[data-go]').forEach((b) => {
      if (b.closest('#hubGrid') || b.closest('#menuList') || b.closest('.game-bar')) return;
      b.addEventListener('click', () => go(b.dataset.go));
    });
    document.querySelectorAll('.home-btn').forEach((b) => b.addEventListener('click', () => go('hub')));
    el('btnHub').addEventListener('click', () => go('hub'));
    el('cafeBanner').addEventListener('click', () => showInvite(true));

    el('inviteEnter').addEventListener('click', closeInvite);
    el('inviteModal').querySelectorAll('[data-close="invite"]').forEach((b) => b.addEventListener('click', closeInvite));

    el('adminLink').addEventListener('click', (e) => { e.preventDefault(); openAdmin(); });
    el('logo').addEventListener('click', () => { logoClicks += 1; if (logoClicks >= 5) { logoClicks = 0; openAdmin(); } });
    el('adminForm').addEventListener('submit', submitAdmin);
    el('adminModal').querySelectorAll('[data-close="admin"]').forEach((b) => b.addEventListener('click', closeAdmin));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (modalStack.length) closeModal();
      }
    });

    route();
    setTimeout(() => showInvite(false), 260);
  }
  let logoClicks = 0;

  IN.App = { init, go, toast, openAdmin, closeAdmin, openModal, closeModal, modalStack };
  document.addEventListener('DOMContentLoaded', init);
})();
