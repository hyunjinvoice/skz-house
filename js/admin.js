/* ==========================================================================
   하우스 관리자 모드 (비밀번호 3311) — 방별 불 켜기/끄기 · 자동 오픈
   ========================================================================== */
(function () {
  'use strict';
  const CFG = window.HOUSE_CFG;
  const H = window.HOUSE;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const pinModal = $('#pinModal'), panel = $('#adminPanel'), pinForm = $('#pinForm');
  const pinInput = $('#pinInput'), pinError = $('#pinError');

  function openPin() {
    pinModal.hidden = false;
    pinError.hidden = true;
    pinInput.value = '';
    document.body.style.overflow = 'hidden';
    setTimeout(() => pinInput.focus(), 60);
  }
  function closePin() {
    pinModal.hidden = true;
    document.body.style.overflow = '';
  }
  function openPanel() {
    panel.hidden = false;
    document.body.style.overflow = 'hidden';
    renderPanel();
    const first = panel.querySelector('.ar-row button');
    if (first) first.focus();
  }
  function closePanel() {
    panel.hidden = true;
    document.body.style.overflow = '';
  }

  $('#adminBtn').addEventListener('click', () => {
    if (sessionStorage.getItem(CFG.storageKey + '.admin') === '1') openPanel();
    else openPin();
  });

  pinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pinInput.value.trim() === String(CFG.adminPin)) {
      sessionStorage.setItem(CFG.storageKey + '.admin', '1');
      closePin();
      openPanel();
    } else {
      pinError.hidden = false;
      pinInput.value = '';
      pinInput.focus();
      pinModal.querySelector('.modal-card').animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }],
        { duration: 260 }
      );
    }
  });
  $$('[data-close-pin]').forEach((b) => b.addEventListener('click', closePin));
  $$('[data-close-admin]').forEach((b) => b.addEventListener('click', closePanel));
  pinModal.addEventListener('click', (e) => { if (e.target === pinModal) closePin(); });
  panel.addEventListener('click', (e) => { if (e.target === panel) closePanel(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!panel.hidden) closePanel();
    else if (!pinModal.hidden) closePin();
  });

  /* ── 패널 렌더 ─────────────────────────────────────── */
  function renderPanel() {
    const st = H.state;
    const auto = st.mode === 'auto';
    const open = H.openSet();
    const live = !!(H.remote && H.remote.live && H.remote.live());

    const rooms = $('#adminRooms');
    rooms.innerHTML = '';
    CFG.members.forEach((m) => {
      const on = open.indexOf(m.id) > -1;
      const li = document.createElement('li');
      li.className = 'ar-row' + (on ? ' on' : '');
      li.style.setProperty('--mc', m.color);
      li.innerHTML =
        '<span class="ar-dot"></span>' +
        '<span class="ar-name">' + m.name + '</span>' +
        '<span class="ar-date">' + m.date + '</span>' +
        '<span class="ar-live">' + (on ? 'ON' : 'OFF') + '</span>' +
        '<button class="btn soft" type="button" data-toggle="' + m.id + '">' +
        (on ? '끄기' : '켜기') + '</button>';
      li.querySelector('button').addEventListener('click', () => {
        H.toggle(m.id);
      });
      rooms.appendChild(li);
    });

    $('#adminOpenCount').textContent = String(open.length);
    $('#modeManual').checked = !auto;
    $('#modeAuto').checked = auto;
    $('#allowPreview').checked = !!st.allowPreview;

    $$('.admin-btns .btn').forEach((b) => { b.disabled = false; b.style.opacity = 1; });

    $('#adminNote').textContent = auto
      ? '지금은 생일 날짜 자동 오픈 모드예요 — 생일이 지나면 모든 방문자에게 그 방이 열려요. 방을 직접 켜고 끄면 수동 제어로 바뀌어요.'
      : (live
        ? '수동 제어예요. 방을 켜고 끄 때마다 공유 저장소에 저장돼 모든 방문자 화면에 똑같이 보여요(20초 안에 반영).'
        : '공유 저장소에 연결하지 못해 지금은 이 브라우저에만 보여요. 연결되면 자동으로 서버 상태로 바뀌어요.');
    $('#adminLive').textContent = '현재: ' + (auto ? '생일 날짜 자동 오픈' : '관리자 수동 제어') + ' · ' + open.length + '개 켜짐 · ' +
      (live ? '공유 저장소 연결됨' : '공유 저장소 연결 전');
  }

  H.onchange(() => { if (!panel.hidden) renderPanel(); });

  /* ── 컨트롤 ───────────────────────────────────────── */
  $$('.admin-btns .btn').forEach((b) => {
    b.addEventListener('click', () => {
      const act = b.dataset.act;
      if (act === 'all') { H.allOn(); H.toast('여덟 개의 방에 모두 불을 켰어요 ✨'); }
      if (act === 'none') { H.allOff(); H.toast('전부 끄고 비밀의 집으로 돌아갔어요 🌙'); }
      if (act === 'seq') { H.sequence(); H.toast('한 방씩 순서대로 불을 켜는 중이에요 🕯️'); }
      renderPanel();
    });
  });

  $('#modeManual').addEventListener('change', () => { H.setMode('manual'); renderPanel(); });
  $('#modeAuto').addEventListener('change', () => {
    H.setMode('auto');
    renderPanel();
    const n = H.openSet().length;
    H.toast(n ? '생일이 지난 ' + n + '개 방이 모든 방문자에게 열렸어요' : '아직 생일이 오지 않아 전부 비밀의 집이에요');
  });
  $('#allowPreview').addEventListener('change', (e) => { H.setAllowPreview(e.target.checked); renderPanel(); });
})();
