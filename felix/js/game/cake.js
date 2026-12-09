/* =========================================================
   용복이의 케이크 가게 0915 — cake.js  (v2 · 탑뷰/측면뷰 · 손짜기 파이핑)
   케이크 상태 · 기하 · 탑뷰/측면뷰 캔버스 렌더러 · 단면 렌더러
   ========================================================= */
window.Cake = (function () {
  'use strict';

  const W = 900, H = 900;

  /* ── 탑뷰(항공) 프레임 ─────────────────────────────── */
  const TCX = 450, TCY = 452, TR = 318;

  /* ── 측면뷰(입체) 프레임 ───────────────────────────── */
  const CX = 450, FLOOR = 760;

  const SHAPE_NAMES = { round: '원형', heart: '하트형', square: '사각형', star: '별 모양' };
  const SHAPE_GLYPH = { round: '●', heart: '♥', square: '■', star: '★' };

  const COLORS = {
    pink:   { hex: '#FFC2D3', deep: '#F49BB4', name: '파스텔 핑크' },
    sky:    { hex: '#BFE4FF', deep: '#8DC8EF', name: '하늘색' },
    yellow: { hex: '#FFE066', deep: '#F0C63C', name: '노랑' },
    mint:   { hex: '#C6F0DC', deep: '#93DCBE', name: '민트' },
    ivory:  { hex: '#FFF3D6', deep: '#EBD8A6', name: '아이보리' }
  };
  const COLOR_KEYS = ['yellow', 'pink', 'sky', 'mint', 'ivory'];

  const PIPING_COLORS = {
    white:  '#FFFFFF',
    cream:  '#FFF2D0',
    pink:   '#FFB4C9',
    yellow: '#FFE066',
    sky:    '#BFE4FF',
    mint:   '#B9EBD6',
    choco:  '#A9744F'
  };

  const FILLINGS = {
    strawberry: { name: '딸기잼',       color: '#E8536B', light: '#FFA3B1', kind: 'jam' },
    blueberry:  { name: '블루베리',     color: '#6E64C8', light: '#A7A0E8', kind: 'jam' },
    choco:      { name: '초코 가나슈',   color: '#6B4426', light: '#9C6B45', kind: 'ganache' },
    banana:     { name: '바나나',       color: '#F8E39B', light: '#FFF6D2', kind: 'slice' },
    cookie:     { name: '쿠키 크럼블',   color: '#C99B6B', light: '#E8C49B', kind: 'crumb' },
    cream:      { name: '생크림',       color: '#FFFBF2', light: '#FFFFFF', kind: 'cream' }
  };
  const FILLING_KEYS = ['strawberry', 'blueberry', 'choco', 'banana', 'cookie', 'cream'];

  const TIPS = {
    star:   { name: '별 모양',   icon: '⭐' },
    wave:   { name: '물결',      icon: '〰️' },
    flower: { name: '꽃 모양',   icon: '🌼' },
    drop:   { name: '둥근 방울', icon: '💧' }
  };
  const TIP_KEYS = ['star', 'wave', 'flower', 'drop'];

  const SKZOO = [
    { id: 'wolfchan',  name: '울프찬' },
    { id: 'leebit',    name: '리빗' },
    { id: 'dwaekki',   name: '돼끼' },
    { id: 'jiniret',   name: '지니렛' },
    { id: 'hanquokka', name: '한쿼카' },
    { id: 'bbokari',   name: '뽁아리' },
    { id: 'puppym',    name: '퍼핌' },
    { id: 'foxiny',    name: '폭시니' }
  ];

  const TOPPINGS = {
    strawberry: { name: '딸기',     cat: 'fruit',  size: 23 },
    cherry:     { name: '체리',     cat: 'fruit',  size: 21 },
    blueberry:  { name: '블루베리', cat: 'fruit',  size: 16 },
    macaron:    { name: '마카롱',   cat: 'dessert',size: 24 },
    cookie:     { name: '쿠키',     cat: 'dessert',size: 21 },
    chocolate:  { name: '초콜릿',   cat: 'dessert',size: 20 },
    star:       { name: '별',       cat: 'deco',   size: 19 },
    heart:      { name: '하트',     cat: 'deco',   size: 18 },
    pearl:      { name: '진주',     cat: 'deco',   size: 12 },
    sprinkle:   { name: '스프링클', cat: 'deco',   size: 10, pour: true }
  };
  const TOPPING_KEYS = Object.keys(TOPPINGS).concat(SKZOO.map(function (s) { return s.id; }));

  const SPRINKLE_COLORS = ['#FF7A9A', '#FFD23F', '#7FD1FF', '#9BE7B8', '#C7A6FF', '#FFA96B', '#FFFFFF'];

  const BOXES = {
    classic: { name: '클래식 옐로우', body: '#FFE58A', lid: '#FFD23F', inner: '#FFF3C4' },
    window:  { name: '창문형',        body: '#FFF6E2', lid: '#FFE9AE', inner: '#FFFFFF' },
    kraft:   { name: '크라프트',      body: '#E2BE8C', lid: '#C99B6B', inner: '#F3DDBB' }
  };
  const RIBBON_COLORS = { pink: '#FF8FA8', red: '#E8546A', gold: '#FFD23F', mint: '#8ED9BC', sky: '#8CC9F0', purple: '#B9A2F0' };
  const STICKERS = { heart: '❤', cake: '🎂', star: '⭐', skzoo: '🐥' };

  /* ---------------------------------------------------------
     기본 상태
     --------------------------------------------------------- */
  function defaults() {
    return {
      shape: 'round',
      tiers: 2,
      size: 'full',
      cream: { color: 'yellow', style: 'solid', second: 'pink', mix: 60 },
      filling: ['strawberry', 'cream'],
      /* 지금 손에 든 파이핑 도구 */
      piping: { tip: 'star', color: 'white', width: 1 },
      toppings: [],   // {id, kind, v:'top'|'side', tier, u, v(or h), rot, seed}
      strokes: [],    // {id, v:'top'|'side', tier, tip, c, w, pts:[[u,v]]}
      sprinkles: [],  // {id, v:'top'|'side', tier, seed, pts:[[u,v,w]]}
      decor: {
        candle: '0915',
        message: '용복아 생일 축하해!',
        topper: 'text',
        topperText: 'HAPPY 0915',
        photo: null,
        ribbon: true,
        pearls: false
      },
      box: { design: 'classic', ribbonColor: 'pink', sticker: 'cake', card: '용복아, 늘 고마워! 오늘 하루가 케이크처럼 달콤하길 🎂' }
    };
  }

  /* ---------------------------------------------------------
     도형 외곽선 (정규화: 최대 지름 2 → 좌표 [-1,1])
     --------------------------------------------------------- */
  const _outline = {};
  function rawPoly(shape) {
    const pts = [];
    if (shape === 'round') {
      for (let i = 0; i < 200; i++) { const t = i / 200 * Math.PI * 2; pts.push([Math.cos(t), Math.sin(t)]); }
      return pts;
    }
    if (shape === 'square') {
      for (let i = 0; i < 200; i++) {
        const t = i / 200 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
        pts.push([Math.sign(c) * Math.pow(Math.abs(c), 0.24), Math.sign(s) * Math.pow(Math.abs(s), 0.24)]);
      }
      return pts;
    }
    if (shape === 'heart') {
      for (let i = 0; i < 240; i++) {
        const t = i / 240 * Math.PI * 2;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push([x / 16, -y / 17]);
      }
      return pts;
    }
    /* star — 위쪽 꼭지 5개 */
    const R1 = 1, R2 = 0.52;
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = (i % 2 === 0) ? R1 : R2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  }

  function outline(shape) {
    if (_outline[shape]) return _outline[shape];
    let pts = rawPoly(shape);
    let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    pts.forEach(function (p) {
      minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]);
      miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]);
    });
    const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
    const s = 2 / Math.max(maxx - minx, maxy - miny);
    pts = pts.map(function (p) { return [(p[0] - cx) * s, (p[1] - cy) * s]; });
    _outline[shape] = pts;
    return pts;
  }

  /* 외곽선을 안쪽으로 d 만큼 들인 경로 — 자동 테두리 파이핑용 */
  function insetOutline(shape, d) {
    const pts = outline(shape);
    const n = pts.length;
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = pts[(i - 1 + n) % n], c = pts[i], q = pts[(i + 1) % n];
      let tx = q[0] - p[0], ty = q[1] - p[1];
      const len = Math.hypot(tx, ty) || 1;
      tx /= len; ty /= len;
      let nx = ty, ny = -tx;
      if (c[0] * nx + c[1] * ny < 0) { nx = -nx; ny = -ny; }   /* 바깥 방향 */
      out.push([c[0] - nx * d, c[1] - ny * d]);
    }
    return out;
  }

  /* 앞쪽(뷰어 쪽) 실루엣 — 각 u에서 가장 큰 v.
     별·하트처럼 뾰족한 도형도 빈 구간 없이 나오도록 점을 bin 에 담아 만든다. */
  const _front = {};
  function frontProfile(shape) {
    if (_front[shape]) return _front[shape];
    const pts = outline(shape);
    const N = 96;
    const bin = new Array(N + 1).fill(-Infinity);
    pts.forEach(function (p) {
      const idx = Math.max(0, Math.min(N, Math.round((p[0] + 1) / 2 * N)));
      if (p[1] > bin[idx]) bin[idx] = p[1];
    });
    /* 빈 칸은 이웃 값으로 선형 보간 */
    let last = -1;
    for (let i = 0; i <= N; i++) {
      if (bin[i] === -Infinity) continue;
      if (last >= 0 && i - last > 1) {
        const a = bin[last], b = bin[i];
        for (let k = last + 1; k < i; k++) bin[k] = a + (b - a) * (k - last) / (i - last);
      }
      last = i;
    }
    if (bin[0] === -Infinity) bin[0] = bin.find(function (v) { return v !== -Infinity; }) || 0;
    if (bin[N] === -Infinity) bin[N] = bin[0];
    for (let pass = 0; pass < 2; pass++) {
      const sm = bin.slice();
      for (let i = 1; i < N; i++) sm[i] = (bin[i - 1] + bin[i] * 2 + bin[i + 1]) / 4;
      for (let i = 0; i <= N; i++) bin[i] = sm[i];
    }
    const res = [];
    for (let i = 0; i <= N; i++) res.push([-1 + 2 * i / N, Math.max(0, bin[i])]);
    _front[shape] = res;
    return res;
  }

  function frontV(shape, u) {
    const p = frontProfile(shape);
    const t = (Math.max(-1, Math.min(1, u)) + 1) / 2 * (p.length - 1);
    const i = Math.floor(t), f = t - i;
    const a = p[i], b = p[Math.min(p.length - 1, i + 1)];
    return a[1] + (b[1] - a[1]) * f;
  }

  function inShape(shape, u, v) {
    const pts = outline(shape);
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > v) !== (yj > v)) && (u < (xj - xi) * (v - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  /* 측면뷰 벽은 '볼록 실루엣(convex hull)'을 쓴다 —
     별·하트의 오목한 홈에서 배경이 비쳐 보이지 않게. */
  const _hull = {};
  function hull(shape) {
    if (_hull[shape]) return _hull[shape];
    const pts = outline(shape).slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    const cross = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
    const lower = [];
    for (let i = 0; i < pts.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pts[i]) <= 0) lower.pop();
      lower.push(pts[i]);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pts[i]) <= 0) upper.pop();
      upper.push(pts[i]);
    }
    _hull[shape] = lower.slice(0, -1).concat(upper.slice(0, -1));
    return _hull[shape];
  }

  const _hfront = {};
  function hullFrontProfile(shape) {
    if (_hfront[shape]) return _hfront[shape];
    const pts = hull(shape);
    const N = 96;
    const bin = new Array(N + 1).fill(-Infinity);
    pts.forEach(function (p) {
      const idx = Math.max(0, Math.min(N, Math.round((p[0] + 1) / 2 * N)));
      if (p[1] > bin[idx]) bin[idx] = p[1];
    });
    let last = -1;
    for (let i = 0; i <= N; i++) {
      if (bin[i] === -Infinity) continue;
      if (last >= 0 && i - last > 1) {
        const a = bin[last], b = bin[i];
        for (let k = last + 1; k < i; k++) bin[k] = a + (b - a) * (k - last) / (i - last);
      }
      last = i;
    }
    if (bin[0] === -Infinity) bin[0] = bin.find(function (v) { return v !== -Infinity; }) || 0;
    if (bin[N] === -Infinity) bin[N] = bin[0];
    const res = [];
    for (let i = 0; i <= N; i++) res.push([-1 + 2 * i / N, Math.max(0, bin[i])]);
    _hfront[shape] = res;
    return res;
  }

  function hullFrontV(shape, u) {
    const p = hullFrontProfile(shape);
    const t = (Math.max(-1, Math.min(1, u)) + 1) / 2 * (p.length - 1);
    const i = Math.floor(t), f = t - i;
    const a = p[i], b = p[Math.min(p.length - 1, i + 1)];
    return a[1] + (b[1] - a[1]) * f;
  }

  /* ---------------------------------------------------------
     색 도구
     --------------------------------------------------------- */
  function hexToRgb(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    }).join('');
  }
  function mix(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function lighten(c, t) { return mix(c, '#FFFFFF', t); }
  function darken(c, t) { return mix(c, '#7A4A12', t); }
  function alpha(hex, a) {
    const c = hexToRgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  function creamPair(st) {
    const c = COLORS[st.cream.color] || COLORS.yellow;
    const s = COLORS[st.cream.second] || COLORS.pink;
    return { a: c.hex, b: s.hex, deepA: c.deep, deepB: s.deep };
  }
  function creamBase(st) {
    const p = creamPair(st);
    if (st.cream.style === 'mix') return mix(p.a, p.b, 1 - st.cream.mix / 100);
    return p.a;
  }
  function sideColors(st) {
    const p = creamPair(st);
    const base = creamBase(st);
    switch (st.cream.style) {
      case 'gradient': return { top: lighten(p.a, 0.40), bottom: p.a };
      case 'twotone':  return { top: lighten(p.a, 0.12), bottom: p.a };
      case 'mix':      return { top: lighten(base, 0.08), bottom: darken(base, 0.04) };
      default:         return { top: lighten(base, 0.10), bottom: darken(base, 0.05) };
    }
  }

  /* ---------------------------------------------------------
     기하 — 측면뷰 + 탑뷰 반지름을 함께 계산
     --------------------------------------------------------- */
  function geometry(st) {
    const mini = st.size === 'mini';
    const R = mini ? 150 : 202;
    const baseH = mini ? 62 : 86;
    const n = Math.max(1, Math.min(3, st.tiers));
    let radii;
    if (n === 1) radii = [R];
    else if (n === 2) radii = [R, R * 0.72];
    else radii = [R, R * 0.745, R * 0.50];
    const kf = { round: 0.34, square: 0.30, heart: 0.46, star: 0.30 }[st.shape] || 0.34;
    const tiers = [];
    let y = FLOOR;
    for (let i = 0; i < n; i++) {
      const h = baseH * (n === 1 ? 1 : 0.93);
      const topY = y - h;
      tiers.push({ r: radii[i], tr: TR * (radii[i] / R), topY: topY, botY: y, ry: radii[i] * kf, h: h });
      y = topY + 2;
    }
    return { tiers: tiers, R: R, mini: mini, topTier: tiers[tiers.length - 1], kf: kf, TR: TR, TCX: TCX, TCY: TCY };
  }

  /* ---------------------------------------------------------
     캔버스 경로 헬퍼
     --------------------------------------------------------- */
  function shapePath(ctx, shape, cx, cy, rx, ry) {
    const pts = outline(shape);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = cx + pts[i][0] * rx, y = cy + pts[i][1] * ry;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function bandPath(ctx, shape, cx, topY, botY, r, ry) {
    const p = hullFrontProfile(shape);
    ctx.beginPath();
    for (let i = 0; i < p.length; i++) {
      const x = cx + p[i][0] * r, y = topY + p[i][1] * ry;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    for (let i = p.length - 1; i >= 0; i--) {
      ctx.lineTo(cx + p[i][0] * r, botY + p[i][1] * ry);
    }
    ctx.closePath();
  }

  function hullPath(ctx, shape, cx, cy, rx, ry) {
    const pts = hull(shape);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const x = cx + pts[i][0] * rx, y = cy + pts[i][1] * ry;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  /* 몸통 실루엔 — 도형을 수직으로 밀어낸 입체의 옆모습.
     스캔라인으로 각 높이의 좌우 폭을 구해 구멍 없는 하나의 폴리곤을 만든다. */
  function ellipsePath(ctx, cx, cy, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.closePath();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function smoothPath(ctx, pts) {
    ctx.beginPath();
    if (!pts.length) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 2) { ctx.lineTo(pts[1][0], pts[1][1]); return; }
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const n = pts.length;
    ctx.quadraticCurveTo(pts[n - 2][0], pts[n - 2][1], pts[n - 1][0], pts[n - 1][1]);
  }

  /* 뾰족한 모서리를 살려야 하는 경로 (자동 테두리) */
  function polyPath(ctx, pts) {
    ctx.beginPath();
    if (!pts.length) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  }

  /* 폴리라인을 일정 간격으로 다시 샘플링 — 로제트를 고르게 박기 위해 */
  function resamplePts(pts, step) {
    if (!pts || pts.length < 2) return pts ? pts.slice() : [];
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(L); total += L;
    }
    if (total < 1) return pts.slice();
    const n = Math.max(2, Math.min(700, Math.round(total / Math.max(1.2, step))));
    const out = [];
    let si = 0, sacc = 0;
    for (let k = 0; k <= n; k++) {
      const d = total * k / n;
      while (si < segs.length - 1 && sacc + segs[si] < d) { sacc += segs[si]; si++; }
      const t = segs[si] ? (d - sacc) / segs[si] : 0;
      const a = pts[si], b = pts[si + 1] || a;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    return out;
  }

  const _ext = {};
  function extFor(pts) {
    const N = 120;
    const minX = new Array(N + 1), maxX = new Array(N + 1);
    for (let i = 0; i <= N; i++) {
      const v = -1 + 2 * i / N;
      const xs = [];
      for (let e = 0; e < pts.length; e++) {
        const a = pts[e], b = pts[(e + 1) % pts.length];
        if ((a[1] > v) !== (b[1] > v)) {
          xs.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]));
        }
      }
      if (xs.length >= 2) { minX[i] = Math.min.apply(null, xs); maxX[i] = Math.max.apply(null, xs); }
      else { minX[i] = 0; maxX[i] = 0; }
    }
    return { N: N, minX: minX, maxX: maxX };
  }

  function bodyExtent(shape, useHull) {
    const key = shape + (useHull ? ':h' : '');
    if (_ext[key]) return _ext[key];
    _ext[key] = extFor(useHull ? hull(shape) : outline(shape));
    return _ext[key];
  }

  /* 몸통(옆면)에 쓰는 실루엣 — 별은 뾰족한 홈이 접힌 종이처럼 보여서 둥근 몸통으로 */
  function bodyShapeOf(shape) { return shape === 'star' ? 'round' : shape; }

  function bodyPath(shape, cx, topY, botY, r, ry, useHull) {
    const pts = useHull ? hull(shape) : outline(shape);
    const ext = extFor(pts);
    const N = ext.N;
    const yMin = topY - ry, yMax = botY + ry;
    const left = [], right = [];
    const rows = Math.max(40, Math.round((yMax - yMin) / 2.4));
    for (let k = 0; k <= rows; k++) {
      const y = yMin + (yMax - yMin) * k / rows;
      const vlo = Math.max(-1, (y - botY) / ry);
      const vhi = Math.min(1, (y - topY) / ry);
      if (vlo > vhi + 1e-6) continue;
      const i0 = Math.max(0, Math.min(N, Math.round((vlo + 1) / 2 * N)));
      const i1 = Math.max(0, Math.min(N, Math.round((vhi + 1) / 2 * N)));
      let mn = 1e9, mx = -1e9;
      for (let i = i0; i <= i1; i++) {
        if (ext.minX[i] < mn) mn = ext.minX[i];
        if (ext.maxX[i] > mx) mx = ext.maxX[i];
      }
      if (mx <= mn) continue;
      left.push([cx + mn * r, y]);
      right.push([cx + mx * r, y]);
    }
    const path = new Path2D();
    if (!left.length) return path;
    path.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) path.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) path.lineTo(right[i][0], right[i][1]);
    path.closePath();
    return path;
  }

  /* ---------------------------------------------------------
     탑뷰 — 위에서 내려다본 케이크
     --------------------------------------------------------- */
  function drawTopBg(ctx, opts) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFFCF1');
    g.addColorStop(0.55, '#FFF6DC');
    g.addColorStop(1, '#FFEDBE');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#FFFFFF';
    for (let y = 34; y < H; y += 52) {
      for (let x = 26 + ((y / 52) % 2) * 26; x < W; x += 52) {
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
      }
    }
    ctx.restore();

    /* 받침 접시 */
    ctx.save();
    ctx.filter = 'blur(18px)';
    ctx.fillStyle = 'rgba(150,105,20,0.16)';
    ctx.beginPath(); ctx.ellipse(TCX + 12, TCY + 26, TR * 1.14, TR * 1.06, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFFDF6';
    ctx.beginPath(); ctx.arc(TCX, TCY, TR * 1.10, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,60,0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(217,164,60,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(TCX, TCY, TR * 1.06, 0, 7); ctx.stroke();
  }

  function drawTopFace(ctx, st, t, isTop) {
    const base = creamBase(st);
    const p = creamPair(st);
    shapePath(ctx, st.shape, TCX, TCY, t.tr, t.tr);

    ctx.save();
    ctx.clip();

    /* 기본 크림 */
    if (st.cream.style === 'gradient') {
      const rg = ctx.createRadialGradient(TCX - t.tr * 0.25, TCY - t.tr * 0.3, t.tr * 0.1, TCX, TCY, t.tr * 1.04);
      rg.addColorStop(0, lighten(p.a, 0.62));
      rg.addColorStop(0.62, lighten(p.a, 0.26));
      rg.addColorStop(1, p.a);
      ctx.fillStyle = rg;
    } else {
      const lg = ctx.createLinearGradient(TCX - t.tr, TCY - t.tr, TCX + t.tr, TCY + t.tr);
      lg.addColorStop(0, lighten(base, 0.34));
      lg.addColorStop(1, lighten(base, 0.06));
      ctx.fillStyle = lg;
    }
    ctx.fillRect(TCX - t.tr * 1.1, TCY - t.tr * 1.1, t.tr * 2.2, t.tr * 2.2);

    /* 투톤 */
    if (st.cream.style === 'twotone') {
      ctx.fillStyle = lighten(p.b, 0.12);
      ctx.beginPath();
      ctx.moveTo(TCX, TCY - t.tr * 1.1);
      for (let x = 0; x <= 40; x++) {
        ctx.lineTo(TCX + t.tr * 1.1 * x / 40, TCY - t.tr * 1.1 + Math.sin(x / 40 * Math.PI * 2.4) * t.tr * 0.05);
      }
      ctx.lineTo(TCX + t.tr * 1.1, TCY + t.tr * 1.1);
      ctx.lineTo(TCX, TCY + t.tr * 1.1);
      ctx.closePath();
      ctx.fill();
    }

    /* 크림 스월 (나선) */
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = Math.max(3, t.tr * 0.016);
    ctx.lineCap = 'round';
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      const turns = 2.5 - s * 0.35;
      for (let a = 0; a <= turns * Math.PI * 2; a += 0.1) {
        const rr = t.tr * 0.84 * (a / (turns * Math.PI * 2));
        const x = TCX + Math.cos(a + s * 2.3) * rr;
        const y = TCY + Math.sin(a + s * 2.3) * rr;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    /* 설탕 반짝 */
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 22; i++) {
      const a = (i * 2.39996), rr = t.tr * 0.86 * Math.sqrt((i + 0.5) / 22);
      ctx.beginPath();
      ctx.arc(TCX + Math.cos(a) * rr, TCY + Math.sin(a) * rr, 1.8, 0, 7);
      ctx.fill();
    }

    /* 가장자리 음영 */
    const ig = ctx.createRadialGradient(TCX, TCY, t.tr * 0.7, TCX, TCY, t.tr * 1.0);
    ig.addColorStop(0, 'rgba(255,255,255,0)');
    ig.addColorStop(1, 'rgba(150,95,10,0.13)');
    ctx.fillStyle = ig;
    ctx.fillRect(TCX - t.tr * 1.1, TCY - t.tr * 1.1, t.tr * 2.2, t.tr * 2.2);
    ctx.restore();

    /* 테두리 */
    shapePath(ctx, st.shape, TCX, TCY, t.tr, t.tr);
    ctx.strokeStyle = isTop ? 'rgba(190,130,30,0.34)' : 'rgba(160,105,15,0.30)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    if (!isTop) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
  }

  function drawTopRibbon(ctx, st, t) {
    if (!st.decor.ribbon) return;
    const col = RIBBON_COLORS[st.box.ribbonColor] || '#FFD23F';
    ctx.save();
    shapePath(ctx, st.shape, TCX, TCY, t.tr * 1.026, t.tr * 1.026);
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(6, t.tr * 0.070);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = Math.max(1.5, t.tr * 0.016);
    ctx.stroke();
    ctx.restore();
    /* 매듭 — 앞쪽(아래) 가장자리 */
    const s = t.tr * 0.095;
    let by = TCY;
    const pts = outline(st.shape);
    pts.forEach(function (p) { by = Math.max(by, TCY + p[1] * t.tr * 1.02); });
    ctx.save();
    ctx.translate(TCX, by);
    ctx.fillStyle = col;
    ctx.strokeStyle = darken(col, 0.12);
    ctx.lineWidth = 2;
    [-1, 1].forEach(function (dir) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(dir * s * 2.1, -s * 1.8, dir * s * 2.4, s * 1.2, 0, s * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.48, s * 0.38, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawTopPearls(ctx, st, t) {
    if (!st.decor.pearls) return;
    const pts = outline(st.shape);
    for (let k = 0; k < pts.length; k += 3) {
      const x = TCX + pts[k][0] * t.tr * 0.965;
      const y = TCY + pts[k][1] * t.tr * 0.965;
      const s = Math.max(4, t.tr * 0.019);
      const gr = ctx.createRadialGradient(x - s * 0.35, y - s * 0.35, s * 0.15, x, y, s);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#E9D4AF');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(200,170,120,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawTopCandles(ctx, st, g) {
    if (st.decor.candle !== '0915') return;
    const t = g.topTier;
    const digits = ['0', '9', '1', '5'];
    digits.forEach(function (d, i) {
      const u = -0.30 + i * 0.20;
      const x = TCX + u * t.tr;
      const y = TCY - t.tr * 0.30 + Math.abs(u) * t.tr * 0.12;
      const r = Math.max(12, t.tr * 0.048);
      ctx.save();
      ctx.shadowColor = 'rgba(120,80,10,.28)';
      ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
      const cg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
      cg.addColorStop(0, '#FFE9A8'); cg.addColorStop(0.45, '#FFFFFF'); cg.addColorStop(1, '#F3D98E');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(217,164,60,.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.fillStyle = '#D98A00';
      ctx.font = '800 ' + Math.round(r * 1.15) + 'px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d, x, y + 0.5);
    });
  }

  function drawTopTopper(ctx, st, g) {
    if (!st.decor.topper || st.decor.topper === 'none') return;
    const t = g.topTier;
    const txt = st.decor.topper === '0915' ? '0915' : (st.decor.topperText || 'HAPPY BIRTHDAY');
    const fs = Math.max(11, t.tr * 0.062);
    ctx.save();
    ctx.font = '800 ' + Math.round(fs) + 'px "Trebuchet MS", system-ui, sans-serif';
    const w = Math.max(t.tr * 0.34, ctx.measureText(st.decor.topper === 'photo' ? 'PHOTO' : txt).width + t.tr * 0.10);
    const h = fs * 1.9;
    const x = TCX, y = TCY - t.tr * 0.84;
    ctx.fillStyle = 'rgba(255,247,220,0.96)';
    ctx.strokeStyle = '#F2C14E';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, x - w / 2, y - h / 2, w, h, h * 0.32);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D98A00';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(st.decor.topper === 'photo' ? '📷 PHOTO' : txt, x, y + 1);
    ctx.restore();
  }

  function renderTop(ctx, st, opts) {
    opts = opts || {};
    const g = geometry(st);
    /* 리본은 마지막 장식(6)·포장(7) 단계에서만 그린다 */
    const showRibbon = opts.ribbon !== false;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (opts.bg !== false) drawTopBg(ctx, opts);

    for (let i = 0; i < g.tiers.length; i++) {
      const t = g.tiers[i];
      if (i > 0) {
        ctx.save();
        ctx.filter = 'blur(9px)';
        ctx.fillStyle = 'rgba(140,95,15,0.16)';
        shapePath(ctx, st.shape, TCX, TCY + 6, t.tr * 1.02, t.tr * 1.02);
        ctx.fill();
        ctx.restore();
      }
      drawTopFace(ctx, st, t, i === g.tiers.length - 1);
      /* 그 단의 장식 (위 단이 덮도록 아래 단부터) */
      ctx.save();
      shapePath(ctx, st.shape, TCX, TCY, t.tr, t.tr);
      ctx.clip();
      drawStrokes(ctx, st, 'top', i, function (u, v) { return [TCX + u * t.tr, TCY + v * t.tr]; }, t.tr / 318);
      drawSprinkles(ctx, st, 'top', i, function (u, v) { return [TCX + u * t.tr, TCY + v * t.tr]; }, t.tr / 318);
      drawToppings(ctx, st, 'top', i, function (u, v) { return [TCX + u * t.tr, TCY + v * t.tr]; }, t.tr / 318, 1);
      if (i === 0) { if (showRibbon) drawTopRibbon(ctx, st, t); drawTopPearls(ctx, st, t); }
      ctx.restore();
    }

    drawTopCandles(ctx, st, g);
    drawTopTopper(ctx, st, g);
    if (opts.live) opts.live(ctx, g);
    ctx.restore();
    return g;
  }

  /* ---------------------------------------------------------
     측면뷰 — 입체 케이크
     --------------------------------------------------------- */
  function drawBg(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFF9E9');
    g.addColorStop(0.62, '#FFF3D6');
    g.addColorStop(1, '#FFEAB8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const tg = ctx.createLinearGradient(0, FLOOR - 30, 0, H);
    tg.addColorStop(0, '#F6D9A9');
    tg.addColorStop(1, '#E7BE85');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR - 6);
    ctx.quadraticCurveTo(CX, FLOOR - 40, W, FLOOR - 6);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#FFFFFF';
    for (let y = 40; y < FLOOR - 60; y += 46) {
      for (let x = 30 + ((y / 46) % 2) * 23; x < W; x += 46) {
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill();
      }
    }
    ctx.restore();

    const rg = ctx.createRadialGradient(CX, 330, 60, CX, 380, 520);
    rg.addColorStop(0, 'rgba(255,255,255,0.85)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, FLOOR + 20);
  }

  function drawPlate(ctx, g) {
    ctx.save();
    ctx.filter = 'blur(16px)';
    ctx.fillStyle = 'rgba(120,80,20,0.22)';
    ellipsePath(ctx, CX, FLOOR + 16, g.R * 1.12, g.R * 0.30);
    ctx.fill();
    ctx.restore();

    const pg = ctx.createLinearGradient(0, FLOOR - 20, 0, FLOOR + 40);
    pg.addColorStop(0, '#FFFDF6');
    pg.addColorStop(1, '#F1DDB4');
    ctx.fillStyle = pg;
    ellipsePath(ctx, CX, FLOOR + 6, g.R * 1.13, g.R * 0.32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,60,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ellipsePath(ctx, CX, FLOOR + 2, g.R * 1.01, g.R * 0.27);
    ctx.fill();
  }

  function drawWall(ctx, st, t) {
    const sc = sideColors(st);
    const p = creamPair(st);
    const body = bodyPath(bodyShapeOf(st.shape), CX, t.topY, t.botY, t.r, t.ry, true);

    ctx.save();
    ctx.clip(body);

    const gr = ctx.createLinearGradient(0, t.topY - t.ry, 0, t.botY + t.ry);
    if (st.cream.style === 'gradient') {
      gr.addColorStop(0, sc.top);
      gr.addColorStop(0.55, mix(sc.top, sc.bottom, 0.55));
      gr.addColorStop(1, sc.bottom);
    } else {
      gr.addColorStop(0, sc.top);
      gr.addColorStop(1, sc.bottom);
    }
    ctx.fillStyle = gr;
    ctx.fillRect(CX - t.r * 1.3, t.topY - t.ry - 8, t.r * 2.6, t.h + t.ry * 2 + 16);

    if (st.cream.style === 'twotone') {
      ctx.fillStyle = p.b;
      ctx.beginPath();
      const wLeft = CX - t.r * 1.3;
      ctx.moveTo(wLeft, t.topY - t.ry);
      for (let x = 0; x <= 40; x++) {
        const xx = wLeft + (CX - wLeft) * x / 40;
        ctx.lineTo(xx, t.topY - t.ry + Math.sin(x / 40 * Math.PI * 2.2) * 9);
      }
      ctx.lineTo(CX, t.botY + t.ry);
      ctx.lineTo(wLeft, t.botY + t.ry);
      ctx.closePath();
      ctx.fill();
    }

    /* 스패출라 결 */
    ctx.globalAlpha = 0.10;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    for (let k = 1; k <= 2; k++) {
      const yy = t.topY + (t.h * k / 4) + t.ry * 0.5;
      ctx.beginPath();
      for (let x = 0; x <= 60; x++) {
        const px = CX - t.r + (t.r * 2) * x / 60;
        const py = yy + Math.sin(x / 60 * Math.PI * 3 + k) * 4.5 + Math.abs(px - CX) / t.r * 5;
        if (x === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    /* 좌우 음영 */
    const hg = ctx.createLinearGradient(CX - t.r, 0, CX + t.r, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0.42)');
    hg.addColorStop(0.35, 'rgba(255,255,255,0.05)');
    hg.addColorStop(0.75, 'rgba(120,70,10,0.04)');
    hg.addColorStop(1, 'rgba(120,70,10,0.18)');
    ctx.fillStyle = hg;
    ctx.fillRect(CX - t.r * 1.3, t.topY - t.ry - 8, t.r * 2.6, t.h + t.ry * 2 + 16);

    /* 아래 접지 그림자 */
    const bg2 = ctx.createLinearGradient(0, t.botY - 24, 0, t.botY + t.ry);
    bg2.addColorStop(0, 'rgba(120,70,10,0)');
    bg2.addColorStop(1, 'rgba(120,70,10,0.20)');
    ctx.fillStyle = bg2;
    ctx.fillRect(CX - t.r * 1.3, t.botY - 24, t.r * 2.6, t.ry + 26);
    ctx.restore();

    /* 윗면 경계선 (얇게) — 별은 홈이 많아 생략 */
    if (st.shape === 'star') return body;
    const fp = frontProfile(st.shape);
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = 'rgba(150,90,20,0.6)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < fp.length; i++) {
      const x = CX + fp[i][0] * t.r, y = t.topY + fp[i][1] * t.ry;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    return body;
  }

  function drawFace(ctx, st, t) {
    const base = creamBase(st);
    const p = creamPair(st);
    shapePath(ctx, st.shape, CX, t.topY, t.r, t.ry);
    ctx.save();
    ctx.clip();
    if (st.cream.style === 'gradient') {
      const rg = ctx.createRadialGradient(CX, t.topY - t.ry * 0.2, 10, CX, t.topY, t.r * 1.05);
      rg.addColorStop(0, lighten(base, 0.62));
      rg.addColorStop(0.6, lighten(base, 0.28));
      rg.addColorStop(1, base);
      ctx.fillStyle = rg;
    } else {
      const lg = ctx.createLinearGradient(0, t.topY - t.ry, 0, t.topY + t.ry);
      lg.addColorStop(0, lighten(base, 0.30));
      lg.addColorStop(1, lighten(base, 0.10));
      ctx.fillStyle = lg;
    }
    ctx.fillRect(CX - t.r * 1.1, t.topY - t.ry - 2, t.r * 2.2, t.ry * 2 + 4);

    if (st.cream.style === 'twotone') {
      ctx.fillStyle = lighten(p.b, 0.16);
      ctx.beginPath();
      ctx.moveTo(CX, t.topY - t.ry - 2);
      for (let x = 0; x <= 40; x++) {
        const xx = CX + t.r * x / 40;
        ctx.lineTo(xx, t.topY - t.ry - 2 + Math.sin(x / 40 * Math.PI * 2.4) * 8);
      }
      ctx.lineTo(CX + t.r * 1.1, t.topY + t.ry + 2);
      ctx.lineTo(CX, t.topY + t.ry + 2);
      ctx.closePath();
      ctx.fill();
    }

    /* 스월 */
    ctx.globalAlpha = 0.30;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      const turns = 2.5 - s * 0.4;
      for (let a = 0; a <= turns * Math.PI * 2; a += 0.12) {
        const rr = (t.r * 0.82) * (a / (turns * Math.PI * 2));
        const x = CX + Math.cos(a + s * 2.1) * rr;
        const y = t.topY + Math.sin(a + s * 2.1) * rr * 0.36;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const ig = ctx.createRadialGradient(CX, t.topY, t.r * 0.55, CX, t.topY, t.r * 1.02);
    ig.addColorStop(0, 'rgba(255,255,255,0)');
    ig.addColorStop(1, 'rgba(150,90,10,0.10)');
    ctx.fillStyle = ig;
    ctx.fillRect(CX - t.r * 1.1, t.topY - t.ry - 2, t.r * 2.2, t.ry * 2 + 4);
    ctx.restore();

    shapePath(ctx, st.shape, CX, t.topY, t.r, t.ry);
    ctx.strokeStyle = 'rgba(180,120,40,0.22)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function drawRibbon(ctx, st, t) {
    if (!st.decor.ribbon) return;
    const col = RIBBON_COLORS[st.box.ribbonColor] || '#FFD23F';
    const body = bodyPath(bodyShapeOf(st.shape), CX, t.topY, t.botY, t.r, t.ry, true);
    const bandH = Math.max(16, t.h * 0.19);
    const yTop = t.botY - bandH - t.h * 0.14;

    ctx.save();
    ctx.clip(body);
    const rg = ctx.createLinearGradient(0, yTop - 6, 0, yTop + bandH + 6);
    rg.addColorStop(0, lighten(col, 0.34));
    rg.addColorStop(0.5, col);
    rg.addColorStop(1, darken(col, 0.10));
    ctx.fillStyle = rg;
    ctx.fillRect(CX - t.r * 1.35, yTop, t.r * 2.7, bandH);
    ctx.fillStyle = 'rgba(255,255,255,0.30)';
    ctx.fillRect(CX - t.r * 1.35, yTop + bandH * 0.12, t.r * 2.7, Math.max(2, bandH * 0.10));
    ctx.restore();

    /* 매듭 */
    const bx = CX, by = yTop + bandH * 0.52 + t.ry * 0.26;
    const s = Math.max(9, t.r * 0.085);
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = col;
    ctx.strokeStyle = darken(col, 0.12);
    ctx.lineWidth = 2;
    [-1, 1].forEach(function (dir) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(dir * s * 2.4, -s * 1.9, dir * s * 2.6, s * 1.4, 0, s * 0.25);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.2);
    ctx.lineTo(-s * 0.9, s * 1.7);
    ctx.lineTo(-s * 0.1, s * 1.1);
    ctx.lineTo(s * 0.1, s * 1.1);
    ctx.lineTo(s * 0.9, s * 1.7);
    ctx.lineTo(s * 0.2, s * 0.2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = lighten(col, 0.2);
    ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.5, s * 0.42, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawPearls(ctx, st, t) {
    if (!st.decor.pearls) return;
    const fp = frontProfile(st.shape);
    for (let i = 0; i < fp.length; i += 2) {
      if (fp[i][1] < 0.04) continue;
      const x = CX + fp[i][0] * t.r;
      const y = t.botY + fp[i][1] * t.ry + 1;
      const s = 5.5;
      const gr = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, s);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#E9D4AF');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(200,170,120,0.4)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }

  /* ---------------------------------------------------------
     크림 짜기 (자유 스트로크) + 스프링클
     --------------------------------------------------------- */

  /* 별 깍지 실루엣 — 뾰족한 별 + 오목한 골 */
  function starPath(ctx, s, spikes, inner, rot) {
    const N = spikes * 2;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = (rot || 0) - Math.PI / 2 + i * Math.PI / spikes;
      const r = (i % 2 === 0) ? s : s * inner;
      const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.96;
      if (i === 0) ctx.moveTo(x, y);
      else {
        const pa = (rot || 0) - Math.PI / 2 + (i - 1) * Math.PI / spikes;
        const pr = ((i - 1) % 2 === 0) ? s : s * inner;
        ctx.quadraticCurveTo(Math.cos(pa) * pr * 0.66, Math.sin(pa) * pr * 0.66, x, y);
      }
    }
    ctx.closePath();
  }

  /* 물결(리본) 깍지 한 마디 — 위가 볼록한 조가비 모양 */
  function scallopPath(ctx, w, h) {
    ctx.beginPath();
    ctx.moveTo(-w, h * 0.18);
    ctx.bezierCurveTo(-w * 0.96, -h * 1.02, w * 0.96, -h * 1.02, w, h * 0.18);
    ctx.bezierCurveTo(w * 0.56, h * 0.64, -w * 0.56, h * 0.64, -w, h * 0.18);
    ctx.closePath();
  }

  /* 스트로크 경로를 법선 방향으로 d 만큼 옮긴 경로 */
  function offsetPath(pts, d) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)];
      let tx = q[0] - p[0], ty = q[1] - p[1];
      const l = Math.hypot(tx, ty) || 1;
      out.push([pts[i][0] - ty / l * d, pts[i][1] + tx / l * d]);
    }
    return out;
  }

  function starDollop(ctx, s, c, rot) {
    const grd = ctx.createRadialGradient(-s * 0.24, -s * 0.26, s * 0.05, 0, 0, s * 1.05);
    grd.addColorStop(0, lighten(c, 0.62));
    grd.addColorStop(0.6, lighten(c, 0.20));
    grd.addColorStop(1, c);
    ctx.fillStyle = grd;
    starPath(ctx, s, 6, 0.52, rot);
    ctx.fill();
    /* 꼭지에서 중심으로 파인 골 */
    ctx.save();
    ctx.strokeStyle = alpha(darken(c, 0.28), 0.24);
    ctx.lineWidth = Math.max(1, s * 0.085);
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i += 2) {
      const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.80, Math.sin(a) * s * 0.77);
      ctx.quadraticCurveTo(Math.cos(a) * s * 0.40, Math.sin(a) * s * 0.38, Math.cos(a) * s * 0.13, Math.sin(a) * s * 0.12);
      ctx.stroke();
    }
    ctx.restore();
    /* 봉우리 하이라이트 */
    ctx.fillStyle = 'rgba(255,255,255,0.80)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.05, -s * 0.07, s * 0.16, s * 0.13, -0.6, 0, 7);
    ctx.fill();
    /* 외곽선 */
    ctx.strokeStyle = alpha(darken(c, 0.30), 0.22);
    ctx.lineWidth = Math.max(0.8, s * 0.045);
    starPath(ctx, s * 0.985, 6, 0.52, rot);
    ctx.stroke();
  }

  function waveDollop(ctx, s, c, rot) {
    ctx.save();
    if (rot) ctx.rotate(rot);
    const w = s * 1.06, h = s * 0.62;
    const N = 26;
    const top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = -w + 2 * w * t;
      top.push([x, -h * 0.30 + Math.sin(t * Math.PI * 2) * h * 0.42]);
      bot.push([x, h * 0.52 + Math.sin(t * Math.PI * 2 + 1.05) * h * 0.30]);
    }
    const grd = ctx.createLinearGradient(0, -h, 0, h);
    grd.addColorStop(0, lighten(c, 0.58));
    grd.addColorStop(0.55, lighten(c, 0.16));
    grd.addColorStop(1, darken(c, 0.06));
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i < top.length; i++) ctx.lineTo(top[i][0], top[i][1]);
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.strokeStyle = alpha(darken(c, 0.28), 0.24);
    ctx.lineWidth = Math.max(0.8, s * 0.05);
    ctx.lineJoin = 'round';
    ctx.stroke();
    /* 물결 골·하이라이트 */
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = alpha(darken(c, 0.24), 0.20);
    ctx.lineWidth = Math.max(1, s * 0.075);
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = -w * 0.92 + 1.84 * w * t;
      const y = h * 0.10 + Math.sin(t * Math.PI * 2 + 0.5) * h * 0.34;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.70)';
    ctx.lineWidth = Math.max(1, s * 0.10);
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = -w * 0.9 + 1.8 * w * t;
      const y = -h * 0.40 + Math.sin(t * Math.PI * 2 + 0.2) * h * 0.36;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function dollopShape(ctx, tip, x, y, s, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    const c = color || '#fff';
    if (tip === 'star') {
      starDollop(ctx, s, c, rot);
      ctx.restore();
      return;
    }
    if (tip === 'wave') {
      waveDollop(ctx, s, c, rot);
      ctx.restore();
      return;
    }
    if (tip === 'flower') {
      ctx.fillStyle = c;
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.48, Math.sin(a) * s * 0.42, s * 0.52, s * 0.40, a, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.28, 0, 7); ctx.fill();
    } else if (tip === 'drop') {
      const g = ctx.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.08, 0, 0, s);
      g.addColorStop(0, lighten(c, 0.55));
      g.addColorStop(1, c);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.15);
      ctx.bezierCurveTo(s * 0.74, -s * 0.3, s * 0.72, s * 0.72, 0, s * 0.92);
      ctx.bezierCurveTo(-s * 0.72, s * 0.72, -s * 0.74, -s * 0.3, 0, -s * 1.15);
      ctx.fill();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(-s * 0.14, -s * 0.28, s * 0.2, s * 0.3, -0.4, 0, 7); ctx.fill();
    } else {
      /* fallback → 로제트 (위에서 본 생크림 소라) */
      const g = ctx.createRadialGradient(-s * 0.3, -s * 0.3, s * 0.1, 0, 0, s * 1.05);
      g.addColorStop(0, lighten(c, 0.55));
      g.addColorStop(0.75, c);
      g.addColorStop(1, darken(c, 0.10));
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let i = 0; i <= 30; i++) {
        const a = i / 30 * Math.PI * 2;
        const r = s * (0.94 + 0.06 * Math.sin(a * 6));
        const px = Math.cos(a) * r, py = Math.sin(a) * r * 0.96;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      /* 소라 결 */
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = alpha(darken(c, 0.22), 0.35);
      ctx.lineWidth = Math.max(1.2, s * 0.17);
      ctx.beginPath();
      const turns = 2.15;
      for (let a = 0; a <= turns * Math.PI * 2; a += 0.16) {
        const rr = s * (0.12 + 0.72 * a / (turns * Math.PI * 2));
        const px = Math.cos(a - 0.6) * rr, py = Math.sin(a - 0.6) * rr * 0.96;
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      /* 하이라이트 */
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = Math.max(1, s * 0.13);
      ctx.beginPath();
      for (let a = 0; a <= turns * Math.PI * 2; a += 0.18) {
        const rr = s * (0.10 + 0.66 * a / (turns * Math.PI * 2));
        const px = Math.cos(a - 0.6) * rr - s * 0.10, py = Math.sin(a - 0.6) * rr * 0.96 - s * 0.12;
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      /* 그림자 테두리 */
      ctx.strokeStyle = alpha(darken(c, 0.3), 0.28);
      ctx.lineWidth = Math.max(1, s * 0.06);
      ctx.beginPath();
      ctx.ellipse(0, s * 0.06, s * 0.92, s * 0.88, 0, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawStroke(ctx, stroke, project, scale) {
    const pts = stroke.pts.map(function (p) { return project(p[0], p[1]); });
    const w = Math.max(5, stroke.w * scale);
    const c = stroke.c;
    if (pts.length <= 1 || stroke.single) {
      dollopShape(ctx, stroke.tip, pts[0][0], pts[0][1], w * 1.55, c);
      return;
    }
    /* 자동 테두리 — 케이크 외곽선을 따라 로제트를 촘촘히 */
    if (stroke.border) {
      const bp = resamplePts(pts, Math.max(1.6, w * 0.26));
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = alpha(darken(c, 0.34), 0.20);
      ctx.lineWidth = w * 1.00;
      polyPath(ctx, offsetPath(bp, 1.4));
      ctx.stroke();
      ctx.strokeStyle = c;
      ctx.lineWidth = w * 0.88;
      polyPath(ctx, bp);
      ctx.stroke();
      let acc = 0;
      for (let i = 1; i < bp.length; i++) {
        const x0 = bp[i - 1][0], y0 = bp[i - 1][1], x1 = bp[i][0], y1 = bp[i][1];
        const seg = Math.hypot(x1 - x0, y1 - y0);
        acc += seg;
        if (acc < w * 1.05) continue;
        acc = 0;
        const ang = Math.atan2(y1 - y0, x1 - x0);
        dollopShape(ctx, stroke.tip, x1, y1, w * 0.86, c, ang + Math.PI / 2);
      }
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    /* 그림자 */
    ctx.strokeStyle = alpha(darken(c, 0.35), 0.28);
    ctx.lineWidth = w * 1.04;
    smoothPath(ctx, pts.map(function (p) { return [p[0] + 1.2, p[1] + 2]; }));
    ctx.stroke();
    /* 본체 */
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    smoothPath(ctx, pts);
    ctx.stroke();

    /* 팁별 결 */
    if (stroke.tip === 'wave') {
      /* 리본/물결 — 밴드 위에 조가비 마디를 엇갈리게 얹어 물결 깍지 결을 낸다 */
      let acc = 0, flip = 1;
      for (let i = 1; i < pts.length; i++) {
        const x0 = pts[i - 1][0], y0 = pts[i - 1][1], x1 = pts[i][0], y1 = pts[i][1];
        const seg = Math.hypot(x1 - x0, y1 - y0);
        acc += seg;
        if (acc < w * 0.52) continue;
        acc = 0;
        const ang = Math.atan2(y1 - y0, x1 - x0);
        ctx.save();
        ctx.translate(x1, y1);
        ctx.rotate(ang + (flip > 0 ? 0 : Math.PI));
        flip = -flip;
        const grd = ctx.createLinearGradient(0, -w * 0.5, 0, w * 0.4);
        grd.addColorStop(0, lighten(c, 0.46));
        grd.addColorStop(1, lighten(c, 0.06));
        ctx.fillStyle = grd;
        scallopPath(ctx, w * 0.44, w * 0.50);
        ctx.fill();
        ctx.strokeStyle = alpha(darken(c, 0.24), 0.16);
        ctx.lineWidth = Math.max(0.8, w * 0.05);
        ctx.stroke();
        ctx.restore();
      }
      /* 흰 물결 하이라이트 */
      ctx.strokeStyle = 'rgba(255,255,255,0.52)';
      ctx.lineWidth = Math.max(1.2, w * 0.20);
      smoothPath(ctx, offsetPath(pts, w * 0.20));
      ctx.stroke();
    } else if (stroke.tip === 'star') {
      /* 별 깍지 — 양쪽 가장자리에 톱니를 세우고 길게 홈을 판다 */
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        const x0 = pts[i - 1][0], y0 = pts[i - 1][1], x1 = pts[i][0], y1 = pts[i][1];
        const seg = Math.hypot(x1 - x0, y1 - y0) || 1;
        acc += seg;
        if (acc < w * 0.52) continue;
        acc = 0;
        const ux = (x1 - x0) / seg, uy = (y1 - y0) / seg;
        [-1, 1].forEach(function (dir) {
          const nx = -uy * dir, ny = ux * dir;
          ctx.beginPath();
          ctx.moveTo(x1 - ux * w * 0.30, y1 - uy * w * 0.30);
          ctx.lineTo(x1 + nx * w * 0.56, y1 + ny * w * 0.56);
          ctx.lineTo(x1 + ux * w * 0.30, y1 + uy * w * 0.30);
          ctx.closePath();
          ctx.fillStyle = lighten(c, 0.06);
          ctx.fill();
          ctx.strokeStyle = alpha(darken(c, 0.24), 0.18);
          ctx.lineWidth = Math.max(0.7, w * 0.04);
          ctx.stroke();
        });
      }
      /* 길게 이어지는 홈 */
      ctx.strokeStyle = alpha(darken(c, 0.24), 0.20);
      ctx.lineWidth = Math.max(1, w * 0.09);
      smoothPath(ctx, offsetPath(pts, w * 0.17));
      ctx.stroke();
      smoothPath(ctx, offsetPath(pts, -w * 0.17));
      ctx.stroke();
      /* 하이라이트 */
      ctx.strokeStyle = 'rgba(255,255,255,0.62)';
      ctx.lineWidth = Math.max(1, w * 0.14);
      smoothPath(ctx, offsetPath(pts, -w * 0.34));
      ctx.stroke();
    } else if (stroke.tip === 'flower') {
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (acc < w * 1.5) continue;
        acc = 0;
        dollopShape(ctx, 'flower', pts[i][0], pts[i][1], w * 0.72, c);
      }
    } else if (stroke.tip === 'drop') {
      let run = 0;
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        run += d;
        if (run < w * 1.1) continue;
        run = 0;
        dollopShape(ctx, 'drop', pts[i][0], pts[i][1], w * 0.70, c);
      }
    }
    ctx.restore();
  }

  /* 스프링클 스트립 → 위치 목록 (시드 고정) */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function sprinkleList(strip) {
    if (!strip.pts || !strip.pts.length) return [];
    const rnd = mulberry32(Math.round((strip.seed || 1) * 1000));
    const out = [];
    const max = 1100;
    strip.pts.forEach(function (p) {
      const w = p[2] || 1;
      const n = Math.min(70, Math.round(2 + w * 5));
      const spread = 0.026 + Math.min(0.055, w * 0.006);
      for (let i = 0; i < n && out.length < max; i++) {
        const ang = rnd() * Math.PI * 2;
        const rr = Math.sqrt(rnd()) * spread;
        out.push({
          u: p[0] + Math.cos(ang) * rr,
          v: p[1] + Math.sin(ang) * rr,
          a: rnd() * Math.PI * 2,
          c: SPRINKLE_COLORS[Math.floor(rnd() * SPRINKLE_COLORS.length)],
          l: 0.6 + rnd() * 0.7
        });
      }
    });
    return out;
  }

  /* 캐시 (커밋된 스프링클 스트립) */
  function cachedSprinkles(strip) {
    if (strip._n === strip.pts.length && strip._cache) return strip._cache;
    strip._cache = sprinkleList(strip);
    strip._n = strip.pts.length;
    return strip._cache;
  }

  function drawSprinkleAt(ctx, x, y, len, wid, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    roundRectPath(ctx, -len / 2, -wid / 2, len, wid, wid / 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSprinkles(ctx, st, view, tier, project, scale) {
    const list = st.sprinkles.filter(function (s) { return s.tier === tier && s.v === view; });
    const len = Math.max(3.2, 7.2 * scale);
    const wid = Math.max(1.4, 2.6 * scale);
    list.forEach(function (strip) {
      cachedSprinkles(strip).forEach(function (sp) {
        const p = project(sp.u, sp.v);
        drawSprinkleAt(ctx, p[0], p[1], len * sp.l, wid, sp.a, sp.c);
      });
    });
  }

  function drawStrokes(ctx, st, view, tier, project, scale, mode) {
    st.strokes.filter(function (s) {
      if (s.tier !== tier || s.v !== view) return false;
      if (mode === 'border') return !!s.border;
      if (mode === 'free') return !s.border;
      return true;
    }).forEach(function (s) { drawStroke(ctx, s, project, scale * (s.k || 1)); });
  }

  /* ---------------------------------------------------------
     토핑 아트 (기존 아트 유지)
     --------------------------------------------------------- */
  function drawTopping(ctx, kind, x, y, s, rot, seed, img) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    const rnd = function (k) { return Math.sin((seed || 1) * 12.9898 + k * 78.233) * 0.5 + 0.5; };

    switch (kind) {
      case 'strawberry': {
        const g = ctx.createLinearGradient(0, -s, 0, s);
        g.addColorStop(0, '#FF7E8F'); g.addColorStop(1, '#E23B54');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.55);
        ctx.bezierCurveTo(s * 0.85, -s * 0.7, s * 0.72, s * 0.42, 0, s * 1.0);
        ctx.bezierCurveTo(-s * 0.72, s * 0.42, -s * 0.85, -s * 0.7, 0, -s * 0.55);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,240,190,0.95)';
        for (let i = 0; i < 7; i++) {
          const a = rnd(i) * Math.PI * 2, rr = rnd(i + 9) * s * 0.55;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * rr * 0.8, Math.sin(a) * rr * 0.9, s * 0.07, s * 0.12, a, 0, 7);
          ctx.fill();
        }
        ctx.fillStyle = '#4FAE5A';
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.5;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * s * 0.28, -s * 0.55 + Math.sin(a) * s * 0.2, s * 0.34, s * 0.14, a, 0, 7);
          ctx.fill();
        }
        ctx.strokeStyle = '#3F8F49'; ctx.lineWidth = s * 0.09;
        ctx.beginPath(); ctx.moveTo(0, -s * 0.6); ctx.lineTo(0, -s * 0.95); ctx.stroke();
        break;
      }
      case 'cherry': {
        ctx.strokeStyle = '#4E8C3A'; ctx.lineWidth = s * 0.14;
        ctx.beginPath(); ctx.moveTo(0, -s * 0.4); ctx.quadraticCurveTo(s * 0.5, -s * 1.2, -s * 0.25, -s * 1.35); ctx.stroke();
        const g = ctx.createRadialGradient(-s * 0.25, -s * 0.3, s * 0.1, 0, 0, s * 0.9);
        g.addColorStop(0, '#FF6A78'); g.addColorStop(1, '#C01F35');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, s * 0.72, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.ellipse(-s * 0.24, -s * 0.28, s * 0.18, s * 0.11, -0.6, 0, 7); ctx.fill();
        break;
      }
      case 'blueberry': {
        const g = ctx.createRadialGradient(-s * 0.2, -s * 0.25, s * 0.05, 0, 0, s);
        g.addColorStop(0, '#8C86E0'); g.addColorStop(1, '#3B3576');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, s * 0.8, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
          ctx.lineTo(Math.cos(a) * s * 0.22, Math.sin(a) * s * 0.22);
        }
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'macaron': {
        const c = ['#FFC6D8', '#C8E9FF', '#FFF0A8', '#D6F5E3'][Math.floor(rnd(3) * 3.99)];
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.85, s * 0.42, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.85, s * 0.42, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFFBF0';
        ctx.fillRect(-s * 0.8, -s * 0.12, s * 1.6, s * 0.26);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.5, s * 0.3, s * 0.1, -0.2, 0, 7); ctx.fill();
        break;
      }
      case 'cookie': {
        const g = ctx.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s);
        g.addColorStop(0, '#E8C08A'); g.addColorStop(1, '#C58F56');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, 7); ctx.fill();
        ctx.fillStyle = '#5A3A22';
        for (let i = 0; i < 6; i++) {
          const a = rnd(i) * 6.28, rr = rnd(i + 4) * s * 0.55;
          ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, s * 0.13, 0, 7); ctx.fill();
        }
        break;
      }
      case 'chocolate': {
        ctx.fillStyle = '#6B4327';
        roundRectPath(ctx, -s * 0.75, -s * 0.5, s * 1.5, s, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(-s * 0.75, -s * 0.5, s * 1.5, s * 0.16);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = s * 0.08;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(-s * 0.75 + i * s * 0.375, -s * 0.5); ctx.lineTo(-s * 0.75 + i * s * 0.375, s * 0.5); ctx.stroke();
        }
        break;
      }
      case 'star': {
        ctx.fillStyle = '#FFD23F';
        ctx.strokeStyle = '#E9A81C'; ctx.lineWidth = s * 0.1;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? s * 0.45 : s);
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      }
      case 'heart': {
        ctx.fillStyle = '#FF8FA8';
        ctx.beginPath();
        ctx.moveTo(0, s * 0.75);
        ctx.bezierCurveTo(-s * 1.35, -s * 0.2, -s * 0.55, -s * 1.15, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.55, -s * 1.15, s * 1.35, -s * 0.2, 0, s * 0.75);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.ellipse(-s * 0.35, -s * 0.42, s * 0.22, s * 0.12, -0.5, 0, 7); ctx.fill();
        break;
      }
      case 'pearl': {
        const g = ctx.createRadialGradient(-s * 0.3, -s * 0.35, s * 0.08, 0, 0, s);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.7, '#FFF4E3'); g.addColorStop(1, '#E8D3B4');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, s, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(200,170,120,0.45)'; ctx.lineWidth = s * 0.1; ctx.stroke();
        break;
      }
      case 'sprinkle': {
        const c = SPRINKLE_COLORS[Math.floor(rnd(2) * 5.99)];
        drawSprinkleAt(ctx, 0, 0, s * 1.1, s * 0.42, 0.4, c);
        break;
      }
      default: {
        if (img && img.complete && img.naturalWidth) {
          ctx.drawImage(img, -s, -s, s * 2, s * 2);
        }
        break;
      }
    }
    ctx.restore();
  }

  let IMAGES = {};
  function loadImages(base) {
    SKZOO.forEach(function (s) {
      const im = new Image();
      im.src = (base || '') + 'assets/skzoo/' + s.id + '.png';
      IMAGES[s.id] = im;
    });
  }

  /* ---------------------------------------------------------
     토핑 배치/렌더
     --------------------------------------------------------- */
  function drawToppings(ctx, st, view, tier, project, scale, squash) {
    const list = st.toppings.filter(function (o) { return o.v === view && o.tier === tier; });
    const sq = squash || 1;
    list.forEach(function (tp) {
      const p = project(tp.u, view === 'top' ? tp.vv : tp.h);
      const base = TOPPINGS[tp.kind] ? TOPPINGS[tp.kind].size : 34;
      const s = base * Math.max(0.55, scale) * (tp.s || 1);
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#5A3A10';
      ctx.beginPath();
      ctx.ellipse(p[0] + s * 0.12, p[1] + s * 0.5 * sq, s * 0.60, s * 0.18 * sq, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      if (sq !== 1) {
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.scale(1, sq);
        drawTopping(ctx, tp.kind, 0, 0, s, tp.rot || 0, tp.seed || 1, IMAGES[tp.kind]);
        ctx.restore();
      } else {
        drawTopping(ctx, tp.kind, p[0], p[1], s, tp.rot || 0, tp.seed || 1, IMAGES[tp.kind]);
      }
    });
  }

  /* ---------------------------------------------------------
     초 / 토퍼 (측면뷰)
     --------------------------------------------------------- */
  function candleGeom(st, g) {
    const t = g.topTier;
    const items = [];
    ['0', '9', '1', '5'].forEach(function (d, i) {
      const u = -0.30 + i * 0.20;
      items.push({
        digit: d,
        x: CX + u * t.r,
        y: t.topY + t.ry * 0.10 + Math.abs(u) * t.ry * 0.16,
        h: 62 * (t.r / 202) + 14
      });
    });
    return items;
  }

  function drawCandles(ctx, st, g, opts) {
    if (st.decor.candle !== '0915') return;
    const flame = opts && typeof opts.flame === 'number' ? opts.flame : 1;
    const items = candleGeom(st, g);
    items.sort(function (a, b) { return a.y - b.y; }).forEach(function (c, i) {
      const w = Math.max(17, c.h * 0.44);
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#6B4A12';
      ctx.beginPath(); ctx.ellipse(c.x + 3, c.y + 2, w * 0.9, w * 0.36, 0, 0, 7); ctx.fill();
      ctx.restore();

      const cg = ctx.createLinearGradient(c.x - w, 0, c.x + w, 0);
      cg.addColorStop(0, '#FFE9A8');
      cg.addColorStop(0.35, '#FFFFFF');
      cg.addColorStop(1, '#F3D98E');
      ctx.fillStyle = cg;
      roundRectPath(ctx, c.x - w / 2, c.y - c.h, w, c.h, w / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(217,164,60,0.5)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.save();
      ctx.fillStyle = '#D98A00';
      ctx.font = '800 ' + Math.round(Math.min(w * 1.1, c.h * 0.46)) + 'px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.digit, c.x, c.y - c.h * 0.46);
      ctx.restore();

      ctx.strokeStyle = '#6B4A12';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(c.x, c.y - c.h); ctx.lineTo(c.x, c.y - c.h - 6); ctx.stroke();

      if (flame > 0.02) {
        const wob = Math.sin(Date.now() / 160 + i * 2) * 2;
        ctx.save();
        ctx.translate(c.x + wob * 0.6, c.y - c.h - 14);
        ctx.scale(flame, flame);
        const fg = ctx.createRadialGradient(0, 4, 1, 0, 0, 15);
        fg.addColorStop(0, '#FFFDF0');
        fg.addColorStop(0.35, '#FFD54A');
        fg.addColorStop(0.75, '#FF9A2E');
        fg.addColorStop(1, 'rgba(255,140,40,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.bezierCurveTo(9, -8, 8, 8, 0, 10);
        ctx.bezierCurveTo(-8, 8, -9, -8, 0, -17);
        ctx.fill();
        ctx.restore();
      }
    });
  }

  function drawTopper(ctx, st, g) {
    const t = g.topTier;
    if (!st.decor.topper || st.decor.topper === 'none') return;
    const x = CX, y = t.topY - t.ry * 0.55;
    const stickH = 76 * (t.r / 202) + 34;
    ctx.strokeStyle = '#C58F56';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - stickH); ctx.stroke();
    const topY = y - stickH;
    if (st.decor.topper === 'photo' && st.decor.photo && IMAGES.__photo && IMAGES.__photo.complete) {
      const im = IMAGES.__photo;
      const size = Math.round(92 * Math.min(1.15, Math.max(0.72, t.r / 202)) + 16);
      ctx.save();
      roundRectPath(ctx, x - size / 2, topY - size, size, size, 10);
      ctx.clip();
      const scale = Math.max(size / im.width, size / im.height);
      ctx.drawImage(im, x - im.width * scale / 2, topY - size + (size - im.height * scale) / 2, im.width * scale, im.height * scale);
      ctx.restore();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6;
      roundRectPath(ctx, x - size / 2, topY - size, size, size, 10);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(217,164,60,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    } else {
      const txt = st.decor.topper === '0915' ? '0915' : (st.decor.topperText || 'HAPPY BIRTHDAY');
      const fs = Math.round(28 * Math.min(1, Math.max(0.62, t.r / 202 * 1.15)));
      ctx.font = '800 ' + fs + 'px "Trebuchet MS", system-ui, sans-serif';
      const w = Math.max(104, ctx.measureText(txt).width + 38);
      ctx.save();
      ctx.translate(x, topY - 32);
      ctx.fillStyle = '#FFF7DC';
      ctx.strokeStyle = '#F2C14E';
      ctx.lineWidth = 3;
      roundRectPath(ctx, -w / 2, -26, w, 48, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D98A00';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, -1);
      ctx.restore();
    }
  }

  /* ---------------------------------------------------------
     포장 상자 · 카드
     --------------------------------------------------------- */
  function drawSticker(ctx, kind, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    const s = size;
    if (kind === 'heart') {
      ctx.fillStyle = '#FF7E9D';
      ctx.beginPath();
      ctx.moveTo(0, s * 0.62);
      ctx.bezierCurveTo(-s * 1.05, -s * 0.18, -s * 0.45, -s * 0.95, 0, -s * 0.34);
      ctx.bezierCurveTo(s * 0.45, -s * 0.95, s * 1.05, -s * 0.18, 0, s * 0.62);
      ctx.fill();
    } else if (kind === 'cake') {
      ctx.fillStyle = '#FFD23F';
      roundRectPath(ctx, -s * 0.8, -s * 0.1, s * 1.6, s * 0.75, s * 0.16);
      ctx.fill();
      ctx.fillStyle = '#FFF6DE';
      roundRectPath(ctx, -s * 0.85, -s * 0.24, s * 1.7, s * 0.34, s * 0.14);
      ctx.fill();
      ctx.fillStyle = '#E8546A';
      ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.13, 0, 7); ctx.fill();
      ctx.fillStyle = '#C58F56'; ctx.fillRect(-s * 0.03, -s * 0.5, s * 0.06, s * 0.24);
    } else if (kind === 'star') {
      ctx.fillStyle = '#FFC93C';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? s * 0.45 : s * 0.95;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.7, 0, 7); ctx.fill();
      ctx.fillStyle = '#4A2F14';
      ctx.beginPath(); ctx.arc(-s * 0.24, -s * 0.1, s * 0.11, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.24, -s * 0.1, s * 0.11, 0, 7); ctx.fill();
      ctx.fillStyle = '#FF8A3D';
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, s * 0.1); ctx.lineTo(s * 0.14, s * 0.1); ctx.lineTo(0, s * 0.28);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function wrapText(ctx, text, maxW, size) {
    ctx.save();
    ctx.font = '600 ' + size + 'px system-ui, sans-serif';
    const lines = [];
    let line = '';
    String(text || '').split('').forEach(function (ch) {
      if (ch === '\n') { lines.push(line); line = ''; return; }
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = ch; }
      else line = test;
    });
    if (line) lines.push(line);
    ctx.restore();
    return lines;
  }

  function drawPackage(ctx, st, g) {
    const box = BOXES[st.box.design] || BOXES.classic;
    const ribbon = RIBBON_COLORS[st.box.ribbonColor] || '#FFD23F';
    const t = g.tiers[0];
    const R = t.r;

    const bw = R * 0.70, bh = R * 0.58;
    const bx = CX - R * 1.48, by = FLOOR - bh * 0.86;

    ctx.save();
    ctx.shadowColor = 'rgba(140,90,20,.25)';
    ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.fillStyle = box.lid;
    roundRectPath(ctx, bx - bw / 2, by, bw, bh, 10);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = lighten(box.lid, 0.28);
    roundRectPath(ctx, bx - bw / 2, by, bw, bh * 0.30, 10);
    ctx.fill();

    ctx.fillStyle = darken(box.lid, 0.05);
    roundRectPath(ctx, bx - bw / 2 - 8, by - 20, bw + 16, 30, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(bx - bw / 2 - 8, by - 16, bw + 16, 5);

    ctx.fillStyle = ribbon;
    ctx.fillRect(bx - 7, by - 20, 14, bh + 20);
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.fillRect(bx - 3, by - 20, 3, bh + 20);
    const bs = 9;
    ctx.save();
    ctx.translate(bx, by - 22);
    ctx.fillStyle = ribbon;
    ctx.strokeStyle = darken(ribbon, 0.12);
    ctx.lineWidth = 1.6;
    [-1, 1].forEach(function (dir) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(dir * bs * 2.1, -bs * 1.6, dir * bs * 2.3, bs * 1.2, 0, bs * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.ellipse(0, 0, bs * 0.5, bs * 0.42, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.strokeStyle = 'rgba(217,164,60,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by + bh * 0.62, 21, 0, 7); ctx.fill(); ctx.stroke();
    drawSticker(ctx, st.box.sticker, bx, by + bh * 0.62, 14);

    /* 메시지 카드 */
    const cw = R * 0.64, chh = R * 0.76;
    const ccx = CX + R * 1.46, ccy = FLOOR - chh * 0.44;
    ctx.save();
    ctx.translate(ccx, ccy);
    ctx.rotate(-0.09);
    ctx.shadowColor = 'rgba(140,90,20,.22)';
    ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#FFFDF4';
    ctx.strokeStyle = 'rgba(217,164,60,.55)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, -cw / 2, -chh / 2, cw, chh, 8);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#E896B4';
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOR YOU', 0, -chh / 2 + 16);
    ctx.strokeStyle = 'rgba(232,150,180,.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-cw * 0.3, -chh / 2 + 23); ctx.lineTo(cw * 0.3, -chh / 2 + 23); ctx.stroke();
    ctx.fillStyle = '#A2762A';
    ctx.font = '600 9px system-ui, sans-serif';
    const lines = wrapText(ctx, st.box.card || '', cw - 18, 9).slice(0, 6);
    lines.forEach(function (l, i) { ctx.fillText(l, 0, -chh / 2 + 38 + i * 12.5); });
    ctx.fillStyle = '#FF8FA8';
    ctx.font = '700 9px system-ui, sans-serif';
    ctx.fillText('♥ 0915', 0, chh / 2 - 10);
    ctx.restore();
  }

  /* ---------------------------------------------------------
     측면뷰 메인 렌더
     --------------------------------------------------------- */
  function contentBounds(st) {
    const g = geometry(st);
    const t = g.topTier;
    let top = t.topY - t.ry * 1.15;
    if (st.decor.candle === '0915') {
      const ch = 62 * (t.r / 202) + 14;
      top = Math.min(top, t.topY + t.ry * 0.1 - ch - 30);
    }
    if (st.decor.topper && st.decor.topper !== 'none') {
      const stickH = 76 * (t.r / 202) + 34;
      const h = st.decor.topper === 'photo' ? (92 * Math.min(1.15, Math.max(0.72, t.r / 202)) + 16) : 100;
      top = Math.min(top, t.topY - t.ry * 0.55 - stickH - h - 10);
    }
    return { top: top, bottom: FLOOR + 48, halfW: g.R * 1.30, g: g };
  }

  function renderSide(ctx, st, opts) {
    opts = opts || {};
    const g = geometry(st);
    const showRibbon = opts.ribbon !== false;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (opts.bg !== false) drawBg(ctx);
    drawPlate(ctx, g);
    if (opts.package) drawPackage(ctx, st, g);

    for (let i = 0; i < g.tiers.length; i++) {
      const t = g.tiers[i];
      const body = drawWall(ctx, st, t);

      /* 옆면 장식 — 벽 안쪽으로 클립 */
      ctx.save();
      ctx.clip(body);
      const projSide = function (u, h) {
        const fr = t.topY + frontV(st.shape, u) * t.ry;
        return [CX + u * t.r, fr + h * t.h];
      };
      drawStrokes(ctx, st, 'side', i, projSide, t.r / 202, 'free');
      drawSprinkles(ctx, st, 'side', i, projSide, t.r / 202);
      drawToppings(ctx, st, 'side', i, projSide, t.r / 202, 0.92);
      ctx.restore();

      drawFace(ctx, st, t);

      /* 자동 테두리는 윗면 테두리 위에 덮어 그려야 보인다 */
      ctx.save();
      ctx.clip(body);
      const projBorder = function (u, h) {
        const fr = t.topY + frontV(bodyShapeOf(st.shape), u) * t.ry;
        return [CX + u * t.r, fr + h * t.h];
      };
      drawStrokes(ctx, st, 'side', i, projBorder, t.r / 202, 'border');
      ctx.restore();

      ctx.save();
      shapePath(ctx, st.shape, CX, t.topY, t.r, t.ry);
      ctx.clip();
      const projTop = function (u, v) { return [CX + u * t.r, t.topY + v * t.ry]; };
      drawStrokes(ctx, st, 'top', i, projTop, t.r / 202 * 0.92);
      drawSprinkles(ctx, st, 'top', i, projTop, t.r / 202 * 0.92);
      drawToppings(ctx, st, 'top', i, projTop, t.r / 202, 0.86);
      ctx.restore();

      if (i === 0) { if (showRibbon) drawRibbon(ctx, st, t); drawPearls(ctx, st, t); }
    }

    drawTopper(ctx, st, g);
    drawCandles(ctx, st, g, opts);
    ctx.restore();
    return g;
  }

  /* 하위 호환: 엔딩·사진 저장은 측면(입체) 렌더를 쓴다 */
  function render(ctx, st, opts) { return renderSide(ctx, st, opts); }

  /* ---------------------------------------------------------
     단면 렌더 (기존 유지)
     --------------------------------------------------------- */
  function renderSlice(ctx, st, w, h) {
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    const n = st.tiers;
    const padX = w * 0.13;
    const bw = w - padX * 2;
    const topW = bw * 0.76;
    const bodyTop = h * 0.21;
    const bodyBot = h * 0.84;
    const left = padX, right = w - padX;
    const tLeft = left + (bw - topW) / 2, tRight = right - (bw - topW) / 2;
    const creamCol = creamBase(st);

    ctx.save();
    ctx.filter = 'blur(9px)';
    ctx.fillStyle = 'rgba(120,80,20,0.22)';
    ctx.beginPath();
    ctx.ellipse(w / 2, bodyBot + h * 0.015, bw * 0.52, h * 0.028, 0, 0, 7);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FFFDF6';
    ctx.beginPath();
    ctx.ellipse(w / 2, bodyBot + h * 0.012, bw * 0.60, h * 0.045, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,60,0.38)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const body = new Path2D();
    body.moveTo(tLeft, bodyTop);
    body.lineTo(tRight, bodyTop);
    body.lineTo(right, bodyBot);
    body.lineTo(left, bodyBot);
    body.closePath();

    ctx.save();
    ctx.clip(body);

    const H = bodyBot - bodyTop;
    const tierH = H / n;
    for (let i = 0; i < n; i++) {
      const y0 = bodyBot - tierH * (i + 1);
      const fill = st.filling[i] || 'cream';
      const sg = ctx.createLinearGradient(0, y0, 0, y0 + tierH);
      sg.addColorStop(0, '#FCE8C2');
      sg.addColorStop(0.5, '#F7DCAB');
      sg.addColorStop(1, '#EFCF97');
      ctx.fillStyle = sg;
      ctx.fillRect(0, y0, w, tierH);
      ctx.fillStyle = 'rgba(180,130,60,0.16)';
      for (let k = 0; k < 26; k++) {
        const px = (k * 47.3) % w, py = y0 + ((k * 31.7) % tierH);
        ctx.beginPath(); ctx.arc(px, py, Math.max(1, tierH * 0.022), 0, 7); ctx.fill();
      }
      const f = FILLINGS[fill] || FILLINGS.cream;
      const bands = [[y0 + tierH * 0.20, tierH * 0.20, i * 3], [y0 + tierH * 0.56, tierH * 0.17, i * 5 + 1]];
      bands.forEach(function (band) {
        ctx.save();
        ctx.beginPath();
        const amp = tierH * 0.035, phase = band[2];
        ctx.moveTo(-10, band[0] + Math.sin(phase) * amp);
        for (let k = 0; k <= 20; k++) {
          ctx.lineTo(-10 + (w + 20) * k / 20, band[0] + Math.sin(phase + k * 0.55) * amp);
        }
        for (let k = 20; k >= 0; k--) {
          ctx.lineTo(-10 + (w + 20) * k / 20, band[0] + band[1] + Math.sin(phase + 1.6 + k * 0.5) * amp);
        }
        ctx.closePath();
        ctx.clip();
        const g2 = ctx.createLinearGradient(0, band[0], 0, band[0] + band[1]);
        g2.addColorStop(0, f.light);
        g2.addColorStop(1, f.color);
        ctx.fillStyle = g2;
        ctx.fillRect(0, band[0] - 6, w, band[1] + 12);
        if (f.kind === 'jam') {
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          for (let k = 0; k < 14; k++) {
            const px = (k * 53.7) % w, py = band[0] + ((k * 19.3) % band[1]);
            ctx.beginPath(); ctx.arc(px, py, Math.max(1.4, band[1] * 0.12), 0, 7); ctx.fill();
          }
        } else if (f.kind === 'crumb') {
          ctx.fillStyle = 'rgba(110,70,30,0.35)';
          for (let k = 0; k < 18; k++) {
            const px = (k * 41.1) % w, py = band[0] + ((k * 23.7) % band[1]);
            ctx.beginPath(); ctx.arc(px, py, Math.max(1.4, band[1] * 0.11), 0, 7); ctx.fill();
          }
        } else if (f.kind === 'slice') {
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          for (let k = 0; k < 5; k++) {
            const px = (k * 61.3) % w + 4, py = band[0] + band[1] * 0.5;
            ctx.beginPath(); ctx.ellipse(px, py, band[1] * 0.36, band[1] * 0.26, 0.3, 0, 7); ctx.fill();
          }
        } else if (f.kind === 'ganache') {
          ctx.fillStyle = 'rgba(255,255,255,0.13)';
          for (let k = 0; k < w; k += 16) { ctx.beginPath(); ctx.arc(k, band[0] + band[1] / 2, band[1] * 0.28, 0, 7); ctx.fill(); }
        }
        ctx.restore();
      });
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(0, y0 + tierH - tierH * 0.07, w, tierH * 0.05);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(0, y0, w, tierH * 0.045);
    }

    const crustW = bw * 0.10;
    const cg2 = ctx.createLinearGradient(right - crustW, 0, right, 0);
    cg2.addColorStop(0, lighten(creamCol, 0.22));
    cg2.addColorStop(1, darken(creamCol, 0.02));
    ctx.fillStyle = cg2;
    ctx.beginPath();
    ctx.moveTo(tRight - crustW * 0.5, bodyTop);
    for (let i = 0; i <= 12; i++) {
      const yy = bodyTop + (bodyBot - bodyTop) * i / 12;
      ctx.lineTo(tRight - crustW * 0.5 + Math.sin(i * 1.2) * crustW * 0.12, yy);
    }
    ctx.lineTo(right + 4, bodyBot);
    ctx.lineTo(right + 4, bodyTop);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(right - crustW * 0.35, bodyTop, crustW * 0.22, bodyBot - bodyTop);

    const lg2 = ctx.createLinearGradient(left, 0, left + bw * 0.18, 0);
    lg2.addColorStop(0, 'rgba(120,70,20,0.14)');
    lg2.addColorStop(1, 'rgba(120,70,20,0)');
    ctx.fillStyle = lg2;
    ctx.fillRect(left, bodyTop, bw * 0.18, bodyBot - bodyTop);
    ctx.restore();

    /* 윗면 크림 + 파이핑 + 토핑 */
    ctx.save();
    const ty = bodyTop;
    const tg = ctx.createLinearGradient(0, ty - h * 0.06, 0, ty + h * 0.02);
    tg.addColorStop(0, lighten(creamCol, 0.5));
    tg.addColorStop(1, lighten(creamCol, 0.12));
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.ellipse(w / 2, ty, topW / 2 + 3, h * 0.045, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = lighten(creamCol, 0.32);
    ctx.fillRect(tLeft + 2, ty, topW - 4, h * 0.035);

    const pcol = PIPING_COLORS[st.piping.color] || '#FFF2D0';
    const pk = st.piping.tip === 'wave' ? 'drop' : (st.piping.tip || 'star');
    for (let i = 0; i < 5; i++) {
      const px = w / 2 - topW * 0.40 + topW * 0.80 * i / 4;
      dollopShape(ctx, pk, px, ty - h * 0.006, h * 0.026, pcol);
    }
    const kinds = st.toppings.filter(function (o) { return o.v === 'top'; }).slice(-4);
    if (kinds.length) {
      kinds.forEach(function (o, i) {
        const px = w / 2 - topW * 0.24 + i * topW * 0.16;
        drawTopping(ctx, o.kind, px, ty - h * 0.075, h * 0.05, -0.12 + i * 0.1, i + 2, IMAGES[o.kind]);
      });
    } else {
      drawTopping(ctx, 'strawberry', w / 2 + topW * 0.12, ty - h * 0.06, h * 0.05, -0.12, 3, null);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(200,150,60,0.25)';
    ctx.lineWidth = 2;
    ctx.stroke(body);
    ctx.restore();
  }

  /* ---------------------------------------------------------
     히트 테스트
     --------------------------------------------------------- */
  function topHit(st, g, x, y) {
    for (let i = g.tiers.length - 1; i >= 0; i--) {
      const t = g.tiers[i];
      const u = (x - TCX) / t.tr, v = (y - TCY) / t.tr;
      if (inShape(st.shape, u, v)) return { tier: i, u: u, v: v, t: t };
    }
    return null;
  }

  function sideHit(st, g, x, y) {
    for (let i = g.tiers.length - 1; i >= 0; i--) {
      const t = g.tiers[i];
      const u = (x - CX) / t.r;
      if (u < -1.02 || u > 1.02) continue;
      const yTop = t.topY + frontV(st.shape, u) * t.ry;
      if (y >= yTop - 3 && y <= t.botY + t.ry * 0.6 + 3) {
        const h = Math.max(0, Math.min(1, (y - yTop) / t.h));
        return { tier: i, u: u, h: h, yTop: yTop, t: t };
      }
    }
    return null;
  }

  function toppingScreen(st, g, tp, view) {
    const t = g.tiers[tp.tier];
    if (!t) return null;
    if (view === 'side') {
      if (tp.v === 'top') return { x: CX + tp.u * t.r, y: t.topY + tp.vv * t.ry, t: t };
      const fr = t.topY + frontV(st.shape, tp.u) * t.ry;
      return { x: CX + tp.u * t.r, y: fr + tp.h * t.h, t: t };
    }
    if (tp.v === 'side') return null;
    return { x: TCX + tp.u * t.tr, y: TCY + tp.vv * t.tr, t: t };
  }

  return {
    W: W, H: H, CX: CX, FLOOR: FLOOR, TCX: TCX, TCY: TCY, TR: TR,
    SHAPE_NAMES, SHAPE_GLYPH, COLORS, COLOR_KEYS, PIPING_COLORS, FILLINGS, FILLING_KEYS,
    TIPS, TIP_KEYS, SKZOO, TOPPINGS, TOPPING_KEYS, SPRINKLE_COLORS,
    BOXES, RIBBON_COLORS, STICKERS,
    defaults, geometry, outline, insetOutline, frontV, inShape,
    render, renderSide, renderTop, renderSlice, drawTopping, loadImages, IMAGES,
    topHit, sideHit, toppingScreen,
    candleGeom, drawCandles, drawTopper, contentBounds,
    mix, lighten, darken, creamBase, creamPair,
    dollopShape, drawStroke, drawSprinkles, sprinkleList,
    _body: bodyPath, _hull: hull, _geometry: geometry
  };
})();
