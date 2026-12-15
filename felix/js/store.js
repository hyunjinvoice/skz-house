/* ==========================================================================
   빵집 정인 0208 · 저장소 (localStorage + IndexedDB) · 콘텐츠 · 백업
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG;
  const P = 'felix0915.';
  const K = CFG.KEYS;

  /* ── 작은 도구들 ─────────────────────────────────────── */
  const U = {
    el: (id) => document.getElementById(id),
    esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    uid(p) { return (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    hash(str) {
      let h = 5381;
      for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
      return 'h' + (h >>> 0).toString(36);
    },
    pad(n) { return String(n).padStart(2, '0'); },
    dateLabel(iso) {
      const d = new Date(iso);
      if (isNaN(d)) return '';
      return `${d.getFullYear()}.${U.pad(d.getMonth() + 1)}.${U.pad(d.getDate())} ${U.pad(d.getHours())}:${U.pad(d.getMinutes())}`;
    },
    timeAgo(iso) {
      const t = new Date(iso).getTime();
      if (!t) return '';
      const s = Math.max(1, Math.floor((Date.now() - t) / 1000));
      if (s < 60) return '방금';
      if (s < 3600) return Math.floor(s / 60) + '분 전';
      if (s < 86400) return Math.floor(s / 3600) + '시간 전';
      if (s < 86400 * 7) return Math.floor(s / 86400) + '일 전';
      return U.dateLabel(iso).slice(0, 10);
    },
    download(url, filename) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    read(file) {
      return new Promise((ok, no) => {
        const r = new FileReader();
        r.onload = () => ok(r.result);
        r.onerror = no;
        r.readAsDataURL(file);
      });
    },
    /* 이미지 파일 → 축소된 dataURL (IndexedDB 저장용)
       forceJpeg=true 면 작은 사진도 JPEG(quality)로 다시 인코딩한다 (나눔존 사진 1400px·0.82). */
    async compress(file, maxSide, quality, forceJpeg) {
      maxSide = maxSide || CFG.LIMITS.UPLOAD_SIDE;
      const dataUrl = await U.read(file);
      if (!forceJpeg && /^image\/(gif|svg)/.test(file.type)) return { dataUrl, w: 0, h: 0 };
      const img = await U.loadImage(dataUrl);
      const k = Math.min(1, maxSide / Math.max(img.width, img.height));
      if (!forceJpeg && k >= 1 && dataUrl.length < 900 * 1024) return { dataUrl, w: img.width, h: img.height };
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { dataUrl: c.toDataURL('image/jpeg', quality || 0.85), w: c.width, h: c.height };
    },
    loadImage(src) {
      return new Promise((ok, no) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = no;
        im.src = src;
      });
    },
    canvasToBlob(canvas, type, q) {
      return new Promise((ok) => canvas.toBlob(ok, type || 'image/png', q));
    },
    /* 유튜브 링크/ID → 영상 ID */
    ytId(v) {
      if (!v) return '';
      const s = String(v).trim();
      if (/^[\w-]{11}$/.test(s)) return s;
      const m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
      return m ? m[1] : s;
    },
    ytThumb(id) { return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : ''; }
  };

  /* ── localStorage ─────────────────────────────────────── */
  function read(key, def) {
    try {
      const raw = localStorage.getItem(P + key.replace('felix0915.', ''));
      return raw ? JSON.parse(raw) : (def === undefined ? null : def);
    } catch (e) { return def === undefined ? null : def; }
  }
  function write(key, val) {
    try { localStorage.setItem(P + key.replace('felix0915.', ''), JSON.stringify(val)); return true; }
    catch (e) { console.warn('저장 실패', e); return false; }
  }
  function remove(key) { try { localStorage.removeItem(P + key.replace('felix0915.', '')); } catch (e) {} }

  /* ── IndexedDB (사진 저장) ────────────────────────────── */
  let _db = null;
  function db() {
    if (_db) return Promise.resolve(_db);
    return new Promise((ok, no) => {
      const r = indexedDB.open('felix0915.media', 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('files')) r.result.createObjectStore('files', { keyPath: 'id' }); };
      r.onsuccess = () => { _db = r.result; ok(_db); };
      r.onerror = () => no(r.error);
    });
  }
  function tx(mode, fn) {
    return db().then((d) => new Promise((ok, no) => {
      const t = d.transaction('files', mode);
      const s = t.objectStore('files');
      const req = fn(s);
      t.oncomplete = () => ok(req && req.result);
      t.onerror = () => no(t.error);
      t.onabort = () => no(t.error);
    }));
  }

  const _cache = new Map();

  const Media = {
    async put(dataUrl, name) {
      const id = U.uid('m');
      await tx('readwrite', (s) => s.put({ id, dataUrl, name: name || '', at: Date.now() }));
      _cache.set(id, dataUrl);
      return id;
    },
    async putFile(file) {
      const c = await U.compress(file);
      const id = await Media.put(c.dataUrl, file.name);
      return { id, url: 'idb://' + id, w: c.w, h: c.h };
    },
    /* 나눔존 사진: 1400px 이하 · JPEG 0.82 */
    async putFileQ(file, maxSide, quality) {
      const c = await U.compress(file, maxSide || CFG.LIMITS.SHARE_PHOTO_SIDE, quality || CFG.LIMITS.SHARE_PHOTO_Q, true);
      const id = await Media.put(c.dataUrl, file.name);
      return { id, url: 'idb://' + id, w: c.w, h: c.h };
    },
    async get(id) {
      if (_cache.has(id)) return _cache.get(id);
      const row = await tx('readonly', (s) => s.get(id));
      if (row && row.dataUrl) { _cache.set(id, row.dataUrl); return row.dataUrl; }
      return '';
    },
    async resolve(src) {
      if (!src) return '';
      return src.startsWith('idb://') ? Media.get(src.slice(6)) : src;
    },
    async all() { return (await tx('readonly', (s) => s.getAll())) || []; },
    async del(id) { _cache.delete(id); return tx('readwrite', (s) => s.delete(id)); },
    async clear() { _cache.clear(); return tx('readwrite', (s) => s.clear()); }
  };

  /* ── 콘텐츠 (메뉴 글씨 · 게시글) ──────────────────────── */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function content() {
    const saved = read(K.content, null) || {};
    const base = clone(IN.CONTENT);
    const out = {
      menu: Object.assign({}, base.menu),
      views: Object.assign({}, base.views),
      posts: {}
    };
    if (saved.menu) Object.keys(base.menu).forEach((id) => { if (saved.menu[id]) out.menu[id] = Object.assign({}, base.menu[id], saved.menu[id]); });
    if (saved.views) Object.keys(base.views).forEach((id) => { if (saved.views[id]) out.views[id] = Object.assign({}, base.views[id], saved.views[id]); });
    ['gallery', 'cams', 'playlist', 'perksPhone', 'perksTablet'].forEach((sec) => {
      const savedList = saved.posts && saved.posts[sec];
      /* 저장본이 없을 때만 기본(배포) 목록을 보여 줍니다.
         관리자가 한 섹션을 전부 지웠으면 빈 목록([])을 그대로 써서 예시 글이 되살아나지 않게 해요. */
      out.posts[sec] = Array.isArray(savedList) ? savedList : base.posts[sec];
    });
    return out;
  }

  function saveContent(next) {
    const current = read(K.content, {}) || {};
    const merged = {
      menu: Object.assign({}, current.menu, next.menu),
      views: Object.assign({}, current.views, next.views),
      posts: Object.assign({}, current.posts, next.posts)
    };
    return write(K.content, merged);
  }

  function setPosts(section, list) {
    const current = read(K.content, {}) || {};
    current.posts = current.posts || {};
    current.posts[section] = list;
    return write(K.content, current);
  }

  /* ── 방명록 / 자랑존 / 나눔 / 신고 / 하트 ─────────────── */
  const Guest = {
    all() { return read(K.guest, []) || []; },
    add(name, text) {
      const list = Guest.all();
      const item = { id: U.uid('w'), name, text, createdAt: new Date().toISOString() };
      list.unshift(item);
      write(K.guest, list);
      return item;
    },    update(id, text) {
      write(K.guest, Guest.all().map((g) => (g.id === id ? Object.assign({}, g, { text: String(text || '').slice(0, 400), editedAt: new Date().toISOString() }) : g)));
    },
    del(id) { write(K.guest, Guest.all().filter((g) => g.id !== id)); },
    delMany(ids) { write(K.guest, Guest.all().filter((g) => ids.indexOf(g.id) < 0)); },
    clear() { write(K.guest, []); }
  };

  const Share = {
    all() {
      const saved = read(K.share, null);
      if (saved && saved.length) return saved;
      return clone(IN.CONTENT.shareSamples).map((x) => Object.assign({}, x, {
        password: String(x.password || '').startsWith('h') ? x.password : U.hash(String(x.password || '0208'))
      }));
    },
    save(list) { return write(K.share, list); },
    add(item) { const l = Share.all(); l.unshift(item); Share.save(l); return item; },
    update(id, patch) { Share.save(Share.all().map((s) => (s.id === id ? Object.assign({}, s, patch) : s))); },
    del(id) { Share.save(Share.all().filter((s) => s.id !== id)); },
    approved() { return Share.all().filter((s) => s.status === 'approved'); },
    pending() { return Share.all().filter((s) => s.status === 'pending'); }
  };

  const Reports = {
    all() { return read(K.reports, []) || []; },
    add(r) { const l = Reports.all(); l.unshift(Object.assign({ id: U.uid('r'), at: new Date().toISOString() }, r)); write(K.reports, l); },
    del(id) { write(K.reports, Reports.all().filter((r) => r.id !== id)); },
    forTarget(type, targetId) { return Reports.all().filter((r) => r.type === type && r.targetId === targetId); }
  };

  const Likes = {
    data() { return read(K.likes, { liked: {}, counts: {} }) || { liked: {}, counts: {} }; },
    count(id) { const d = Likes.data(); return (d.counts && d.counts[id]) || 0; },
    liked(id) { const d = Likes.data(); return !!(d.liked && d.liked[id]); },
    toggle(id) {
      const d = Likes.data();
      d.liked = d.liked || {};
      d.counts = d.counts || {};
      if (d.liked[id]) { delete d.liked[id]; d.counts[id] = Math.max(0, (d.counts[id] || 1) - 1); }
      else { d.liked[id] = true; d.counts[id] = (d.counts[id] || 0) + 1; }
      write(K.likes, d);
      return !!(d.liked && d.liked[id]);
    }
  };

  /* ── 기기 ID ─────────────────────────────────────────── */
  function deviceId() {
    let d = read(K.device, '');
    if (!d) { d = 'F0915-' + Math.random().toString(36).slice(2, 6).toUpperCase(); write(K.device, d); }
    return d;
  }

  /* ── 백업 / 복원 ─────────────────────────────────────── */
  const CONTENT_KEYS = [K.content, K.share];

  async function backup(scope) {
    const keys = scope === 'full'
      ? [K.content, K.guest, K.share, K.reports, K.likes, K.nickname]
      : CONTENT_KEYS;
    const storage = {};
    keys.forEach((k) => {
      const v = localStorage.getItem(k);
      if (v != null) storage[k] = JSON.parse(v);
    });
    const media = (await Media.all()).map((m) => ({ id: m.id, dataUrl: m.dataUrl, name: m.name }));
    const c = content();
    return {
      kind: 'felix0915-backup',
      scope: scope === 'full' ? 'full' : 'content',
      at: new Date().toISOString(),
      summary: {
        posts: Object.keys(c.posts).reduce((a, s) => a + c.posts[s].length, 0),
        media: media.length,
        guest: Guest.all().length,
        share: Share.all().length
      },
      storage,
      media
    };
  }

  async function restore(data) {
    if (!data || data.kind !== 'felix0915-backup') throw new Error('용복이의 케이크 가게 0915 백업 파일이 아니에요.');
    const storage = data.storage || {};
    Object.keys(storage).forEach((k) => localStorage.setItem(k, JSON.stringify(storage[k])));
    if (data.scope === 'full') {
      [K.guest, K.reports, K.likes, K.nickname].forEach((k) => { if (!(k in storage)) localStorage.removeItem(k); });
    } else if (!(K.content in storage)) {
      /* 콘텐츠 백업에 content 키가 없으면 기본 콘텐츠로 되돌아간다 */
      localStorage.removeItem(K.content);
    }
    if (Array.isArray(data.media)) {
      for (const m of data.media) { if (m && m.id && m.dataUrl) { try { await tx('readwrite', (s) => s.put({ id: m.id, dataUrl: m.dataUrl, name: m.name || '', at: Date.now() })); } catch (e) {} } }
    }
    return true;
  }

  IN.U = U;
  IN.Store = {
    read, write, remove,
    content, saveContent, setPosts,
    Media, Guest, Share, Reports, Likes,
    deviceId, backup, restore,
    keys: K
  };
})();
