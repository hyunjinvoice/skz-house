/* ==========================================================================
   CHAN'S BACKSTAGE 1003 · 앱 셸 (화면 이동 · 초대장 · 토스트 · 관리자 열기)
   + 브라우저·폰 뒤로가기(history)로 모달 닫기 / 이전 화면 복귀
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, V = IN.Views;
  const el = (id) => document.getElementById(id);
  const VIEWS = ['hub', 'game', 'wall', 'gallery', 'perks', 'cams', 'playlist', 'share'];
  let current = 'hub';
  let gameLoaded = false;
  let logoClicks = 0;
  let navLock = false;

  /* 모달 이름 → 실제 DOM id (라이트박스 포함) */
  const MODAL_IDS = {
    invite: 'inviteModal',
    admin: 'adminModal',
    share: 'shareModal',
    shareView: 'shareView',
    lightbox: 'lightbox'
  };
  const modalShow = {};   /* name → 보이게만 하는 함수 (내용 초기화 X) */
  const modalHide = {};   /* name → 숨기는 함수 */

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
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisYear = new Date(now.getFullYear(), CFG.SITE.birthday.month - 1, CFG.SITE.birthday.day);
    const badge = el('dday');
    if (!badge) return;
    if (today.getTime() === thisYear.getTime()) {
      badge.textContent = '오늘은 찬이 생일! ❤️';
      badge.classList.add('badge-today');
      return;
    }
    if (thisYear < today) {
      const past = Math.round((today - thisYear) / 86400000);
      badge.textContent = 'D+' + past;
      return;
    }
    badge.textContent = 'D-' + Math.round((thisYear - today) / 86400000);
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
  function gameAudio(on) {
    const fr = el('gameIframe');
    if (!fr || !fr.contentWindow) return;
    try { fr.contentWindow.postMessage({ type: on ? 'bc:audio-on' : 'bc:audio-off' }, '*'); } catch (e) {}
  }
  function gameMsg(type) {
    const fr = el('gameIframe');
    if (!fr || !fr.contentWindow) return false;
    try { fr.contentWindow.postMessage({ type }, '*'); return true; } catch (e) { return false; }
  }
  /* 게임 화면을 벗어나면 — 진행 중인 판은 게임이 타이머를 멈추고 보존한다 */
  function gameLeave() { gameMsg('bc:leave'); }
  /* 게임 화면으로 돌아오면 — 하던 판이 있으면 '이어서 / 처음부터' 선택을 띄운다 */
  function gameEnter() { gameMsg('bc:enter'); }
  /* 진행을 버리고 타이틀(처음)로 — 게임 바의 '↻ 다시 시작' */
  function resetGame() {
    if (gameMsg('bc:reset')) return;
    const fr = el('gameIframe');
    if (!fr) return;
    gameLoaded = false;
    fr.removeAttribute('src');
  }
  /* 게임 안에서 홈을 누르면 사이트 허브로 돌아온다 */
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || d.type !== 'bc:go') return;
    if (d.view === 'game') return;
    go(VIEWS.indexOf(d.view) >= 0 ? d.view : 'hub');
  });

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

  /* ── 히스토리 도우미 ─────────────────────────────────── */
  function urlFor(id) {
    return id === 'hub' ? location.pathname + location.search : '#' + id;
  }
  function viewFromHash() {
    const h = (location.hash || '').replace('#', '');
    return VIEWS.indexOf(h) >= 0 ? h : 'hub';
  }
  function openModalNames() {
    return Object.keys(MODAL_IDS).filter((n) => {
      const m = el(MODAL_IDS[n]);
      return m && !m.hidden;
    });
  }
  function syncModalOpen() {
    document.body.classList.toggle('modal-open', openModalNames().length > 0);
  }
  function registerModal(name, showFn, hideFn) {
    if (showFn) modalShow[name] = showFn;
    if (hideFn) modalHide[name] = hideFn;
  }
  function showModal(name) {
    if (modalShow[name]) modalShow[name]();
    else { const m = el(MODAL_IDS[name]); if (m) m.hidden = false; }
    syncModalOpen();
  }
  function hideModal(name) {
    if (modalHide[name]) modalHide[name]();
    else { const m = el(MODAL_IDS[name]); if (m) m.hidden = true; }
    syncModalOpen();
  }

  /* 모달 열기 — 뒤로가기 한 번이면 닫히도록 히스토리에 쌓는다 */
  function openModal(name) {
    if (!MODAL_IDS[name]) return;
    const st = history.state;
    if (st && st.bcView != null) {
      const list = Array.isArray(st.bcModals) ? st.bcModals.slice() : [];
      if (list.indexOf(name) >= 0) { showModal(name); return; }
      history.pushState({ bcView: st.bcView, bcModals: list.concat(name) }, '');
    } else {
      history.replaceState({ bcView: current, bcModals: [] }, '', urlFor(current));
      history.pushState({ bcView: current, bcModals: [name] }, '');
    }
    showModal(name);
  }
  /* 모달 닫기 — 히스토리 짝이 있으면 back()으로 (뒤로가기와 같은 경로) */
  function closeModal(name) {
    if (!MODAL_IDS[name]) return;
    const st = history.state;
    const list = st && Array.isArray(st.bcModals) ? st.bcModals : [];
    if (list.length && list[list.length - 1] === name) {
      if (navLock) return;
      navLock = true;
      history.back();
      setTimeout(() => { navLock = false; }, 400);
      return;
    }
    hideModal(name);
    const rest = openModalNames();
    if (st && st.bcView != null) {
      history.replaceState({ bcView: st.bcView, bcModals: rest }, '');
    }
  }

  /* ── 화면 그리기 ─────────────────────────────────────── */
  function render(id, opts) {
    opts = opts || {};
    if (VIEWS.indexOf(id) < 0) id = 'hub';
    const prev = current;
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

    if (prev === 'game' && id !== 'game') { gameAudio(false); gameLeave(); }
    /* 게임으로 들어가도 배경음악은 그대로 — 방찬 Eternity 한 곡이 계속 흐른다 */
    if (id === 'game') { mountGame(); gameEnter(); gameAudio(true); }
    else if (prev === 'game' && IN.BGM) IN.BGM.resume();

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
    if (id === current && !opts.force) {
      /* 같은 화면을 다시 누른 경우 — 주소만 맞추고 새 기록은 쌓지 않음 */
      if (openModalNames().length || (location.hash.replace('#', '') !== (id === 'hub' ? '' : id) && !(id === 'hub' && !location.hash))) {
        history.replaceState({ bcView: id, bcModals: [] }, '', urlFor(id));
      }
      Object.keys(MODAL_IDS).forEach((n) => { const m = el(MODAL_IDS[n]); if (m && !m.hidden) hideModal(n); });
      render(id, opts);
      return;
    }
    if (!opts.keepHistory) {
      if (opts.replace) history.replaceState({ bcView: id, bcModals: [] }, '', urlFor(id));
      else history.pushState({ bcView: id, bcModals: [] }, '', urlFor(id));
    }
    render(id, opts);
  }

  /* 뒤로가기 / 앞으로가기 → 모달·화면 복원 (사이트가 꺼지지 않는다) */
  function onPop(e) {
    navLock = false;
    const st = e.state || {};
    const want = Array.isArray(st.bcModals) ? st.bcModals : [];
    Object.keys(MODAL_IDS).forEach((n) => {
      const m = el(MODAL_IDS[n]);
      if (m && !m.hidden && want.indexOf(n) < 0) hideModal(n);
    });
    want.forEach((n) => {
      const m = el(MODAL_IDS[n]);
      if (MODAL_IDS[n] && m && m.hidden) showModal(n);
    });
    syncModalOpen();
    const view = VIEWS.indexOf(st.bcView) >= 0 ? st.bcView : viewFromHash();
    render(view, { keepScroll: true });
  }

  /* ── 초대장 ──────────────────────────────────────────── */
  function showInvite(force) {
    const seen = sessionStorage.getItem('cb1003.invited');
    if (seen && !force) return;
    openModal('invite');
  }
  function closeInvite() {
    sessionStorage.setItem('cb1003.invited', '1');
    closeModal('invite');
  }

  /* ── 관리자 ──────────────────────────────────────────── */
  function paintAdmin() {
    const m = el('adminModal');
    if (!m) return;
    m.hidden = false;
    if (sessionStorage.getItem('cb1003.admin') === '1') {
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
    if (!el('adminModal').hidden) return;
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
    sessionStorage.setItem('cb1003.admin', '1');
    el('adminLogin').hidden = true;
    el('adminPanel').hidden = false;
    IN.Admin.open();
  }

  /* ── BGM (방찬 Eternity) ─────────────────────────────── */
  function paintBgm() {
    const b = el('bgmToggle');
    if (!b || !IN.BGM) return;
    const on = IN.BGM.isOn();
    const st = IN.BGM.status();
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    /* 재생 상태를 버튼에 표시 (검수·디버깅에도 씀) */
    b.setAttribute('data-bgm-mode', st.mode);
    b.classList.toggle('is-on', on);
    b.innerHTML = on ? '🎵 BGM · Eternity' : '🔇 BGM 꺼짐';
    b.title = on
      ? (st.mode === 'mini' ? '미니 플레이어로 재생 중 · 눌러서 끄기' : '배경음악 끄기')
      : '배경음악 켜기';
  }
  function bindBgm() {
    const b = el('bgmToggle');
    if (!b || !IN.BGM) return;
    b.addEventListener('click', () => {
      /* 클릭 이벤트 안에서 곧바로 playVideo() 가 불리도록 toggle() 을 그대로 호출한다 */
      const on = IN.BGM.toggle();
      paintBgm();
      if (on && IN.BGM.status().mode === 'mini') toast('유튜브 재생이 막혀 미니 플레이어로 열었어요 🎵');
      else toast(on ? '방찬 Eternity 를 켰어요 🎵' : '배경음악을 껐어요');
    });
    window.addEventListener('bc-bgm-change', paintBgm);
    /* 게임 화면의 🔊 가 알려 오는 소리 on/off 를 BGM 에도 그대로 적용 */
    window.addEventListener('message', (e) => {
      const d = e.data;
      if (!d || d.type !== 'bc:bgm-mute' || !IN.BGM) return;
      if (d.muted) IN.BGM.setMuted(true);
      else IN.BGM.start();
      paintBgm();
    });
    paintBgm();
    /* 첫 터치 한 번에 배경음악 시작 (자동재생 정책 — 이 터치 안에서 playVideo()) */
    const kick = (ev) => {
      document.removeEventListener('pointerdown', kick, true);
      document.removeEventListener('keydown', kick, true);
      if (ev && ev.target && ev.target.closest && ev.target.closest('#bgmToggle')) return; /* 버튼은 click 핸들러가 처리 */
      if (IN.BGM.wantsAuto() && !IN.BGM.isOn()) { IN.BGM.start(); paintBgm(); }
    };
    document.addEventListener('pointerdown', kick, true);
    document.addEventListener('keydown', kick, true);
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
    if (window.SKZDB) SKZDB.boot({ room: 'bangchan', store: S, cfg: CFG, onChange: dataChanged });

    setDday();
    V.init();
    IN.Wall.init();
    V.renderAll();

    registerModal('invite',
      () => { el('inviteModal').hidden = false; setTimeout(() => el('inviteEnter').focus(), 60); },
      () => { el('inviteModal').hidden = true; });
    registerModal('admin', paintAdmin, () => { el('adminModal').hidden = true; });
    if (IN.Views.registerModals) IN.Views.registerModals(registerModal);

    document.querySelectorAll('[data-go]').forEach((b) => {
      if (b.closest('#hubGrid') || b.closest('#menuList') || b.closest('.game-bar')) return;
      b.addEventListener('click', () => go(b.dataset.go));
    });
    document.querySelectorAll('.game-bar [data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
    document.querySelectorAll('.home-btn').forEach((b) => b.addEventListener('click', () => go('hub')));
    el('btnHub').addEventListener('click', () => go('hub'));
    el('cafeBanner').addEventListener('click', () => showInvite(true));
    el('btnFull').addEventListener('click', toggleFull);
    el('btnGameReload').addEventListener('click', () => {
      const fr = el('gameIframe');
      if (fr && fr.contentWindow) { resetGame(); toast('게임을 처음부터 다시 시작할 수 있어요'); }
      else if (fr) { fr.src = 'game/index.html?r=' + Date.now(); gameLoaded = true; toast('게임을 처음부터 다시 불러왔어요'); }
    });

    el('inviteEnter').addEventListener('click', closeInvite);
    el('inviteModal').querySelectorAll('[data-close="invite"]').forEach((b) => b.addEventListener('click', closeInvite));

    el('adminLink').addEventListener('click', (e) => { e.preventDefault(); openAdmin(); });
    el('logo').addEventListener('click', () => { logoClicks += 1; if (logoClicks >= 5) { logoClicks = 0; openAdmin(); } });
    el('adminForm').addEventListener('submit', submitAdmin);
    el('adminModal').querySelectorAll('[data-close="admin"]').forEach((b) => b.addEventListener('click', closeAdmin));

    bindBgm();

    window.addEventListener('hashchange', () => {
      if (openModalNames().length) return;
      const h = (location.hash || '').replace('#', '');
      if (h === 'admin') { openAdmin(); return; }
      const v = VIEWS.indexOf(h) >= 0 ? h : 'hub';
      if (v !== current) {
        history.replaceState({ bcView: v, bcModals: [] }, '', urlFor(v));
        render(v);
      }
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
    const rawHash = (location.hash || '').replace('#', '');
    const start = viewFromHash();
    history.replaceState({ bcView: start, bcModals: [] }, '', urlFor(start));
    history.pushState({ bcView: start, bcModals: [], guard: true }, '', urlFor(start));
    render(start, { keepScroll: true });
    window.addEventListener('popstate', onPop);

    setTimeout(() => {
      if (rawHash === 'admin') openAdmin();
      else showInvite(false);
    }, 260);
  }

  IN.App = {
    init, go, toast, openAdmin, closeAdmin, toggleFull,
    openModal, closeModal, registerModal, showModal, hideModal, syncModalOpen
  };
  document.addEventListener('DOMContentLoaded', init);
})();
