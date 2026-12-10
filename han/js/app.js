/* ==========================================================================
   한의 꿈속 정글 0914 · 앱 셸
   화면 이동 · 초대장 · 토스트 · 관리자 열기 · 브라우저 뒤로가기(history)
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, U = IN.U, V = IN.Views;
  const el = (id) => document.getElementById(id);
  const VIEWS = ['hub', 'game', 'wall', 'gallery', 'perks', 'cams', 'playlist', 'share'];

  /* 모달 이름 → 실제 DOM id (라이트박스 포함) */
  const MODAL_IDS = {
    invite: 'inviteModal',
    admin: 'adminModal',
    share: 'shareModal',
    shareView: 'shareView',
    lightbox: 'lightbox'
  };
  const modalShow = {};   // name → 화면에 보이게만 하는 함수 (내용 초기화 X)
  const modalHide = {};   // name → 숨기는 함수

  let current = 'hub';
  let logoClicks = 0;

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
    badge.textContent = days === 0 ? '오늘은 한 생일! 🎂' : 'D-' + days;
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
  function modalStateName() {
    const st = history.state;
    return st && st.hanModal && MODAL_IDS[st.hanModal] ? st.hanModal : '';
  }
  function anyModalOpen() {
    return Object.keys(MODAL_IDS).some((n) => {
      const m = el(MODAL_IDS[n]);
      return m && !m.hidden;
    });
  }
  function syncModalOpen() {
    document.body.classList.toggle('modal-open', anyModalOpen());
  }

  function registerModal(name, showFn, hideFn) {
    if (showFn) modalShow[name] = showFn;
    if (hideFn) modalHide[name] = hideFn;
  }

  function showModal(name) {
    const m = el(MODAL_IDS[name]);
    if (modalShow[name]) modalShow[name]();
    else if (m) m.hidden = false;
    syncModalOpen();
  }
  function hideModal(name) {
    const m = el(MODAL_IDS[name]);
    if (modalHide[name]) modalHide[name]();
    else if (m) m.hidden = true;
    syncModalOpen();
  }
  function hideOtherModals(keep) {
    Object.keys(MODAL_IDS).forEach((n) => {
      if (n === keep) return;
      const m = el(MODAL_IDS[n]);
      if (m && !m.hidden) hideModal(n);
    });
  }
  function hideAllModals() {
    Object.keys(MODAL_IDS).forEach((n) => {
      const m = el(MODAL_IDS[n]);
      if (m && !m.hidden) hideModal(n);
    });
  }

  /* 모달 열기 — 브라우저 뒤로가기 한 번이면 닫히도록 히스토리에 쌓는다 */
  function openModal(name, showFn) {
    if (!MODAL_IDS[name]) return;
    if (history.state == null || history.state.hanView == null) {
      history.replaceState({ hanView: current }, '', urlFor(current));
    }
    if (history.state.hanModal === name) {
      (showFn || showModal)(name);
      return;
    }
    hideOtherModals(name);
    history.pushState({ hanView: current, hanModal: name }, '', '#' + name);
    if (showFn) { showFn(); syncModalOpen(); } else showModal(name);
  }

  /* 모달 닫기 — 히스토리 짝이 있으면 back()으로 (뒤로가기와 같은 경로) */
  function closeModal(name) {
    if (history.state && history.state.hanModal === name) {
      history.back();
      return;
    }
    hideModal(name);
  }

  /* ── 게임 프레임 ─────────────────────────────────────── */
  /* 게임 화면을 떠나면 진행 중인 판을 일시정지해 두고,
     다시 들어오면 「이어서 하기 / 처음부터 다시 시작」을 고르게 한다.
     (홈 · 메뉴 · 브라우저 뒤로가기 어디로 나가도 같다) */
  function syncGame(onGame) {
    const f = el('gameFrame');
    if (!f) return;
    try {
      const g = f.contentWindow;
      if (!g || !g.HD || !g.HD.app) return;
      if (onGame) {
        if (typeof g.HD.app.onEnter === 'function') g.HD.app.onEnter();
      } else if (typeof g.HD.app.onLeave === 'function') {
        g.HD.app.onLeave();
      }
    } catch (e) { /* 무시 */ }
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
    syncGame(id === 'game');
    /* 게임 화면에서는 게임 안 BGM 만, 다른 화면에서는 사이트 BGM 만 재생 */
    const gf = el('gameFrame');
    if (gf && gf.contentWindow) {
      try { gf.contentWindow.postMessage({ hanBgm: id === 'game' ? 'resume' : 'pause' }, '*'); } catch (e) { /* 무시 */ }
    }
    if (window.Bgm && window.Bgm.suppress) window.Bgm.suppress(id === 'game');

    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ── 화면 이동 ───────────────────────────────────────── */
  function go(id, opts) {
    opts = opts || {};
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const modalEntry = !!modalStateName();
    const sameView = id === current;

    if (sameView && !opts.force) {
      /* 같은 화면을 다시 누른 경우 — 주소만 맞추고 새 기록은 쌓지 않음 */
      if (modalEntry || (location.hash.replace('#', '') !== (id === 'hub' ? '' : id) && !(id === 'hub' && !location.hash))) {
        history.replaceState({ hanView: id }, '', urlFor(id));
      }
      hideAllModals();
      render(id, opts);
      return;
    }

    if (opts.replace || modalEntry) history.replaceState({ hanView: id }, '', urlFor(id));
    else history.pushState({ hanView: id }, '', urlFor(id));

    hideAllModals();
    render(id, opts);
  }

  function route() {
    const h = (location.hash || '').replace('#', '');
    if (h === 'admin') { openAdmin(); return; }
    go(VIEWS.indexOf(h) >= 0 ? h : 'hub', { silent: true, replace: true });
  }

  /* 뒤로가기 / 앞으로가기 → 모달·화면 복원 (사이트가 꺼지지 않는다) */
  function onPop(e) {
    const st = e.state || {};
    const want = st.hanModal && MODAL_IDS[st.hanModal] ? st.hanModal : '';
    Object.keys(MODAL_IDS).forEach((n) => {
      if (n === want) return;
      const m = el(MODAL_IDS[n]);
      if (m && !m.hidden) hideModal(n);
    });
    if (want) showModal(want);
    syncModalOpen();
    const view = VIEWS.indexOf(st.hanView) >= 0 ? st.hanView : viewFromHash();
    render(view, { keepScroll: true });
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInvite(force) {
    const seen = sessionStorage.getItem('han0914.invited');
    if (seen && !force) return;
    openModal('invite');
  }
  function closeInvite() {
    closeModal('invite');
  }

  /* ── 관리자 ──────────────────────────────────────────── */
  function paintAdmin() {
    const m = el('adminModal');
    if (!m) return;
    m.hidden = false;
    if (sessionStorage.getItem('han0914.admin') === '1') {
      el('adminLogin').hidden = true;
      el('adminPanel').hidden = false;
      IN.Admin.open();
    } else {
      el('adminLogin').hidden = false;
      el('adminPanel').hidden = true;
      setTimeout(() => el('adminPw').focus(), 80);
    }
  }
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
    sessionStorage.setItem('han0914.admin', '1');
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
    if (window.SKZDB) SKZDB.boot({ room: 'han', store: S, cfg: CFG, onChange: dataChanged });

    setDday();
    V.init();
    IN.Wall.init();
    V.renderAll();

    registerModal('invite',
      () => { el('inviteModal').hidden = false; setTimeout(() => el('inviteEnter').focus(), 60); },
      () => { el('inviteModal').hidden = true; sessionStorage.setItem('han0914.invited', '1'); });
    registerModal('admin', paintAdmin, () => { el('adminModal').hidden = true; });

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

    window.addEventListener('hashchange', () => {
      if (modalStateName()) return;
      const h = (location.hash || '').replace('#', '');
      if (h === 'admin') { openAdmin(); return; }
      const v = VIEWS.indexOf(h) >= 0 ? h : 'hub';
      if (v !== current) { history.replaceState({ hanView: v }, '', urlFor(v)); render(v); }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const top = Object.keys(MODAL_IDS).filter((n) => { const m = el(MODAL_IDS[n]); return m && !m.hidden; }).pop();
      if (!top) return;
      if (top === 'admin') closeAdmin();
      else if (top === 'invite') closeInvite();
      else closeModal(top);
    });

    /* 현재 화면을 히스토리에 심고, 한 번 더 쌓아 두어 뒤로가기 한 번에 사이트가 꺼지지 않게 */
    const start = viewFromHash();
    history.replaceState({ hanView: start }, '', urlFor(start));
    history.pushState({ hanView: start, guard: true }, '', urlFor(start));
    render(start, { keepScroll: true });
    window.addEventListener('popstate', onPop);

    /* ship.page 같은 호스팅이 하단에 띄우는 배지가 게임·버튼을 가리지 않게 */
    layoutBadge();
    setTimeout(layoutBadge, 600);
    setTimeout(layoutBadge, 1600);
    window.addEventListener('resize', layoutBadge);

    setTimeout(() => showInvite(false), 260);
  }

  function layoutBadge() {
    const b = document.querySelector('ship-page-badge');
    if (!b) return;
    const r = b.getBoundingClientRect();
    if (!r.height) return;
    const h = Math.max(0, Math.round(window.innerHeight - r.top));
    document.documentElement.style.setProperty('--badge-h', h + 'px');
    document.body.classList.add('has-badge');
  }

  IN.App = {
    init, go, toast, openAdmin, closeAdmin,
    openModal, closeModal, registerModal, syncModalOpen, hideModal
  };
  document.addEventListener('DOMContentLoaded', init);
})();
