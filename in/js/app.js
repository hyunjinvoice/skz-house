/* ==========================================================================
   빵집 정인 0208 · 앱 셸 (화면 이동 · 초대장 · 토스트 · 관리자 열기 · BGM)
   — 브라우저 뒤로가기: 메뉴 이동·모달 열기를 history 에 쌓고 popstate 로 되돌아간다
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, U = IN.U, V = IN.Views;
  const el = (id) => document.getElementById(id);
  const VIEWS = ['hub', 'make', 'zone', 'wall', 'gallery', 'perks', 'cams', 'playlist', 'share'];
  let current = 'hub';
  let logoClicks = 0;

  /* 모달 이름 → 실제 DOM id */
  const MODALS = {
    invite: 'inviteModal',
    admin: 'adminModal',
    lightbox: 'lightbox',
    share: 'shareModal',
    shareView: 'shareView',
    zoneView: 'zoneView',
    zoneUpload: 'zoneUpload'
  };
  const showHook = {};   // 이름 → 보이게 할 때 할 일 (내용 다시 그리기)
  const hideHook = {};   // 이름 → 숨길 때 할 일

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
    badge.textContent = days === 0 ? '오늘은 정인 생일! 🎂' : 'D-' + days;
    if (days === 0) badge.classList.add('badge-today');
  }

  /* ── 히스토리 도우미 ─────────────────────────────────── */
  function urlFor(id) {
    return id === 'hub' ? location.pathname + location.search : '#' + id;
  }
  function viewFromHash() {
    const h = (location.hash || '').replace('#', '');
    return VIEWS.indexOf(h) >= 0 ? h : 'hub';
  }
  function modalEl(name) { return MODALS[name] ? el(MODALS[name]) : null; }
  function modalOpen(name) { const m = modalEl(name); return !!m && !m.hidden; }
  function anyModalOpen() {
    return Object.keys(MODALS).some((n) => modalOpen(n));
  }
  function syncBodyLock() {
    document.body.classList.toggle('modal-open', anyModalOpen());
  }

  function registerModal(name, onShow, onHide) {
    if (!MODALS[name]) return;
    if (onShow) showHook[name] = onShow;
    if (onHide) hideHook[name] = onHide;
  }

  function showModal(name) {
    const m = modalEl(name);
    if (!m) return;
    const wasHidden = m.hidden;
    m.hidden = false;
    if (wasHidden && showHook[name]) showHook[name]();
    syncBodyLock();
  }
  function hideModal(name) {
    const m = modalEl(name);
    if (!m || m.hidden) return;
    m.hidden = true;
    if (hideHook[name]) hideHook[name]();
    syncBodyLock();
  }
  function hideOthers(keep) {
    Object.keys(MODALS).forEach((n) => { if (n !== keep) hideModal(n); });
  }

  /** 모달 열기 — 브라우저 뒤로가기 한 번이면 닫히도록 히스토리에 쌓는다.
      opts.stack: 아래 모달(예: 나눔 상세)을 닫지 않고 위에 겹쳐 연다 (라이트박스). */
  function openModal(name, opts) {
    const m = modalEl(name);
    if (!m) return;
    if (!m.hidden) { showModal(name); return; }
    if (!(opts && opts.stack)) hideOthers(name);
    showModal(name);
    if (!(opts && opts.noHistory)) {
      if (!history.state || history.state.view == null) {
        try { history.replaceState({ view: current }, '', urlFor(current)); } catch (e) {}
      }
      if (!(history.state && history.state.modal === name)) {
        try { history.pushState({ view: current, modal: name }, '', urlFor(current)); } catch (e) {}
      }
    }
  }

  /** 모달 닫기 — 지금 히스토리 칸이 이 모달이면 현재 화면 칸으로 바꿔 둔다 */
  function closeModal(name, opts) {
    const m = modalEl(name);
    if (!m || m.hidden) return;
    hideModal(name);
    if (!(opts && opts.noHistory) && history.state && history.state.modal === name) {
      try { history.replaceState({ view: current }, '', urlFor(current)); } catch (e) {}
    }
  }

  /* ── 화면 그리기 ─────────────────────────────────────── */
  function render(id, opts) {
    opts = opts || {};
    if (VIEWS.indexOf(id) < 0) id = 'hub';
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

    if (id === 'make') IN.Editor.init();
    if (id === 'zone') IN.Zone.render();
    if (id === 'wall') IN.Wall.render();
    if (id === 'gallery') V.renderGallery();
    if (id === 'perks') V.renderPerks();
    if (id === 'cams') V.renderYt('cams', 'camGrid');
    if (id === 'playlist') V.renderYt('playlist', 'playGrid');
    if (id === 'share') V.renderShare();

    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ── 화면 이동 ───────────────────────────────────────── */
  function go(id, opts) {
    opts = opts || {};
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const sameView = id === current;
    const hadModal = anyModalOpen();
    Object.keys(MODALS).forEach((n) => hideModal(n));   /* 화면을 옮기면 모달은 닫는다 */
    render(id, opts);

    if (opts.silent) return;
    const st = history.state || {};
    if (!sameView) {
      try { history.pushState({ view: id }, '', urlFor(id)); } catch (e) {}
    } else if (hadModal || st.modal || st.view !== id) {
      /* 같은 화면을 다시 눌렀거나 모달을 닫고 온 경우 — 새 칸을 쌓지 않는다 */
      try { history.replaceState({ view: id }, '', urlFor(id)); } catch (e) {}
    }
  }

  function route() {
    const h = (location.hash || '').replace('#', '');
    if (h === 'admin') { openAdmin(); return; }
    const want = VIEWS.indexOf(h) >= 0 ? h : 'hub';
    if (want !== current) { render(want, {}); try { history.replaceState({ view: want }, '', urlFor(want)); } catch (e) {} }
  }

  /* 뒤로가기 / 앞으로가기 → 모달·화면 복원 (사이트가 꺼지지 않는다) */
  function onPop(e) {
    const st = e.state || {};
    const want = (st.modal && MODALS[st.modal] && modalEl(st.modal)) ? st.modal : '';
    Object.keys(MODALS).forEach((n) => { if (n !== want) hideModal(n); });
    if (want) showModal(want);
    syncBodyLock();
    const view = VIEWS.indexOf(st.view) >= 0 ? st.view : viewFromHash();
    render(view, { keepScroll: true });
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInvite(force) {
    const seen = sessionStorage.getItem('in0208.invited');
    if (seen && !force) return;
    openModal('invite');
    setTimeout(() => { if (el('inviteEnter')) el('inviteEnter').focus(); }, 60);
  }
  function closeInvite() {
    closeModal('invite');
    sessionStorage.setItem('in0208.invited', '1');
  }
  /* 뒤로가기로 초대장이 닫혀도 다시 뜨지 않게 */
  registerModal('invite', () => {
    setTimeout(() => { if (el('inviteEnter')) el('inviteEnter').focus(); }, 60);
  }, () => { try { sessionStorage.setItem('in0208.invited', '1'); } catch (e) {} });

  /* ── 관리자 ──────────────────────────────────────────── */
  function paintAdmin() {
    const m = el('adminModal');
    if (!m) return;
    if (sessionStorage.getItem('in0208.admin') === '1') {
      el('adminLogin').hidden = true;
      el('adminPanel').hidden = false;
      IN.Admin.open();
    } else {
      el('adminLogin').hidden = false;
      el('adminPanel').hidden = true;
      setTimeout(() => { if (el('adminPw')) el('adminPw').focus(); }, 80);
    }
  }
  registerModal('admin', paintAdmin);
  function openAdmin() {
    openModal('admin');
  }
  function closeAdmin() {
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
    sessionStorage.setItem('in0208.admin', '1');
    el('adminLogin').hidden = true;
    el('adminPanel').hidden = false;
    IN.Admin.open();
  }

  /* ── BGM ─────────────────────────────────────────────── */
  function bootBGM() {
    if (!window.INBGM) return;
    INBGM.mount();
    /* 초대장 ‘입장하기’를 누르면 그 클릭이 첫 제스처가 되어 BGM 이 시작된다 */
    const enter = el('inviteEnter');
    if (enter) enter.addEventListener('click', () => { if (INBGM.isOn()) INBGM.start(); });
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
    if (window.SKZDB) SKZDB.boot({ room: 'in', store: S, cfg: CFG, onChange: dataChanged });

    setDday();
    if (S.migrateNicks) S.migrateNicks();
    V.init();
    IN.Wall.init();
    IN.Zone.init();
    V.renderAll();
    IN.Views.registerModals();
    bootBGM();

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

    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', () => {
      if (history.state && history.state.modal) return;   /* 모달 칸의 해시 변화는 무시 */
      const h = (location.hash || '').replace('#', '');
      if (h === 'admin') { openAdmin(); return; }
      const v = VIEWS.indexOf(h) >= 0 ? h : 'hub';
      if (v !== current) { try { history.replaceState({ view: v }, '', urlFor(v)); } catch (e) {} render(v, {}); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = Object.keys(MODALS).filter(modalOpen);
      if (!open.length) return;
      const top = open[open.length - 1];
      if (top === 'invite') closeInvite();
      else if (top === 'admin') closeAdmin();
      else closeModal(top);
    });

    /* 첫 진입: 지금 화면을 히스토리에 심고, 한 칸 더 쌓아 두어
       뒤로가기 한 번에 사이트가 꺼지지 않게 한다 */
    const start = viewFromHash();
    const startAdmin = (location.hash || '').replace('#', '') === 'admin';
    try { history.replaceState({ view: start }, '', startAdmin ? location.pathname + location.search : urlFor(start)); } catch (e) {}
    try { history.pushState({ view: start, guard: true }, '', startAdmin ? location.pathname + location.search : urlFor(start)); } catch (e) {}
    render(start, { keepScroll: true });

    if (startAdmin) openAdmin();
    else setTimeout(() => showInvite(false), 260);
  }

  IN.App = {
    init, go, toast, openAdmin, closeAdmin, openModal, closeModal, showModal, hideModal,
    registerModal, syncBodyLock, modalOpen, anyModalOpen, urlFor
  };
  document.addEventListener('DOMContentLoaded', init);
})();
