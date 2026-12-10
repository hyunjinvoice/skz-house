/* ==========================================================================
   PICK! 0320 · 데이터 레이어
   --------------------------------------------------------------------------
   같은 API 를 두 가지 저장소로 구현합니다.
     · mode = 'supabase' : Supabase REST + RPC (실시간 공유 재고)
     · mode = 'local'    : localStorage (키가 없을 때 / 연결 실패 시 데모)
   ========================================================================== */
(function () {
  const CFG = window.PICK_CONFIG;
  const LS_STATE = 'pick0320.state.v1';
  const LS_GUEST = 'pick0320.guest.v1';
  const LS_MY_ENTRIES = 'pick0320.myentries.v1';
  const LS_MY_WINS = 'pick0320.mywins.v1';
  const LS_SOUND = 'pick0320.sound';
  const LS_POLA = 'pick0320.seenPolaroids.v1';
  const LS_COLLECTED = 'pick0320.collectedPolaroids.v1';   // 도감용 영구 수집 기록(자동 리셋 없음)

  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const RANK_KEYS = [1, 0];

  /* ── 유틸 ─────────────────────────────────────────────── */
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function todayKey() {
    try {
      return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
    } catch (e) {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  function randomCode(rank) {
    let s = '';
    const buf = new Uint8Array(4);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (let i = 0; i < 4; i++) s += CODE_ALPHABET[buf[i] % CODE_ALPHABET.length];
    const meta = CFG.RANKS[rank] || CFG.RANKS[0];
    return 'PICK0320-' + meta.short + '-' + s;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 용량 초과 등 무시 */ }
  }

  function clampInt(v, min, max, def) {
    const n = parseInt(v, 10);
    if (isNaN(n)) return def;
    return Math.max(min, Math.min(max, n));
  }

  function normalizeStock(row) {
    const src = row || {};
    const read = function (k) {
      if (src['stock_' + k] !== undefined) return src['stock_' + k];
      if (src[k] !== undefined) return src[k];
      if (src[String(k)] !== undefined) return src[String(k)];
      return 0;
    };
    /* 2026-12-03 · 단일 상품 통일: 상품 당첨(1) + 참여상(0) 두 종류만 써요. */
    return {
      1: clampInt(read(1), 0, 999, 0),
      0: clampInt(read(0), 0, 999, 0)
    };
  }

  /* ── 참여상 폴라로이드 (비복원 추첨) ────────────────────
     같은 브라우저에서 12종이 겹치지 않게 한 장씩 나오고,
     12장을 다 받으면 기록을 비워 처음부터 다시 돌려요.        */
  function polaMeta() {
    const P = CFG.POLAROIDS || {};
    const count = clampInt(P.COUNT, 1, 99, 12);
    return {
      count: count,
      dir: P.DIR || 'assets/img/',
      prefix: P.PREFIX || 'pola-',
      downloadPrefix: P.DOWNLOAD_PREFIX || 'hyunjin-polaroid-'
    };
  }

  function polaFile(no) {
    const m = polaMeta();
    return m.prefix + String(no).padStart(2, '0') + '.png';
  }

  let memPola = [];        // localStorage를 못 쓰는 환경(사생활 보호 모드 등)용 메모리 백업
  let memCollected = [];   // 도감용 영구 수집 기록의 메모리 백업

  function seenPolaroids() {
    const m = polaMeta();
    let raw;
    try {
      const s = localStorage.getItem(LS_POLA);
      raw = s ? JSON.parse(s) : null;
    } catch (e) { raw = null; }
    if (!Array.isArray(raw)) raw = memPola;
    const seen = [];
    raw.forEach(function (n) {
      const v = parseInt(n, 10);
      if (v >= 1 && v <= m.count && seen.indexOf(v) < 0) seen.push(v);
    });
    return seen;
  }

  /* 도감(영구 수집) — seenPolaroids 가 12장을 다 모아 비워져도 이 기록은 남습니다. */
  function collectedPolaroids() {
    const m = polaMeta();
    let raw;
    try {
      const s = localStorage.getItem(LS_COLLECTED);
      raw = s ? JSON.parse(s) : null;
    } catch (e) { raw = null; }
    if (!Array.isArray(raw)) raw = memCollected;
    const out = [];
    raw.forEach(function (n) {
      const v = parseInt(n, 10);
      if (v >= 1 && v <= m.count && out.indexOf(v) < 0) out.push(v);
    });
    return out.sort(function (a, b) { return a - b; });
  }

  function collectPolaroid(no) {
    const list = collectedPolaroids();
    if (list.indexOf(no) < 0) list.push(no);
    memCollected = list.slice().sort(function (a, b) { return a - b; });
    writeJSON(LS_COLLECTED, memCollected);
    return memCollected;
  }

  function nextPolaroid() {
    const m = polaMeta();
    let seen = seenPolaroids();
    if (seen.length >= m.count) seen = [];       // 한 바퀴 다 돌면 리셋
    const pool = [];
    for (let i = 1; i <= m.count; i++) if (seen.indexOf(i) < 0) pool.push(i);
    const no = pool[Math.floor(Math.random() * pool.length)];
    seen.push(no);
    memPola = seen.slice();
    writeJSON(LS_POLA, seen);
    collectPolaroid(no);   // 도감에는 영구히 기록
    return {
      no: no,
      src: m.dir + polaFile(no),
      file: m.downloadPrefix + String(no).padStart(2, '0') + '.png',
      index: seen.length,
      total: m.count,
      rest: m.count - seen.length
    };
  }

  function stockTotal(stock) {
    return RANK_KEYS.reduce(function (a, k) { return a + (stock[k] || 0); }, 0);
  }

  /* ── 로컬 저장소 ──────────────────────────────────────── */
  const Local = {
    _read() {
      const s = readJSON(LS_STATE, null);
      if (s && s.stock) {
        /* 2026-12-03 이전 저장값(1·2·3등 + 참여상 50개)은 단일 상품 100개 규칙으로 옮깁니다.
           옛 당첨 기록은 보관함으로 넘기고 재고만 새로 채워요. */
        const prevInit = s.initial || {};
        const legacy = prevInit[2] !== undefined || prevInit[3] !== undefined || s.stock[2] !== undefined || s.stock[3] !== undefined;
        s.stock = normalizeStock(s.stock);
        s.initial = normalizeStock(prevInit);
        s.entries = Array.isArray(s.entries) ? s.entries : [];
        s.wins = Array.isArray(s.wins) ? s.wins : [];
        s.archive = Array.isArray(s.archive) ? s.archive : [];
        s.round = s.round || 1;
        if (legacy) {
          s.archive = s.archive.concat(s.wins.filter(function (w) { return Number(w.round) === Number(s.round); }));
          s.wins = s.wins.filter(function (w) { return Number(w.round) !== Number(s.round); });
          s.round = (s.round || 1) + 1;
          s.stock = normalizeStock(CFG.INITIAL_STOCK);
          s.initial = normalizeStock(CFG.INITIAL_STOCK);
        }
        if (!s.initial[1] && !s.initial[0]) s.initial = normalizeStock(CFG.INITIAL_STOCK);
        return s;
      }
      return {
        round: 1,
        stock: normalizeStock(CFG.INITIAL_STOCK),
        initial: normalizeStock(CFG.INITIAL_STOCK),
        entries: [],
        wins: [],
        archive: [],
        updatedAt: Date.now()
      };
    },
    _write(s) {
      s.updatedAt = Date.now();
      // 방명록/당첨 기록은 최근 400건만 보관
      if (s.entries.length > 400) s.entries = s.entries.slice(0, 400);
      if (s.wins.length > 400) s.wins = s.wins.slice(0, 400);
      writeJSON(LS_STATE, s);
    },
    _guestId() {
      let id = localStorage.getItem(LS_GUEST);
      if (!id) { id = uuid(); try { localStorage.setItem(LS_GUEST, id); } catch (e) {} }
      return id;
    },
    _guest(s) {
      const id = this._guestId();
      if (!s.guests) s.guests = {};
      if (!s.guests[id]) s.guests[id] = { tokens: 0, today: '', todayCount: 0, name: '' };
      const g = s.guests[id];
      if (g.today !== todayKey()) { g.today = todayKey(); g.todayCount = 0; }
      return g;
    },

    async load() {
      const s = this._read();
      const g = this._guest(s);
      this._write(s);
      const mine = readJSON(LS_MY_ENTRIES, []);
      return {
        mode: 'local',
        round: s.round,
        stock: Object.assign({}, s.stock),
        initial: Object.assign({}, s.initial),
        entries: s.entries.slice(0, 80),
        myEntryIds: mine.slice(0, 200),
        wins: s.wins.filter(function (w) { return w.round === s.round; }).slice(0, 100),
        me: {
          tokens: g.tokens,
          todayCount: g.todayCount,
          limit: CFG.DAILY_LIMIT,
          name: g.name || ''
        }
      };
    },

    async submitEntry(name, message, font) {
      const s = this._read();
      const g = this._guest(s);
      const limit = CFG.DAILY_LIMIT;
      if (g.todayCount >= limit) {
        return { ok: false, error: 'daily_limit', limit: limit, todayCount: g.todayCount };
      }
      const clean = String(message || '').trim();
      if (!clean) return { ok: false, error: 'empty_message' };
      if (clean.length > 140) return { ok: false, error: 'too_long' };

      const entry = {
        id: uuid(),
        name: String(name || '').trim().slice(0, 16) || '익명의 스테이',
        message: clean,
        font: String(font || '').slice(0, 40),
        created_at: new Date().toISOString(),
        round: s.round
      };
      s.entries.unshift(entry);
      g.tokens += 1;
      g.todayCount += 1;
      g.name = entry.name;
      this._write(s);

      const mine = readJSON(LS_MY_ENTRIES, []);
      mine.unshift(entry.id);
      writeJSON(LS_MY_ENTRIES, mine.slice(0, 300));

      return { ok: true, tokens: g.tokens, todayCount: g.todayCount, limit: limit, entry: entry };
    },

    /* ── 내가 쓴 글 수정 / 삭제 (로컬 데모 모드) ─────────────── */
    _isMine(id) {
      return readJSON(LS_MY_ENTRIES, []).map(String).indexOf(String(id)) >= 0;
    },
    async editEntry(id, message) {
      const clean = String(message || '').trim();
      if (!clean) return { ok: false, error: 'empty_message' };
      if (clean.length > 140) return { ok: false, error: 'too_long' };
      if (!this._isMine(id)) return { ok: false, error: 'not_mine' };
      const s = this._read();
      const e = (s.entries || []).find(function (x) { return String(x.id) === String(id); });
      if (!e) return { ok: false, error: 'not_found' };
      e.message = clean;
      e.edited_at = new Date().toISOString();
      this._write(s);
      return { ok: true, entry: e };
    },
    async deleteEntry(id) {
      if (!this._isMine(id)) return { ok: false, error: 'not_mine' };
      const s = this._read();
      const before = (s.entries || []).length;
      s.entries = (s.entries || []).filter(function (x) { return String(x.id) !== String(id); });
      this._write(s);
      writeJSON(LS_MY_ENTRIES, readJSON(LS_MY_ENTRIES, []).filter(function (x) { return String(x) !== String(id); }));
      return { ok: true, deleted: before - s.entries.length };
    },

    async draw(rank) {
      const s = this._read();
      const g = this._guest(s);
      if (g.tokens < 1) return { ok: false, error: 'no_token' };

      let r = RANK_KEYS.indexOf(rank) >= 0 ? rank : 0;
      let fellBack = false;
      if (s.stock[r] <= 0) { r = 0; fellBack = true; }
      if (s.stock[r] <= 0) {
        return { ok: false, error: 'sold_out', stock: Object.assign({}, s.stock) };
      }

      s.stock[r] -= 1;
      g.tokens -= 1;
      const win = {
        id: uuid(),
        code: randomCode(r),
        rank: r,
        name: g.name || '익명의 스테이',
        created_at: new Date().toISOString(),
        round: s.round
      };
      s.wins.unshift(win);
      this._write(s);

      const myWins = readJSON(LS_MY_WINS, []);
      myWins.unshift({ rank: r, code: win.code, at: win.created_at, round: s.round });
      writeJSON(LS_MY_WINS, myWins.slice(0, 40));

      return {
        ok: true, rank: r, code: win.code, fellBack: fellBack,
        tokens: g.tokens, stock: Object.assign({}, s.stock)
      };
    },

    async adminState(pw) {
      if (String(pw) !== String(CFG.ADMIN_PASSWORD)) return { ok: false, error: 'bad_password' };
      const s = this._read();
      const guests = s.guests ? Object.keys(s.guests) : [];
      let tokensTotal = 0;
      guests.forEach(function (k) { tokensTotal += s.guests[k].tokens || 0; });
      return {
        ok: true,
        round: s.round,
        stock: Object.assign({}, s.stock),
        wins: s.wins.slice(0, 200),
        entries: s.entries.length,
        guests: guests.length,
        tokens: tokensTotal
      };
    },

    /* ── 방명록 관리 (관리자) ─────────────────────────── */
    async adminEntries(pw) {
      if (String(pw) !== String(CFG.ADMIN_PASSWORD)) return { ok: false, error: 'bad_password' };
      const s = this._read();
      return {
        ok: true,
        entries: s.entries.map(function (e) {
          return { id: e.id, name: e.name, message: e.message, font: e.font || '', created_at: e.created_at };
        })
      };
    },

    /** ids 를 주면 그 글만, ids 가 null 이면 전체 삭제 */
    async adminDeleteEntries(pw, ids) {
      if (String(pw) !== String(CFG.ADMIN_PASSWORD)) return { ok: false, error: 'bad_password' };
      const s = this._read();
      const set = (ids === null || ids === undefined) ? null : new Set(ids.map(String));
      const before = s.entries.length;
      s.entries = set ? s.entries.filter(function (e) { return !set.has(String(e.id)); }) : [];
      const deleted = before - s.entries.length;
      this._write(s);
      const mine = readJSON(LS_MY_ENTRIES, []).filter(function (id) { return !set || !set.has(String(id)); });
      writeJSON(LS_MY_ENTRIES, mine);
      return { ok: true, deleted: deleted, left: s.entries.length };
    },

    /* ── 기기별 토큰 지급 (2026-12-03) ───────────────────
       · addTokens: 지금 브라우저(내 기기)에 충전 코드로 넣을 때
       · adminGrant: 관리자가 기기 ID(게스트 ID)를 지정해 바로 넣을 때 */
    async addTokens(n) {
      const add = Math.max(1, Math.min(999, parseInt(n, 10) || 0));
      if (!add) return { ok: false, error: 'bad_amount' };
      const s = this._read();
      const g = this._guest(s);
      g.tokens = Math.min(99999, (Number(g.tokens) || 0) + add);
      this._write(s);
      return { ok: true, added: add, tokens: g.tokens };
    },

    async adminGrant(pw, guestId, n) {
      if (String(pw) !== String(CFG.ADMIN_PASSWORD)) return { ok: false, error: 'bad_password' };
      const add = Math.max(1, Math.min(999, parseInt(n, 10) || 0));
      const target = String(guestId || '').trim();
      if (!add || !target) return { ok: false, error: 'bad_input' };
      const s = this._read();
      if (!s.guests) s.guests = {};
      if (!s.guests[target]) s.guests[target] = { tokens: 0, today: '', todayCount: 0, name: '' };
      s.guests[target].tokens = Math.min(99999, (Number(s.guests[target].tokens) || 0) + add);
      s.grants = Array.isArray(s.grants) ? s.grants : [];
      s.grants.unshift({ guest: target, tokens: add, at: new Date().toISOString() });
      s.grants = s.grants.slice(0, 200);
      this._write(s);
      return { ok: true, added: add, guest: target, tokens: s.guests[target].tokens };
    },

    async adminReset(pw) {
      if (String(pw) !== String(CFG.ADMIN_PASSWORD)) return { ok: false, error: 'bad_password' };
      const s = this._read();
      s.archive = (s.archive || []).concat(s.wins);
      s.wins = [];
      s.round = (s.round || 1) + 1;
      s.stock = normalizeStock(CFG.INITIAL_STOCK);
      s.initial = normalizeStock(CFG.INITIAL_STOCK);
      this._write(s);
      return { ok: true, round: s.round, stock: Object.assign({}, s.stock) };
    }
  };

  /* ── Supabase ─────────────────────────────────────────── */
  const Remote = {
    url: '',
    key: '',
    guestId: localStorage.getItem(LS_GUEST) || '',

    headers(extra) {
      const h = {
        apikey: this.key,
        'Content-Type': 'application/json'
      };
      /* 새 Supabase 키(sb_publishable_…)는 apikey 헤더만으로 인증됩니다.
         예전 anon JWT(eyJ…)는 Authorization 헤더도 함께 보내야 합니다. */
      if (/^eyJ/.test(this.key)) h.Authorization = 'Bearer ' + this.key;
      return Object.assign(h, extra || {});
    },

    async rest(path, opts) {
      const res = await fetch(this.url.replace(/\/$/, '') + '/rest/v1/' + path, Object.assign({
        headers: this.headers()
      }, opts || {}));
      if (!res.ok) {
        const text = await res.text().catch(function () { return ''; });
        throw new Error('Supabase ' + res.status + ' ' + text.slice(0, 200));
      }
      if (res.status === 204) return null;
      return res.json();
    },

    async rpc(fn, args) {
      const res = await fetch(this.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(args || {})
      });
      const text = await res.text();
      if (!res.ok) throw new Error('RPC ' + fn + ' ' + res.status + ' ' + text.slice(0, 200));
      try { return text ? JSON.parse(text) : null; } catch (e) { return null; }
    },

    guest() {
      if (!this.guestId) {
        this.guestId = uuid();
        try { localStorage.setItem(LS_GUEST, this.guestId); } catch (e) {}
      }
      return this.guestId;
    },

    async load() {
      const rows = await this.rest('pick_state?id=eq.1&select=*');
      if (!rows || !rows.length) throw new Error('pick_state 테이블이 비어 있어요. supabase-schema.sql 을 실행해 주세요.');
      const row = rows[0];
      const round = row.round || 1;

      const [entries, wins, status] = await Promise.all([
        this.rest('pick_entries?select=id,name,message,created_at&order=created_at.desc&limit=80'),
        this.rest('pick_wins?select=id,name,rank,code,created_at&round=eq.' + round + '&order=created_at.desc&limit=100'),
        this.rpc('pick_status', { p_guest_id: this.guest() }).catch(function () { return null; })
      ]);

      const mine = readJSON(LS_MY_ENTRIES, []);
      return {
        mode: 'supabase',
        round: round,
        stock: normalizeStock(row),
        initial: normalizeStock(CFG.INITIAL_STOCK),
        entries: (entries || []).map(function (e) {
          return { id: e.id, name: e.name, message: e.message, created_at: e.created_at };
        }),
        myEntryIds: mine,
        wins: (wins || []).map(function (w) {
          return { id: w.id, name: w.name, rank: Number(w.rank), code: w.code, created_at: w.created_at };
        }),
        me: {
          tokens: status && status.ok ? (status.tokens || 0) : 0,
          todayCount: status && status.ok ? (status.today_count || 0) : 0,
          limit: status && status.ok ? (status.limit || CFG.DAILY_LIMIT) : CFG.DAILY_LIMIT,
          name: (status && status.nickname) || ''
        }
      };
    },

    async submitEntry(name, message, font) {
      const clean = String(message || '').trim();
      if (!clean) return { ok: false, error: 'empty_message' };
      if (clean.length > 140) return { ok: false, error: 'too_long' };
      const res = await this.rpc('pick_give_token', {
        p_guest_id: this.guest(),
        p_name: String(name || '').trim().slice(0, 16),
        p_message: clean
      });
      if (!res || !res.ok) {
        return {
          ok: false,
          error: (res && res.error) || 'server',
          limit: (res && res.limit) || CFG.DAILY_LIMIT,
          todayCount: (res && res.today_count) || 0
        };
      }
      /* 내가 쓴 글 id 를 남겨 두면 그 글에만 수정·삭제 버튼이 붙어요 */
      if (res.entry_id) {
        const mineIds = readJSON(LS_MY_ENTRIES, []);
        mineIds.unshift(String(res.entry_id));
        writeJSON(LS_MY_ENTRIES, mineIds.slice(0, 300));
      }
      return {
        ok: true,
        tokens: res.tokens,
        todayCount: res.today_count,
        limit: res.limit || CFG.DAILY_LIMIT,
        entry_id: res.entry_id || null
      };
    },

    /* ── 내가 쓴 글 수정 / 삭제 (Supabase 모드 · guest_id 로 소유 확인) ── */
    async editEntry(id, message) {
      const clean = String(message || '').trim();
      if (!clean) return { ok: false, error: 'empty_message' };
      const res = await this.rpc('pick_guestbook_edit', {
        p_guest_id: this.guest(), p_entry_id: id, p_message: clean
      });
      return res || { ok: false, error: 'server' };
    },
    async deleteEntry(id) {
      const res = await this.rpc('pick_guestbook_delete', {
        p_guest_id: this.guest(), p_entry_id: id
      });
      if (res && res.ok) {
        writeJSON(LS_MY_ENTRIES, readJSON(LS_MY_ENTRIES, []).filter(function (x) { return String(x) !== String(id); }));
      }
      return res || { ok: false, error: 'server' };
    },

    async draw(rank) {
      const res = await this.rpc('pick_draw', {
        p_guest_id: this.guest(),
        p_rank: RANK_KEYS.indexOf(rank) >= 0 ? rank : 0
      });
      if (!res || !res.ok) {
        return { ok: false, error: (res && res.error) || 'server', stock: res && res.stock };
      }
      const myWins = readJSON(LS_MY_WINS, []);
      myWins.unshift({ rank: Number(res.rank), code: res.code, at: new Date().toISOString(), round: null });
      writeJSON(LS_MY_WINS, myWins.slice(0, 40));
      return {
        ok: true,
        rank: Number(res.rank),
        code: res.code,
        fellBack: !!res.fallback,
        tokens: res.tokens,
        stock: res.stock ? normalizeStock(res.stock) : null
      };
    },

    async adminState(pw) {
      const res = await this.rpc('pick_admin_state', { p_pw: String(pw) });
      if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'bad_password' };
      return {
        ok: true,
        round: res.round,
        stock: normalizeStock(res.stock || {}),
        wins: res.wins || [],
        entries: res.entries || 0,
        guests: res.guests || 0,
        tokens: res.tokens || 0
      };
    },

    async adminReset(pw) {
      const res = await this.rpc('pick_admin_reset', { p_pw: String(pw) });
      if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'bad_password' };
      return { ok: true, round: res.round, stock: normalizeStock(res.stock || {}) };
    },

    /* ── 방명록 관리 (관리자) ─────────────────────────── */
    async adminEntries(pw) {
      const res = await this.rpc('pick_admin_entries', { p_pw: String(pw) });
      if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'bad_password' };
      return { ok: true, entries: res.entries || [] };
    },

    async adminDeleteEntries(pw, ids) {
      if (Array.isArray(ids) && !ids.length) return { ok: false, error: 'no_ids' };
      const res = await this.rpc('pick_admin_entries_delete', {
        p_pw: String(pw),
        p_ids: (ids === null || ids === undefined) ? null : ids.map(String)
      });
      if (!res || !res.ok) return { ok: false, error: (res && res.error) || 'bad_password' };
      return { ok: true, deleted: res.deleted || 0, left: res.left || 0 };
    },

    /* ── 기기별 토큰 지급 (정식 오픈 · Supabase) ──────────
       · redeemCode : 1회용 코드 사용 (서버에서 기기 ID 확인 + 사용 처리)
       · adminGrantDevice : 관리자가 기기 ID만으로 바로 지급 */
    async redeemCode(code, device) {
      const res = await this.rpc('pick_redeem_code', {
        p_code: String(code || ''),
        p_device: String(device || '')
      });
      return res || { ok: false, error: 'server' };
    },

    async adminGrantDevice(pw, device, n) {
      const res = await this.rpc('pick_admin_grant_device', {
        p_pw: String(pw),
        p_device: String(device || ''),
        p_tokens: parseInt(n, 10) || 0
      });
      return res || { ok: false, error: 'server' };
    },

    /* ── 콘텐츠(관리자 편집) ──────────────────────────── */
    async contentGet() {
      const [cfgRows, postRows] = await Promise.all([
        this.rest('pick_site_config?select=key,value'),
        this.rest('pick_site_posts?select=id,view,pos,data&order=view.asc,pos.asc')
      ]);
      const out = {};
      (cfgRows || []).forEach(function (r) {
        if (r.key === 'home' || r.key === 'menu' || r.key === 'views') out[r.key] = r.value;
      });
      const buckets = {};
      (postRows || []).forEach(function (r) {
        const view = r.view;
        if (!buckets[view]) buckets[view] = [];
        buckets[view].push(Object.assign({ id: r.id }, r.data || {}));
      });
      Object.keys(buckets).forEach(function (view) {
        if (!buckets[view].length) return;
        if (view === 'perks_phone') { out.perks = out.perks || {}; out.perks.phone = buckets[view]; }
        else if (view === 'perks_tablet') { out.perks = out.perks || {}; out.perks.tablet = buckets[view]; }
        else if (view === 'art') out.artworks = buckets[view];
        else if (view === 'gallery' || view === 'cams' || view === 'playlist') out[view] = buckets[view];
      });
      return out;
    },

    async contentSaveMeta(pw, home, menu, views) {
      return this.rpc('pick_content_save_meta', {
        p_pw: String(pw),
        p_home: home || null,
        p_menu: menu || null,
        p_views: views || null
      });
    },

    async contentSaveSection(pw, view, items) {
      return this.rpc('pick_content_save_section', {
        p_pw: String(pw),
        p_view: String(view),
        p_items: (items || []).map(function (it) {
          const copy = Object.assign({}, it);
          delete copy.id;
          return copy;
        }),
        p_ids: (items || []).map(function (it) { return String(it.id || ''); })
      });
    }
  };

  /* ── 공개 API ─────────────────────────────────────────── */
  const PickStore = {
    mode: 'local',
    state: null,
    notice: '',
    _subs: [],

    async init() {
      const hasCfg = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
      if (hasCfg) {
        Remote.url = CFG.SUPABASE_URL;
        Remote.key = CFG.SUPABASE_ANON_KEY;
        try {
          await Remote.load();
          this.mode = 'supabase';
        } catch (err) {
          console.warn('[PICK] Supabase 연결 실패 → 로컬 모드로 전환:', err);
          this.mode = 'local';
          this.notice = '공유 서버에 연결하지 못해 이 브라우저에서만 저장되는 데모 모드로 실행 중이에요.';
        }
      } else {
        this.mode = 'local';
      }
      await this.refresh();
      return this.state;
    },

    _impl() { return this.mode === 'supabase' ? Remote : Local; },

    async refresh() {
      const impl = this._impl();
      try {
        this.state = await impl.load();
      } catch (err) {
        console.warn('[PICK] 새로고침 실패:', err);
        if (!this.state) throw err;
      }
      this._emit();
      return this.state;
    },

    subscribe(fn) {
      this._subs.push(fn);
      if (this.state) fn(this.state);
      return function () {
        const i = PickStore._subs.indexOf(fn);
        if (i >= 0) PickStore._subs.splice(i, 1);
      };
    },

    _emit() {
      const s = this.state;
      this._subs.slice().forEach(function (fn) { try { fn(s); } catch (e) { console.error(e); } });
    },

    async submitEntry(name, message, font) {
      const res = await this._impl().submitEntry(name, message, font);
      if (res.ok) await this.refresh();
      return res;
    },

    async editEntry(id, message) {
      const res = await this._impl().editEntry(id, message);
      if (res && res.ok) await this.refresh();
      return res || { ok: false, error: 'server' };
    },

    async deleteEntry(id) {
      const res = await this._impl().deleteEntry(id);
      if (res && res.ok) await this.refresh();
      return res || { ok: false, error: 'server' };
    },

    async draw(rank) {
      const res = await this._impl().draw(rank);
      if (res.ok) await this.refresh();
      return res;
    },

    async addTokens(n) {
      const impl = this._impl();
      if (!impl.addTokens) return { ok: false, error: 'unsupported' };
      const res = await impl.addTokens(n);
      if (res && res.ok) await this.refresh();
      return res;
    },
    redeemCode(code, device) {
      return (this.mode === 'supabase') ? Remote.redeemCode(code, device) : Promise.resolve({ ok: false, error: 'local' });
    },
    adminGrantDevice(pw, device, n) {
      return (this.mode === 'supabase') ? Remote.adminGrantDevice(pw, device, n) : Promise.resolve({ ok: false, error: 'local' });
    },
    adminGrant(pw, guestId, n) { return this._impl().adminGrant(pw, guestId, n); },
    adminState(pw) { return this._impl().adminState(pw); },
    adminReset(pw) { return this._impl().adminReset(pw); },
    adminEntries(pw) { return this._impl().adminEntries(pw); },
    adminDeleteEntries(pw, ids) { return this._impl().adminDeleteEntries(pw, ids); },
    contentGet() { return this.mode === 'supabase' ? Remote.contentGet() : Promise.resolve(null); },
    contentSaveMeta(pw, home, menu, views) { return Remote.contentSaveMeta(pw, home, menu, views); },
    contentSaveSection(pw, view, items) { return Remote.contentSaveSection(pw, view, items); },

    /* ── 보조 ───────────────────────────────────────────── */
    stockTotal(stock) { return stockTotal(stock || (this.state && this.state.stock) || {}); },
    myWins() { return readJSON(LS_MY_WINS, []); },
    nextPolaroid() { return nextPolaroid(); },
    seenPolaroids() { return seenPolaroids(); },
    resetPolaroids() { writeJSON(LS_POLA, []); },
    collectedPolaroids() { return collectedPolaroids(); },
    guestId() { return this.mode === 'supabase' ? Remote.guest() : Local._guestId(); },
    soundEnabled() { return localStorage.getItem(LS_SOUND) !== 'off'; },
    rankKeys() { return RANK_KEYS.slice(); }
  };

  window.PickStore = PickStore;
})();
