/* ==========================================================================
   용복이의 케이크 가게 0915 · 앱 셸
   화면 이동 · 초대장 · 토스트 · 관리자 열기 · 브라우저 뒤로가기 대응
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, U = IN.U, V = IN.Views;
  const el = (id) => document.getElementById(id);
  const VIEWS = ['hub', 'cake', 'wall', 'gallery', 'perks', 'cams', 'playlist', 'share'];
  let current = 'hub';

  /* 모달 이름 → 실제 요소 id */
  const MODAL_ELS = {
    invite: 'inviteModal',
    admin: 'adminModal',
    share: 'shareModal',
    shareView: 'shareView',
    lightbox: 'lightbox'
  };

  /* ── 토스트 ──────────────────────────────────────────── */
  function toast(msg) {
    const wrap = el('toastWrap');
    if (!wrap) return;
    /* 새 안내가 오면 이전 안내는 바로 지운다 (겹쳐 쌓이지 않게) */
    Array.prototype.slice.call(wrap.children).forEach((old) => old.remove());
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
    badge.textContent = days === 0 ? '오늘은 용복이 생일! 🎂' : 'D-' + days;
    if (days === 0) badge.classList.add('badge-today');
  }

  /* ── URL ─────────────────────────────────────────────── */
  function urlFor(id) {
    return id === 'hub' ? location.pathname + location.search : '#' + id;
  }
  function hashView() {
    const h = location.hash.replace('#', '');
    return VIEWS.indexOf(h) >= 0 ? h : 'hub';
  }

  /* ── 모달 공통 (뒤로가기로 닫히게) ───────────────────── */
  function syncBodyLock() {
    const anyModal = Array.prototype.some.call(document.querySelectorAll('.modal'), (m) => !m.hidden);
    const lb = el('lightbox');
    const lbOpen = !!(lb && !lb.hidden);
    const nn = el('ending');
    const endingOpen = !!(nn && !nn.classList.contains('hidden'));
    document.body.classList.toggle('modal-open', anyModal || lbOpen || endingOpen);
  }

  function hideModalUI(name) {
    const id = MODAL_ELS[name];
    if (!id) return;
    const node = el(id);
    if (node) node.hidden = true;
    if (name === 'invite') {
      try { sessionStorage.setItem(CFG.KEYS.invited, '1'); } catch (e) {}
      /* 초대장을 닫으면 게임의 ‘이어서 / 처음부터’ 선택을 이어서 띄웁니다 */
      if (IN.Game && IN.Game.onInviteClosed) { try { IN.Game.onInviteClosed(); } catch (e) {} }
    }
    syncBodyLock();
  }

  function hideAllModals() {
    Object.keys(MODAL_ELS).forEach(hideModalUI);
  }

  function pushModal(name, extra) {
    const st = Object.assign({ view: current, modal: name }, extra || {});
    try {
      /* 모달을 열 때는 지금 주소를 그대로 둔다 (#admin 같은 해시 유지) */
      history.pushState(st, '', location.href);
    } catch (e) { /* 파일 모드 등에서 실패해도 모달은 열린다 */ }
  }

  /** 모달을 닫는다 — 히스토리에 이 모달 상태가 있으면 뒤로가기로, 아니면 바로 닫기 */
  function closeModal(name) {
    const st = history.state;
    if (st && st.modal === name) { history.back(); return; }
    hideModalUI(name);
  }

  function openModalUI(name, st) {
    st = st || {};
    if (name === 'invite') { showInviteUI(); return; }
    if (name === 'admin') { openAdminUI(); return; }
    if (name === 'share') { const f = el('shareModal'); if (f) f.hidden = false; syncBodyLock(); return; }
    if (name === 'shareView' && st.id && IN.Views) { IN.Views.openShareView(st.id, { noPush: true }); return; }
  }

  /* ── 화면 이동 ───────────────────────────────────────── */
  let skipHash = false;

  function go(id, opts) {
    opts = opts || {};
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const prev = current;
    /* 게임 화면을 떠나면 진행 중이던 판을 잠시 멈춥니다 (돌아오면 이어서/처음부터 선택) */
    if (id !== 'cake' && prev === 'cake' && IN.Game && IN.Game.leave) {
      try { IN.Game.leave(); } catch (e) {}
    }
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

    if (id === 'cake' && IN.Game) IN.Game.enter();
    if (id === 'wall') IN.Wall.render();
    if (id === 'gallery') V.renderGallery();
    if (id === 'perks') V.renderPerks();
    if (id === 'cams') V.renderYt('cams', 'camGrid');
    if (id === 'playlist') V.renderYt('playlist', 'playGrid');
    if (id === 'share') V.renderShare();

    if (!opts.silent) {
      skipHash = true;
      try {
        if (opts.replace) history.replaceState({ view: id }, '', urlFor(id));
        else if (id !== prev) history.pushState({ view: id }, '', urlFor(id));
      } catch (e) { /* ignore */ }
      setTimeout(function () { skipHash = false; }, 0);
    } else if (opts.replace) {
      skipHash = true;
      try { history.replaceState(Object.assign({}, history.state, { view: id }), '', location.href); } catch (e) {}
      setTimeout(function () { skipHash = false; }, 0);
    }
    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function route() {
    const h = location.hash.replace('#', '');
    if (h === 'admin') { openAdmin(); return; }
    go(VIEWS.indexOf(h) >= 0 ? h : 'hub', { silent: true, replace: true });
  }

  /* 뒤로가기 / 앞으로가기 — 모달은 닫고, 화면은 그 화면으로 */
  function onPop(e) {
    const st = e.state || {};
    hideAllModals();
    if (st.modal) openModalUI(st.modal, st);
    const v = st.view || hashView();
    go(v, { silent: true });
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInviteUI() {
    el('inviteModal').hidden = false;
    syncBodyLock();
    setTimeout(() => { try { el('inviteEnter').focus(); } catch (e) {} }, 60);
  }
  function showInvite(force) {
    const seen = sessionStorage.getItem(CFG.KEYS.invited);
    if (seen && !force) return;
    showInviteUI();
    pushModal('invite');
  }
  function closeInvite() { closeModal('invite'); }

  /* ── 관리자 ──────────────────────────────────────────── */
  function openAdminUI() {
    el('adminModal').hidden = false;
    syncBodyLock();
    if (sessionStorage.getItem('felix0915.admin') === '1') {
      el('adminLogin').hidden = true;
      el('adminPanel').hidden = false;
      IN.Admin.open();
    } else {
      el('adminLogin').hidden = false;
      el('adminPanel').hidden = true;
      setTimeout(() => { try { el('adminPw').focus(); } catch (e) {} }, 80);
    }
  }
  function openAdmin(opts) {
    openAdminUI();
    if (!(opts && opts.noPush)) pushModal('admin');
  }
  function closeAdmin() {
    if (location.hash === '#admin') {
      skipHash = true;
      try { history.replaceState({ view: current }, '', urlFor(current)); } catch (e) {}
      setTimeout(function () { skipHash = false; }, 0);
    }
    closeModal('admin');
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
    sessionStorage.setItem('felix0915.admin', '1');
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
    if (window.SKZDB) SKZDB.boot({ room: 'felix', store: S, cfg: CFG, onChange: dataChanged });

    setDday();
    V.init();
    IN.Wall.init();
    V.renderAll();

    document.querySelectorAll('[data-go]').forEach((b) => {
      if (b.closest('#hubGrid') || b.closest('#menuList')) return;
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

    window.addEventListener('hashchange', function () {
      if (skipHash) return;
      route();
    });
    window.addEventListener('popstate', onPop);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el('adminModal').hidden) closeAdmin();
        else if (!el('inviteModal').hidden) closeInvite();
      }
    });

    /* 시작 화면 — 딥링크(#cake 등)면 그 화면부터 */
    const h = location.hash.replace('#', '');
    if (h === 'admin') {
      go('hub', { silent: true });
      openAdmin();
    } else {
      go(hashView(), { silent: true });
    }
    /* 첫 뒤로가기가 사이트를 닫지 않도록 안전핀 한 칸 */
    try {
      history.replaceState({ view: current }, '', location.href);
      history.pushState({ view: current }, '', location.href);
    } catch (e) {}

    setTimeout(() => showInvite(false), 260);
  }
  let logoClicks = 0;

  IN.App = {
    init, go, toast, openAdmin, closeAdmin,
    pushModal, closeModal, hideModalUI, hideAllModals, syncBodyLock,
    get view() { return current; }
  };
  document.addEventListener('DOMContentLoaded', init);
})();
