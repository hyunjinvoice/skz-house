/* ==========================================================================
   PICK! 0320 · 콘텐츠(관리자 편집) 레이어
   --------------------------------------------------------------------------
   · 기본값은 js/content.js 의 window.PICK_CONTENT
   · 관리자 모드에서 고친 내용은 아래 두 곳에 저장됩니다.
       local 모드    → localStorage 'pick0320.content.v1'
       supabase 모드 → site_config(home/menu/views) + site_posts(게시글)
   · PickCMS.data 를 views.js / admin.js 가 그대로 읽어 화면을 다시 그립니다.
   ========================================================================== */
window.PickCMS = (function () {
  const LS_KEY = 'pick0320.content.v1';
  const CFG = window.PICK_CONFIG;
  const DEFAULTS = window.PICK_CONTENT;

  /* ── 게시글 섹션 스키마 ────────────────────────────────── */
  /* 유튜브 썸네일 (관리자 목록 미리보기용) */
  function ytThumb(it) {
    const YT = window.PickYT;
    if (!YT) return '';
    const id = YT.fromItem(it);
    return id ? YT.thumb(id) : '';
  }

  const SECTIONS = {
    gallery: {
      label: '📸 현진이 갤러리',
      short: '갤러리',
      fields: [
        { k: 'src', l: '이미지 URL / 파일 업로드', t: 'image', req: true, ph: 'assets/gallery/… 또는 https://…' },
        { k: 'thumb', l: '썸네일 (비우면 원본 사용)', t: 'image', ph: '비워도 돼요' },
        { k: 'title', l: '제목', t: 'text', req: true, ph: '예: 화이트 스튜디오' },
        { k: 'caption', l: '설명', t: 'textarea', ph: '사진 한 줄 설명' },
        { k: 'credit', l: '출처', t: 'text', ph: '출처 · JYP Entertainment 공식' }
      ],
      title: (it) => it.title || '(제목 없음)',
      meta: (it) => it.caption || '',
      thumb: (it) => it.thumb || it.src
    },
    cams: {
      label: '🎬 무대 직캠',
      short: '직캠',
      fields: [
        { k: 'title', l: '곡 / 제목', t: 'text', req: true, ph: '예: 특 (S-Class)' },
        { k: 'era', l: '시기 · 앨범', t: 'text', ph: '예: 2023 · 5-STAR' },
        { k: 'note', l: '한 줄 설명', t: 'textarea', ph: '무대 설명' },
        { k: 'search', l: '유튜브 검색어 (영상 없을 때만)', t: 'text', ph: '비우면 제목으로 검색' },
        { k: 'youtubeId', l: '유튜브 링크 또는 ID (넣으면 썸네일 자동)', t: 'youtube', ph: 'https://youtu.be/… 또는 dQw4w9WgXcQ' }
      ],
      title: (it) => it.title || '(제목 없음)',
      meta: (it) => it.era || '',
      thumb: (it) => ytThumb(it)
    },
    playlist: {
      label: '🎧 보컬·플리',
      short: '플리',
      fields: [
        { k: 'tag', l: '태그', t: 'text', ph: '예: SKZ-RECORD' },
        { k: 'title', l: '제목', t: 'text', req: true, ph: '예: 꼬마별 (miss you)' },
        { k: 'desc', l: '설명', t: 'textarea', ph: '카드 설명' },
        { k: 'youtubeId', l: '유튜브 링크 또는 ID (넣으면 썸네일 자동)', t: 'youtube', ph: 'https://youtu.be/… 또는 dQw4w9WgXcQ' },
        { k: 'links', l: '링크 (한 줄에 "라벨 | 주소")', t: 'links', ph: '유튜브에서 듣기 | https://…' }
      ],
      title: (it) => it.title || '(제목 없음)',
      meta: (it) => it.tag || '',
      thumb: (it) => ytThumb(it)
    },
    perks_phone: {
      label: '📱 핸드폰 특전',
      short: '폰 특전',
      fields: [
        { k: 'img', l: '이미지 URL / 파일 업로드', t: 'image', req: true, ph: 'assets/perks/phone/…' },
        { k: 'title', l: '제목', t: 'text', req: true },
        { k: 'desc', l: '설명', t: 'textarea' },
        { k: 'size', l: '크기 표기', t: 'text', ph: '1179 × 2556 (9:19.5)' },
        { k: 'file', l: '저장 파일 (비우면 이미지와 동일)', t: 'image' }
      ],
      title: (it) => it.title || '(제목 없음)',
      meta: (it) => it.size || '',
      thumb: (it) => it.img
    },
    perks_tablet: {
      label: '🖥️ 태블릿 특전',
      short: '태블릿 특전',
      fields: [
        { k: 'img', l: '이미지 URL / 파일 업로드', t: 'image', req: true, ph: 'assets/perks/tablet/…' },
        { k: 'title', l: '제목', t: 'text', req: true },
        { k: 'desc', l: '설명', t: 'textarea' },
        { k: 'size', l: '크기 표기', t: 'text', ph: '2732 × 2048 (가로)' },
        { k: 'file', l: '저장 파일 (비우면 이미지와 동일)', t: 'image' }
      ],
      title: (it) => it.title || '(제목 없음)',
      meta: (it) => it.size || '',
      thumb: (it) => it.img
    },
    art: {
      label: '🎨 현진이 그림',
      short: '그림',
      fields: [
        { k: 'src', l: '이미지 URL / 파일 업로드', t: 'image', req: true, ph: 'assets/art/… 또는 https://…' },
        { k: 'thumb', l: '썸네일 (비우면 원본 사용)', t: 'image' },
        { k: 'title', l: '작품명', t: 'text', req: true },
        { k: 'year', l: '연도', t: 'text', ph: '2025' },
        { k: 'caption', l: '설명', t: 'textarea' },
        { k: 'credit', l: '출처', t: 'text' }
      ],
      title: (it) => it.title || '(제목 없음)',
      meta: (it) => it.year || '',
      thumb: (it) => it.thumb || it.src
    }
  };

  const SECTION_ORDER = ['gallery', 'cams', 'playlist', 'perks_phone', 'perks_tablet', 'art'];

  /* 섹션 id → data 안의 경로 */
  function pathOf(id) {
    if (id === 'perks_phone') return ['perks', 'phone'];
    if (id === 'perks_tablet') return ['perks', 'tablet'];
    if (id === 'art') return ['artworks'];
    return [id];
  }

  function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function isDataUrl(s) { return typeof s === 'string' && /^data:/.test(s); }

  /* 기본값으로 data 만들기 (id 없는 항목에 id 부여) */
  function buildDefaults() {
    const d = clone(DEFAULTS);
    ['gallery', 'cams', 'playlist', 'artworks'].forEach((k) => {
      (d[k] || []).forEach((it) => { if (!it.id) it.id = uuid(); });
    });
    ['phone', 'tablet'].forEach((k) => {
      ((d.perks || {})[k] || []).forEach((it) => { if (!it.id) it.id = uuid(); });
    });
    return d;
  }

  function ensureShape(d) {
    const base = buildDefaults();
    const out = base;
    if (!d || typeof d !== 'object') return out;
    if (d.home && typeof d.home === 'object') out.home = Object.assign({}, base.home, d.home);
    if (Array.isArray(d.menu) && d.menu.length) {
      /* 메뉴는 view 로 짝을 맞춥니다. (순서·개수가 바뀌면 — 예: 사진 퍼즐을 미니게임방으로
         옮겨 기본 메뉴에서 뺄 때 — 순서만으로 맞추면 뒤 칸의 관리자 글씨가 날아가요.) */
      out.menu = base.menu.map((m) => {
        const saved = d.menu.find((x) => x && x.view === m.view);
        return Object.assign({}, m, saved || {});
      });
      // view 값이 어긋나 있으면 원래 view 로 복구
      out.menu.forEach((m, i) => { m.view = base.menu[i].view; });
    }
    if (d.views && typeof d.views === 'object') {
      Object.keys(base.views).forEach((v) => {
        if (d.views[v]) out.views[v] = Object.assign({}, base.views[v], d.views[v]);
      });
    }
    /* 관리자가 한 섹션을 전부 지웠다는 표식(__empty)은 서버에만 두고 화면 데이터에는 안 보이게 유지합니다.
       이 표식이 없으면 아래 기본값 채우기 때문에 예시 게시글이 다시 살아나요. */
    const emptyMap = (d.views && d.views.__empty && typeof d.views.__empty === 'object') ? d.views.__empty : null;
    if (emptyMap) out.views.__empty = Object.assign({}, emptyMap);
    SECTION_ORDER.forEach((id) => {
      const p = pathOf(id);
      const src = p.length === 2 ? (d.perks && d.perks[p[1]]) : d[p[0]];
      if (Array.isArray(src)) {
        const list = src.map((it) => Object.assign({ id: uuid() }, it));
        if (p.length === 2) { out.perks[p[1]] = list; } else { out[p[0]] = list; }
      }
      if (emptyMap && emptyMap[id]) {
        /* 서버에 이 섹션이 “전부 지움”으로 찍혀 있으면 예시를 채우지 않고 빈 목록으로 */
        if (p.length === 2) { out.perks[p[1]] = []; } else { out[p[0]] = []; }
      }
    });
    return out;
  }

  /* 예전 기본값(검색 링크만 있던 보컬·플리 / youtubeId 가 비어 있던 직캠)을
     한 번도 손대지 않은 브라우저라면 새 기본값(실제 영상 ID)으로 바꿔 줍니다. */
  const OLD_PL_TITLES = ['킬링파트만 모아듣기', '자작곡 · 미공개 트랙', '커버곡 모음', '잔잔한 발라드 라인', '현진이 추천한 노래'];
  const OLD_CAM_TITLES = ['MANIAC', '특 (S-Class)', '락 (樂)', 'SUIATSU (水圧)', 'WORLD TOUR 직캠'];
  function migrateOldDefaults(d) {
    const sameOld = (list, titles) => Array.isArray(list) && list.length === titles.length
      && list.every((it, i) => String((it && it.title) || '') === titles[i] && !(it && it.youtubeId));
    if (sameOld(d.playlist, OLD_PL_TITLES)) {
      d.playlist = clone(DEFAULTS.playlist).map((it) => Object.assign({}, it, { id: it.id || uuid() }));
    }
    if (sameOld(d.cams, OLD_CAM_TITLES)) {
      d.cams = clone(DEFAULTS.cams).map((it) => Object.assign({}, it, { id: it.id || uuid() }));
    }
    return d;
  }

  /* 2026-12-03 · 명칭 통일: 예전에 저장된 '축하 메시지' / '방명록' 표기를
     '축하메세지 (방명록)' 하나로 맞춥니다. (관리자 글씨 편집값도 함께) */
  const OLD_WALL_NAMES = ['축하 메시지', '축하메시지', '방명록', '축하 메세지'];
  function isOldWallName(v) {
    const s = String(v == null ? '' : v).trim();
    return OLD_WALL_NAMES.indexOf(s) >= 0;
  }
  function migrateLabels(d) {
    if (!d || typeof d !== 'object') return d;
    if (d.views && d.views.wall && isOldWallName(d.views.wall.title)) {
      d.views.wall.title = '축하메세지 (방명록)';
    }
    (Array.isArray(d.menu) ? d.menu : []).forEach((m) => {
      if (m && m.view === 'wall' && isOldWallName(m.label)) m.label = '축하메세지 (방명록)';
    });
    return d;
  }

  /* ── 저장 양 조절 ──────────────────────────────────────
     · 관리자 “여러 장 한 번에 올리기”로 사진을 수십 장 올리면 한 요청이 수 MB 가 되어
       서버가 시간 초과(statement timeout)로 거절했습니다.
     · 보낼 JSON 이 한도(1.8MB)를 넘으면 단계별로 더 작게 다시 압축합니다. */
  const SAVE_CAP = 1800 * 1024;
  const SAVE_TIERS = [
    { side: 1400, q: 0.82 },
    { side: 1000, q: 0.72 },
    { side: 800, q: 0.62 },
    { side: 600, q: 0.52 },
    { side: 440, q: 0.5 }
  ];
  function isDataImage(v) { return typeof v === 'string' && /^data:image\//i.test(v); }
  function shrinkDataUrl(dataUrl, maxSide, q) {
    return new Promise(function (resolve) {
      const im = new Image();
      im.onload = function () {
        try {
          const k = Math.min(1, maxSide / Math.max(im.width, im.height));
          if (k >= 1 && dataUrl.length <= 300 * 1024) { resolve(dataUrl); return; }
          const c = document.createElement('canvas');
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          const out = c.toDataURL('image/jpeg', q);
          resolve(out && out.length < dataUrl.length ? out : dataUrl);
        } catch (e) { resolve(dataUrl); }
      };
      im.onerror = function () { resolve(dataUrl); };
      im.src = dataUrl;
    });
  }
  async function shrinkDeep(value, cfg) {
    if (isDataImage(value)) return shrinkDataUrl(value, cfg.side, cfg.q);
    if (Array.isArray(value)) {
      const out = [];
      for (const v of value) out.push(await shrinkDeep(v, cfg));
      return out;
    }
    if (value && typeof value === 'object') {
      const out = {};
      for (const k of Object.keys(value)) out[k] = await shrinkDeep(value[k], cfg);
      return out;
    }
    return value;
  }
  async function fitPayload(items) {
    let pack = items;
    let size = 0;
    try { size = JSON.stringify(pack).length; } catch (e) { return pack; }
    for (let i = 0; i < SAVE_TIERS.length && size > SAVE_CAP; i++) {
      const cfg = SAVE_TIERS[i];
      let shrunk = null;
      try { shrunk = await shrinkDeep(items, cfg); } catch (e) { break; }
      let nextSize = 0;
      try { nextSize = JSON.stringify(shrunk).length; } catch (e) { break; }
      if (!nextSize || nextSize >= size) break;      /* 더 줄지 않으면 그만 */
      pack = shrunk; size = nextSize;
      console.warn('[PICK] 사진이 커서 ' + cfg.side + 'px·' + cfg.q + ' 로 다시 압축했어요 (' + Math.round(size / 1024) + 'KB)');
    }
    if (size > SAVE_CAP) console.warn('[PICK] 보낼 양이 아직 큽니다 (' + Math.round(size / 1024) + 'KB)');
    return pack;
  }

  const CMS = {
    data: buildDefaults(),
    mode: 'local',
    SECTIONS,
    SECTION_ORDER,

    /* ── 저장 큐 ────────────────────────────────────────────
       사진을 여러 장 올리는 저장은 서버에서 몇 초 걸립니다. 그 사이 다른 섹션/메뉴를 저장하면
       두 요청이 서로의 views(빈 목록 표식)를 덮어쓸 수 있어서, 저장은 한 줄로 세워 보냅니다. */
    _queue: Promise.resolve(),
    _enqueue(job) {
      const next = this._queue.then(job, job);
      this._queue = next.catch(function () { });
      return next;
    },

    sectionIds() { return SECTION_ORDER.slice(); },
    sectionMeta(id) { return SECTIONS[id] || null; },

    /* ── 읽기 ─────────────────────────────────────────── */
    list(id) {
      const p = pathOf(id);
      const v = p.length === 2 ? ((this.data.perks || {})[p[1]]) : this.data[p[0]];
      return Array.isArray(v) ? v : [];
    },
    setList(id, arr) {
      const p = pathOf(id);
      if (p.length === 2) { this.data.perks = this.data.perks || {}; this.data.perks[p[1]] = arr; }
      else this.data[p[0]] = arr;
    },
    viewMeta(view) { return (this.data.views || {})[view] || {}; },

    blankItem(id) {
      const meta = SECTIONS[id];
      const it = { id: uuid() };
      (meta ? meta.fields : []).forEach((f) => { it[f.k] = f.t === 'links' ? '' : ''; });
      return it;
    },

    /* ── 불러오기 / 저장 ──────────────────────────────── */
    async load(mode) {
      this.mode = mode === 'supabase' ? 'supabase' : 'local';
      if (this.mode === 'supabase') {
        try {
          const remote = await window.PickStore.contentGet();
          this.data = migrateLabels(migrateOldDefaults(ensureShape(remote || {})));
          return this.data;
        } catch (err) {
          console.warn('[PICK] 콘텐츠 원격 로드 실패 → 기본값 사용:', err);
        }
      }
      let saved = null;
      try {
        const raw = localStorage.getItem(LS_KEY);
        if (raw) saved = JSON.parse(raw);
      } catch (e) { saved = null; }
      this.data = migrateLabels(migrateOldDefaults(ensureShape(saved)));
      return this.data;
    },

    _writeLocal() {
      try { localStorage.setItem(LS_KEY, JSON.stringify(this.data)); }
      catch (e) {
        console.warn('[PICK] 콘텐츠 저장 실패(용량 초과?)', e);
        throw new Error('저장 공간이 부족해요. 큰 이미지는 URL 로 넣어 주세요.');
      }
    },

    /** 메뉴 글씨 + 보기 제목/설명 저장 */
    async saveMeta(pw) {
      const self = this;
      if (this.mode === 'supabase') {
        return this._enqueue(async function () {
          const res = await window.PickStore.contentSaveMeta(pw, self.data.home, self.data.menu, self.data.views);
          if (!res || !res.ok) throw new Error((res && res.error) || 'save_failed');
          return true;
        });
      }
      this._writeLocal();
      return true;
    },

    /** 한 섹션(게시글 목록) 통째로 저장 */
    async saveSection(id, pw) {
      const self = this;
      return this._enqueue(async function () {
        let items = self.list(id);
        const isEmpty = !items || !items.length;
        if (self.mode === 'supabase') {
          // IndexedDB 에 있는 업로드 이미지는 dataURL 로 펼쳐서 서버에 저장합니다.
          if (window.PickMedia) items = await window.PickMedia.expand(items);
          /* 사진이 많으면 한 번에 보내는 양이 커져 서버가 응답하지 못합니다.
             → 보낼 양이 한도를 넘으면 더 작게 다시 압축해서 보냅니다. */
          items = await fitPayload(items);
          const res = await window.PickStore.contentSaveSection(pw, id, items);
          if (!res || !res.ok) throw new Error((res && res.error) || 'save_failed');
          await self._saveEmptyFlag(id, isEmpty, pw);
          return true;
        }
        self._writeLocal();
        self._saveEmptyFlagLocal(id, isEmpty);
        return true;
      });
    },

    /* “이 섹션은 관리자가 전부 지움” 표식을 views.__empty 에 남깁니다.
       (새로고침·폴링 뒤에 예시 게시글이 다시 살아나는 것을 막는 열쇠) */
    _emptyMap() {
      this.data.views = this.data.views || {};
      const m = this.data.views.__empty;
      return (m && typeof m === 'object') ? Object.assign({}, m) : {};
    },
    _saveEmptyFlagLocal(id, isEmpty) {
      const emp = this._emptyMap();
      if (isEmpty) emp[id] = true; else delete emp[id];
      if (Object.keys(emp).length) this.data.views.__empty = emp; else delete this.data.views.__empty;
      this._writeLocal();
    },
    async _saveEmptyFlag(id, isEmpty, pw) {
      this._saveEmptyFlagLocal(id, isEmpty);
      try {
        const res = await window.PickStore.contentSaveMeta(pw, this.data.home, this.data.menu, this.data.views);
        if (!res || !res.ok) throw new Error((res && res.error) || 'save_failed');
      } catch (err) {
        console.warn('[PICK] 빈 목록 표식을 서버에 저장하지 못했어요:', err);
      }
    },

    /** 기본값으로 되돌리기 (메뉴 글씨 전체) */
    resetMeta() {
      const d = buildDefaults();
      this.data.home = d.home;
      this.data.menu = d.menu;
      this.data.views = d.views;
    },

    /** 섹션 하나를 기본값으로 되돌리기 */
    resetSection(id) {
      const d = buildDefaults();
      const p = pathOf(id);
      const src = p.length === 2 ? d.perks[p[1]] : d[p[0]];
      this.setList(id, clone(src));
      /* 기본값으로 되돌렸으니 “전부 지움” 표식도 지워요 */
      const emp = this._emptyMap();
      delete emp[id];
      if (Object.keys(emp).length) this.data.views.__empty = emp; else delete this.data.views.__empty;
    }
  };

  window.PickCMS = CMS;
  return CMS;
})();

/* ==========================================================================
   PICK! 0320 · 업로드 이미지 저장소 (IndexedDB)
   --------------------------------------------------------------------------
   · 관리자에서 올린 사진은 localStorage(5MB)가 아니라 IndexedDB에 넣고
     게시글에는 'idb://이미지ID' 라는 짧은 주소만 남깁니다.
     → 50장을 한 번에 올려도 QuotaExceededError 없이 보관됩니다.
   · 화면을 그릴 때 PickMedia.url('idb://…') 이 실제 이미지 주소를 돌려줍니다.
   · Supabase 모드로 저장할 때는 saveSection 이 expand() 로 dataURL 로 펼쳐 보냅니다.
   ========================================================================== */
window.PickMedia = (function () {
  const DB_NAME = 'pick0320.media.v1';
  const STORE = 'images';
  const urls = new Map();      // id → dataURL
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('indexedDB 없음')); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('indexedDB 열기 실패'));
    });
    return dbPromise;
  }

  function tx(mode, fn) {
    return open().then((db) => new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const store = t.objectStore(STORE);
      let req;
      try { req = fn(store); } catch (e) { reject(e); return; }
      t.oncomplete = () => resolve(req ? req.result : undefined);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    }));
  }

  const Media = {
    isRef(v) { return typeof v === 'string' && /^idb:\/\//i.test(v); },
    idOf(v) { return String(v).replace(/^idb:\/\//i, ''); },
    refOf(id) { return 'idb://' + id; },
    /** 정적으로 함께 배포하는 이미지 표(js/custom-assets.js)에서 주소를 찾습니다. */
    staticSrc(id) {
      const m = window.PICK_ASSET_MAP;
      const v = m && m[id];
      return (typeof v === 'string' && v) ? v : '';
    },
    /** 이 사진을 정적 표나 묶음 파일에서 불러올 수 있는지 (IndexedDB 조회 생략용) */
    hasStatic(id) {
      if (Media.staticSrc(id)) return true;
      const idx = window.PICK_ASSET_INDEX;
      return !!(idx && idx[id]);
    },
    url(v) {
      if (!Media.isRef(v)) return '';
      const id = Media.idOf(v);
      return urls.get(id) || Media.staticSrc(id) || '';
    },
    async put(id, dataUrl) {
      await tx('readwrite', (st) => st.put(dataUrl, id));
      urls.set(id, dataUrl);
      return Media.refOf(id);
    },
    async get(id) {
      return tx('readonly', (st) => st.get(id));
    },
    /** idb:// 주소를 실제 DataURL 로 ( 캐시 → IndexedDB 순서, 없으면 '' ) */
    async resolve(v) {
      if (!Media.isRef(v)) return '';
      const id = Media.idOf(v);
      let d = urls.get(id) || Media.staticSrc(id);
      if (!d) {
        /* 함께 배포한 묶음 파일(시뮬)이라면 그때 불러옵니다. */
        if (typeof window.PICK_ASSET_LOAD === 'function') {
          try { d = await window.PICK_ASSET_LOAD(id); } catch (e) { d = null; }
          d = Media.staticSrc(id) || d || '';
        }
      }
      if (!d) {
        try { d = await Media.get(id); } catch (e) { d = null; }
      }
      if (d) { urls.set(id, d); return d; }
      return '';
    },
    async del(v) {
      const id = Media.idOf(v);
      try { await tx('readwrite', (st) => st.delete(id)); } catch (e) { /* 무시 */ }
      urls.delete(id);
    },
    /** 게시글 데이터 안의 idb:// 주소들을 미리 불러와 둡니다. */
    async hydrate(data) {
      const refs = new Set();
      const walk = (v) => {
        if (typeof v === 'string') { if (Media.isRef(v)) refs.add(Media.idOf(v)); return; }
        if (Array.isArray(v)) { v.forEach(walk); return; }
        if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k]));
      };
      walk(data);
      let loaded = 0;
      await Promise.all(Array.from(refs).map(async (id) => {
        if (urls.has(id)) return;
        if (Media.hasStatic(id)) return;   // 함께 배포한 사진은 IndexedDB 조회를 건너뜁니다
        try {
          const d = await Media.get(id);
          if (d) { urls.set(id, d); loaded++; }
        } catch (e) { /* 무시 */ }
      }));
      return { refs: refs.size, loaded: loaded };
    },
    /** 저장된 이미지 전부를 { id: dataURL } 로 꺼냅니다 (관리자 백업용). */
    async dump() {
      const out = {};
      let ids = [];
      try { ids = await tx('readonly', (st) => st.getAllKeys()); } catch (e) { return out; }
      for (const id of (ids || [])) {
        try {
          const d = urls.get(id) || await Media.get(id);
          if (typeof d === 'string' && d) { out[id] = d; urls.set(id, d); }
        } catch (e) { /* 무시 */ }
      }
      return out;
    },
    /** 저장된 이미지를 전부 지우고 { id: dataURL } 로 다시 채웁니다 (전체 백업 복원용). */
    async replaceAll(map) {
      const src = (map && typeof map === 'object') ? map : {};
      const ids = Object.keys(src).filter((id) => typeof src[id] === 'string' && src[id]);
      await tx('readwrite', (st) => {
        st.clear();
        ids.forEach((id) => st.put(src[id], id));
        return null;
      });
      urls.clear();
      ids.forEach((id) => urls.set(id, src[id]));
      return ids.length;
    },
    /** 저장된 이미지를 지우지 않고 { id: dataURL } 를 더합니다 (게시글·사진만 복원용). */
    async putAll(map) {
      const src = (map && typeof map === 'object') ? map : {};
      const ids = Object.keys(src).filter((id) => typeof src[id] === 'string' && src[id]);
      if (!ids.length) return 0;
      await tx('readwrite', (st) => {
        ids.forEach((id) => st.put(src[id], id));
        return null;
      });
      ids.forEach((id) => urls.set(id, src[id]));
      return ids.length;
    },
    /** 저장된 이미지 개수 */
    async count() {
      try {
        const ids = await tx('readonly', (st) => st.getAllKeys());
        return (ids || []).length;
      } catch (e) { return 0; }
    },
    /** 복사본의 idb:// 주소를 dataURL 로 펼칩니다 (Supabase 저장용). */
    async expand(value) {
      if (typeof value === 'string') {
        if (!Media.isRef(value)) return value;
        let d = urls.get(Media.idOf(value));
        if (!d) { try { d = await Media.get(Media.idOf(value)); } catch (e) { d = null; } }
        return d || value;
      }
      if (Array.isArray(value)) {
        const out = [];
        for (const v of value) out.push(await Media.expand(v));
        return out;
      }
      if (value && typeof value === 'object') {
        const out = {};
        for (const k of Object.keys(value)) out[k] = await Media.expand(value[k]);
        return out;
      }
      return value;
    }
  };
  return Media;
})();
