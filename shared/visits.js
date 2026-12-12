/* ==========================================================================
   SKZ 8 HOUSE · 방문 기록 (조용히 한 줄 남기기)
   --------------------------------------------------------------------------
   하우스 메인(`/`)과 8개 방이 모두 이 파일을 불러 씁니다.
   페이지가 열리면 Supabase 의 record_visit 함수를 한 번 호출해
   "이 방을 누가(익명 id) 언제 열었는지"만 남깁니다.

   ■ 화면에는 아무것도 그리지 않습니다 (실패해도 조용히 넘어감).
   ■ 개인정보는 담지 않습니다 — 브라우저가 만든 익명 UUID 하나뿐입니다.
   ■ 읽기는 관리자만: 통계는 PIN(3311)을 아는 get_visit_stats 만 돌려줍니다.
   ■ sb_publishable_… 키는 apikey 헤더만으로 인증됩니다
     (Authorization: Bearer 를 붙이면 401 — shared/db.js 와 같은 규약).

   데이터가 쌓이는 곳: public.house_visits
   SQL 실행 파일: downloads/skz_house_visits.sql (Supabase SQL Editor 에서 한 번 실행)
   ========================================================================== */
(function () {
  'use strict';

  var ROOM_KEYS = ['in', 'hj', 'cb', 'han', 'felix', 'seungmin', 'bangchan', 'leeknow'];
  var RPC = 'record_visit';
  var VISITOR_KEY = 'skz8house.visitor';      /* 이 브라우저의 익명 방문자 id */
  var TAB_KEY = 'skz8house.visit.';           /* 이 탭에서 이미 보낸 방 (중복 방지) */
  var memVisitor = '';                        /* localStorage 를 못 쓸 때 대비 */

  /* ── 어느 방인가 ─────────────────────────────────────── */
  function detectRoom() {
    var path = String((location && location.pathname) || '');
    var m = path.match(/\/(in|hj|cb|han|felix|seungmin|bangchan|leeknow)(?:\/index\.html?)?\/?$/i);
    if (m && ROOM_KEYS.indexOf(m[1].toLowerCase()) > -1) return m[1].toLowerCase();
    return 'house';
  }

  /* ── 어느 Supabase 로 보내나 (각 페이지 설정에서 찾기) ── */
  function endpoint() {
    var url = '', key = '';
    function pick(u, k) {
      if (!url && u) url = String(u);
      if (!key && k) key = String(k);
    }
    try {
      if (window.HOUSE_CFG && window.HOUSE_CFG.remote) {
        pick(window.HOUSE_CFG.remote.url, window.HOUSE_CFG.remote.key);
      }
      if (window.PICK_CONFIG) pick(window.PICK_CONFIG.SUPABASE_URL, window.PICK_CONFIG.SUPABASE_ANON_KEY);   /* 현진 */
      if (window.LK && window.LK.CFG) pick(window.LK.CFG.SUPABASE_URL, window.LK.CFG.SUPABASE_ANON_KEY);     /* 리노 */
      if (window.IN && window.IN.CFG) pick(window.IN.CFG.SUPABASE_URL, window.IN.CFG.SUPABASE_ANON_KEY);     /* 나머지 6개 방 */
    } catch (e) { /* 설정을 못 읽으면 조용히 포기 */ }
    return { url: url.replace(/\/+$/, ''), key: key };
  }

  /* ── 익명 방문자 id (브라우저마다 하나, 바뀌지 않음) ──── */
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* 아래로 */ }
    var b = new Uint8Array(16), i;
    try { crypto.getRandomValues(b); } catch (e) {
      for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    }
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = [];
    for (i = 0; i < 16; i++) h.push((b[i] + 0x100).toString(16).slice(1));
    return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' +
           h.slice(6, 8).join('') + '-' + h.slice(8, 10).join('') + '-' + h.slice(10, 16).join('');
  }
  function visitorId() {
    if (memVisitor) return memVisitor;
    try {
      var v = localStorage.getItem(VISITOR_KEY);
      if (v && /^[0-9a-zA-Z-]{8,64}$/.test(v)) { memVisitor = v; return v; }
      v = uuid();
      localStorage.setItem(VISITOR_KEY, v);
      memVisitor = v;
      return v;
    } catch (e) {
      memVisitor = uuid();          /* 저장은 못 해도 이번 방문은 남깁니다 */
      return memVisitor;
    }
  }

  /* ── 한 번만 보내기 ──────────────────────────────────── */
  function alreadySent(room) {
    try { return sessionStorage.getItem(TAB_KEY + room) === '1'; } catch (e) { return false; }
  }
  function markSent(room) {
    try { sessionStorage.setItem(TAB_KEY + room, '1'); } catch (e) { /* 무시 */ }
  }

  function track() {
    var room = detectRoom();
    var ep = endpoint();
    if (!ep.url || !ep.key) return Promise.resolve('no-config');
    if (alreadySent(room)) return Promise.resolve('cached');
    var vid = visitorId();
    if (!vid) return Promise.resolve('no-id');

    return fetch(ep.url + '/rest/v1/rpc/' + RPC, {
      method: 'POST',
      headers: { apikey: ep.key, 'Content-Type': 'application/json' },   /* Bearer 는 붙이지 않습니다 */
      body: JSON.stringify({ p_room: room, p_visitor_id: vid }),
      cache: 'no-store',
      keepalive: true
    }).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (txt) {
          throw new Error('RPC ' + res.status + ' ' + String(txt || '').slice(0, 120));
        });
      }
      markSent(room);
      return 'ok';
    }).catch(function (err) {
      /* SQL 을 아직 실행하지 않았으면 404 가 납니다 — 정상이므로 조용히 넘어갑니다 */
      try { console.warn('[VISITS] 방문 기록을 남기지 못했어요 (SQL 실행 전이면 정상):', (err && err.message) || err); } catch (e) { /* 무시 */ }
      return 'fail';
    });
  }

  function boot() {
    /* 페이지 첫 그림을 방해하지 않게 살짝 늦게 보냅니다 */
    setTimeout(function () { track(); }, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.SKZVISITS = {
    room: detectRoom,
    visitorId: visitorId,
    track: track,
    endpoint: endpoint
  };
})();
