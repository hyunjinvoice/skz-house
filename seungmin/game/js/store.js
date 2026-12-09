/* ─────────────────────────────────────────────────────────────
   STORE · IndexedDB (사진 풀 · 자랑존) + localStorage (설정)
   ───────────────────────────────────────────────────────────── */
(function () {
  const DB_NAME = 'seungmin4cut';
  const DB_VER = 1;
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('posts')) db.createObjectStore('posts', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  function tx(store, mode) {
    return open().then(db => db.transaction(store, mode).objectStore(store));
  }

  function reqToPromise(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  const Store = {
    idbAvailable: typeof indexedDB !== 'undefined',

    /* ---------- generic ---------- */
    all(store) {
      if (!this.idbAvailable) return Promise.resolve([]);
      return tx(store, 'readonly').then(s => reqToPromise(s.getAll()));
    },
    put(store, value) {
      return tx(store, 'readwrite').then(s => reqToPromise(s.put(value)));
    },
    del(store, key) {
      return tx(store, 'readwrite').then(s => reqToPromise(s.delete(key)));
    },
    clear(store) {
      return tx(store, 'readwrite').then(s => reqToPromise(s.clear()));
    },
    get(store, key) {
      return tx(store, 'readonly').then(s => reqToPromise(s.get(key)));
    },
    getMeta(key, fallback) {
      return this.get('meta', key).then(r => (r ? r.value : fallback)).catch(() => fallback);
    },
    setMeta(key, value) {
      return this.put('meta', { key, value }).catch(() => {});
    },

    /* ---------- admin photo pool (pool: 'grid' | 'strip') ---------- */
    /* 이전 버전에서 올린 사진(pool 없음)은 그리드용으로 본다 */
    photos(pool) {
      const key = pool || 'grid';
      return this.all('photos')
        .then(list => list.filter(p => (p.pool || 'grid') === key).sort((a, b) => a.ts - b.ts));
    },
    photoCounts() {
      return this.all('photos').then(list => {
        const c = { grid: 0, strip: 0 };
        list.forEach(p => { c[p.pool === 'strip' ? 'strip' : 'grid']++; });
        return c;
      });
    },
    addPhoto(photo) { return this.put('photos', photo); },
    delPhoto(id) { return this.del('photos', id); },
    clearPhotos(pool) {
      if (!pool) return this.clear('photos');
      return this.photos(pool).then(list => Promise.all(list.map(p => this.del('photos', p.id))));
    },

    /* ---------- boast zone ---------- */
    posts() {
      return this.all('posts').then(list => list.sort((a, b) => b.ts - a.ts));
    },
    addPost(post) { return this.put('posts', post); },
    delPost(id) { return this.del('posts', id); },
    clearPosts() { return this.clear('posts'); }
  };

  /* ---------- localStorage helpers ---------- */
  const LS = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('sm4cut.' + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('sm4cut.' + key, JSON.stringify(value)); } catch (e) {}
    },
    del(key) {
      try { localStorage.removeItem('sm4cut.' + key); } catch (e) {}
    }
  };

  /* ---------- image helpers ---------- */
  async function blobToImage(blob) {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    img._url = url;
    return img;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('이미지를 불러오지 못했어요: ' + src));
      img.src = src;
    });
  }

  /** 긴 변 max 로 줄여 JPEG blob 으로 (사진 풀·자랑존 공통) */
  function compress(fileOrImage, maxSide = 1280, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const isFile = fileOrImage instanceof Blob;
      const done = (img) => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        c.toBlob(b => (b ? resolve({ blob: b, w, h }) : reject(new Error('변환 실패'))), 'image/jpeg', quality);
      };
      if (isFile) {
        const url = URL.createObjectURL(fileOrImage);
        const img = new Image();
        img.onload = () => { done(img); URL.revokeObjectURL(url); };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('이미지를 읽지 못했어요')); };
        img.src = url;
      } else {
        done(fileOrImage);
      }
    });
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  window.SM.Store = Store;
  window.SM.LS = LS;
  window.SM.util = { blobToImage, loadImage, compress, download, uid };
})();
