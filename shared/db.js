/* ==========================================================================
   SKZ HOUSE · 공유 저장소 연결 (Supabase) — 7개 방 공용
   --------------------------------------------------------------------------
   정인(in_) · 창빈(cb_) · 한(han_) · 필릭스(fx_) · 승민(sm_) · 방찬(bc_) · 리노(lk_)
   방마다 테이블 이름만 다르고 모양은 같아서 이 파일 하나로 모두 연결합니다.
   (현진 방은 자체 코드 `hj/js/store.js` 를 씁니다 — 이 파일은 건드리지 않습니다.)

   ■ 하는 일
     · 방이 열리면 Supabase REST 로 메뉴·게시글·방명록·자랑존·나눔존을 읽어
       지금까지 쓰던 localStorage 캐시 모양 그대로 채워 넣습니다.
       → 화면 코드(views/wall/zone/admin)는 한 줄도 바꾸지 않고 그대로 동작합니다.
     · 방문자가 쓰는 글(방명록·자랑존·하트·나눔 등록/마감)은 RPC 로 서버에 저장하고,
       저장이 끝나면 캐시를 다시 읽어 화면을 새로 그립니다. (다른 사람 글도 보임)
     · 관리자 저장(메뉴 글씨·게시글·방명록/자랑존 삭제·나눔 승인)도 RPC 로 서버에 반영합니다.
     · 서버에 연결하지 못하면 지금처럼 localStorage 에만 저장하는 모드로 조용히 돌아갑니다.

   ■ 사진
     Storage 버킷이 없어서 사진은 data URL 로 DB 에 넣습니다(축소해서).
     받은 사진은 이 브라우저 IndexedDB 에 넣고 `idb://…` 로 캐시에 적어
     localStorage 가 무거워지지 않게 합니다. (기존 화면의 idb:// 처리 그대로)

   ■ 열쇠 (보안)
     · sb_publishable_… 키는 apikey 헤더만으로 인증됩니다.
       Authorization: Bearer 를 같이 보내면 401 이 나므로 생략합니다.
   ========================================================================== */
(function () {
  'use strict';

  var ROOM_TABLE = { in: 'in', cb: 'cb', han: 'han', felix: 'fx', seungmin: 'sm', bangchan: 'bc', leeknow: 'lk' };
  var ROOM_NS = { in: 'IN', cb: 'IN', han: 'IN', felix: 'IN', seungmin: 'IN', bangchan: 'IN', leeknow: 'LK' };
  var ROOM_NAME = { in: '정인', cb: '창빈', han: '한', felix: '필릭스', seungmin: '승민', bangchan: '방찬', leeknow: '리노' };
  var ZONE_ROOMS = { in: 1, leeknow: 1 };            /* 자랑존 테이블이 있는 방 */
  var ZONE_TABLE_ROOMS = { in: 1 };                  /* 실제로 DB 에 <t>_zone 이 만들어진 방 */
  var GUEST_LIMIT = 200;
  var SHARE_LIMIT = 200;
  var ZONE_LIMIT = 80;
  var POLL_MS = 45000;                              /* 다른 사람 글을 45초마다 다시 확인 */
  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  var R = {
    room: '', t: '', ns: 'IN', name: '',
    mode: 'local',            /* 'supabase' | 'local' */
    cfg: null, store: null, orig: null, onChange: null,
    url: '', key: '',
    caps: {},                 /* 추가 SQL(extras) 로 켜지는 기능들 */
    dbViews: {},              /* 서버에 저장된 site_config.views 원본(화면에 안 보이는 __empty 포함) */
    started: false, loading: null, lastSnap: '', pollTimer: 0, busy: 0, imgMap: {}, imgMapKey: '',
    lastError: '',
    pending: {},              /* 지금 이 브라우저가 서버에 저장 중인 섹션 (읽기가 덮어쓰지 않게) */
    pendingEmpty: {},         /* 저장 중인 섹션의 “전부 지움” 의도 */
    touch: {},                /* 섹션별 마지막 로컬 수정 순번 — 이보다 옛 읽기는 그 섹션을 못 건드림 */
    dirty: {},                /* 서버 저장에 실패한 섹션 — 다시 저장할 때까지 로컬 목록을 지키게 */
    touchSeq: 0,              /* 가장 최근 읽기 번호 — 더 새로운 읽기가 있으면 옛 결과는 버립니다 */
    cfgQueue: null            /* site_config 저장을 한 줄로 세우는 큐 */
  };

  /* ── 작은 도구들 ──────────────────────────────────────── */
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }
  function nowIso() { return new Date().toISOString(); }
  function on() { return R.mode === 'supabase'; }
  function api() { return R.store; }
  function keys() { return (R.cfg && R.cfg.KEYS) || {}; }
  function pw() { return String((R.cfg && R.cfg.ADMIN_PASSWORD) || ''); }
  function adminNow() {
    try {
      var k = keys().content || '';
      var p = k.split('.')[0] + '.';
      return sessionStorage.getItem(p + 'admin') === '1';
    } catch (e) { return false; }
  }
  function toast(msg) {
    try {
      var ns = window[R.ns];
      if (ns && ns.App && ns.App.toast) { ns.App.toast(msg); return; }
    } catch (e) { /* 무시 */ }
    console.warn('[SKZDB]', msg);
  }
  function warn(msg, err) { if (err) console.warn('[SKZDB] ' + msg, err); else console.warn('[SKZDB] ' + msg); }
  function read(key, def) { try { return api().read(key, def); } catch (e) { return def; } }
  function write(key, val) { try { return api().write(key, val); } catch (e) { return false; } }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return o; } }

  /* ── 섹션 저장 잠금 ─────────────────────────────────────
     관리자가 갤러리에 사진을 여러 장 올리면 서버 저장에 몇 초가 걸립니다.
     그 사이 다른 섹션을 지우면 그 삭제가 먼저 끝나고 `refresh` 가 돌아,
     아직 서버에 다 올라가지 않은 갤러리 목록을 서버 값으로 덮어써 버렸습니다.
     → 저장 중인 섹션은 읽기(loadAll)가 건드리지 않도록 표시해 둡니다. */
  function pendInc(sec) { R.pending[sec] = (R.pending[sec] || 0) + 1; }
  function pendDec(sec) {
    var n = (R.pending[sec] || 0) - 1;
    if (n > 0) { R.pending[sec] = n; return; }
    delete R.pending[sec];
    delete R.pendingEmpty[sec];
  }
  function isPending(sec) { return (R.pending[sec] || 0) > 0; }
  /* 관리자가 이 섹션을 마지막으로 고친 순번 (읽기 시작 시점과 비교해 덮어쓰기를 막습니다) */
  function touchSection(sec) { R.touchSeq += 1; R.touch[sec] = R.touchSeq; return R.touchSeq; }

  /* 메뉴 글씨·빈 목록 표식(site_config) 저장은 큐에 세워 하나씩 보냅니다.
     두 섹션을 연달아 고칠 때 서로의 views 를 덮어쓰지 않게 하려는 것. */
  function queueCfg(job) {
    var prev = R.cfgQueue || Promise.resolve();
    var next = prev.then(job, job);
    R.cfgQueue = next.catch(function () { });
    return next;
  }

  function detectRoom() {
    var m = location.pathname.match(/\/(in|cb|han|felix|seungmin|bangchan|leeknow)\/?$/);
    if (m) return m[1];
    try {
      var s = document.querySelector('script[data-page]');
      var p = s ? String(s.getAttribute('data-page')).replace(/\/$/, '') : '';
      return p && ROOM_TABLE[p] ? p : '';
    } catch (e) { return ''; }
  }

  /* ── Supabase REST / RPC ──────────────────────────────── */
  function headers(extra) {
    var h = { apikey: R.key, 'Content-Type': 'application/json' };
    /* 옛 anon JWT(eyJ…)는 Authorization 도 함께 보내야 합니다. sb_publishable_… 는 apikey 만. */
    if (/^eyJ/.test(R.key)) h.Authorization = 'Bearer ' + R.key;
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }
  function rest(path, opts) {
    var o = Object.assign({ headers: headers() }, opts || {});
    return fetch(R.url.replace(/\/$/, '') + '/rest/v1/' + path, o).then(function (res) {
      if (!res.ok) {
        return res.text().then(function (t) { throw new Error('REST ' + res.status + ' ' + String(t).slice(0, 160)); });
      }
      if (res.status === 204) return null;
      return res.json();
    });
  }
  function rpc(fn, args) {
    return fetch(R.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(args || {})
    }).then(function (res) {
      return res.text().then(function (txt) {
        if (!res.ok) throw new Error('RPC ' + fn + ' ' + res.status + ' ' + String(txt).slice(0, 160));
        try { return txt ? JSON.parse(txt) : null; } catch (e) { return null; }
      });
    });
  }

  /* ── 기기 / 열쇠 ──────────────────────────────────────── */
  function device() {
    try { return api().deviceId(); } catch (e) { return ''; }
  }
  function ownerKey() { return 'skzdb.owner.' + R.t; }
  function ownerToken() {
    try {
      var v = localStorage.getItem(ownerKey());
      if (!v) { v = uid(); localStorage.setItem(ownerKey(), v); }
      return v;
    } catch (e) { return ''; }
  }

  /* ── 사진 다루기 ──────────────────────────────────────── */
  /* 문자열 해시 (같은 사진을 여러 번 IndexedDB 에 넣지 않으려고) */
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return s.length.toString(36) + '-' + h.toString(36);
  }
  function loadImgMap() {
    if (R.imgMapKey || !R.store) return;
    R.imgMapKey = 'skzdb.imgmap.' + R.t;
    try { R.imgMap = JSON.parse(localStorage.getItem(R.imgMapKey) || '{}') || {}; } catch (e) { R.imgMap = {}; }
  }
  function saveImgMap() {
    try {
      var ids = Object.keys(R.imgMap);
      if (ids.length > 2000) { var cut = {}; ids.slice(-2000).forEach(function (k) { cut[k] = R.imgMap[k]; }); R.imgMap = cut; }
      localStorage.setItem(R.imgMapKey, JSON.stringify(R.imgMap));
    } catch (e) { /* 무시 */ }
  }
  /* 서버에서 온 data URL 사진 → 이 브라우저 IndexedDB 로 옮기고 idb:// 로 적는다 */
  function localize(src) {
    if (!src || typeof src !== 'string') return Promise.resolve('');
    if (!/^data:image\//i.test(src)) return Promise.resolve(src);
    loadImgMap();
    var key = hashStr(src);
    var known = R.imgMap[key];
    if (known) {
      return api().Media.get(known).then(function (url) { return url ? 'idb://' + known : null; })
        .then(function (v) { return v || putLocal(src, key); })
        .catch(function () { return putLocal(src, key); });
    }
    return putLocal(src, key);
  }
  function putLocal(src, key) {
    return api().Media.put(src, 'db').then(function (id) {
      R.imgMap[key] = id; saveImgMap();
      return 'idb://' + id;
    }).catch(function () { return src; });   /* IndexedDB 를 못 쓰면 원래 값 그대로 */
  }
  /* 이 브라우저의 idb:// 사진 → 서버로 보낼 data URL (DB 모드는 크기를 줄여서) */
  function toDbImage(src, maxSide, quality) {
    if (!src || typeof src !== 'string') return Promise.resolve('');
    var q = quality || 0.72;
    if (!/^idb:\/\//.test(src) && !/^data:image\//i.test(src)) return Promise.resolve(src);   /* http(s)·assets 경로 */
    var ready = /^idb:\/\//.test(src) ? api().Media.get(src.slice(6)).then(function (d) { return d || ''; }) : Promise.resolve(src);
    return ready.then(function (dataUrl) {
      if (!dataUrl) return '';
      return shrink(dataUrl, maxSide || 900, q);
    }).catch(function () { return ''; });
  }
  function shrink(dataUrl, maxSide, q) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        try {
          var k = Math.min(1, maxSide / Math.max(im.width, im.height));
          if (k >= 1 && dataUrl.length <= 300 * 1024) return ok(dataUrl);   /* 이미 충분히 작다 */
          var c = document.createElement('canvas');
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', q));
        } catch (e) { ok(dataUrl); }
      };
      im.onerror = function () { ok(dataUrl); };
      im.src = dataUrl;
    });
  }

  /* ── DB 행 ↔ 캐시 모양 ────────────────────────────────── */
  function guestFrom(r) {
    return { id: r.id, name: r.name || '', text: r.body || '', createdAt: r.created_at };
  }
  function zoneFrom(r, likes) {
    return {
      id: r.id, nick: r.nick || '', comment: r.comment || '',
      pw: r.pw_hash || '', img: r.image_url || '', thumb: r.thumb_url || '',
      createdAt: r.created_at, hidden: !!r.hidden, likes: likes || 0
    };
  }
  function shareFrom(r) {
    return {
      id: r.id, nick: r.nick || '', title: r.title || '', give: r.give || '', body: r.body || '',
      photos: Array.isArray(r.photos) ? r.photos : [],
      contact: r.contact && typeof r.contact === 'object' ? r.contact : {},
      password: r.pw_hash || '', status: r.status || 'approved',
      createdAt: r.created_at, sample: false
    };
  }
  function postFrom(r) {
    return {
      id: r.id, title: r.title || '', src: r.src || '', file: r.file || '',
      desc: r.desc_text || '', note: r.note || '',
      youtubeId: r.youtube_id || '', search: r.search_url || ''
    };
  }
  function postTo(p, i) {
    return {
      ord: i,
      title: p.title || '',
      src: p.src || p.img || '',
      file: p.file || '',
      desc_text: p.desc || p.desc_text || '',
      note: p.note || '',
      youtube_id: p.youtubeId || p.youtube || '',
      search_url: p.search || p.search_url || ''
    };
  }

  /* ── 읽기 ─────────────────────────────────────────────── */
  function loadAll(opts) {
    opts = opts || {};
    var seq = ++R.touchSeq;
    /* 이 읽기를 시작한 순간보다 나중에 관리자가 고친 섹션은 서버 값이 아직 옛것일 수 있으니 보호합니다 */
    var touchAtStart = Object.assign({}, R.touch);
    var t = R.t, hasZone = !!ZONE_TABLE_ROOMS[R.room];
    var jobs = [
      rest(t + '_site_config?id=eq.1&select=menu,views'),
      rest(t + '_posts?select=id,section,ord,title,src,file,desc_text,note,youtube_id,search_url&order=section.asc,ord.asc'),
      rest(t + '_guestbook?select=id,name,body,created_at&order=created_at.desc&limit=' + GUEST_LIMIT),
      rest(t + '_share?select=id,nick,title,give,body,contact,photos,pw_hash,status,created_at&order=created_at.desc&limit=' + SHARE_LIMIT)
    ];
    if (hasZone) {
      jobs.push(rest(t + '_zone?select=id,nick,comment,pw_hash,image_url,thumb_url,hidden,created_at&order=created_at.desc&limit=' + ZONE_LIMIT));
      jobs.push(rest(t + '_zone_likes?select=zone_id'));
      jobs.push(rest(t + '_zone_likes?select=zone_id&device_id=eq.' + encodeURIComponent(device())));
    }
    return Promise.all(jobs).then(function (out) {
      var cfgRows = out[0] || [], postRows = out[1] || [], guestRows = out[2] || [], shareRows = out[3] || [];
      var zoneRows = hasZone ? (out[4] || []) : [];
      var likeRows = hasZone ? (out[5] || []) : [];
      var myLikeRows = hasZone ? (out[6] || []) : [];

      /* 메뉴 · 화면 제목 (비어 있으면 기본 콘텐츠를 그대로 씁니다) */
      var cfgRow = cfgRows[0] || null;
      var sections = ['gallery', 'cams', 'playlist', 'perksPhone', 'perksTablet'];
      var bySec = {};      postRows.forEach(function (r) {
        var s = r.section;
        if (sections.indexOf(s) < 0) return;
        if (!bySec[s]) bySec[s] = [];
        bySec[s].push(r);
      });
      var imgJobs = [];
      var content = clone(read(keys().content, {}) || {});
      if (cfgRow && cfgRow.menu && Object.keys(cfgRow.menu).length) content.menu = cfgRow.menu; else delete content.menu;
      /* views 안의 __empty 는 “관리자가 전부 지운 섹션” 표식이라 화면에는 넘기지 않습니다 */
      var dbViews = (cfgRow && cfgRow.views && typeof cfgRow.views === 'object') ? clone(cfgRow.views) : {};
      /* 저장 중인 섹션의 “전부 지움” 표식은 이 브라우저의 의도를 그대로 유지합니다.
         (안 그러면 저장이 끝나기 전에 읽은 옛 views 가 표식을 지워 예시 글이 되살아나요) */
      Object.keys(R.pendingEmpty).forEach(function (sec) {
        if (R.pendingEmpty[sec]) {
          if (!dbViews.__empty || typeof dbViews.__empty !== 'object') dbViews.__empty = {};
          dbViews.__empty[sec] = true;
        } else if (dbViews.__empty && typeof dbViews.__empty === 'object') {
          delete dbViews.__empty[sec];
          if (!Object.keys(dbViews.__empty).length) delete dbViews.__empty;
        }
      });
      R.dbViews = dbViews;
      var emptySec = (dbViews.__empty && typeof dbViews.__empty === 'object') ? dbViews.__empty : {};
      if (cfgRow && cfgRow.views && Object.keys(cfgRow.views).length) {
        var viewForScreen = clone(cfgRow.views);
        delete viewForScreen.__empty;
        if (Object.keys(viewForScreen).length) content.views = viewForScreen; else delete content.views;
      } else {
        delete content.views;
      }
      content.posts = content.posts || {};
      sections.forEach(function (sec) {
        /* 이 섹션을 지금 서버에 저장하는 중이거나, 이 읽기가 시작된 뒤에 관리자가 고쳤거나,
           저장에 실패해 아직 못 올린 목록이면 로컬 목록을 그대로 둡니다
           (방금 올린 사진이 옛 서버 값에 지워지지 않게) */
        if (isPending(sec) || R.dirty[sec] || (touchAtStart[sec] || 0) !== (R.touch[sec] || 0)) return;
        var rows = bySec[sec] || [];
        if (!rows.length) {
          /* 서버에 이 섹션 글이 0줄일 때
             · 관리자가 직접 전부 지운 섹션(__empty) → 빈 배열로 두어 예시가 되살아나지 않게
             · 한 번도 저장한 적 없는 섹션 → 기본(예시) 콘텐츠 유지 */
          if (emptySec[sec]) content.posts[sec] = [];
          else delete content.posts[sec];
          return;
        }
        content.posts[sec] = rows.map(postFrom);
        content.posts[sec].forEach(function (p, i) {
          var src = rows[i].src || '';
          var file = rows[i].file || '';
          if (/^data:image\//i.test(src)) { imgJobs.push(localize(src).then(function (v) { p.src = v; })); }
          if (/^data:image\//i.test(file) && file !== src) { imgJobs.push(localize(file).then(function (v) { p.file = v; })); }
        });
      });

      var guests = guestRows.map(guestFrom);
      var shares = shareRows.map(shareFrom);

      shares.forEach(function (s) {
        s.photos.forEach(function (p, i) {
          if (/^data:image\//i.test(p)) imgJobs.push(localize(p).then(function (v) { s.photos[i] = v; }));
        });
      });

      var zoneItems = [], likes = null;
      if (hasZone) {
        var counts = {};
        likeRows.forEach(function (r) { counts[r.zone_id] = (counts[r.zone_id] || 0) + 1; });
        var mine = {};
        myLikeRows.forEach(function (r) { mine[r.zone_id] = true; });
        zoneItems = zoneRows.map(function (r) { return zoneFrom(r, counts[r.id] || 0); });
        zoneItems.forEach(function (z, i) {
          var row = zoneRows[i];
          if (/^data:image\//i.test(row.image_url || '')) imgJobs.push(localize(row.image_url).then(function (v) { z.img = v; }));
          if (/^data:image\//i.test(row.thumb_url || '')) imgJobs.push(localize(row.thumb_url).then(function (v) { z.thumb = v; }));
        });
        likes = { liked: mine, counts: {} };
      }

      return Promise.all(imgJobs).then(function () {
        /* 더 새로운 읽기가 이미 시작됐다면 이(옛) 결과는 버립니다 */
        if (seq !== R.touchSeq) return false;
        var snap = JSON.stringify({ c: content, g: guests, s: shares, z: zoneItems });
        var changed = snap !== R.lastSnap;
        if (opts.force || changed) {
          write(keys().content, content);
          write(keys().guest, guests);
          write(keys().share, shares);
          if (hasZone) { write(keys().zone, zoneItems); if (keys().likes) write(keys().likes, likes); }
          R.lastSnap = snap;
        }
        return changed;
      });
    });
  }

  /* ── 관리자 전용 목록 (추가 SQL 로 켜짐) ──────────────── */
  function loadAdminLists() {
    if (!on() || !adminNow()) return Promise.resolve(false);
    var t = R.t, jobs = [];
    if (R.caps.share_admin) {
      jobs.push(rpc(t + '_admin_share_list', { p_pw: pw() }).then(function (res) {
        var rows = (res && res.shares) || [];
        var cur = read(keys().share, []) || [];
        var keep = cur.filter(function (s) { return s.status !== 'pending'; });
        var pending = rows.filter(function (r) { return r.status === 'pending'; }).map(shareFrom);
        write(keys().share, keep.concat(pending));
      }).catch(function (e) { warn('나눔 대기 목록을 못 불러왔어요', e); }));
    }
    if (R.caps.reports_admin) {
      jobs.push(rpc(t + '_admin_reports', { p_pw: pw() }).then(function (res) {
        var rows = (res && res.reports) || [];
        write(keys().reports, rows.map(function (r) {
          return { id: r.id, type: r.type, targetId: r.target_id, label: r.label || '', reason: r.reason || '', at: r.created_at };
        }));
      }).catch(function (e) { warn('신고 목록을 못 불러왔어요', e); }));
    }
    if (!jobs.length) return Promise.resolve(false);
    return Promise.all(jobs).then(function () { return true; });
  }

  /* 서버가 잠깐 튕길 때(네트워크 오류·일시 429) 한 번은 다시 시도합니다 */
  function loadWithRetry(attempt) {
    return loadAll({ force: true }).catch(function (err) {
      R.lastError = String((err && err.message) || err || '');
      if (attempt < 1) {
        return new Promise(function (ok) { setTimeout(ok, 900); }).then(function () { return loadWithRetry(attempt + 1); });
      }
      throw err;
    });
  }

  /* ── 화면 새로 그리기 ─────────────────────────────────── */
  function fire(kind) {
    if (!R.onChange) return;
    if (R.busy) return;
    R.busy = 1;
    try { R.onChange(kind || 'sync'); } catch (e) { warn('화면을 다시 그리지 못했어요', e); }
    R.busy = 0;
  }
  function refresh(opts) {
    if (!on()) return Promise.resolve(false);
    if (R.loading) return R.loading;
    R.loading = loadAll(opts).then(function (changed) {
      R.loading = null;
      return loadAdminLists().then(function (adm) {
        if (changed || adm || (opts && opts.force)) fire('poll');
        return changed;
      });
    }).catch(function (e) {
      R.loading = null;
      warn('새로고침 실패', e);
      return false;
    });
    return R.loading;
  }

  /* ── 쓰기: 방명록 ─────────────────────────────────────── */
  function guestAdd(name, text) {
    var t = R.t, K = keys();
    var item = {
      id: 'tmp-' + uid().slice(0, 8),
      name: String(name || '').trim().slice(0, 16),
      text: String(text || '').trim().slice(0, 400),
      createdAt: nowIso(), pending: true
    };
    var list = (read(K.guest, []) || []).slice();
    list.unshift(item);
    write(K.guest, list);

    var args = { p_name: item.name, p_body: item.text };
    if (R.caps.guest_edit) args.p_owner = ownerToken();
    rpc(t + '_guestbook_add', args).then(function (row) {
      var next = (read(K.guest, []) || []).filter(function (x) { return x.id !== item.id; });
      if (row && row.id) {
        var saved = guestFrom(row);
        next.unshift(saved);
        try {
          if (window.SKZGB) { SKZGB.remember(saved.id); SKZGB.forget(item.id); }
        } catch (e) { /* 무시 */ }
      }
      write(K.guest, next);
      fire('guest');
    }).catch(function (e) {
      write(K.guest, (read(K.guest, []) || []).filter(function (x) { return x.id !== item.id; }));
      warn('방명록 저장 실패', e);
      toast('방명록을 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
      fire('guest');
    });
    return item;
  }

  function guestUpdate(id, text) {
    if (!R.caps.guest_edit) {
      toast('지금은 서버에 올라간 글을 직접 고칠 수 없어요. 관리자에게 알려 주세요.');
      return Promise.resolve({ ok: false, error: 'unsupported' });
    }
    var clean = String(text || '').trim().slice(0, 200);
    return rpc(R.t + '_guestbook_edit', { p_id: String(id), p_owner: ownerToken(), p_message: clean })
      .then(function (res) {
        if (res && res.ok) {
          var K = keys();
          write(K.guest, (read(K.guest, []) || []).map(function (g) {
            return String(g.id) === String(id) ? Object.assign({}, g, { text: clean }) : g;
          }));
          fire('guest');
          return { ok: true };
        }
        toast('내가 쓴 글이 아니라서 고칠 수 없어요.');
        return res || { ok: false, error: 'server' };
      })
      .catch(function (e) { warn('방명록 수정 실패', e); toast('글을 고치지 못했어요.'); return { ok: false, error: 'network' }; });
  }

  function guestDelete(ids) {
    var t = R.t, K = keys();
    var list = (read(K.guest, []) || []);
    var idList = (Array.isArray(ids) ? ids : [ids]).map(String).filter(function (id) { return UUID_RE.test(id); });
    var admin = adminNow();
    var job;
    if (!idList.length) job = Promise.resolve({ ok: false, error: 'bad_id' });
    else if (admin) job = rpc(t + '_admin_guest_delete', { p_pw: pw(), p_ids: idList });
    else if (R.caps.guest_edit) job = rpc(t + '_guestbook_delete', { p_id: idList[0], p_owner: ownerToken() });
    else {
      toast('이 글을 지우려면 관리자 모드로 들어와 주세요.');
      return { ok: false, error: 'unsupported' };
    }
    if (Array.isArray(ids) && ids.length > 1 && !admin) {
      toast('여러 글을 한 번에 지우려면 관리자 모드로 들어와 주세요.');
      return { ok: false, error: 'unsupported' };
    }
    /* 화면은 먼저 지운 것처럼 */
    write(K.guest, list.filter(function (g) { return idList.indexOf(String(g.id)) < 0; }));
    fire('guest');
    return job.then(function (res) {
      var bad = res && res.ok === false;
      if (bad) { toast('글을 지우지 못했어요.'); refresh({ force: true }); return res; }
      try { if (window.SKZGB && !admin) SKZGB.forget(idList[0]); } catch (e) { /* 무시 */ }
      return { ok: true };
    }).catch(function (e) { warn('방명록 삭제 실패', e); toast('글을 지우지 못했어요.'); refresh({ force: true }); return { ok: false }; });
  }

  /* ── 쓰기: 자랑존 ─────────────────────────────────────── */
  function zoneAdd(entry) {
    if (!ZONE_TABLE_ROOMS[R.room]) return R.orig.Zone.add(entry);
    var t = R.t;
    Promise.all([
      toDbImage(entry.img, 720, 0.72),
      toDbImage(entry.thumb, 300, 0.7)
    ]).then(function (imgs) {
      return rpc(t + '_zone_add', {
        p_nick: String(entry.nick || '').slice(0, 16),
        p_comment: String(entry.comment || '').slice(0, 60),
        p_pw_hash: String(entry.pw || ''),
        p_image_url: imgs[0] || '',
        p_thumb_url: imgs[1] || imgs[0] || ''
      });
    }).then(function () {
      refresh({ force: true });
    }).catch(function (e) {
      warn('자랑존 저장 실패', e);
      toast('자랑존에 올리지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    });
    return entry;
  }

  function zoneUpdate(id, patch) {
    if (!ZONE_TABLE_ROOMS[R.room]) return R.orig.Zone.update(id, patch);
    if (!R.caps.zone_edit) {
      toast('지금은 서버에 올라간 글을 직접 고칠 수 없어요.');
      return { ok: false, error: 'unsupported' };
    }
    var K = keys();
    var item = (read(K.zone, []) || []).find(function (z) { return String(z.id) === String(id); }) || {};
    var comment = patch && patch.comment != null ? String(patch.comment).slice(0, 60) : null;
    if (comment == null) return { ok: false, error: 'unsupported' };
    rpc(R.t + '_zone_comment', { p_id: String(id), p_pw_hash: item.pw || '', p_comment: comment })
      .then(function (okRes) {
        if (okRes === true) { write(K.zone, (read(K.zone, []) || []).map(function (z) { return String(z.id) === String(id) ? Object.assign({}, z, { comment: comment }) : z; })); fire('zone'); }
        else toast('내가 올린 템플릿이 아니라서 고칠 수 없어요.');
      })
      .catch(function (e) { warn('자랑존 수정 실패', e); toast('코멘트를 고치지 못했어요.'); });
    return { ok: true };
  }

  function zoneDelete(id) {
    if (!ZONE_TABLE_ROOMS[R.room]) return R.orig.Zone.del(id);
    if (!UUID_RE.test(String(id))) return R.orig.Zone.del(id);      /* 예시 카드 */
    var K = keys();
    var item = (read(K.zone, []) || []).find(function (z) { return String(z.id) === String(id); }) || {};
    var admin = adminNow();
    var job;
    if (admin) job = rpc(R.t + '_admin_zone_delete', { p_pw: pw(), p_ids: [String(id)] });
    else if (R.caps.zone_edit) job = rpc(R.t + '_zone_remove', { p_id: String(id), p_pw_hash: item.pw || '' });
    else { toast('이 템플릿을 지우려면 관리자 모드로 들어와 주세요.'); return; }
    write(K.zone, (read(K.zone, []) || []).filter(function (z) { return String(z.id) !== String(id); }));
    fire('zone');
    job.then(function (res) {
      if (res === false || (res && res.ok === false)) { toast('템플릿을 지우지 못했어요.'); refresh({ force: true }); }
    }).catch(function (e) { warn('자랑존 삭제 실패', e); toast('템플릿을 지우지 못했어요.'); refresh({ force: true }); });
  }

  function likeToggle(id) {
    if (!ZONE_TABLE_ROOMS[R.room] || !R.store.Likes) return R.orig.Likes.toggle(id);
    if (!UUID_RE.test(String(id))) return R.orig.Likes.toggle(id);   /* 예시 카드 */
    var K = keys();
    if (R.orig.Likes.liked(id)) {
      toast('이미 하트를 눌렀어요 ❤️');
      return true;
    }
    rpc(R.t + '_zone_like', { p_zone: String(id), p_device: device() }).then(function (n) {
      var d = read(K.likes, { liked: {}, counts: {} }) || { liked: {}, counts: {} };
      d.liked = d.liked || {}; d.counts = d.counts || {};
      d.liked[id] = true;
      d.counts[id] = 0;
      if (K.likes) write(K.likes, d);
      if (K.zone) write(K.zone, (read(K.zone, []) || []).map(function (z) {
        return String(z.id) === String(id) ? Object.assign({}, z, { likes: Number(n) || 0 }) : z;
      }));
      fire('zone');
    }).catch(function (e) { warn('하트 실패', e); });
    return true;
  }

  /* ── 쓰기: 나눔존 ─────────────────────────────────────── */
  function shareAdd(item) {
    var t = R.t;
    var photos = Array.isArray(item.photos) ? item.photos.slice(0, 3) : [];
    Promise.all(photos.map(function (p) { return toDbImage(p, 900, 0.72); })).then(function (imgs) {
      return rpc(t + '_share_add', {
        p_nick: String(item.nick || '').slice(0, 16),
        p_title: String(item.title || '').slice(0, 60),
        p_give: String(item.give || '').slice(0, 40),
        p_body: String(item.body || '').slice(0, 400),
        p_contact: item.contact || {},
        p_pw_hash: String(item.password || ''),
        p_photos: imgs.filter(Boolean)
      });
    }).then(function () {
      refresh({ force: true });
    }).catch(function (e) {
      warn('나눔 등록 실패', e);
      toast('나눔 글을 올리지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    });
    return item;
  }

  function shareUpdate(id, patch) {
    var K = keys();
    var item = (read(K.share, []) || []).find(function (s) { return String(s.id) === String(id); }) || {};
    var status = patch && patch.status;
    if (!status) return R.orig.Share.update(id, patch);
    if (!UUID_RE.test(String(id))) return R.orig.Share.update(id, patch);   /* 예시 글 */
    var job;
    if (adminNow()) job = rpc(R.t + '_admin_share_set', { p_pw: pw(), p_id: String(id), p_status: status });
    else if (status === 'closed') job = rpc(R.t + '_share_close', { p_id: String(id), p_pw_hash: String(item.password || '') });
    else { toast('나눔은 등록할 때 정한 비밀번호로만 마감할 수 있어요.'); return; }
    write(K.share, (read(K.share, []) || []).map(function (s) {
      return String(s.id) === String(id) ? Object.assign({}, s, { status: status }) : s;
    }));
    fire('share');
    job.then(function (res) {
      if (res === false) { toast('나눔 상태를 바꾸지 못했어요.'); refresh({ force: true }); }
    }).catch(function (e) { warn('나눔 상태 변경 실패', e); toast('나눔 상태를 바꾸지 못했어요.'); refresh({ force: true }); });
  }

  function shareDelete(id) {
    if (!UUID_RE.test(String(id))) return R.orig.Share.del(id);
    if (!R.caps.share_admin) {
      toast('나눔 글을 지우려면 관리자 모드로 들어와 주세요.');
      return;
    }
    var K = keys();
    write(K.share, (read(K.share, []) || []).filter(function (s) { return String(s.id) !== String(id); }));
    fire('share');
    rpc(R.t + '_admin_share_delete', { p_pw: pw(), p_id: String(id) })
      .then(function (res) { if (res === false) { toast('나눔 글을 지우지 못했어요.'); refresh({ force: true }); } })
      .catch(function (e) { warn('나눔 삭제 실패', e); toast('나눔 글을 지우지 못했어요.'); refresh({ force: true }); });
  }

  /* ── 쓰기: 신고 ───────────────────────────────────────── */
  function reportAdd(r) {
    if (!R.caps.report || !r || !UUID_RE.test(String(r.targetId || ''))) return R.orig.Reports.add(r);
    rpc(R.t + '_report_add', {
      p_type: String(r.type || 'wall'), p_target: String(r.targetId),
      p_label: String(r.label || '').slice(0, 120), p_reason: String(r.reason || '').slice(0, 120)
    }).then(function () { loadAdminLists().then(function (x) { if (x) fire('report'); }); })
      .catch(function (e) { warn('신고 접수 실패', e); R.orig.Reports.add(r); });
  }

  /* ── 쓰기: 콘텐츠(관리자) ─────────────────────────────── */
  function saveContent(next) {
    var res = R.orig.saveContent(next);
    if (!on()) return res;
    var c;
    try { c = api().content(); } catch (e) { c = next || {}; }
    var menu = clone((c && c.menu) || {});
    var views = clone((c && c.views) || {});
    queueCfg(function () {
      /* 화면용 views 에는 __empty 표식이 빠져 있으므로, 서버의 표식을 다시 붙여 저장합니다.
         (안 그러면 메뉴 글씨를 한 번 저장할 때마다 “전부 지움” 표식이 지워져 예시가 되살아나요) */
      var v = clone(views);
      var emp = (R.dbViews && R.dbViews.__empty) || null;
      if (emp && typeof emp === 'object' && Object.keys(emp).length) v.__empty = clone(emp);
      else delete v.__empty;
      return rpc(R.t + '_admin_config_save', { p_pw: pw(), p_menu: menu, p_views: v })
        .then(function (okRes) {
          if (okRes !== true) { toast('메뉴 글씨를 서버에 저장하지 못했어요.'); return false; }
          R.dbViews = v;
          return true;
        })
        .catch(function (e) { warn('메뉴 저장 실패', e); toast('메뉴 글씨를 서버에 저장하지 못했어요.'); return false; });
    });
    return res;
  }

  /* 섹션을 전부 지웠다는 표식을 site_config.views.__empty 에 남깁니다.
     이 표식이 있어야 새로고침·폴링 때 예시 게시글이 다시 살아나지 않아요. */
  function saveEmptyFlag(section, isEmpty) {
    if (!on()) return Promise.resolve(false);
    var sec = String(section);
    R.pendingEmpty[sec] = !!isEmpty;          /* 저장이 끝날 때까지 이 의도를 지켜 줍니다 */
    return queueCfg(function () {
      var views = clone(R.dbViews || {});
      var emp = Object.assign({}, (views.__empty && typeof views.__empty === 'object') ? views.__empty : {});
      /* 저장 중인 다른 섹션의 의도까지 함께 담아 한 번에 씁니다 */
      Object.keys(R.pendingEmpty).forEach(function (s) {
        if (R.pendingEmpty[s]) emp[s] = true; else delete emp[s];
      });
      if (isEmpty) emp[sec] = true; else delete emp[sec];
      if (Object.keys(emp).length) views.__empty = emp; else delete views.__empty;
      var menu = {};
      try { menu = (api().content() || {}).menu || {}; } catch (e) { menu = {}; }
      return rpc(R.t + '_admin_config_save', { p_pw: pw(), p_menu: menu, p_views: views })
        .then(function (okRes) {
          if (okRes === true) R.dbViews = views;
          return okRes === true;
        })
        .catch(function (e) { warn('빈 목록 표식을 저장하지 못했어요', e); return false; });
    });
  }

  /* 한 섹션의 게시글 목록을 서버에 통째로 저장합니다.
     저장하는 동안에는 그 섹션을 잠가 두어, 다른 섹션을 지우며 생기는 새로고침이
     아직 다 올라가지 않은 목록을 지우지 못하게 합니다. */
  function setPosts(section, list) {
    var res = R.orig.setPosts(section, list);
    if (!on()) return res;
    var sec = String(section);
    var arr = Array.isArray(list) ? list : [];
    touchSection(sec);
    pendInc(sec);
    R.pendingEmpty[sec] = arr.length === 0;
    delete R.dirty[sec];
    pushPosts(sec, arr, 0).then(function (okRes) {
      if (okRes === true) {
        R.lastSnap = '';
        return saveEmptyFlag(sec, arr.length === 0);
      }
      /* 서버에 못 올렸어요 — 화면 목록은 그대로 두고(dirty) 다시 시도할 수 있게 합니다 */
      R.dirty[sec] = true;
      toast('게시글을 서버에 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
      return false;
    }).then(function () {
      /* 저장이 끝난 뒤에 그 섹션만 서버 값과 다시 맞춥니다 */
      return Promise.resolve(refresh({ force: true })).catch(function () { }).then(function () { pendDec(sec); });
    });
    return res;
  }

  /* 게시글 저장 — 실패하면 더 작게 압축해 한 번 더 시도합니다.
     (사진이 많을 때 한 번에 보내는 양이 커져 서버가 응답하지 못하는 경우가 있어요) */
  function pushPosts(sec, arr, startTier) {
    var tried = 0;
    function attempt(tier) {
      tried += 1;
      return exportPosts(arr, tier).then(function (out) {
        return rpc(R.t + '_admin_post_save', { p_pw: pw(), p_section: sec, p_posts: out.items })
          .then(function (okRes) { return { ok: okRes === true, tier: out.tier }; })
          .catch(function (e) { warn('게시글 저장 실패 (' + Math.round(out.size / 1024) + 'KB)', e); return { ok: false, tier: out.tier }; });
      }, function (e) {
        warn('게시글 사진을 준비하지 못했어요', e);
        return { ok: false, tier: tier };
      }).then(function (r) {
        if (r.ok || tried >= 2 || r.tier >= POST_TIERS.length - 1) return r.ok;
        return attempt(r.tier + 1);
      });
    }
    return attempt(startTier || 0);
  }

  /* 게시글 한 번 보내는 양이 너무 크면 서버가 받지 못합니다(용량 초과·요청 시간 초과).
     사진이 많을 때는 단계적으로 더 작게 다시 압축해 요청을 통과시킵니다. */
  var POST_PAYLOAD_CAP = 1800 * 1024;
  var POST_TIERS = [
    { side: 1200, q: 0.78 },
    { side: 900, q: 0.72 },
    { side: 720, q: 0.65 },
    { side: 560, q: 0.55 },
    { side: 420, q: 0.5 }
  ];

  function exportPosts(arr, tier) {
    var steps = POST_TIERS[tier || 0] || POST_TIERS[POST_TIERS.length - 1];
    return Promise.all(arr.map(function (p, i) {
      var item = postTo(p, i);
      var jobs = [];
      if (/^(idb:\/\/|data:image\/)/i.test(item.src)) {
        jobs.push(toDbImage(item.src, steps.side, steps.q).then(function (v) { item.src = v || ''; }));
      }
      if (/^idb:\/\//i.test(item.file) || (/^data:image\//i.test(item.file) && item.file !== item.src)) {
        jobs.push(toDbImage(item.file, steps.side, steps.q).then(function (v) { item.file = v || ''; }));
      }
      return Promise.all(jobs).then(function () { return item; });
    })).then(function (items) {
      var size = 0;
      try { size = JSON.stringify(items).length; } catch (e) { return { items: items, tier: tier || 0, size: 0 }; }
      var next = (tier || 0) + 1;
      if (size > POST_PAYLOAD_CAP && next < POST_TIERS.length) {
        warn('게시글 사진이 커서 더 작게 압축해 다시 보냅니다 (' + Math.round(size / 1024) + 'KB)');
        return exportPosts(arr, next);
      }
      if (size > POST_PAYLOAD_CAP) warn('게시글 사진이 너무 커요 (' + Math.round(size / 1024) + 'KB)');
      return { items: items, tier: tier || 0, size: size };
    });
  }

  /* ── store 갈아끼우기 ─────────────────────────────────── */
  function patch(store, cfg) {
    if (!store || store.__skzdb) return;
    store.__skzdb = true;
    R.store = store;
    if (cfg) R.cfg = cfg;

    var o = {
      Guest: Object.assign({}, store.Guest),
      Share: Object.assign({}, store.Share),
      Reports: Object.assign({}, store.Reports),
      Zone: store.Zone ? Object.assign({}, store.Zone) : null,
      Likes: store.Likes ? Object.assign({}, store.Likes) : null,
      content: store.content,
      saveContent: store.saveContent,
      setPosts: store.setPosts,
      migrateNicks: store.migrateNicks
    };
    R.orig = o;

    /* ── 방명록 ── */
    store.Guest.add = function (name, text) { return on() ? guestAdd(name, text) : o.Guest.add(name, text); };
    store.Guest.update = function (id, text) {
      if (!on() || !UUID_RE.test(String(id))) return o.Guest.update(id, text);
      return guestUpdate(id, text);
    };
    store.Guest.del = function (id) {
      if (!on()) return o.Guest.del(id);
      return guestDelete([id]);
    };
    store.Guest.delMany = function (ids) {
      if (!on()) return o.Guest.delMany(ids);
      return guestDelete(ids || []);
    };
    store.Guest.clear = function () {
      if (!on()) return o.Guest.clear();
      if (!adminNow()) { toast('방명록을 모두 지우려면 관리자 모드로 들어와 주세요.'); return; }
      var ids = (read(keys().guest, []) || []).map(function (g) { return g.id; });
      return guestDelete(ids);
    };

    /* ── 자랑존 ── */
    if (store.Zone) {
      store.Zone.add = function (entry) { return on() ? zoneAdd(entry) : o.Zone.add(entry); };
      store.Zone.update = function (id, p) { return on() ? zoneUpdate(id, p) : o.Zone.update(id, p); };
      store.Zone.del = function (id) { return on() ? zoneDelete(id) : o.Zone.del(id); };
    }

    /* ── 하트 ── */
    if (store.Likes) {
      store.Likes.toggle = function (id) { return on() ? likeToggle(id) : o.Likes.toggle(id); };
    }

    /* ── 나눔존 ── */
    store.Share.add = function (item) { return on() ? shareAdd(item) : o.Share.add(item); };
    store.Share.update = function (id, p) { return on() ? shareUpdate(id, p) : o.Share.update(id, p); };
    store.Share.del = function (id) { return on() ? shareDelete(id) : o.Share.del(id); };

    /* ── 신고 ── */
    store.Reports.add = function (r) { return on() ? reportAdd(r) : o.Reports.add(r); };

    /* ── 콘텐츠 ── */
    store.saveContent = function (next) { return on() ? saveContent(next) : o.saveContent(next); };
    store.setPosts = function (section, list) { return on() ? setPosts(section, list) : o.setPosts(section, list); };

    /* ── 예시 닉네임 정리: 서버가 기준이므로 서버 모드에서는 건드리지 않음 ── */
    store.migrateNicks = function () { return on() ? [] : o.migrateNicks(); };
  }

  /* 관리자 창을 열 때 대기 목록을 새로 받아 옵니다 */
  function patchAdminOpen() {
    var ns = window[R.ns];
    var adm = ns && ns.Admin;
    if (!adm || !adm.open || adm.__skzdbWrapped) return;
    var origOpen = adm.open;
    adm.open = function () {
      var out = origOpen.apply(this, arguments);
      loadAdminLists().then(function (x) { if (x) fire('admin'); });
      refresh();
      return out;
    };
    adm.__skzdbWrapped = true;
  }

  /* ── 기동 ─────────────────────────────────────────────── */
  function boot(opts) {
    opts = opts || {};
    if (R.started) return R.ready;
    R.started = true;
    if (opts.onChange) R.onChange = opts.onChange;
    if (opts.cfg) R.cfg = opts.cfg;
    if (opts.room) R.room = opts.room;
    if (!R.room) R.room = detectRoom();
    R.t = ROOM_TABLE[R.room] || '';
    R.ns = ROOM_NS[R.room] || 'IN';
    R.name = ROOM_NAME[R.room] || '';
    if (!R.cfg) R.cfg = (window[R.ns] && window[R.ns].CFG) || null;
    if (opts.store && !R.store) R.store = opts.store;
    else if (!R.store && window[R.ns] && window[R.ns].Store) R.store = window[R.ns].Store;
    if (!R.cfg || !R.store) { warn('설정이나 저장소를 찾지 못했어요'); R.ready = Promise.resolve('local'); return R.ready; }

    patch(R.store, R.cfg);
    patchAdminOpen();

    R.url = R.cfg.SUPABASE_URL || '';
    R.key = R.cfg.SUPABASE_ANON_KEY || '';
    if (!R.url || !R.key || !R.t) {
      R.mode = 'local';
      warn('Supabase 설정이 없어 로컬 모드로 실행합니다.');
      R.ready = Promise.resolve('local');
      return R.ready;
    }

    R.ready = rpc(R.t + '_skz_caps', {}).then(function (caps) {
      R.caps = caps && typeof caps === 'object' ? caps : {};
    }).catch(function () { R.caps = {}; }).then(function () {
      return loadWithRetry(0);
    }).then(function () {
      R.mode = 'supabase';
      return loadAdminLists();
    }).then(function () {
      fire('boot');
      startPolling();
      return 'supabase';
    }).catch(function (err) {
      R.mode = 'local';
      R.lastError = String((err && err.message) || err || '');
      warn('공유 서버에 연결하지 못해 이 브라우저에만 저장하는 모드로 실행합니다.', err);
      try { toast('공유 서버에 연결하지 못해 이 브라우저에만 저장되는 모드예요.'); } catch (e) { /* 무시 */ }
      return 'local';
    });
    return R.ready;
  }

  function startPolling() {
    if (R.pollTimer) return;
    R.pollTimer = setInterval(function () {
      if (document.hidden || !on()) return;
      try {
        if (document.querySelector('.gb-edit')) return;                    /* 방명록 수정 중에는 멈춤 */
        var ns = window[R.ns];
        if (ns && ns.App && ns.App.anyModalOpen && ns.App.anyModalOpen()) return;
      } catch (e) { /* 무시 */ }
      refresh();
    }, POLL_MS);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && on()) refresh();
    });
  }

  window.SKZDB = {
    boot: boot,
    patch: patch,
    refresh: refresh,
    adminRefresh: loadAdminLists,
    toast: toast,
    mode: function () { return R.mode; },
    room: function () { return R.room; },
    table: function () { return R.t; },
    caps: function () { return Object.assign({}, R.caps); },
    canEditGuest: function () { return !on() || !!R.caps.guest_edit; },
    canManageShare: function () { return !on() || !!R.caps.share_admin; },
    lastError: function () { return R.lastError || ''; },
    ready: function () { return R.ready || Promise.resolve(R.mode); }
  };
})();
