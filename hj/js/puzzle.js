/* ==========================================================================
   PICK! 0320 · 현진이 사진 퍼즐 (상품 없는 미니게임)
   --------------------------------------------------------------------------
   · 2026-12-03 개편
     - 난이도는 4×4부터 시작 (4×4 · 5×5)
     - 보드와 조각이 정확한 정사각형(1:1) — 사진을 가운데 기준으로 정사각형으로
       잘라(crop) 조각에 넣기 때문에 늘어나지 않아요.
     - 퍼즐 8종: 현진이 버전 4 + 현진이 그림버전 4
       (관리자 3311 → 🧩 퍼즐 에서 사진 등록·교체·초기화)
   · 조각 두 개를 차례로 눌러 자리를 바꾸는 방식, 상품·토큰 지급 없음.
   ========================================================================== */
window.PickPuzzle = (function () {
  const LS_BEST = 'pick0320.puzzleBest.v1';
  const LS_CFG = 'pick0320.puzzle.v1';
  const GROUP_LABEL = { photo: '현진이 버전', art: '현진이 그림버전' };
  const PHOTO_DEFAULTS = [
    { src: 'assets/gallery/jin-1.jpg', label: '화이트 스튜디오' },
    { src: 'assets/gallery/jin-2.jpg', label: '눈빛 한 컷' },
    { src: 'assets/gallery/jin-3.jpg', label: '촬영 사이' },
    { src: 'assets/gallery/jin-4.jpg', label: '의자에 기대어' }
  ];
  const el = (id) => document.getElementById(id);

  let design = 0;
  let n = 4;
  let tiles = [];
  let selected = -1;
  let moves = 0;
  let startedAt = 0;
  let timer = null;
  let solved = false;
  let inited = false;
  const cropCache = new Map();   // 원본 src → 정사각형 dataURL

  function readJSON(key, fb) {
    try {
      const raw = localStorage.getItem(key);
      const v = raw ? JSON.parse(raw) : fb;
      return v == null ? fb : v;
    } catch (e) { return fb; }
  }
  function writeJSON(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  /* ── 퍼즐 사진 8칸 (관리자 설정 → 없으면 기본값) ────────── */
  function cfg() {
    const raw = readJSON(LS_CFG, {});
    const out = { photo: [], art: [] };
    ['photo', 'art'].forEach((g) => {
      const list = Array.isArray(raw && raw[g]) ? raw[g] : [];
      for (let i = 0; i < 4; i++) {
        const it = list[i];
        out[g][i] = (it && it.src) ? { src: it.src, label: it.label || '' } : null;
      }
    });
    return out;
  }
  function saveCfg(c) { writeJSON(LS_CFG, c); }

  function artDefaults() {
    const list = ((window.PickCMS && window.PickCMS.data && window.PickCMS.data.artworks) || []).filter((a) => a && a.src);
    return list.slice(0, 4).map((a, i) => {
      const t = String(a.title || '').trim();
      const ok = t && t.length <= 18 && !/^[\d_\-.]+$/.test(t) && !/^\d{6,}/.test(t);
      return { src: a.src, label: ok ? t : '그림 ' + (i + 1) };
    });
  }

  /** 지금 화면에 쓸 8종 (0~3 사진, 4~7 그림) */
  function designs() {
    const c = cfg();
    const arts = artDefaults();
    const out = [];
    for (let i = 0; i < 4; i++) out.push(Object.assign({ group: 'photo' }, PHOTO_DEFAULTS[i], c.photo[i] || {}));
    for (let i = 0; i < 4; i++) {
      const base = arts[i] || { src: '', label: '현진이 그림 ' + (i + 1) };
      out.push(Object.assign({ group: 'art' }, base, c.art[i] || {}));
    }
    return out;
  }

  /* ── 정사각형으로 가운데 잘라 조각 배경 만들기 ─────────── */
  function resolveSrc(src) {
    const s = String(src || '');
    if (/^idb:\/\//i.test(s)) return (window.PickViews && window.PickViews.mediaSrc) ? window.PickViews.mediaSrc(s) : '';
    return s;
  }
  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }
  async function squareDataUrl(src) {
    const key = String(src || '');
    if (!key) return '';
    if (cropCache.has(key)) return cropCache.get(key);
    let url = resolveSrc(key);
    if (!url && window.PickMedia && /^idb:\/\//i.test(key)) {
      try { url = await window.PickMedia.resolve(key); } catch (e) { url = ''; }
    }
    const im = await loadImage(url);
    if (!im || !im.naturalWidth) { cropCache.set(key, ''); return ''; }
    const side = Math.min(720, Math.min(im.naturalWidth, im.naturalHeight));
    const sx = Math.round((im.naturalWidth - Math.min(im.naturalWidth, im.naturalHeight)) / 2);
    const sy = Math.round((im.naturalHeight - Math.min(im.naturalWidth, im.naturalHeight)) / 2);
    const base = Math.min(im.naturalWidth, im.naturalHeight);
    const cv = document.createElement('canvas');
    cv.width = side; cv.height = side;
    const ctx = cv.getContext('2d');
    try {
      ctx.drawImage(im, sx, sy, base, base, 0, 0, side, side);
      const out = cv.toDataURL('image/jpeg', 0.86);
      cropCache.set(key, out);
      return out;
    } catch (e) {
      cropCache.set(key, '');
      return '';
    }
  }
  async function designImage(i) {
    const d = designs()[i];
    if (!d || !d.src) return '';
    return await squareDataUrl(d.src);
  }

  /* ── 기록 ─────────────────────────────────────────────── */
  function readBest() { return readJSON(LS_BEST, {}) || {}; }
  function writeBest(o) { writeJSON(LS_BEST, o); }
  function fmt(ms) {
    const sec = Math.max(0, Math.round(ms / 1000));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function key() { return 'd' + design + '-' + n; }

  /* ── 게임 ─────────────────────────────────────────────── */
  async function shuffle() {
    const total = n * n;
    do {
      tiles = Array.from({ length: total }, function (_, i) { return i; });
      for (let i = total - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = tiles[i]; tiles[i] = tiles[j]; tiles[j] = t;
      }
    } while (isSolved());
    selected = -1;
    moves = 0;
    solved = false;
    startedAt = 0;
    stopTimer();
    if (el('pzTime')) el('pzTime').textContent = '0:00';
    if (el('pzMoves')) el('pzMoves').textContent = '0';
    if (el('pzDone')) el('pzDone').hidden = true;
    const best = readBest()[key()];
    if (el('pzBest')) el('pzBest').textContent = best ? (fmt(best.ms) + ' · ' + best.moves + '번') : '-';
    if (el('pzHint')) el('pzHint').textContent = '조각 두 개를 차례로 누르면 자리가 바뀌어요';
    const img = await designImage(design);
    paint(img);
  }

  function isSolved() {
    return tiles.every(function (piece, i) { return piece === i; });
  }

  function paint(img) {
    const board = el('pzBoard');
    if (!board) return;
    board.style.setProperty('--n', n);
    const shot = img != null ? img : (board.dataset.img || '');
    if (img != null) board.dataset.img = img;
    const bg = shot ? 'background-image:url(\'' + shot + '\');' : 'background-image:none;background:#ffe3ee;';
    board.innerHTML = tiles.map(function (piece, slot) {
      const r = Math.floor(piece / n), c = piece % n;
      const sel = slot === selected ? ' is-sel' : '';
      return '<button class="pz-tile' + sel + '" type="button" role="gridcell" data-slot="' + slot + '"' +
        ' data-piece="' + piece + '"' +
        ' aria-label="' + (slot + 1) + '번 자리 조각"' +
        ' style="' + bg +
        'background-size:' + (n * 100) + '% ' + (n * 100) + '%;' +
        'background-position:' + (n > 1 ? (c / (n - 1)) * 100 : 0) + '% ' + (n > 1 ? (r / (n - 1)) * 100 : 0) + '%;">' +
        '</button>';
    }).join('');
  }

  function startTimer() {
    if (timer) return;
    startedAt = Date.now();
    timer = setInterval(function () {
      if (el('pzTime')) el('pzTime').textContent = fmt(Date.now() - startedAt);
    }, 500);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function tap(slot) {
    if (solved) return;
    if (selected < 0) {
      selected = slot;
      paint();
      startTimer();
      return;
    }
    if (selected === slot) { selected = -1; paint(); return; }
    const t = tiles[selected];
    tiles[selected] = tiles[slot];
    tiles[slot] = t;
    selected = -1;
    moves += 1;
    if (el('pzMoves')) el('pzMoves').textContent = moves;
    paint();
    if (isSolved()) finish();
  }

  function finish() {
    solved = true;
    const ms = startedAt ? Date.now() - startedAt : 0;
    stopTimer();
    if (el('pzTime')) el('pzTime').textContent = fmt(ms);
    const best = readBest();
    const prev = best[key()];
    const better = !prev || ms < prev.ms || (ms === prev.ms && moves < prev.moves);
    if (better) {
      best[key()] = { ms: ms, moves: moves, at: new Date().toISOString() };
      writeBest(best);
    }
    if (el('pzBest')) el('pzBest').textContent = fmt(best[key()].ms) + ' · ' + best[key()].moves + '번';
    if (el('pzDoneSub')) {
      el('pzDoneSub').textContent = (n * n) + '조각 · ' + fmt(ms) + ' · ' + moves + '번 만에 완성!' +
        (better ? ' 🏆 새 최고 기록이에요!' : '');
    }
    if (el('pzDone')) el('pzDone').hidden = false;
    if (el('pzHint')) el('pzHint').textContent = '완성! 다른 사진이나 난이도로도 도전해 보세요';
  }

  async function setDesign(i) {
    const all = designs();
    design = Math.max(0, Math.min(all.length - 1, i));
    document.querySelectorAll('#pzThumbs .pz-thumb').forEach(function (b, idx) {
      b.classList.toggle('is-on', idx === design);
      b.setAttribute('aria-pressed', idx === design ? 'true' : 'false');
    });
    await shuffle();
  }

  async function setLevel(v) {
    n = Number(v) === 5 ? 5 : 4;
    document.querySelectorAll('.pz-lv').forEach(function (b) {
      const on = Number(b.dataset.lv) === n;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    await shuffle();
  }

  /* ── 썸네일 8칸 ────────────────────────────────────────── */
  async function paintThumbs() {
    const box = el('pzThumbs');
    if (!box) return;
    const list = designs();
    box.innerHTML = list.map(function (d, i) {
      return '<button class="pz-thumb' + (i === design ? ' is-on' : '') + (d.group === 'art' ? ' is-art' : '') +
        '" type="button" data-d="' + i + '" aria-pressed="' + (i === design) + '" aria-label="' + (i + 1) + '번 퍼즐 사진">' +
        '<img alt="" loading="lazy" />' +
        '<span class="pz-thumb-no">' + (i + 1) + '</span>' +
        '<span class="pz-thumb-tag">' + (d.group === 'art' ? '그림' : '사진') + '</span>' +
        '</button>';
    }).join('');
    for (let i = 0; i < list.length; i++) {
      const btn = box.querySelector('.pz-thumb[data-d="' + i + '"] img');
      if (!btn) continue;
      const u = await designImage(i);
      if (u) btn.src = u;
      else btn.closest('.pz-thumb').classList.add('is-empty');
    }
    const lbl = document.querySelector('.pz-pick .pz-label');
    if (lbl) lbl.innerHTML = '🖼️ 퍼즐 디자인 <b>8</b>가지 <small>· 현진이 4 + 현진이 그림 4</small>';
  }

  async function refresh() {
    cropCache.clear();
    const box = el('pzThumbs');
    if (box) box.dataset.built = '';
    if (design >= designs().length) design = 0;
    await paintThumbs();
    await shuffle();
  }

  /* ── 초기화 ───────────────────────────────────────────── */
  function init() {
    if (inited) return;
    inited = true;
    const thumbs = el('pzThumbs');
    if (!thumbs) return;

    paintThumbs();
    thumbs.addEventListener('click', function (e) {
      const b = e.target.closest('[data-d]');
      if (b) setDesign(Number(b.dataset.d));
    });

    document.querySelectorAll('.pz-lv').forEach(function (b) {
      b.addEventListener('click', function () { setLevel(Number(b.dataset.lv)); });
    });
    el('pzBoard').addEventListener('click', function (e) {
      const t = e.target.closest('[data-slot]');
      if (t) tap(Number(t.dataset.slot));
    });
    if (el('pzShuffle')) el('pzShuffle').addEventListener('click', shuffle);
    if (el('pzAgain')) el('pzAgain').addEventListener('click', shuffle);
    if (el('pzNext')) el('pzNext').addEventListener('click', function () { setDesign((design + 1) % 8); });

    document.addEventListener('pick:view', function (e) {
      if (e.detail === 'puzzle' && !solved && moves === 0) shuffle();
    });
    shuffle();
  }

  return {
    init: init,
    refresh: refresh,
    shuffle: shuffle,
    designs: function () { return designs(); },
    config: cfg,
    setSlot: function (group, index, src, label) {
      const c = cfg();
      if (!c[group] || index < 0 || index > 3) return false;
      c[group][index] = { src: src, label: label || '' };
      saveCfg(c);
      cropCache.clear();
      return true;
    },
    resetSlot: function (group, index) {
      const c = cfg();
      if (!c[group] || index < 0 || index > 3) return false;
      c[group][index] = null;
      saveCfg(c);
      cropCache.clear();
      return true;
    },
    groupLabel: GROUP_LABEL
  };
})();
