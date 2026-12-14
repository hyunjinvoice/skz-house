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
    renderVisits();
    visitsLoad();
    bugLoad();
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

  /* ── 방문자 수 (관리자 전용 · PIN 3311) ───────────────
     get_visit_stats RPC 를 불러와 전체·오늘 방문자와 방별 현황을 보여 줍니다.
     SQL 을 아직 실행하지 않아 함수가 없으면(404) 오류 대신 "SQL 실행 대기 중"만 표시합니다. */
  const VISIT_ROOMS = { in: 'in', hj: 'hj', cb: 'cb', han: 'han', fx: 'felix', sm: 'seungmin', bc: 'bangchan', lk: 'leeknow' };
  const VS = { state: 'idle', data: null, err: '', at: 0, busy: false };

  function visitApi() {
    const r = CFG.remote || {};
    return { url: String(r.url || '').replace(/\/+$/, ''), key: String(r.key || '') };
  }
  function fmtNum(v) {
    const n = Number(v);
    return (isFinite(n) ? n : 0).toLocaleString('ko-KR');
  }

  function visitsLoad() {
    if (VS.busy) return;
    const api = visitApi();
    if (!api.url || !api.key) { VS.state = 'pending'; renderVisits(); return; }
    VS.busy = true;
    if (VS.state !== 'ok') VS.state = 'loading';
    renderVisits();
    fetch(api.url + '/rest/v1/rpc/get_visit_stats', {
      method: 'POST',
      headers: { apikey: api.key, 'Content-Type': 'application/json' },   /* Bearer 는 붙이지 않습니다 */
      body: JSON.stringify({ p_pin: String(CFG.adminPin || '3311') }),
      cache: 'no-store'
    }).then((res) => res.text().then((txt) => {
      if (!res.ok) {
        /* 아직 함수가 없으면(SQL 실행 전) PostgREST 가 404 PGRST202 를 냅니다 — 오류로 보지 않습니다 */
        if (res.status === 404 || /PGRST202|does not exist|schema cache|Could not find the function/i.test(txt)) {
          VS.state = 'pending'; VS.data = null; VS.err = '';
          return;
        }
        throw new Error('RPC ' + res.status + ' ' + String(txt || '').slice(0, 120));
      }
      let d = null;
      try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = null; }
      if (Array.isArray(d)) d = d[0] || null;
      if (!d || typeof d !== 'object') { VS.state = 'pending'; VS.data = null; return; }
      VS.data = d; VS.state = 'ok'; VS.err = ''; VS.at = Date.now();
    })).catch((err) => {
      VS.state = 'error';
      VS.err = String((err && err.message) || err || '');
      try { console.warn('[HOUSE] 방문 통계를 불러오지 못했어요', VS.err); } catch (e) { /* 무시 */ }
    }).then(() => {
      VS.busy = false;
      renderVisits();
    });
  }

  function visitTimeLabel() {
    const g = VS.data && VS.data.generated_at;
    const m = g ? String(g).match(/T(\d{2}:\d{2})/) : null;
    if (m) return m[1];
    if (!VS.at) return '—';
    const dt = new Date(VS.at);
    return String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
  }

  function renderVisits() {
    const cards = $('#visitCards'), list = $('#visitRooms'), note = $('#visitNote'), btn = $('#visitRefresh');
    if (!cards || !list) return;
    if (btn) btn.disabled = !!VS.busy;
    const ok = VS.state === 'ok' && !!VS.data;
    const d = VS.data || {};
    const tot = d.total || {}, tday = d.today_total || {};

    const card = (label, big, sub) => '<div class="visit-card"><small>' + label + '</small><b>' + big +
      '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>';
    cards.innerHTML =
      card('오늘 순방문자', ok ? fmtNum(tday.uniques) + '명' : '—', ok ? '총 ' + fmtNum(tday.visits) + '회 방문' : '') +
      card('전체 순방문자', ok ? fmtNum(tot.uniques) + '명' : '—', ok ? '총 ' + fmtNum(tot.visits) + '회 방문' : '');

    const map = {};
    (Array.isArray(d.rooms) ? d.rooms : []).forEach((r) => { map[String(r.room)] = r; });
    const rows = [{ id: 'house', name: '하우스 메인', color: '#FFD79A' }].concat(
      CFG.members.map((m) => ({ id: VISIT_ROOMS[m.id] || m.id, name: m.name, color: m.color }))
    );
    const cell = (a, b) => ok ? '<b>' + fmtNum(a) + '</b><small> · ' + fmtNum(b) + '</small>' : '<b>—</b>';
    let html = '<li class="vr-row vr-head"><span>방</span><span>오늘 방문·순</span><span>누적 방문·순</span></li>';
    rows.forEach((r) => {
      const v = map[r.id] || {};
      html += '<li class="vr-row" style="--mc:' + r.color + '">' +
        '<span class="vr-name"><i class="vr-dot"></i>' + r.name + '</span>' +
        '<span class="vr-num">' + cell(v.today_visits, v.today_uniques) + '</span>' +
        '<span class="vr-num">' + cell(v.visits, v.uniques) + '</span>' +
        '</li>';
    });
    list.innerHTML = html;

    if (VS.state === 'pending') {
      note.textContent = 'SQL 실행 대기 중이에요 — 방문 기록용 SQL(skz_house_visits.sql)을 Supabase SQL Editor 에서 한 번 실행하면 숫자가 나타나요.';
    } else if (VS.state === 'error') {
      note.textContent = '방문 통계를 불러오지 못했어요. 잠시 뒤 새로고침을 눌러 주세요.' +
        (VS.err ? ' (' + VS.err.slice(0, 70) + ')' : '');
    } else if (!ok) {
      note.textContent = '방문 통계를 불러오는 중이에요…';
    } else {
      note.textContent = '집계 시각 ' + visitTimeLabel() + ' (한국 시간) · 방문=열린 횟수, 순=중복 제외한 사람 수. 새로고침을 누르면 지금 숫자로 다시 읽어요.';
    }
  }

  const visitBtn = $('#visitRefresh');
  if (visitBtn) visitBtn.addEventListener('click', () => visitsLoad());

  /* ── 오류 신고함 (🐛 · 관리자 전용 · PIN 3311) ─────────
     방문자가 '🐛 오류 신고'로 보낸 글을 get_bug_reports RPC 로 읽어 옵니다.
     SQL 을 아직 실행하지 않아 함수가 없으면(404) 방문자 수처럼 "SQL 실행 대기 중"만 보여 줍니다. */
  const BUG = { state: 'idle', data: null, err: '', busy: false };
  const BUG_ROOMS = {
    house: '하우스 메인', in: '정인', hj: '현진', cb: '창빈', han: '한',
    felix: '필릭스', seungmin: '승민', bangchan: '방찬', leeknow: '리노', games: '미니게임방'
  };
  const BUG_CATS = { ui: '화면·버튼', media: '사진·소리', text: '오타·번역', etc: '기타' };
  const BUG_CAT_FULL = { ui: '화면·버튼 오류', media: '사진·소리 안 나옴', text: '오타·번역', etc: '기타' };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function bugRpc(fn, body) {
    const api = visitApi();
    if (!api.url || !api.key) return Promise.reject(new Error('no-config'));
    return fetch(api.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: api.key, 'Content-Type': 'application/json' },   /* Bearer 는 붙이지 않습니다 */
      body: JSON.stringify(body),
      cache: 'no-store'
    }).then((res) => res.text().then((txt) => {
      if (!res.ok) {
        if (res.status === 404 || /PGRST202|does not exist|schema cache|Could not find the function/i.test(txt)) {
          const e = new Error('pending'); e.kind = 'pending'; throw e;
        }
        throw new Error('RPC ' + res.status + ' ' + String(txt || '').slice(0, 120));
      }
      let d = null;
      try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = null; }
      return d;
    }));
  }

  function bugLoad() {
    if (BUG.busy) return;
    const api = visitApi();
    if (!api.url || !api.key) { BUG.state = 'pending'; renderBugs(); return; }
    BUG.busy = true;
    if (BUG.state !== 'ok') BUG.state = 'loading';
    renderBugs();
    bugRpc('get_bug_reports', { p_pin: String(CFG.adminPin || '3311') })
      .then((d) => {
        if (!d || typeof d !== 'object') { BUG.state = 'pending'; BUG.data = null; return; }
        BUG.data = d; BUG.state = 'ok'; BUG.err = '';
      })
      .catch((err) => {
        if (err && err.kind === 'pending') { BUG.state = 'pending'; BUG.data = null; BUG.err = ''; return; }
        BUG.state = 'error';
        BUG.err = String((err && err.message) || err || '');
        try { console.warn('[HOUSE] 오류 신고함을 불러오지 못했어요', BUG.err); } catch (e) { /* 무시 */ }
      })
      .then(() => { BUG.busy = false; renderBugs(); });
  }

  function bugDate(s) {
    const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    return m ? m[2] + '-' + m[3] + ' ' + m[4] + ':' + m[5] : '';
  }

  function renderBugs() {
    const cards = $('#bugCards'), list = $('#bugList'), note = $('#bugNote'), btn = $('#bugRefresh');
    if (!cards || !list) return;
    if (btn) btn.disabled = !!BUG.busy;
    const ok = BUG.state === 'ok' && !!BUG.data;
    const d = BUG.data || {};
    const reports = Array.isArray(d.reports) ? d.reports : [];

    const card = (label, big, sub) => '<div class="visit-card"><small>' + label + '</small><b>' + big +
      '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div>';
    cards.innerHTML =
      card('미해결', ok ? (Number(d.open_count) || 0) + '건' : '—', ok ? '고칠 것을 기다려요' : '') +
      card('전체 신고', ok ? (Number(d.total) || 0) + '건' : '—', ok ? '해결 ' + (Number(d.resolved_count) || 0) + '건' : '');

    if (!ok) {
      list.innerHTML = '';
    } else if (!reports.length) {
      list.innerHTML = '<li class="bug-empty">아직 들어온 신고가 없어요 🌱</li>';
    } else {
      list.innerHTML = reports.map((r) => {
        const cat = BUG_CATS[r.category] || BUG_CATS.etc;
        const room = BUG_ROOMS[r.room] || r.room;
        const open = r.status !== 'resolved';
        const url = String(r.page_url || '');
        let path = url;
        try { const u = new URL(url); path = u.pathname + (u.hash || ''); } catch (e) { /* 그대로 */ }
        return '<li class="bug-row' + (open ? '' : ' resolved') + '" data-id="' + esc(r.id) + '">' +
          '<div class="bug-top">' +
            '<span class="bug-room">' + esc(room) + '</span>' +
            '<span class="bug-cat">' + esc(cat) + '</span>' +
            '<span class="bug-date">' + esc(bugDate(r.created_kst || r.created_at)) + '</span>' +
          '</div>' +
          '<p class="bug-msg">' + esc(r.message) + '</p>' +
          '<div class="bug-foot">' +
            (url ? '<a class="bug-link" href="' + esc(url) + '" target="_blank" rel="noopener" title="' + esc(url) + '">🔗 ' + esc(path) + '</a>' : '') +
            '<button class="btn soft" type="button" data-bug-act="toggle" data-id="' + esc(r.id) + '" data-status="' + (open ? 'resolved' : 'open') + '">' +
              (open ? '✅ 해결 완료' : '↩️ 다시 열기') + '</button>' +
            '<button class="btn soft bug-del" type="button" data-bug-act="del" data-id="' + esc(r.id) + '">🗑️ 삭제</button>' +
          '</div>' +
        '</li>';
      }).join('');
    }

    const at = String(d.generated_at || '').match(/T(\d{2}:\d{2})/);
    if (BUG.state === 'pending') {
      note.textContent = 'SQL 파일(downloads/skz_house_bug_reports.sql)을 Supabase SQL Editor에서 실행하면 들어온 신고를 볼 수 있어요.';
    } else if (BUG.state === 'error') {
      note.textContent = '신고함을 불러오지 못했어요. 잠시 뒤 새로고침을 눌러 주세요.' +
        (BUG.err ? ' (' + BUG.err.slice(0, 70) + ')' : '');
    } else if (!ok) {
      note.textContent = '신고함을 불러오는 중이에요…';
    } else {
      note.textContent = '최근 200건까지 보여요 · 불러온 시각 ' + (at ? at[1] : '—') + ' (한국 시간). ' +
        '해결 완료를 누르면 신고함에서 흐리게 바뀌고, 삭제는 되돌릴 수 없어요.';
    }
  }

  function bugSetStatus(id, status) {
    if (BUG.busy) return;
    BUG.busy = true; renderBugs();
    bugRpc('update_bug_report_status', { p_pin: String(CFG.adminPin || '3311'), p_id: Number(id), p_status: status })
      .then((d) => {
        if (!d || d.ok === false) throw new Error('not found');
        if (BUG.data && Array.isArray(BUG.data.reports)) {
          const r = BUG.data.reports.filter((x) => String(x.id) === String(id))[0];
          if (r) r.status = status;
          const open = BUG.data.reports.filter((x) => x.status === 'open').length;
          BUG.data.open_count = open;
          BUG.data.resolved_count = BUG.data.reports.length - open;
        }
      })
      .catch((err) => {
        try { console.warn('[HOUSE] 신고 상태를 바꾸지 못했어요', (err && err.message) || err); } catch (e) { /* 무시 */ }
        H.toast('상태를 바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.');
      })
      .then(() => { BUG.busy = false; renderBugs(); if (BUG.state === 'ok') bugLoad(); });
  }

  function bugDelete(id) {
    if (BUG.busy) return;
    if (!confirm('이 신고를 삭제할까요? 되돌릴 수 없어요.')) return;
    BUG.busy = true; renderBugs();
    bugRpc('delete_bug_report', { p_pin: String(CFG.adminPin || '3311'), p_id: Number(id) })
      .then((d) => {
        if (!d || d.ok === false) throw new Error('not found');
        if (BUG.data && Array.isArray(BUG.data.reports)) {
          BUG.data.reports = BUG.data.reports.filter((x) => String(x.id) !== String(id));
          const open = BUG.data.reports.filter((x) => x.status === 'open').length;
          BUG.data.open_count = open;
          BUG.data.resolved_count = BUG.data.reports.length - open;
          BUG.data.total = BUG.data.reports.length;
        }
      })
      .catch((err) => {
        try { console.warn('[HOUSE] 신고를 삭제하지 못했어요', (err && err.message) || err); } catch (e) { /* 무시 */ }
        H.toast('신고를 삭제하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
      })
      .then(() => { BUG.busy = false; renderBugs(); if (BUG.state === 'ok') bugLoad(); });
  }

  const bugList = $('#bugList');
  if (bugList) {
    bugList.addEventListener('click', (e) => {
      const b = e.target.closest('[data-bug-act]');
      if (!b) return;
      const id = b.dataset.id;
      if (b.dataset.bugAct === 'toggle') bugSetStatus(id, b.dataset.status === 'resolved' ? 'resolved' : 'open');
      else if (b.dataset.bugAct === 'del') bugDelete(id);
    });
  }
  const bugBtn = $('#bugRefresh');
  if (bugBtn) bugBtn.addEventListener('click', () => bugLoad());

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
