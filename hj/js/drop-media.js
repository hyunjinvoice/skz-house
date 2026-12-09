/* ==========================================================================
   PICK! 0320 · 드롭 미디어 (미끄럼 · 놓침) — 영상 + 이미지
   --------------------------------------------------------------------------
   · 관리자(3311) → 🎬 드롭 미디어 에서 영상(MP4 · WebM · MOV)과
     이미지(JPG · PNG · GIF · WEBP)를 구분 없이 합쳐 최대 10개까지 등록
   · 미디어는 사진과 따로 IndexedDB('pick0320.dropMedia.v1')에 Blob 으로 보관
   · 인형뽑기에서 인형이 집게에서 미끄러져 떨어지거나(드롭 실패), 허공을
     놓쳤을 때 등록된 미디어 중 랜덤 1개를 보여 줍니다.
       - 영상이면 소리와 함께 자동 재생 (<video muted=false>)
       - 이미지면 크게 보여 주고 [이미지 저장하기] 버튼 제공
   · 등록된 미디어가 없으면 기존처럼 깔끔한 실패 안내만 보여 줘요.
   · 예전 이름(참여상 미디어 · 'pick0320.rank0videos.v1')에 있던 자료는
     처음 한 번만 새 저장소로 옮겨 와서 이어 써요.
   ========================================================================== */
window.PickDropMedia = (function () {
  const DB_NAME = 'pick0320.dropMedia.v1';
  const LEGACY_DB = 'pick0320.rank0videos.v1';
  const LEGACY_MARK = 'pick0320.dropMediaMigrated.v1';
  const SEED_MARK = 'pick0320.dropMediaSeeded.v1';   // 백업 기본 미디어를 한 번만 넣기
  const STORE = 'media';
  const MAX = 10;
  const VIDEO_TYPES = /^video\/(mp4|webm|quicktime|x-m4v)$/i;
  const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;
  const IMAGE_TYPES = /^image\/(jpeg|png|gif|webp|bmp|avif)$/i;
  const IMAGE_EXT = /\.(jpe?g|png|gif|webp|bmp|avif)$/i;
  let dbPromise = null;
  let migratePromise = null;
  const urls = new Map();

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('indexedDB 없음')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('indexedDB 열기 실패'));
    });
    return dbPromise;
  }

  /** 새 저장소를 열고, 예전 저장소 자료 이전 + 기본 미디어 씨앗이 끝난 뒤에 쓸 수 있게 합니다. */
  function ready() {
    return open().then((db) => migrateLegacy(db)
      .then(() => seedBuiltins(db), () => seedBuiltins(db))
      .then(() => db, () => db));
  }

  /** 처음 방문한 브라우저에 관리자 백업의 드롭 미디어(영상·이미지)를 넣어 둡니다.
      · 이미 등록된 미디어가 있으면 건너뜀 · 관리자가 지운 뒤에는 다시 넣지 않음(표시) */
  function seedBuiltins(db) {
    return new Promise((resolve) => {
      const list = window.PICK_DROP_DEFAULT || [];
      if (!list.length || !window.indexedDB) { resolve(); return; }
      let done = false;
      try { done = localStorage.getItem(SEED_MARK) === '1'; } catch (e) { done = false; }
      if (done) { resolve(); return; }
      let keys = new Set();
      try {
        const t = db.transaction(STORE, 'readonly');
        const r = t.objectStore(STORE).getAllKeys();
        r.onsuccess = () => { keys = new Set((r.result || []).map(String)); };
      } catch (e) { /* 무시 */ }
      setTimeout(() => {
        if (keys.size || !window.fetch) {
          try { localStorage.setItem(SEED_MARK, '1'); } catch (e) { /* 무시 */ }
          resolve();
          return;
        }
        const jobs = list.map((it) => fetch(it.src, { cache: 'force-cache' })
          .then((res) => (res.ok ? res.blob() : null))
          .then((blob) => {
            if (!blob) return null;
            const kind = it.kind || kindOf({ type: it.type, name: it.name }) || 'image';
            return new Promise((ok) => {
              try {
                const t = db.transaction(STORE, 'readwrite');
                t.objectStore(STORE).put({
                  id: String(it.id),
                  kind: kind,
                  name: String(it.name || '').slice(0, 80) || (kind === 'video' ? '드롭 영상' : '드롭 이미지'),
                  type: it.type || blob.type || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
                  size: Number(it.size) || blob.size || 0,
                  at: it.at || new Date().toISOString(),
                  blob: blob
                });
                t.oncomplete = () => ok(null);
                t.onerror = () => ok(null);
                t.onabort = () => ok(null);
              } catch (e) { ok(null); }
            });
          })
          .catch(() => null));
        Promise.all(jobs).then(() => {
          try { localStorage.setItem(SEED_MARK, '1'); } catch (e) { /* 무시 */ }
          resolve();
        });
      }, 0);
    });
  }

  function tx(mode, fn) {
    return ready().then((db) => new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const store = t.objectStore(STORE);
      let req;
      try { req = fn(store); } catch (e) { reject(e); return; }
      t.oncomplete = () => resolve(req ? req.result : undefined);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    }));
  }

  /* ── 예전 저장소('pick0320.rank0videos.v1') 호환 이전 ───────── */
  function markMigrated() {
    try { localStorage.setItem(LEGACY_MARK, '1'); } catch (e) { /* 무시 */ }
  }

  function readLegacy() {
    return new Promise((resolve) => {
      let created = false;
      let req;
      try { req = indexedDB.open(LEGACY_DB); } catch (e) { resolve([]); return; }
      req.onupgradeneeded = () => { created = true; };
      req.onsuccess = () => {
        const db = req.result;
        const finish = (list) => {
          try { db.close(); } catch (e) { /* 무시 */ }
          if (created) { try { indexedDB.deleteDatabase(LEGACY_DB); } catch (e) { /* 무시 */ } }
          resolve(list);
        };
        if (created || !db.objectStoreNames.contains('videos')) { finish([]); return; }
        try {
          const t = db.transaction('videos', 'readonly');
          const r = t.objectStore('videos').getAll();
          r.onsuccess = () => finish(Array.isArray(r.result) ? r.result : []);
          r.onerror = () => finish([]);
        } catch (e) { finish([]); }
      };
      req.onerror = () => resolve([]);
    });
  }

  function migrateLegacy(db) {
    if (migratePromise) return migratePromise;
    migratePromise = (async () => {
      let done = false;
      try { done = localStorage.getItem(LEGACY_MARK) === '1'; } catch (e) { done = false; }
      if (done || !window.indexedDB || !db) { return; }
      const legacy = await readLegacy();
      if (legacy.length) {
        const have = await new Promise((resolve) => {
          try {
            const t = db.transaction(STORE, 'readonly');
            const r = t.objectStore(STORE).getAllKeys();
            r.onsuccess = () => resolve(new Set((r.result || []).map(String)));
            r.onerror = () => resolve(new Set());
          } catch (e) { resolve(new Set()); }
        });
        await new Promise((resolve) => {
          try {
            const t = db.transaction(STORE, 'readwrite');
            const st = t.objectStore(STORE);
            legacy.forEach((rec) => {
              if (!rec || !rec.blob || have.has(String(rec.id))) return;
              const kind = rec.kind || kindOf({ type: rec.type, name: rec.name }) || 'image';
              st.put({
                id: String(rec.id),
                kind: kind,
                name: String(rec.name || '').slice(0, 80) || (kind === 'image' ? '드롭 이미지' : '드롭 영상'),
                type: rec.type || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
                size: Number(rec.size) || 0,
                at: rec.at || new Date().toISOString(),
                blob: rec.blob
              });
            });
            t.oncomplete = () => resolve();
            t.onerror = () => resolve();
            t.onabort = () => resolve();
          } catch (e) { resolve(); }
        });
      }
      markMigrated();
    })().catch(() => { markMigrated(); });
    return migratePromise;
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'dm-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function kindOf(file) {
    if (!file) return '';
    if (VIDEO_TYPES.test(file.type || '') || VIDEO_EXT.test(file.name || '')) return 'video';
    if (IMAGE_TYPES.test(file.type || '') || IMAGE_EXT.test(file.name || '')) return 'image';
    return '';
  }
  function kindOfRecord(rec) {
    if (!rec) return '';
    if (rec.kind) return rec.kind;
    return kindOf({ type: rec.type, name: rec.name });
  }

  async function all() {
    try {
      const list = await tx('readonly', (st) => st.getAll());
      return (Array.isArray(list) ? list : []).sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')));
    } catch (e) { return []; }
  }

  async function count() { return (await all()).length; }

  async function stats() {
    const list = await all();
    return {
      total: list.length,
      videos: list.filter((x) => kindOfRecord(x) === 'video').length,
      images: list.filter((x) => kindOfRecord(x) === 'image').length
    };
  }

  /** 파일 등록 — 영상·이미지 합쳐 최대 10개 */
  async function add(files) {
    const list = await all();
    let room = MAX - list.length;
    if (room <= 0) return { ok: false, error: 'full', count: list.length };
    const added = [];
    let skipped = 0;
    for (const file of Array.from(files || [])) {
      if (room <= 0) { skipped++; continue; }
      const kind = kindOf(file);
      if (!file || !kind) { skipped++; continue; }
      const rec = {
        id: uuid(),
        kind: kind,
        name: String(file.name || (kind === 'image' ? '드롭 이미지' : '드롭 영상')).slice(0, 80),
        type: file.type || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
        size: Number(file.size) || 0,
        at: new Date().toISOString(),
        blob: file
      };
      try {
        await tx('readwrite', (st) => st.put(rec));
        added.push(rec);
        room--;
      } catch (e) { skipped++; }
    }
    return { ok: added.length > 0, added: added.length, skipped, count: list.length + added.length };
  }

  async function del(id) {
    try { await tx('readwrite', (st) => st.delete(String(id))); } catch (e) { return false; }
    const u = urls.get(String(id));
    if (u) { try { URL.revokeObjectURL(u); } catch (e) {} urls.delete(String(id)); }
    return true;
  }

  async function clear() {
    try { await tx('readwrite', (st) => st.clear()); } catch (e) { return false; }
    urls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) {} });
    urls.clear();
    return true;
  }

  async function getOne(id) { return tx('readonly', (st) => st.get(String(id))); }

  function urlOf(rec) {
    if (!rec || !rec.blob) return '';
    const id = String(rec.id);
    if (urls.has(id)) return urls.get(id);
    const u = URL.createObjectURL(rec.blob);
    urls.set(id, u);
    return u;
  }

  /** 랜덤 1개 — 없으면 null */
  async function pickRandom() {
    const list = await all();
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  function fmtSize(n) {
    const v = Number(n) || 0;
    if (v >= 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + 'MB';
    if (v >= 1024) return Math.round(v / 1024) + 'KB';
    return v + 'B';
  }

  /** 이미지 저장 파일 이름 */
  function saveName(rec, i) {
    const raw = String((rec && rec.name) || ('드롭 이미지 ' + ((i || 0) + 1)));
    const base = raw.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '-').slice(0, 40) || '드롭 이미지';
    const ext = (String((rec && rec.name) || '').match(/\.[a-z0-9]+$/i) || ['.jpg'])[0].toLowerCase();
    return 'PICK0320-drop-' + base + ext;
  }

  /* ── 백업 · 복원 (관리자 '게시글·사진만' 백업에도 함께 담김) ── */
  function blobToDataUrl(blob) {
    return new Promise((resolve) => {
      if (!blob) { resolve(''); return; }
      try {
        const fr = new FileReader();
        fr.onload = () => resolve(String(fr.result || ''));
        fr.onerror = () => resolve('');
        fr.readAsDataURL(blob);
      } catch (e) { resolve(''); }
    });
  }

  async function dump() {
    const list = await all();
    const out = [];
    for (const rec of list) {
      const dataUrl = await blobToDataUrl(rec.blob);
      if (!dataUrl) continue;
      out.push({
        id: String(rec.id),
        kind: kindOfRecord(rec),
        name: rec.name || '',
        type: rec.type || '',
        size: Number(rec.size) || 0,
        at: rec.at || new Date().toISOString(),
        dataUrl: dataUrl
      });
    }
    return out;
  }

  function dataUrlToBlob(dataUrl) {
    return new Promise((resolve) => {
      try {
        fetch(dataUrl).then((r) => r.blob()).then(resolve).catch(() => resolve(null));
      } catch (e) { resolve(null); }
    });
  }

  /** items: dump() 결과(또는 {items:[...]}) · mode: 'replace' | 'merge' */
  async function restore(payload, mode) {
    const items = Array.isArray(payload) ? payload : ((payload && Array.isArray(payload.items)) ? payload.items : []);
    if (!items.length && mode !== 'replace') return 0;
    if (mode === 'replace') await clear();
    const have = await all();
    const ids = new Set(have.map((r) => String(r.id)));
    let added = 0;
    for (const it of items) {
      if (!it || !it.dataUrl || ids.has(String(it.id))) continue;
      const blob = await dataUrlToBlob(it.dataUrl);
      if (!blob) continue;
      const kind = it.kind || kindOf({ type: it.type, name: it.name }) || 'image';
      const rec = {
        id: String(it.id || uuid()),
        kind: kind,
        name: String(it.name || (kind === 'image' ? '드롭 이미지' : '드롭 영상')).slice(0, 80),
        type: it.type || blob.type || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
        size: Number(it.size) || blob.size || 0,
        at: it.at || new Date().toISOString(),
        blob: blob
      };
      try {
        await tx('readwrite', (st) => st.put(rec));
        ids.add(rec.id);
        added++;
      } catch (e) { /* 무시 */ }
    }
    return added;
  }

  return {
    MAX, DB_NAME, all, count, stats, add, del, clear, getOne, urlOf, pickRandom,
    fmtSize, kindOf: kindOfRecord, saveName, dump, restore
  };
})();
