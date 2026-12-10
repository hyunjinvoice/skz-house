/* ==========================================================================
   리노의 고양이 카페 1025 · 앱 셸 (화면 이동 · 초대장 · 토스트 · 관리자 열기)
   — 브라우저 뒤로가기: 메뉴 이동·모달 열기를 history 에 쌓고 popstate 로 되돌아간다
   ========================================================================== */
window.LK = window.LK || {};

(function () {
  const CFG = LK.CFG, S = LK.Store, U = LK.U, V = LK.Views;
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
    badge.textContent = days === 0 ? '오늘은 리노 생일! 🎂' : 'D-' + days;
    if (days === 0) badge.classList.add('badge-today');
  }

  /* ── history ─────────────────────────────────────────── */
  const MODALS = ['inviteModal', 'adminModal', 'lightbox', 'shareModal', 'shareView', 'gameMenuModal', 'infoModal', 'cardModal'];

  function urlFor(view) {
    return view === 'hub' ? location.pathname + location.search : '#' + view;
  }
  function visibleModals() {
    return MODALS.filter((id) => { const m = el(id); return m && !m.hidden; });
  }
  function syncBodyLock() {
    const any = visibleModals().length > 0;
    document.body.classList.toggle('modal-open', any);
  }

  /** 모달 열기 — 기본은 history 에 한 칸 쌓아서 뒤로가기로 닫을 수 있게 */
  function openModal(id, opts) {
    const m = el(id);
    if (!m) return;
    if (!m.hidden) return;
    m.hidden = false;
    document.body.classList.add('modal-open');
    if (!opts || !opts.noHistory) {
      try { history.pushState({ view: current, modal: id }, '', urlFor(current)); } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('lk:modal-open', { detail: { id } }));
  }

  /** 모달 닫기 — 방금 쌓은 history 칸이 이 모달이면 같은 칸을 현재 화면으로 바꿔 둔다 */
  function closeModal(id, opts) {
    const m = el(id);
    if (!m) return;
    const wasOpen = !m.hidden;
    if (!wasOpen) return;
    m.hidden = true;
    syncBodyLock();
    if (!(opts && opts.noHistory) && history.state && history.state.modal === id) {
      try { history.replaceState({ view: current }, '', urlFor(current)); } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('lk:modal-closed', { detail: { id } }));
  }

  /* ── 화면 이동 ───────────────────────────────────────── */
  function go(id, opts) {
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const prev = current;
    /* 화면을 옮기면 열려 있던 모달은 닫는다 */
    visibleModals().forEach((mid) => closeModal(mid, { noHistory: true }));
    /* 게임을 떠나면 진행 중이던 판을 잠시 멈춰 두고(돌아오면 이어서/처음부터 선택),
       애니메이션 루프도 정리한다 */
    if (id !== 'game' && prev === 'game' && window.CAFE && CAFE.leave) { try { CAFE.leave(); } catch (e) {} }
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

    document.body.classList.toggle('is-game', id === 'game');
    if (id === 'game' && LK.Game) LK.Game.enter();
    if (id === 'wall') LK.Wall.render();
    if (id === 'gallery') V.renderGallery();
    if (id === 'perks') V.renderPerks();
    if (id === 'cams') V.renderYt('cams', 'camGrid');
    if (id === 'playlist') V.renderYt('playlist', 'playGrid');
    if (id === 'share') V.renderShare();

    if (!opts || !opts.silent) {
      /* 같은 화면을 다시 누르면 history 를 쌓지 않는다 */
      if (id !== prev) { try { history.pushState({ view: id }, '', urlFor(id)); } catch (e) {} }
    }
    if (!opts || !opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    syncShipBadge();
  }

  function route() {
    const h = location.hash.replace('#', '');
    if (h === 'admin') { openAdmin(); return; }
    go(VIEWS.indexOf(h) >= 0 ? h : 'hub', { silent: true });
  }

  function onPopState(e) {
    const st = e.state || { view: 'hub' };
    const open = visibleModals();
    /* 1) 모달이 열려 있으면 뒤로가기 = 그 모달 닫기 */
    if (open.length) {
      closeModal(open[open.length - 1], { noHistory: true });
      return;
    }
    /* 2) 화면 이동 */
    const view = VIEWS.indexOf(st.view) >= 0 ? st.view : 'hub';
    go(view, { silent: true });
    /* 3) 앞으로가기로 모달 상태에 다시 닿으면 그 모달을 연다 */
    if (st.modal && MODALS.indexOf(st.modal) >= 0) openModal(st.modal, { noHistory: true });
  }

  /* ship.page 무료 배지가 하단을 가리지 않게 여백 확보 */
  function syncShipBadge() {
    try {
      document.documentElement.classList.toggle('on-ship', /\.ship\.place$/i.test(location.hostname));
    } catch (e) {}
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInvite(force) {
    const seen = sessionStorage.getItem('lk1025.invited');
    if (seen && !force) return;
    openModal('inviteModal');
    setTimeout(() => { if (el('inviteEnter')) el('inviteEnter').focus(); }, 60);
  }
  function closeInvite() {
    closeModal('inviteModal');
    sessionStorage.setItem('lk1025.invited', '1');
  }

  /* ── 관리자 ──────────────────────────────────────────── */
  function openAdmin() {
    openModal('adminModal');
    if (sessionStorage.getItem('lk1025.admin') === '1') {
      el('adminLogin').hidden = true;
      el('adminPanel').hidden = false;
      LK.Admin.open();
    } else {
      el('adminLogin').hidden = false;
      el('adminPanel').hidden = true;
      setTimeout(() => { if (el('adminPw')) el('adminPw').focus(); }, 80);
    }
  }
  function closeAdmin() {
    closeModal('adminModal');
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
    sessionStorage.setItem('lk1025.admin', '1');
    el('adminLogin').hidden = true;
    el('adminPanel').hidden = false;
    LK.Admin.open();
  }

  /* ── 초기화 ──────────────────────────────────────────── */
  /* 공유 서버(Supabase)의 글이 바뀌면 화면을 다시 그립니다 */
  function dataChanged() {
    try { V.renderAll(); } catch (e) { console.warn(e); }
    try { LK.Wall.render(); } catch (e) { console.warn(e); }
    try { if (LK.Zone) LK.Zone.render(); } catch (e) { console.warn(e); }
    try {
      const m = el('adminModal');
      if (m && !m.hidden && LK.Admin) LK.Admin.renderTab();
    } catch (e) { console.warn(e); }
  }


  function init() {
    /* 공유 저장소(Supabase) 연결 — 방문자끼리 글을 나눕니다 (shared/db.js) */
    if (window.SKZDB) SKZDB.boot({ room: 'leeknow', store: S, cfg: CFG, onChange: dataChanged });

    setDday();
    V.init();
    LK.Wall.init();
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

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', () => {
      /* pushState 로 바뀐 해시는 popstate 로 이미 처리됨 — 직접 주소를 고친 경우만 반영 */
      if (location.hash === '#admin') return;
      const h = location.hash.replace('#', '');
      const want = VIEWS.indexOf(h) >= 0 ? h : 'hub';
      if (want !== current) go(want, { silent: true });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el('adminModal').hidden) closeAdmin();
        else if (!el('inviteModal').hidden) closeInvite();
      }
    });

    /* 첫 진입: 지금 화면을 history 의 첫 칸으로 (뒤로가기 한 번에 사이트가 꺼지지 않게) */
    const startHash = location.hash.replace('#', '');
    const startView = VIEWS.indexOf(startHash) >= 0 ? startHash : 'hub';
    go(startView, { silent: true });
    try { history.replaceState({ view: startView }, '', startHash === 'admin' ? location.pathname : urlFor(startView)); } catch (e) {}
    syncShipBadge();
    if (startHash === 'admin') openAdmin();
    else setTimeout(() => showInvite(false), 260);
  }
  let logoClicks = 0;

  LK.App = { init, go, toast, openAdmin, closeAdmin, openModal, closeModal, visibleModals, urlFor };
  document.addEventListener('DOMContentLoaded', init);
})();
