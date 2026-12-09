/* 정글 일러스트 — 모든 그림은 SVG로 직접 그립니다 */
(function () {
  'use strict';
  const HD = (window.HD = window.HD || {});
  const U = HD.util;

  const P = {
    cream: '#FFF6EE',
    paper: '#FFF1E4',
    peach: '#FFE1CE',
    coral: '#FF9E6D',
    deep: '#E0652F',
    rust: '#B94A1D',
    ink: '#4A2A1C',
    ink2: '#6B4430',
    em0: '#123A31',
    em1: '#1D4F42',
    em2: '#2E7D63',
    em3: '#3FA07F',
    em4: '#57B893',
    mint: '#6FD3AE',
    mint2: '#A8E6CF',
    mint3: '#DFF7EC',
    gold: '#F6C87A',
    gold2: '#E9A94E',
    rose: '#F7A9A0',
    sky: '#FFEFE2',
  };

  const GREENS = [P.em2, P.em3, P.em4, P.mint, P.em1];
  const GREENS_DARK = [P.em1, P.em0, P.em2, '#17453A'];
  const GREENS_LIGHT = [P.mint, P.mint2, P.em4, '#8FE0BE'];

  /* ---------- 기본 도형 정의 ---------- */
  function defs() {
    return `<svg id="art-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">
<defs>
  <g id="lf-long">
    <path d="M0 0 C-30 -34 -46 -84 -33 -134 C-24 -170 -8 -190 2 -196 C13 -186 30 -150 35 -108 C40 -66 24 -26 0 0Z" fill="currentColor"/>
    <path d="M0 0 C2 -58 4 -122 3 -188" stroke="rgba(255,255,255,.34)" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  </g>
  <g id="lf-banana">
    <path d="M0 0 C-38 -30 -56 -96 -42 -158 C-34 -192 -12 -214 2 -220 C18 -206 40 -170 44 -120 C48 -68 26 -24 0 0Z" fill="currentColor"/>
    <path d="M1 2 C4 -70 8 -150 5 -214" stroke="rgba(255,255,255,.28)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-30 -98 C-14 -106 -2 -108 10 -106 M-34 -60 C-16 -68 0 -70 14 -68" stroke="rgba(255,255,255,.2)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  </g>
  <g id="lf-round">
    <path d="M0 0 C-42 -12 -64 -50 -54 -88 C-45 -120 -14 -134 0 -130 C15 -134 46 -120 56 -88 C66 -50 44 -12 0 0Z" fill="currentColor"/>
    <path d="M0 -6 C-3 -48 -2 -90 0 -126" stroke="rgba(255,255,255,.3)" stroke-width="3" fill="none" stroke-linecap="round"/>
  </g>
  <g id="lf-monstera">
    <path d="M0 0 C-48 -16 -78 -66 -70 -116 C-64 -158 -30 -184 0 -186 C30 -184 64 -158 70 -116 C78 -66 48 -16 0 0Z" fill="currentColor"/>
    <path d="M-58 -104 L-14 -92 M-62 -66 L-18 -62 M-52 -30 L-14 -38 M58 -104 L16 -92 M62 -66 L18 -62 M52 -30 L14 -38" stroke="rgba(0,0,0,.14)" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M0 -4 C-1 -60 0 -120 0 -178" stroke="rgba(255,255,255,.26)" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  </g>
  <g id="lf-fernleaf">
    <path d="M0 0 C-18 -14 -26 -38 -14 -52 C-2 -64 18 -56 22 -40 C26 -22 12 -6 0 0Z" fill="currentColor"/>
  </g>
  <g id="fl-five">
    <g fill="currentColor">
      <ellipse cx="0" cy="-24" rx="15" ry="21"/>
      <ellipse cx="23" cy="-8" rx="15" ry="21" transform="rotate(72 23 -8)"/>
      <ellipse cx="14" cy="20" rx="15" ry="21" transform="rotate(144 14 20)"/>
      <ellipse cx="-14" cy="20" rx="15" ry="21" transform="rotate(216 -14 20)"/>
      <ellipse cx="-23" cy="-8" rx="15" ry="21" transform="rotate(288 -23 -8)"/>
    </g>
    <circle cx="0" cy="0" r="9" fill="#F6C87A"/>
  </g>
  <g id="fl-bell">
    <path d="M0 0 C-6 14 -8 26 -4 36 C0 42 8 42 12 34 C15 26 12 13 6 2Z" fill="currentColor"/>
    <path d="M2 0 C2 -14 2 -26 0 -36" stroke="currentColor" stroke-width="3" fill="none"/>
  </g>
  <g id="mush">
    <path d="M-2 0 C-4 -16 -3 -24 0 -28" stroke="#FFF3E6" stroke-width="12" stroke-linecap="round"/>
    <path d="M-34 -26 C-34 -52 -16 -64 0 -64 C18 -64 34 -50 34 -26 C20 -18 -18 -18 -34 -26Z" fill="currentColor"/>
    <circle cx="-14" cy="-42" r="5" fill="rgba(255,255,255,.75)"/>
    <circle cx="8" cy="-50" r="4" fill="rgba(255,255,255,.75)"/>
    <circle cx="20" cy="-34" r="3.4" fill="rgba(255,255,255,.7)"/>
  </g>
  <g id="rock">
    <path d="M-52 0 C-58 -22 -44 -44 -20 -50 C2 -56 26 -48 40 -30 C52 -16 56 2 44 12 C20 22 -28 22 -46 14 Z" fill="currentColor"/>
    <path d="M-30 -30 C-18 -40 4 -42 18 -34" stroke="rgba(255,255,255,.22)" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>
  <g id="grass">
    <path d="M0 0 C-4 -22 -14 -38 -20 -52 M-4 0 C-2 -26 2 -44 6 -62 M4 0 C10 -20 16 -34 26 -46 M-10 0 C-14 -16 -22 -28 -32 -36" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round"/>
  </g>
  <g id="star4">
    <path d="M0 -26 C3 -8 8 -3 26 0 C8 3 3 8 0 26 C-3 8 -8 3 -26 0 C-8 -3 -3 -8 0 -26Z" fill="currentColor"/>
  </g>
  <linearGradient id="g-sky-title" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFE3CB"/><stop offset=".45" stop-color="#FFEFE0"/><stop offset="1" stop-color="#FFF8F2"/>
  </linearGradient>
  <linearGradient id="g-sky-forest" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#DFF3E6"/><stop offset=".35" stop-color="#BCE6D2"/><stop offset="1" stop-color="#8FD3B4"/>
  </linearGradient>
  <linearGradient id="g-sky-map" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFF7EE"/><stop offset="1" stop-color="#FFE9D8"/>
  </linearGradient>
  <linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#A9E7D8"/><stop offset=".5" stop-color="#7FD3C4"/><stop offset="1" stop-color="#5FBFAF"/>
  </linearGradient>
  <linearGradient id="g-waterfall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F2FFFA"/><stop offset="1" stop-color="#A9E7D8"/>
  </linearGradient>
  <linearGradient id="g-crystal" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFF4E6"/><stop offset=".35" stop-color="#FFC9A2"/><stop offset=".7" stop-color="#8FE0BE"/><stop offset="1" stop-color="#F7A9A0"/>
  </linearGradient>
  <linearGradient id="g-stone" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F3E2CE"/><stop offset="1" stop-color="#D9BC9C"/>
  </linearGradient>
  <linearGradient id="g-dome" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity=".96"/>
    <stop offset=".42" stop-color="#F4F7F8" stop-opacity=".82"/>
    <stop offset=".78" stop-color="#DDE7EA" stop-opacity=".78"/>
    <stop offset="1" stop-color="#C9D6DB" stop-opacity=".9"/>
  </linearGradient>
  <linearGradient id="g-chrome" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#D8DEE2"/><stop offset=".62" stop-color="#9FADB4"/><stop offset="1" stop-color="#E9EEF1"/>
  </linearGradient>
  <linearGradient id="g-stick-body" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#E7EBED"/><stop offset=".22" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#F7FAFB"/><stop offset="1" stop-color="#D9E1E4"/>
  </linearGradient>
  <radialGradient id="g-compass-face" cx=".42" cy=".34" r=".78">
    <stop offset="0" stop-color="#FFFDF8"/><stop offset=".72" stop-color="#FBF3E4"/><stop offset="1" stop-color="#EADFCB"/>
  </radialGradient>
  <linearGradient id="g-dusk" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFD9C4"/><stop offset=".45" stop-color="#FFE6CE"/><stop offset="1" stop-color="#FBD9DE"/>
  </linearGradient>
  <radialGradient id="g-glowwarm">
    <stop offset="0" stop-color="#FFF1D6" stop-opacity=".95"/><stop offset=".55" stop-color="#FFD3A8" stop-opacity=".45"/><stop offset="1" stop-color="#FFC79A" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="g-glowmint">
    <stop offset="0" stop-color="#EAFFF6" stop-opacity=".95"/><stop offset=".6" stop-color="#A8E6CF" stop-opacity=".35"/><stop offset="1" stop-color="#A8E6CF" stop-opacity="0"/>
  </radialGradient>
  <filter id="f-blur6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="f-blur14"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="f-blur28"><feGaussianBlur stdDeviation="28"/></filter>
</defs></svg>`;
  }

  /* ---------- 작은 헬퍼 ---------- */
  function use(id, x, y, s, rot, color, extra) {
    return `<use href="#${id}" transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s})" style="color:${color}" ${extra || ''}/>`;
  }

  function plant(x, y, s, seed, opts) {
    opts = opts || {};
    const r = U.rng(seed);
    const colors = opts.colors || GREENS;
    const n = opts.n || 7;
    let out = '';
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const ang = U.lerp(opts.spread ? -opts.spread : -62, opts.spread || 62, t) + U.rand(r, -7, 7);
      const sc = s * U.rand(r, 0.62, 1.12);
      const type = U.pick(r, opts.types || ['lf-long', 'lf-banana', 'lf-round', 'lf-long', 'lf-monstera']);
      out += use(type, x + U.rand(r, -6, 6) * s, y + U.rand(r, -4, 4) * s, sc, ang, U.pick(r, colors));
    }
    if (opts.flower) {
      const fc = U.pick(r, ['#FFB99A', '#FF9E6D', '#F7A9A0', '#FFD9C4']);
      out += use('fl-five', x + U.rand(r, -20, 20) * s, y - 60 * s + U.rand(r, -30, 10) * s, s * U.rand(r, 0.8, 1.2), U.rand(r, -20, 20), fc);
    }
    return `<g>${out}</g>`;
  }

  function fern(x, y, s, seed, color) {
    const r = U.rng(seed);
    const stem = 150 * s;
    let out = `<path d="M${x} ${y} C${x + U.rand(r, -14, 14)} ${y - stem * 0.5} ${x + U.rand(r, -22, 22)} ${y - stem * 0.8} ${x + U.rand(r, -30, 30)} ${y - stem}" stroke="${color}" stroke-width="${5 * s}" fill="none" stroke-linecap="round"/>`;
    const side = r() > 0.5 ? 1 : -1;
    for (let i = 1; i <= 9; i++) {
      const t = i / 10;
      const px = x + Math.sin(t * 1.2) * 8 * s;
      const py = y - stem * t;
      const len = (1 - t) * 46 * s + 10 * s;
      out += `<ellipse cx="${px}" cy="${py}" rx="${len}" ry="${len * 0.34}" fill="${color}" transform="rotate(${side * (28 + t * 30)} ${px} ${py})" opacity=".92"/>`;
      out += `<ellipse cx="${px}" cy="${py}" rx="${len * 0.92}" ry="${len * 0.3}" fill="${color}" transform="rotate(${side * (-14 - t * 24)} ${px} ${py})" opacity=".8"/>`;
    }
    return out;
  }

  function vine(x, y, len, seed, color) {
    const r = U.rng(seed);
    let out = `<path d="M${x} ${y} C${x + U.rand(r, -26, 26)} ${y + len * 0.3} ${x + U.rand(r, -30, 30)} ${y + len * 0.7} ${x + U.rand(r, -18, 18)} ${y + len}" stroke="${color}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    for (let i = 1; i <= 7; i++) {
      const t = i / 8;
      const px = x + Math.sin(t * 3.1 + seed) * 16;
      const py = y + len * t;
      const flip = i % 2 ? 1 : -1;
      out += `<use href="#lf-round" transform="translate(${px} ${py}) rotate(${flip * (48 + r() * 24)}) scale(${0.26 + r() * 0.09})" style="color:${U.pick(r, GREENS)}"/>`;
    }
    return out;
  }

  function sun(x, y, r) {
    return `<g>
      <circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="url(#g-glowwarm)"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#FFD6A9" opacity=".55"/>
      <circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#FFE7C4" opacity=".8"/>
      <g opacity=".28" stroke="#FFD6A9" stroke-width="4" stroke-linecap="round">
        ${Array.from({ length: 10 })
          .map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return `<path d="M${x + Math.cos(a) * r * 1.28} ${y + Math.sin(a) * r * 1.28} L${x + Math.cos(a) * r * 1.62} ${y + Math.sin(a) * r * 1.62}"/>`;
          })
          .join('')}
      </g>
    </g>`;
  }

  function cloud(x, y, s, seed) {
    const r = U.rng(seed);
    let out = '';
 for (let i = 0; i < 5; i++) {
      const dx = (i - 2) * 46 * s + U.rand(r, -8, 8);
      const dy = U.rand(r, -12, 12) * s;
      const rr = U.rand(r, 26, 46) * s;
      out += `<circle cx="${x + dx}" cy="${y + dy}" r="${rr}" fill="#FFF9F3" opacity=".92"/>`;
    }
    return `<g filter="url(#f-blur6)">${out}</g>`;
  }

  function bird(x, y, s) {
    return `<path d="M${x - 18 * s} ${y} q${9 * s} ${-10 * s} ${18 * s} 0 q${9 * s} ${-10 * s} ${18 * s} 0" fill="none" stroke="${P.ink2}" stroke-width="${2.6 * s}" stroke-linecap="round" opacity=".45"/>`;
  }

  function hillsLayers(baseY, opts) {
    opts = opts || {};
    const cols = opts.colors || [P.mint2, P.mint, P.em4];
    let out = '';
    const shapes = [
      `M-40 ${baseY} C120 ${baseY - 220} 300 ${baseY - 60} 480 ${baseY - 170} C660 ${baseY - 280} 820 ${baseY - 40} 1040 ${baseY - 150} L1040 ${baseY + 220} L-40 ${baseY + 220} Z`,
      `M-40 ${baseY + 60} C140 ${baseY - 120} 320 ${baseY + 40} 520 ${baseY - 60} C700 ${baseY - 150} 860 ${baseY + 30} 1040 ${baseY - 40} L1040 ${baseY + 260} L-40 ${baseY + 260} Z`,
      `M-40 ${baseY + 170} C160 ${baseY + 10} 340 ${baseY + 150} 560 ${baseY + 60} C740 ${baseY - 10} 900 ${baseY + 120} 1040 ${baseY + 40} L1040 ${baseY + 400} L-40 ${baseY + 400} Z`,
    ];
    shapes.forEach((d, i) => {
      out += `<path d="${d}" fill="${cols[i]}" opacity="${0.9 - i * 0.12}"/>`;
    });
    return out;
  }

  function tree(x, baseY, h, w, seed, opts) {
    opts = opts || {};
    const r = U.rng(seed);
    const topY = baseY - h;
    const trunk = `M${x - w / 2} ${baseY} C${x - w / 2 - 26} ${baseY - h * 0.3} ${x - w * 0.32} ${baseY - h * 0.62} ${x - w * 0.22} ${topY + 40} L${x + w * 0.2} ${topY + 40} C${x + w * 0.3} ${baseY - h * 0.6} ${x + w / 2 + 20} ${baseY - h * 0.32} ${x + w / 2} ${baseY} Z`;
    let out = '';
    // 뿌리
    out += `<path d="M${x - w / 2 - 4} ${baseY - 26} C${x - w * 1.1} ${baseY - 6} ${x - w * 1.2} ${baseY + 18} ${x - w * 1.34} ${baseY + 34} L${x - w * 0.2} ${baseY + 30} Z" fill="${P.em1}" opacity=".9"/>`;
    out += `<path d="M${x + w / 2 + 4} ${baseY - 26} C${x + w * 1.1} ${baseY - 4} ${x + w * 1.2} ${baseY + 20} ${x + w * 1.36} ${baseY + 36} L${x + w * 0.2} ${baseY + 30} Z" fill="${P.em1}" opacity=".9"/>`;
    out += `<path d="${trunk}" fill="${opts.trunk || '#B9805A'}"/>`;
    out += `<path d="${trunk}" fill="url(#g-trunk-shade)" opacity=".55"/>`;
    // 껍질 무늬
    for (let i = 0; i < 7; i++) {
      const ty = U.lerp(baseY - 40, topY + 70, i / 7);
      const tw = w * U.rand(r, 0.18, 0.34);
      out += `<path d="M${x - tw} ${ty} q${tw} ${U.rand(r, 10, 22)} ${tw * 2} 0" stroke="rgba(74,42,28,.18)" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    // 가지
    const branches = opts.branches === undefined ? 3 : opts.branches;
    for (let i = 0; i < branches; i++) {
      const side = i % 2 ? 1 : -1;
      const by = U.lerp(baseY - h * 0.42, topY + 90, i / Math.max(1, branches));
      const bx = x + side * w * 0.12;
      const ex = bx + side * U.rand(r, 90, 170);
      const ey = by - U.rand(r, 40, 110);
      out += `<path d="M${bx} ${by} C${bx + side * 40} ${by - 30} ${ex - side * 30} ${ey + 30} ${ex} ${ey}" stroke="${opts.trunk || '#B9805A'}" stroke-width="${U.rand(r, 12, 20)}" fill="none" stroke-linecap="round"/>`;
      out += plant(ex, ey, U.rand(r, 0.9, 1.3), seed + i * 17, { colors: opts.leafColors || GREENS, n: 5 });
    }
    // 캐노피
    const clumps = opts.clumps || 6;
    for (let i = 0; i < clumps; i++) {
      const a = (i / clumps) * Math.PI * 2;
      const cx = x + Math.cos(a) * w * 1.15;
      const cy = topY + 20 + Math.sin(a) * 80;
      out += plant(cx, cy + 60, U.rand(r, 1.0, 1.6), seed + 100 + i * 7, { colors: opts.leafColors || GREENS, n: 6, spread: 75 });
    }
    out += plant(x, topY + 90, U.rand(r, 1.3, 1.7), seed + 900, { colors: opts.leafColors || GREENS, n: 8, spread: 80 });
    return out;
  }

  function mist(y, h, opacity) {
    return `<rect x="-60" y="${y}" width="1120" height="${h}" fill="#FFF8EF" opacity="${opacity || 0.5}" filter="url(#f-blur28)"/>`;
  }

  function mistW(y, h, opacity) {
    return `<rect x="-60" y="${y}" width="1620" height="${h}" fill="#FFF8EF" opacity="${opacity || 0.45}" filter="url(#f-blur28)"/>`;
  }

  function lightShaft(x, y, w, h, rot, opacity) {
    return `<g opacity="${opacity || 0.5}" transform="rotate(${rot || 0} ${x} ${y})">
      <path d="M${x} ${y} L${x + w} ${y + h} L${x + w * 1.7} ${y + h} L${x + w * 0.7} ${y} Z" fill="#FFF8E7" filter="url(#f-blur14)"/>
    </g>`;
  }

  /* ---------- 공용 소품 ---------- */
  function lizard(x, y, s, rot, color, opts) {
    opts = opts || {};
    const c = color || '#7FD3B0';
    return `<g class="${opts.cls || 'lizard'}" transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s})">
      <path class="liz-tail" d="M18 6 C42 4 60 14 74 6" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="24" ry="15" fill="${c}"/>
      <path d="M-16 6 L-26 20 M-6 6 L-10 22 M6 6 L8 22 M16 6 L24 20" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="-26" cy="-12" r="14" fill="${c}"/>
      <circle cx="-30" cy="-15" r="2.6" fill="#3A2A22" class="liz-eye"/>
      <circle cx="-21" cy="-16" r="2.6" fill="#3A2A22" class="liz-eye"/>
      <path d="M-36 -8 q4 3 8 1" stroke="#3A2A22" stroke-width="1.6" fill="none" opacity=".6"/>
      <path d="M-18 -22 q10 -14 22 -12 q-10 6 -14 14" fill="#A8E6CF"/>
      ${opts.hat === false ? '' : `<path d="M-26 -28 q10 -8 20 -2 q-10 4 -16 8" fill="#57B893"/>`}
    </g>`;
  }

  function snake(x, y, s, rot, color) {
    const c = color || '#A8E6CF';
    return `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s})">
      <path d="M0 0 C40 -26 84 4 118 -16 C146 -32 166 -12 172 -4" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M0 0 C40 -26 84 4 118 -16 C146 -32 166 -12 172 -4" stroke="rgba(255,255,255,.35)" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="8 14"/>
      <ellipse cx="176" cy="-6" rx="20" ry="16" fill="${c}"/>
      <circle cx="182" cy="-10" r="3" fill="#3A2A22"/>
      <circle cx="170" cy="-11" r="2.6" fill="#3A2A22"/>
      <path d="M188 0 q8 2 10 -4" stroke="#E0652F" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  /* 스트레이 키즈 공식 응원봉 '나침봉' — 하얀 원형 돔 + 빨간 나침반 바늘 */
  function lightstick(x, y, s, rot, opts) {
    opts = opts || {};
    const glow = opts.glow === false ? '' : `<circle cx="0" cy="-104" r="104" fill="url(#g-glowwarm)" opacity=".82" class="stick-halo"/>`;
    return `<g class="lightstick${opts.cls ? ' ' + opts.cls : ''}" transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s})">
      ${glow}
      <ellipse cx="2" cy="206" rx="40" ry="9" fill="#0D2A23" opacity=".16"/>
      <!-- 손잡이 -->
      <path d="M-25 190 C-25 202 -13 208 0 208 C13 208 25 202 25 190 L25 44 C25 6 23 -18 20 -34 L-20 -34 C-23 -18 -25 6 -25 44 Z" fill="url(#g-stick-body)" stroke="#CFD8DC" stroke-width="2"/>
      <path d="M-25 150 C-14 156 14 156 25 150" stroke="#D3DBDF" stroke-width="2" fill="none"/>
      <circle cx="0" cy="196" r="5" fill="#B9C4C9"/>
      <!-- 전원 버튼 + 각인 -->
      <circle cx="0" cy="74" r="13" fill="#F3F6F7" stroke="#C6D0D5" stroke-width="2"/>
      <path d="M0 67 L0 77 M-5 70 L0 67 L5 70" stroke="#8FA0A8" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <text x="0" y="126" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="13" fill="#7C8B93" letter-spacing="1">Stray Kids</text>
      <!-- 목 -->
      <path d="M-27 -36 L27 -36 L23 -14 L-23 -14 Z" fill="#F4F7F8" stroke="#CFD8DC" stroke-width="2"/>
      <rect x="-33" y="-48" width="66" height="15" rx="7.5" fill="url(#g-chrome)" stroke="#B9C4C9" stroke-width="1.2"/>
      <!-- 투명 돔 -->
      <circle cx="0" cy="-104" r="58" fill="url(#g-dome)" stroke="#DCE4E8" stroke-width="2"/>
      <circle cx="0" cy="-104" r="50" fill="url(#g-compass-face)" stroke="#E7DCC8" stroke-width="1.4"/>
      <!-- 눈금 -->
      <g stroke="#C9B99C" stroke-width="1.6" stroke-linecap="round" opacity=".85">
        <path d="M0 -152 L0 -146"/><path d="M0 -62 L0 -56"/><path d="M-48 -104 L-42 -104"/><path d="M48 -104 L42 -104"/>
        <path d="M-34 -138 L-30 -134"/><path d="M34 -138 L30 -134"/><path d="M-34 -70 L-30 -74"/><path d="M34 -70 L30 -74"/>
      </g>
      <g fill="#A8967A" font-family="Georgia, serif" font-size="8" text-anchor="middle" opacity=".9">
        <text x="0" y="-140">N</text><text x="42" y="-101">E</text><text x="0" y="-65">S</text><text x="-42" y="-101">W</text>
      </g>
      <!-- 나침반 장미 (빨간 바늘 + 은색 꼬리) -->
      <g transform="translate(0 -104)">
        <path d="M0 -40 L7 -6 L0 0 L-7 -6 Z" fill="#D8382B"/>
        <path d="M0 -40 L0 0 L-7 -6 Z" fill="#F0675A" opacity=".9"/>
        <path d="M0 40 L7 6 L0 0 L-7 6 Z" fill="#B9C4C9"/>
        <path d="M-36 0 L-6 -6 L0 0 L-6 6 Z" fill="#E86A5C" opacity=".8"/>
        <path d="M36 0 L6 -6 L0 0 L6 6 Z" fill="#CDD7DB"/>
        <circle r="5.4" fill="url(#g-chrome)" stroke="#8FA0A8" stroke-width="1.2"/>
        <circle r="1.8" fill="#7C8B93"/>
      </g>
      <!-- 돔 유리 반사광 -->
      <path d="M-40 -134 C-24 -152 16 -156 38 -136 C18 -142 -16 -140 -40 -134 Z" fill="#FFFFFF" opacity=".85"/>
      <ellipse cx="-26" cy="-124" rx="12" ry="7" fill="#FFFFFF" opacity=".6" transform="rotate(-32 -26 -124)"/>
      <path d="M-44 -84 C-30 -58 30 -58 44 -84" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".5"/>
      <text x="0" y="-72" text-anchor="middle" font-family="Georgia, serif" font-size="7.4" fill="#A8967A" letter-spacing=".6">YOU MAKE STRAY KIDS STAY</text>
    </g>`;
  }

  function crystal(x, y, s, anim) {
    return `<g transform="translate(${x} ${y}) scale(${s})" class="${anim ? 'crystal-live' : ''}">
      <circle cx="0" cy="0" r="150" fill="url(#g-glowmint)" opacity=".9"/>
      <circle cx="0" cy="0" r="104" fill="url(#g-glowwarm)" opacity=".7"/>
      <path d="M0 -120 L44 -34 L30 62 L0 96 L-30 62 L-44 -34Z" fill="url(#g-crystal)" stroke="#FFF6EE" stroke-width="3"/>
      <path d="M0 -120 L0 96 M-44 -34 L44 -34 M0 96 L-30 62 M0 96 L30 62" stroke="rgba(255,255,255,.55)" stroke-width="2.6" fill="none"/>
      <path d="M0 -120 L-20 -20 L0 96 L18 -20 Z" fill="rgba(255,255,255,.28)"/>
      <g fill="#FFF6EE" opacity=".9">
        <path d="M-92 -78 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6z"/>
        <path d="M84 -52 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" opacity=".8"/>
      </g>
    </g>`;
  }

  /* ---------- 장면: 타이틀 ---------- */
  function sceneTitle() {
    const r = U.rng(7719);
    let bg = `<rect width="1000" height="1750" fill="url(#g-sky-title)"/>`;
    bg += sun(792, 250, 122);
    bg += cloud(210, 236, 1.1, 3) + cloud(636, 150, 0.78, 8) + cloud(880, 392, 0.66, 12);
    bg += bird(320, 404, 1) + bird(378, 382, 0.8) + bird(700, 540, 0.9);
    bg += hillsLayers(1330, { colors: ['#D8F1E2', '#B7E6CE', '#8FD3B4'] });

    // 멀리 보이는 정글 캐노피
    let far = '';
    for (let i = 0; i < 14; i++) {
      far += plant(U.lerp(-20, 1020, i / 13) + U.rand(r, -20, 20), 1310 + U.rand(r, -30, 40), U.rand(r, 0.8, 1.15), 300 + i * 13, { colors: ['#A9DFC9', '#8FD3B4', '#B7E6CE'], n: 5 });
    }
    bg += `<g opacity=".85">${far}</g>`;

    // 타이틀 뒤 부드러운 빛
    bg += `<ellipse cx="500" cy="820" rx="430" ry="500" fill="url(#g-glowwarm)" opacity=".9"/>`;
    bg += `<ellipse cx="500" cy="860" rx="330" ry="380" fill="#FFF9F0" opacity=".5" filter="url(#f-blur28)"/>`;

    // 위쪽을 덮는 캐노피 (텍스트는 그 아래)
    let top = '';
    for (let i = 0; i < 13; i++) {
      top += plant(U.lerp(40, 960, i / 12) + U.rand(r, -26, 26), 400 + U.rand(r, -40, 40), U.rand(r, 1.05, 1.6), 800 + i * 13, { colors: i % 3 === 0 ? GREENS_DARK : GREENS, n: 6, spread: 80, flower: i % 4 === 0 });
    }
    bg += `<g opacity=".97">${top}</g>`;
    bg += mist(420, 130, 0.45);
    bg += vine(120, 260, 300, 31, '#2E7D63');
    bg += vine(186, 300, 220, 37, '#3FA07F');
    bg += vine(842, 250, 280, 41, '#2E7D63');
    bg += vine(900, 300, 210, 47, '#57B893');

    // 꽃은 아래쪽 가장자리에만
    bg += use('fl-five', 246, 1188, 0.9, 10, '#FFB99A');
    bg += use('fl-five', 754, 1160, 0.85, -12, '#F7A9A0');
    bg += use('fl-five', 640, 1460, 0.8, 18, '#FFD9C4');

    // 길
    bg += `<path d="M470 1780 C440 1660 520 1560 480 1470 C456 1410 500 1360 500 1300" stroke="#F3D9BE" stroke-width="86" fill="none" stroke-linecap="round" opacity=".7"/>`;
    bg += `<path d="M470 1780 C440 1660 520 1560 480 1470 C456 1410 500 1360 500 1300" stroke="#FFE9D6" stroke-width="52" fill="none" stroke-linecap="round" opacity=".45" stroke-dasharray="16 22"/>`;

    // 전경
    bg += plant(56, 1770, 1.9, 61, { colors: GREENS_DARK, n: 8, spread: 70 });
    bg += plant(950, 1775, 2.0, 63, { colors: GREENS_DARK, n: 8, spread: 70 });
    bg += plant(196, 1775, 1.15, 67, { colors: GREENS, n: 6 });
    bg += plant(800, 1770, 1.2, 69, { colors: GREENS, n: 6, flower: true });
    bg += fern(110, 1715, 1.15, 71, '#1D4F42');
    bg += fern(890, 1725, 1.2, 73, '#17453A');
    bg += use('rock', 706, 1592, 0.85, 0, '#C9B49B');
    bg += use('rock', 300, 1620, 0.7, 0, '#D9C7B1');
    bg += use('mush', 262, 1540, 0.8, 0, '#FF9E6D');
    bg += use('mush', 306, 1556, 0.55, 0, '#F7A9A0');
    bg += use('grass', 600, 1620, 1.1, 0, '#2E7D63');
    bg += use('grass', 420, 1632, 0.9, 0, '#3FA07F');

    bg += lizard(150, 1148, 0.72, -8, '#8FE0BE');
    bg += `<g class="sparkle-float">
      ${use('star4', 178, 900, 0.55, 0, '#FFF6EE')}
      ${use('star4', 836, 944, 0.45, 0, '#FFF1D6')}
      ${use('star4', 614, 1170, 0.45, 0, '#FFE7C4')}
      ${use('star4', 300, 1250, 0.4, 0, '#FFF6EE')}
    </g>`;

    return wrap(bg);
  }

  /* ---------- 장면: 월드맵 ---------- */
  function sceneMap() {
    const r = U.rng(4242);
    let s = `<rect width="1000" height="1750" fill="url(#g-sky-map)"/>`;
    for (let i = 0; i < 90; i++) {
      s += `<circle cx="${U.rand(r, 0, 1000)}" cy="${U.rand(r, 0, 1750)}" r="${U.rand(r, 2, 7)}" fill="#E5C0A0" opacity="${U.rand(r, 0.05, 0.13)}"/>`;
    }
    // 섬
    s += `<path d="M150 1600 C80 1460 120 1300 210 1210 C290 1130 250 1010 330 920 C410 830 380 700 460 610 C530 530 520 420 580 340 C650 250 760 260 800 350 C840 440 800 520 840 600 C880 690 830 760 860 850 C890 950 830 1030 860 1130 C890 1240 820 1330 730 1400 C640 1470 540 1460 440 1510 C330 1565 220 1690 150 1600Z" fill="#DCF3DC" stroke="#AFD9BC" stroke-width="9"/>
    <path d="M190 1560 C135 1440 170 1300 250 1220 C325 1145 290 1030 365 945 C440 860 410 735 490 650 C555 575 545 470 600 395 C660 315 745 320 780 395 C815 470 780 540 815 615 C850 695 805 760 833 845 C860 935 805 1010 833 1105 C860 1205 795 1290 715 1355 C630 1420 540 1412 448 1460 C345 1512 245 1620 190 1560Z" fill="#F1FBF1" opacity=".65"/>`;

    // 강
    s += `<path d="M600 360 C650 470 560 550 620 640 C680 730 600 800 650 890 C700 980 620 1050 670 1150 C710 1230 650 1330 680 1450" stroke="#A9E7D8" stroke-width="40" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M600 360 C650 470 560 550 620 640 C680 730 600 800 650 890 C700 980 620 1050 670 1150 C710 1230 650 1330 680 1450" stroke="#E7FCF7" stroke-width="14" fill="none" stroke-linecap="round" opacity=".8" stroke-dasharray="14 20"/>`;

    // 흙길 점선
    s += `<path d="M500 1620 C420 1530 330 1480 300 1390 C275 1315 350 1250 430 1200 C520 1145 660 1120 700 1040 C740 960 620 890 500 850 C400 815 340 780 330 730 C320 675 400 640 470 600 C530 565 545 520 560 470" stroke="#D9773F" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="2 22" opacity=".7"/>`;

    // 랜드마크
    s += `<g opacity=".95">
      ${plant(140, 1600, 0.55, 12, { colors: GREENS, n: 6 })}
      ${plant(260, 1640, 0.5, 15, { colors: GREENS_DARK, n: 6 })}
      ${plant(420, 1600, 0.45, 18, { colors: GREENS, n: 5 })}
      ${plant(870, 1640, 0.5, 21, { colors: GREENS, n: 6 })}
    </g>`;
    // 폭포 (오른쪽, Z2 옆)
    s += `<g transform="translate(838 930)" opacity=".95">
      <path d="M-24 -54 L24 -54 L17 44 L-17 44Z" fill="url(#g-waterfall)" opacity=".9"/>
      <path d="M-11 -54 L-8 44 M2 -54 L2 44 M13 -54 L10 44" stroke="#FFF6EE" stroke-width="3.5" opacity=".6"/>
      <ellipse cx="0" cy="50" rx="36" ry="12" fill="#A9E7D8" opacity=".9"/>
      <ellipse cx="0" cy="44" rx="20" ry="7" fill="#E7FCF7" opacity=".85"/>
      <path d="M-28 -58 L28 -58" stroke="#C9B49B" stroke-width="9" stroke-linecap="round"/>
    </g>`;
    // 다리 (강 위)
    s += `<g transform="translate(628 620) rotate(8)" opacity=".95">
      <path d="M-30 -10 C-10 -26 11 -26 31 -10" stroke="#C98B63" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M-30 8 L31 8" stroke="#C98B63" stroke-width="6" stroke-linecap="round"/>
      <path d="M-21 -10 L-21 8 M0 -18 L0 8 M21 -10 L21 8" stroke="#8A5A3B" stroke-width="3.4" stroke-linecap="round"/>
    </g>`;
    // 산 (Z4 위)
    s += `<g transform="translate(560 250)" opacity=".95">
      <path d="M-84 60 C-70 -10 -30 -60 0 -62 C32 -60 72 -10 86 60 Z" fill="#E7CDB4" stroke="#D0AE8B" stroke-width="4"/>
      <path d="M-34 -6 L0 -54 L34 -6Z" fill="#FFF6EE" opacity=".92"/>
      <path d="M-10 -40 L0 -54 L10 -40 L2 -30 L-4 -38Z" fill="#F7EBDD"/>
    </g>`;
    // 배
    s += `<g transform="translate(760 1180) rotate(-6)" opacity=".9"><path d="M-24 4 q24 18 48 0 q-6 14 -24 14 q-18 0 -24 -14z" fill="#C98B63"/><path d="M0 -18 L0 4" stroke="#8A5A3B" stroke-width="4"/><path d="M0 -18 L16 4 L0 4Z" fill="#FFF6EE" opacity=".92"/></g>`;

    s += mapMedal(290, 1276, 96, 1, 'forest', 'MYSTERY FOREST', '숨은 물건 5개');
    s += mapMedal(706, 1016, 92, 2, 'river', 'LOST RIVER', '뗏목 항해 퍼즐');
    s += mapMedal(330, 736, 92, 3, 'temple', 'SECRET TEMPLE', '벽화 순서 퍼즐');
    s += mapMedal(560, 424, 100, 4, 'treasure', 'DREAM TREASURE', '보물상자 열기');

    // START 표시
    s += `<g transform="translate(500 1660)">
      <rect x="-58" y="-20" width="116" height="40" rx="20" fill="#2E7D63"/>
      <text y="6" text-anchor="middle" font-family="Georgia,serif" font-size="16" letter-spacing="4" fill="#FFF6EE">START</text>
    </g>`;
    // 나침반
    s += `<g transform="translate(846 1480)" opacity=".92">
      <circle r="58" fill="#FFF6EE" stroke="#E0A183" stroke-width="4"/>
      <circle r="47" fill="none" stroke="#E0A183" stroke-width="2" stroke-dasharray="4 8"/>
      <path d="M0 -40 L11 0 L0 40 L-11 0Z" fill="#E0652F"/>
      <path d="M0 -40 L11 0 L0 0Z" fill="#FF9E6D"/>
      <path d="M0 -40 L-11 0 L0 0Z" fill="#FFD9C4"/>
      <text y="-68" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#B9805A">N</text>
    </g>`;

    s += lizard(196, 1120, 0.9, -12, '#8FE0BE');
    s += `<g class="sparkle-float">${use('star4', 880, 640, 0.55, 0, '#FFB99A')}${use('star4', 150, 980, 0.45, 0, '#FFD9C4')}${use('star4', 700, 700, 0.4, 0, '#FFE7C4')}</g>`;
    return wrap(s);
  }

  function mapMedal(x, y, rad, num, kind, name, ko) {
    name = name || '';
    ko = ko || '';
    const icon = {
      forest: `<g>
        <path d="M-4 34 L-4 8" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/>
        <circle cx="-22" cy="-6" r="24" fill="#57B893" stroke="#FFFBF3" stroke-width="4"/>
        <circle cx="18" cy="-2" r="20" fill="#3FA07F" stroke="#FFFBF3" stroke-width="4"/>
        <circle cx="0" cy="-24" r="26" fill="#6FD3AE" stroke="#FFFBF3" stroke-width="4"/>
        <circle cx="-8" cy="-30" r="7" fill="#A8E6CF" opacity=".85"/>
      </g>`,
      river: `<g>
        <path d="M-30 -30 C-10 -30 -16 -2 2 2 C20 6 14 32 32 32" stroke="#7FD3C4" stroke-width="15" fill="none" stroke-linecap="round"/>
        <path d="M-30 -30 C-10 -30 -16 -2 2 2 C20 6 14 32 32 32" stroke="#DFFBF3" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="6 10"/>
        <circle cx="-26" cy="26" r="7" fill="#A9E7D8"/>
        <circle cx="24" cy="-22" r="5" fill="#A9E7D8"/>
      </g>`,
      temple: `<g>
        <path d="M-34 34 L-34 -4 L-18 -34 L-2 -4 L-2 34Z" fill="#F3E2CE" stroke="#C9976F" stroke-width="3.5"/>
        <path d="M8 34 L8 -12 L28 -44 L48 -12 L48 34Z" fill="#F7EBDD" stroke="#C9976F" stroke-width="3.5"/>
        <path d="M-26 32 L6 32" stroke="#C9976F" stroke-width="5" stroke-linecap="round"/>
        <path d="M-30 -2 L-6 -2 M-30 -14 L-6 -14" stroke="#E2CBB0" stroke-width="3"/>
        <circle cx="28" cy="-14" r="5" fill="#FF9E6D"/>
      </g>`,
      treasure: `<g>
        <path d="M-38 6 C-38 -18 -18 -30 0 -30 C18 -30 38 -18 38 6 L38 10 L-38 10Z" fill="#D9A276" stroke="#8A5A3B" stroke-width="3.5"/>
        <rect x="-38" y="8" width="76" height="28" rx="5" fill="#C98B63" stroke="#8A5A3B" stroke-width="3.5"/>
        <rect x="-8" y="-4" width="16" height="20" rx="3" fill="#F6C87A" stroke="#C9976F" stroke-width="2.5"/>
        <path d="M0 -46 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z" fill="#FFF3C4"/>
      </g>`,
    }[kind];

    return `<g>
      <ellipse cx="${x}" cy="${y + 10}" rx="${rad * 0.98}" ry="${rad * 0.9}" fill="#C79E7C" opacity=".22"/>
      <circle cx="${x}" cy="${y}" r="${rad}" fill="#FFFBF4" stroke="#E0652F" stroke-width="4"/>
      <circle cx="${x}" cy="${y}" r="${rad - 11}" fill="${kind === 'treasure' ? '#FFEAD8' : kind === 'river' ? '#E8FBF5' : kind === 'temple' ? '#FBF0E2' : '#EFFAEC'}" stroke="#E7B79B" stroke-width="2" stroke-dasharray="3 8"/>
      <g transform="translate(${x} ${y + 2}) scale(${rad / 105})">${icon}</g>
      <g transform="translate(${x - rad * 0.72} ${y - rad * 0.72})">
        <circle r="26" fill="#E0652F" stroke="#FFFBF4" stroke-width="3"/>
        <text y="9" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#FFFBF4">${num}</text>
      </g>
      ${name ? `<g transform="translate(${x} ${y + rad + 8})">
        <rect x="-106" y="0" width="212" height="64" rx="18" fill="#FFFBF5" stroke="#E0A183" stroke-width="2.5"/>
        <text y="27" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="21" letter-spacing="1.4" fill="#4A2A1C">${name}</text>
        <text y="47" text-anchor="middle" font-family="'Apple SD Gothic Neo','Noto Sans KR',sans-serif" font-size="13" fill="#7A5240">${ko}</text>
      </g>` : ''}
    </g>`;
  }

  /* ---------- 장면: 미스터리 포레스트 ---------- */
  function sceneForest() {
    const r = U.rng(9131);
    let s = `<rect width="1000" height="1750" fill="url(#g-sky-forest)"/>`;
    // 빛줄기
    s += `<g opacity=".5">${lightShaft(430, -40, 90, 900, 8, 0.5)}${lightShaft(620, -60, 70, 760, -6, 0.42)}</g>`;
    s += `<ellipse cx="520" cy="300" rx="420" ry="300" fill="#FFF8E7" opacity=".55" filter="url(#f-blur28)"/>`;

    // 먼 정글
    let far = '';
    for (let i = 0; i < 16; i++) {
      far += plant(U.lerp(-40, 1040, i / 15) + U.rand(r, -24, 24), 1030 + U.rand(r, -30, 50), U.rand(r, 1.1, 1.7), 200 + i * 11, { colors: ['#BFE8D3', '#A9DFC9', '#93D6B8'], n: 6, spread: 78 });
    }
    s += `<g opacity=".75">${far}</g>`;
    s += mist(900, 220, 0.55);
    s += `<g opacity=".55">${plant(120, 1130, 1.5, 411, { colors: ['#A9DFC9', '#8FD3B4'], n: 6 })}${plant(560, 1140, 1.35, 413, { colors: ['#A9DFC9', '#93D6B8'], n: 6 })}</g>`;

    // 바닥
    s += `<path d="M-40 1120 C180 1050 340 1110 520 1070 C700 1030 860 1090 1040 1030 L1040 1790 L-40 1790Z" fill="#3FA07F"/>`;
    s += `<path d="M-40 1210 C200 1150 380 1220 560 1180 C740 1140 880 1200 1040 1150 L1040 1790 L-40 1790Z" fill="#2E7D63"/>`;
    s += `<path d="M-40 1370 C220 1310 420 1380 620 1330 C800 1290 920 1350 1040 1310 L1040 1790 L-40 1790Z" fill="#1D4F42"/>`;
    // 풀더미
    for (let i = 0; i < 26; i++) {
      s += use('grass', U.rand(r, 20, 980), U.rand(r, 1140, 1520), U.rand(r, 0.5, 1.1), 0, U.pick(r, GREENS));
    }

    // 연못
    s += `<ellipse cx="430" cy="1250" rx="230" ry="86" fill="#7FD3C4" opacity=".9"/>`;
    s += `<ellipse cx="430" cy="1246" rx="196" ry="66" fill="#A9E7D8" opacity=".85"/>`;
    s += `<ellipse cx="400" cy="1238" rx="90" ry="24" fill="#DFFBF3" opacity=".55"/>`;
    s += `<ellipse cx="500" cy="1268" rx="52" ry="16" fill="#DFFBF3" opacity=".35"/>`;

    // 큰 나무
    s += tree(852, 1520, 900, 118, 31, { leafColors: GREENS, clumps: 7, branches: 4 });
    // 나무 구멍
    s += `<ellipse cx="836" cy="1080" rx="26" ry="38" fill="#123A31"/>`;
    s += `<ellipse cx="836" cy="1080" rx="18" ry="28" fill="#0D2A23"/>`;

    // 왼쪽 덤불
    s += plant(120, 1300, 1.8, 33, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(60, 1420, 1.9, 35, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(200, 1380, 1.5, 37, '#57B893');
    s += fern(120, 1180, 1.2, 39, '#3FA07F');

    // 바위
    s += use('rock', 700, 1180, 1.35, 0, '#BFD9C9');
    s += use('rock', 742, 1210, 1.0, 0, '#A9CCBA');
    s += use('rock', 250, 1120, 0.9, 0, '#BFD9C9');

    // 꽃밭
    s += `<g>${use('fl-five', 300, 1080, 0.8, 10, '#FFB99A')}
      ${use('fl-five', 348, 1060, 0.65, -12, '#FFD9C4')}
      ${use('fl-five', 262, 1112, 0.6, 20, '#F7A9A0')}
      ${use('fl-five', 610, 1150, 0.7, 6, '#FFB99A')}
      ${use('fl-five', 900, 1320, 0.75, -8, '#FFD9C4')}
      ${use('fl-five', 150, 1020, 0.7, 0, '#FF9E6D')}</g>`;

    // 버섯
    s += use('mush', 330, 1130, 0.9, 0, '#FF9E6D');
    s += use('mush', 372, 1146, 0.6, 0, '#F7A9A0');
    s += use('mush', 640, 1240, 0.8, 0, '#FFB99A');

    // 덩굴
    s += vine(120, 90, 520, 51, '#2E7D63');
    s += vine(220, 60, 380, 53, '#3FA07F');
    s += vine(880, 70, 460, 57, '#2E7D63');
    s += vine(960, 110, 330, 59, '#3FA07F');

    // 숨은 물건들
    // 1. 나뭇잎 사이 열쇠
    s += `<g class="hidden-art" data-art="key" transform="translate(268 700) rotate(-18)">
      <circle cx="0" cy="0" r="20" fill="none" stroke="#F6C87A" stroke-width="8"/>
      <path d="M16 8 L58 44 M44 34 L54 44 M34 26 L44 36" stroke="#F6C87A" stroke-width="8" stroke-linecap="round"/>
      <circle cx="0" cy="-2" r="7" fill="#FFE7C4"/>
    </g>`;
    // 2. 바위 뒤 나침반
    s += `<g class="hidden-art" data-art="compass" transform="translate(716 1146) rotate(14)">
      <circle r="30" fill="#FFF6EE" stroke="#E0652F" stroke-width="5"/>
      <circle r="20" fill="none" stroke="#E0A183" stroke-width="2" stroke-dasharray="3 6"/>
      <path d="M0 -22 L7 0 L0 22 L-7 0Z" fill="#E0652F"/>
      <text y="-34" text-anchor="middle" font-size="16" fill="#B9805A" font-family="Georgia,serif">N</text>
    </g>`;
    // 3. 꽃 사이 보석
    s += `<g class="hidden-art" data-art="gem" transform="translate(318 1078)">
      <path d="M0 -26 L22 -6 L12 24 L-12 24 L-22 -6Z" fill="#8FE0BE" stroke="#FFF6EE" stroke-width="3"/>
      <path d="M0 -26 L0 24 M-22 -6 L22 -6" stroke="rgba(255,255,255,.85)" stroke-width="2"/>
    </g>`;
    // 4. 덩굴 사이 등불
    s += `<g class="hidden-art" data-art="lantern" transform="translate(760 760)">
      <path d="M0 -46 L0 -30" stroke="#8A5A3B" stroke-width="4"/>
      <rect x="-20" y="-28" width="40" height="52" rx="10" fill="#FFF1D6" stroke="#E0652F" stroke-width="4"/>
      <path d="M-12 -16 L12 -16 M-12 -4 L12 -4 M-12 8 L12 8" stroke="#F6C87A" stroke-width="4"/>
      <circle cx="0" cy="0" r="34" fill="#FFE7C4" opacity=".45"/>
    </g>`;
    // 5. 연못 속 별
    s += `<g class="hidden-art" data-art="star" transform="translate(486 1272)">
      <path d="M0 -26 L8 -8 L27 -8 L12 4 L18 24 L0 12 L-18 24 L-12 4 L-27 -8 L-8 -8Z" fill="#FFE7C4" stroke="#F6C87A" stroke-width="3"/>
    </g>`;

    // 도마뱀 리차드
    s += lizard(196, 1214, 1.15, -10, '#8FE0BE');
    // 작은 뱀 (구석)
    s += `<g opacity=".9">${snake(830, 980, 0.55, -12, '#A8E6CF')}</g>`;

    // 전경
    s += plant(30, 1770, 2.1, 61, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(980, 1770, 2.1, 63, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(90, 1700, 1.6, 71, '#123A31');
    s += fern(920, 1700, 1.6, 73, '#123A31');
    s += `<g class="sparkle-float">${use('star4', 380, 900, 0.5, 0, '#FFF6EE')}${use('star4', 700, 620, 0.4, 0, '#FFF1D6')}</g>`;
    return wrap(s);
  }

  /* ---------- 장면: 로스트 리버 ---------- */
  function sceneRiver() {
    const r = U.rng(5511);
    let s = `<rect width="1000" height="1750" fill="#EAF9EC"/>`;
    s += `<rect width="1000" height="1750" fill="url(#g-sky-forest)" opacity=".6"/>`;
    s += sun(780, 210, 90);
    s += cloud(220, 200, 0.9, 21) + cloud(600, 140, 0.7, 23);

    // 멀리 절벽
    s += `<path d="M-40 620 C80 520 200 560 280 640 L280 900 L-40 900Z" fill="#2E7D63"/>`;
    s += `<path d="M1040 600 C900 500 800 540 720 630 L720 900 L1040 900Z" fill="#1D4F42"/>`;
    let farCanopy2 = '';
    for (let i = 0; i < 12; i++) {
      farCanopy2 += plant(U.lerp(-30, 1030, i / 11) + U.rand(r, -18, 18), 620 + U.rand(r, -20, 30), U.rand(r, 0.8, 1.15), 300 + i * 7, { colors: ['#57B893', '#3FA07F', '#6FD3AE'], n: 5, spread: 76 });
    }
    s += `<g opacity=".42">${farCanopy2}</g>`;
    s += mist(560, 140, 0.3);

    // 폭포
    s += `<path d="M420 470 L580 470 L560 640 L440 640Z" fill="url(#g-waterfall)" opacity=".95"/>`;
    s += `<path d="M440 470 L470 640 M500 470 L505 640 M540 470 L530 640 M560 470 L556 640" stroke="#FFF6EE" stroke-width="6" opacity=".55" fill="none"/>`;
    s += `<ellipse cx="500" cy="656" rx="150" ry="40" fill="#DFFBF3" opacity=".8"/>`;
    s += `<path d="M400 470 L600 470" stroke="#C9B49B" stroke-width="22" stroke-linecap="round"/>`;
    s += `<path d="M420 470 C440 440 470 460 490 436 C510 460 540 440 580 470" fill="none" stroke="#A9CCBA" stroke-width="12"/>`;

    // 강
    s += `<path d="M470 650 C420 760 560 840 480 950 C400 1060 430 1180 360 1300 C300 1400 330 1560 300 1750 L760 1750 C720 1560 760 1430 700 1310 C640 1190 680 1060 620 950 C560 840 660 760 560 650 Z" fill="url(#g-water)"/>`;
    s += `<path d="M470 650 C420 760 560 840 480 950 C400 1060 430 1180 360 1300 C300 1400 330 1560 300 1750" stroke="#DFFBF3" stroke-width="10" fill="none" opacity=".6"/>`;
    // 물결
    for (let i = 0; i < 22; i++) {
      const y = U.rand(r, 700, 1700);
      const x = U.rand(r, 330, 720);
      s += `<path d="M${x} ${y} q14 8 28 0 q14 -8 28 0" stroke="#FFF6EE" stroke-width="${U.rand(r, 2, 4)}" fill="none" opacity="${U.rand(r, 0.2, 0.5)}"/>`;
    }

    // 양쪽 둑 (유기적인 곡선)
    s += `<path d="M-40 870 C120 855 250 905 350 995 C425 1064 430 1160 400 1270 C370 1380 395 1560 380 1790 L-40 1790Z" fill="#2E7D63"/>`;
    s += `<path d="M-40 960 C110 942 215 985 296 1052 C352 1098 356 1180 330 1276 C304 1372 330 1560 316 1790 L-40 1790Z" fill="#1D4F42"/>`;
    s += `<path d="M1040 855 C890 840 790 892 728 966 C680 1024 674 1110 696 1216 C718 1326 706 1560 716 1790 L1040 1790Z" fill="#3FA07F"/>`;
    s += `<path d="M1040 940 C910 928 845 972 800 1036 C770 1084 764 1160 782 1266 C800 1372 792 1560 800 1790 L1040 1790Z" fill="#2E7D63"/>`;
    // 둑 위 식생
    s += `<g opacity=".95">${plant(120, 1000, 0.75, 501, { colors: GREENS_DARK, n: 6 })}${plant(300, 1090, 0.65, 503, { colors: GREENS, n: 6 })}${plant(880, 980, 0.7, 505, { colors: GREENS_DARK, n: 6 })}${plant(960, 1240, 0.6, 507, { colors: GREENS, n: 6 })}</g>`;
    s += mist(860, 120, 0.28);

    // 징검다리 (7개)
    const stones = [
      { x: 200, y: 1160, d: 0 },
      { x: 300, y: 1092, d: 1 },
      { x: 400, y: 1166, d: 0 },
      { x: 500, y: 1086, d: 2 },
      { x: 604, y: 1160, d: 0 },
      { x: 704, y: 1076, d: 3 },
      { x: 804, y: 1146, d: 4 },
    ];
    stones.forEach((st, i) => {
      s += `<g class="stone" data-stone="${i + 1}" data-dots="${st.d}">
        <ellipse cx="${st.x}" cy="${st.y + 18}" rx="48" ry="13" fill="#0D2A23" opacity=".25"/>
        <ellipse cx="${st.x}" cy="${st.y + 12}" rx="44" ry="12" fill="#9FB8A8" opacity=".55"/>
        <path d="M${st.x - 44} ${st.y} C${st.x - 46} ${st.y - 24} ${st.x - 20} ${st.y - 34} ${st.x} ${st.y - 32} C${st.x + 22} ${st.y - 30} ${st.x + 46} ${st.y - 18} ${st.x + 44} ${st.y} C${st.x + 40} ${st.y + 16} ${st.x - 40} ${st.y + 16} ${st.x - 44} ${st.y}Z" fill="#C3CDBF"/>
        <path d="M${st.x - 36} ${st.y - 6} C${st.x - 22} ${st.y - 22} ${st.x + 6} ${st.y - 24} ${st.x + 26} ${st.y - 12}" stroke="#E8EFE3" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>
        <path d="M${st.x - 30} ${st.y + 8} C${st.x - 6} ${st.y + 14} ${st.x + 18} ${st.y + 12} ${st.x + 32} ${st.y + 4}" stroke="#A9B7A6" stroke-width="3" fill="none" opacity=".8"/>
      </g>`;
      // 반딧불 점
      if (st.d > 0) {
        let dots = '';
        for (let k = 0; k < st.d; k++) {
          dots += `<circle cx="${st.x - (st.d - 1) * 9 + k * 18}" cy="${st.y - 64}" r="6" fill="#FFF1D6"/>`;
        }
        s += `<g class="ff-dots" opacity=".95"><circle cx="${st.x}" cy="${st.y - 64}" r="30" fill="url(#g-glowwarm)" opacity=".8"/>${dots}</g>`;
        s += `<g class="firefly-here"><circle cx="${st.x + 24}" cy="${st.y - 86}" r="4.5" fill="#FFF6EE"/><circle cx="${st.x + 24}" cy="${st.y - 86}" r="12" fill="url(#g-glowwarm)"/></g>`;
      }
    });

    // 물에 잠긴 열쇠 (교차 후 등장)
    s += `<g class="water-key" transform="translate(862 1268)">
      <ellipse cx="0" cy="10" rx="52" ry="18" fill="#FFF6EE" opacity=".25"/>
      <g transform="rotate(28)">
        <circle cx="0" cy="0" r="14" fill="none" stroke="#FFE7C4" stroke-width="7"/>
        <path d="M12 6 L40 30 M30 22 L38 30" stroke="#FFE7C4" stroke-width="7" stroke-linecap="round"/>
      </g>
    </g>`;

    // 리빗 & 돼끼 (건너편)
    s += `<g class="plush-rock" transform="translate(886 1064)">
      <ellipse cx="0" cy="40" rx="54" ry="16" fill="#0D2A23" opacity=".2"/>
      <use href="#rock" transform="scale(1.05)" style="color:#BFD9C9"/>
    </g>`;

    // 작은 배
    s += `<g transform="translate(900 1400) rotate(-4)">
      <path d="M-74 20 q74 46 148 0 q-18 40 -74 40 q-56 0 -74 -40z" fill="#C98B63" stroke="#8A5A3B" stroke-width="4"/>
      <path d="M-64 20 q64 34 128 0" stroke="#8A5A3B" stroke-width="4" fill="none" opacity=".6"/>
      <path d="M4 -78 L4 20" stroke="#8A5A3B" stroke-width="7"/>
      <path d="M4 -78 L64 8 L4 8Z" fill="#FFF6EE" opacity=".92"/>
      <path d="M4 -78 L-50 8 L4 8Z" fill="#FFE1CE" opacity=".9"/>
    </g>`;

    // 몽실 (뱀)
    s += `<g class="snake-wrap">${snake(760, 860, 0.85, -16, '#8FE0BE')}</g>`;

    // 수련잎
    for (let i = 0; i < 5; i++) {
      const lx = U.rand(r, 330, 520), ly = U.rand(r, 1320, 1620);
      s += `<g><ellipse cx="${lx}" cy="${ly}" rx="${U.rand(r, 34, 50)}" ry="${U.rand(r, 14, 20)}" fill="#3FA07F"/><path d="M${lx} ${ly} L${lx + 20} ${ly - 10}" stroke="#2E7D63" stroke-width="4"/></g>`;
    }
    s += use('fl-five', 372, 1560, 0.8, 0, '#F7A9A0');

    // 갈대
    for (let i = 0; i < 10; i++) {
      const gx = U.rand(r, 40, 320), gy = U.rand(r, 1080, 1400);
      s += `<path d="M${gx} ${gy} q${U.rand(r, -20, 20)} -60 ${U.rand(r, -30, 30)} -110" stroke="#6FD3AE" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }

    // 전경
    s += plant(20, 1770, 2.0, 81, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(980, 1770, 2.0, 83, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(80, 1700, 1.5, 85, '#123A31');
    s += fern(930, 1720, 1.5, 87, '#123A31');
    s += use('mush', 170, 1640, 0.8, 0, '#FFB99A');
    s += `<g class="sparkle-float">${use('star4', 250, 780, 0.5, 0, '#FFF6EE')}${use('star4', 850, 1680, 0.45, 0, '#FFF1D6')}</g>`;
    return wrap(s);
  }

  /* ---------- 장면: 시크릿 템플 ---------- */
  function sceneTemple() {
    const r = U.rng(3391);
    let s = `<rect width="1000" height="1750" fill="#EAF6EA"/>`;
    s += `<rect width="1000" height="1750" fill="url(#g-sky-forest)" opacity=".45"/>`;
    // 배경 정글
    s += `<g opacity=".4">`;
    for (let i = 0; i < 10; i++) s += tree(-20 + i * 130, 900, U.rand(r, 300, 460), 44, 400 + i * 5, { leafColors: ['#8FD3B4', '#A9DFC9'], clumps: 3, branches: 1 });
    s += `</g>`;
    // 신전 벽
    s += `<path d="M60 300 L940 300 L940 1500 L60 1500Z" fill="#F3E2CE"/>`;
    s += `<path d="M60 300 L940 300 L940 1500 L60 1500Z" fill="none" stroke="#D9BC9C" stroke-width="10"/>`;
    // 벽돌 결
    for (let i = 0; i < 12; i++) {
      const y = 330 + i * 98;
      s += `<path d="M60 ${y} L940 ${y}" stroke="#E2CBB0" stroke-width="4" opacity=".7"/>`;
      const off = i % 2 ? 0 : 60;
      for (let k = 0; k < 8; k++) {
        const x = 70 + off + k * 112;
        s += `<path d="M${x} ${y} L${x} ${y + 98}" stroke="#E2CBB0" stroke-width="3" opacity=".45"/>`;
      }
    }
    // 이끼
    s += `<path d="M60 300 C200 330 300 300 420 340 C540 380 660 320 760 350 C860 380 900 340 940 360 L940 420 C820 400 760 440 620 410 C480 380 360 430 240 400 C160 380 100 400 60 380Z" fill="#6FD3AE" opacity=".45"/>`;

    // 기둥
    s += `<g><rect x="96" y="600" width="86" height="880" fill="#EAD7C6" stroke="#D0AE8B" stroke-width="5"/>
      <rect x="86" y="580" width="106" height="30" rx="8" fill="#D9BC9C"/>
      <rect x="86" y="1450" width="106" height="36" rx="8" fill="#D9BC9C"/>
      <path d="M120 640 L120 1430 M158 640 L158 1430" stroke="#E2CBB0" stroke-width="4"/></g>`;
    s += `<g><rect x="818" y="600" width="86" height="880" fill="#EAD7C6" stroke="#D0AE8B" stroke-width="5"/>
      <rect x="808" y="580" width="106" height="30" rx="8" fill="#D9BC9C"/>
      <rect x="808" y="1450" width="106" height="36" rx="8" fill="#D9BC9C"/>
      <path d="M842 640 L842 1430 M880 640 L880 1430" stroke="#E2CBB0" stroke-width="4"/></g>`;

    // 고대 문
    s += `<g>
      <circle cx="500" cy="700" r="222" fill="#D9BC9C"/>
      <circle cx="500" cy="700" r="206" fill="#C9A985"/>
      <circle cx="500" cy="700" r="186" fill="#B08C68"/>
      <circle cx="500" cy="700" r="150" fill="#7A5C42"/>
      <circle cx="500" cy="700" r="150" fill="none" stroke="#EAD7C6" stroke-width="6" opacity=".5"/>
      <g stroke="#EAD7C6" stroke-width="5" opacity=".55" fill="none">
        <circle cx="500" cy="700" r="120"/><circle cx="500" cy="700" r="86"/>
        <path d="M500 580 L500 820 M380 700 L620 700 M420 620 L580 780 M580 620 L420 780"/>
      </g>
      <g class="door-sockets">
        <circle cx="500" cy="600" r="20" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
        <circle cx="600" cy="700" r="20" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
        <circle cx="500" cy="800" r="20" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
        <circle cx="400" cy="700" r="20" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
      </g>
      <circle cx="500" cy="700" r="52" fill="#FFE7C4" opacity=".25"/>
      <path d="M486 700 l10 12 20 -26" stroke="#FFE7C4" stroke-width="6" fill="none" opacity=".45"/>
    </g>`;
    // 문 위 장식
    s += `<path d="M300 470 C360 420 440 440 500 410 C560 440 640 420 700 470" stroke="#D9BC9C" stroke-width="16" fill="none" stroke-linecap="round"/>`;

    // 숨은 스위치 (왼쪽 기둥)
    s += `<g class="hidden-switch" transform="translate(139 1180)">
      <rect x="-26" y="-26" width="52" height="52" rx="10" fill="#D9BC9C" stroke="#C9976F" stroke-width="4"/>
      <circle r="14" fill="#6FD3AE" opacity=".35"/>
      <path d="M-8 0 L8 0 M0 -8 L0 8" stroke="#FFF6EE" stroke-width="4" opacity=".5"/>
    </g>`;

    // 제단 + 여섯 개 상형문자
    s += `<g transform="translate(500 1400)">
      <path d="M-420 70 L420 70 L380 20 L-380 20Z" fill="#EAD7C6" stroke="#D0AE8B" stroke-width="5"/>
      <path d="M-380 20 L-380 -6 L380 -6 L380 20Z" fill="#D9BC9C"/>
      <path d="M-420 70 L420 70 L420 100 L-420 100Z" fill="#C9A985"/>
    </g>`;
    // 도마뱀 꼬물 (벽화 옆)
    s += lizard(430, 950, 0.58, -6, '#57B893');

    // 덩굴 & 횃불
    s += vine(70, 300, 560, 91, '#2E7D63');
    s += vine(930, 300, 500, 93, '#1D4F42');
    s += vine(300, 300, 260, 95, '#3FA07F');
    s += vine(700, 300, 300, 97, '#3FA07F');
    s += `<g transform="translate(160 900)"><path d="M0 -10 q-14 -26 0 -46 q14 20 0 46z" fill="#FF9E6D"/><circle cy="-24" r="34" fill="url(#g-glowwarm)" opacity=".7"/></g>`;
    s += `<g transform="translate(840 900)"><path d="M0 -10 q-14 -26 0 -46 q14 20 0 46z" fill="#FF9E6D"/><circle cy="-24" r="34" fill="url(#g-glowwarm)" opacity=".7"/></g>`;

    // 수호상
    s += statue(150, 1250, 1.0);
    s += statue(850, 1250, 1.0);
    // 제단 꽃
    s += use('fl-five', 300, 1470, 0.8, 0, '#FFB99A');
    s += use('fl-five', 700, 1470, 0.8, 0, '#F7A9A0');

    // 전경
    s += plant(10, 1780, 1.9, 101, { colors: GREENS_DARK, n: 7, spread: 65 });
    s += plant(990, 1780, 1.9, 103, { colors: GREENS_DARK, n: 7, spread: 65 });
    s += `<g class="sparkle-float">${use('star4', 420, 560, 0.45, 0, '#FFF6EE')}${use('star4', 620, 480, 0.4, 0, '#FFF1D6')}</g>`;
    return wrap(s);
  }

  function glyphArt(id) {
    switch (id) {
      case 'sun':
        return `<circle cy="-6" r="17" fill="#F6C87A"/><g stroke="#E9A94E" stroke-width="3" stroke-linecap="round"><path d="M0 -32 L0 -26 M0 20 L0 14 M-28 -6 L-22 -6 M28 -6 L22 -6"/></g>`;
      case 'tree':
        return `<rect x="-4" y="-4" width="8" height="24" fill="#8A5A3B"/><circle cy="-12" r="18" fill="#57B893"/><circle cx="-13" cy="0" r="11" fill="#3FA07F"/><circle cx="13" cy="0" r="11" fill="#2E7D63"/>`;
      case 'water':
        return `<g stroke="#7FD3C4" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-20 -16 q10 8 20 0 q10 -8 20 0"/><path d="M-20 -2 q10 8 20 0 q10 -8 20 0"/><path d="M-20 12 q10 8 20 0 q10 -8 20 0"/></g>`;
      case 'moon':
        return `<circle r="21" fill="#EAD7C6" stroke="#C9976F" stroke-width="2.2"/><circle cx="10" cy="-4" r="17" fill="#FFF3E6"/><circle cx="-8" cy="6" r="3" fill="#D9C4A6"/><circle cx="-3" cy="-8" r="2.2" fill="#D9C4A6"/>`;
      case 'star':
        return `<path d="M0 -24 L6 -7 L23 -7 L9 4 L13 22 L0 12 L-13 22 L-9 4 L-23 -7 L-6 -7Z" fill="#FFE7C4" stroke="#E9A94E" stroke-width="2"/>`;
      case 'snake':
        return `<path d="M-20 14 C-6 2 6 18 18 6 C24 0 22 -8 16 -12" stroke="#8FE0BE" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="14" cy="-14" r="8" fill="#8FE0BE"/><circle cx="16" cy="-16" r="1.8" fill="#3A2A22"/>`;
      case 'rock':
        return `<path d="M-22 14 C-26 -2 -14 -16 2 -18 C18 -20 26 -6 22 8 C18 18 -16 22 -22 14Z" fill="#C9B49B" stroke="#A98457" stroke-width="2.4"/><path d="M-10 -6 C-2 -12 10 -12 16 -6" stroke="#FFF6EE" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
      case 'flower':
        return `<g fill="#F7A9A0"><ellipse cx="0" cy="-16" rx="8" ry="11"/><ellipse cx="15" cy="-5" rx="8" ry="11" transform="rotate(72 15 -5)"/><ellipse cx="9" cy="13" rx="8" ry="11" transform="rotate(144 9 13)"/><ellipse cx="-9" cy="13" rx="8" ry="11" transform="rotate(216 -9 13)"/><ellipse cx="-15" cy="-5" rx="8" ry="11" transform="rotate(288 -15 -5)"/></g><circle r="5" fill="#F6C87A"/>`;
      default:
        return '';
    }
  }

  function statue(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="64" rx="70" ry="18" fill="#0D2A23" opacity=".18"/>
      <path d="M-34 60 L-34 -20 C-34 -44 -18 -58 0 -58 C18 -58 34 -44 34 -20 L34 60Z" fill="#EAD7C6" stroke="#C9976F" stroke-width="4"/>
      <circle cy="-72" r="30" fill="#F3E2CE" stroke="#C9976F" stroke-width="4"/>
      <path d="M-14 -78 q6 -6 12 0 M2 -78 q6 -6 12 0" stroke="#7A5C42" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M-8 -62 q8 6 16 0" stroke="#7A5C42" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M-36 -36 q-16 8 -18 26 q10 6 18 -2" fill="#D9BC9C" stroke="#C9976F" stroke-width="3"/>
      <path d="M36 -36 q16 8 18 26 q-10 6 -18 -2" fill="#D9BC9C" stroke="#C9976F" stroke-width="3"/>
      <path d="M-24 6 q24 12 48 0" stroke="#C9976F" stroke-width="3" fill="none"/>
      <circle cy="6" r="9" fill="#FFE7C4" opacity=".6"/>
    </g>`;
  }

  /* ---------- 장면: 드림 트레저 ---------- */
  function sceneTreasure() {
    const r = U.rng(8080);
    let s = `<rect width="1000" height="1750" fill="url(#g-dusk)"/>`;
    s += sun(780, 260, 110);
    s += cloud(180, 220, 1.0, 71) + cloud(560, 160, 0.75, 73);
    // 별
    for (let i = 0; i < 26; i++) {
      s += `<circle cx="${U.rand(r, 40, 960)}" cy="${U.rand(r, 80, 620)}" r="${U.rand(r, 1.6, 3.4)}" fill="#FFF6EE" opacity="${U.rand(r, 0.3, 0.8)}"/>`;
    }
    // 떠 있는 섬
    s += `<g opacity=".9">
      <path d="M60 640 C160 600 280 620 320 680 C300 730 220 760 140 740 C90 726 60 690 60 640Z" fill="#6FD3AE"/>
      <path d="M60 660 C120 700 220 720 320 690 L300 760 C220 790 140 770 90 720Z" fill="#3FA07F"/>
      <path d="M690 560 C770 530 860 550 890 604 C870 646 800 668 740 650 C700 638 690 600 690 560Z" fill="#8FE0BE"/>
      <path d="M690 580 C740 612 820 630 890 612 L870 672 C800 696 740 678 706 640Z" fill="#57B893"/>
      ${plant(150, 640, 0.7, 75, { colors: GREENS_DARK, n: 5 })}
      ${plant(790, 566, 0.6, 77, { colors: GREENS_DARK, n: 5 })}
    </g>`;

    // 배경 큰 나무 (꽃나무)
    s += `<g>
      <path d="M500 1180 L500 640" stroke="#B9805A" stroke-width="86" stroke-linecap="round"/>
      <path d="M500 900 C440 830 380 800 320 790 M500 840 C560 780 640 760 700 770" stroke="#B9805A" stroke-width="44" fill="none" stroke-linecap="round"/>
    </g>`;
    for (let i = 0; i < 9; i++) {
      const cx = 500 + U.rand(r, -260, 260), cy = 620 + U.rand(r, -160, 120);
      s += plant(cx, cy + 40, U.rand(r, 1.3, 2.0), 600 + i * 9, { colors: ['#F7A9A0', '#FFB99A', '#FFD9C4'], types: ['lf-round', 'fl-five', 'lf-round'], n: 6, spread: 80 });
    }
    s += `<g opacity=".9">${vine(300, 700, 260, 81, '#57B893')}${vine(720, 680, 300, 83, '#3FA07F')}</g>`;

    // 바닥
    s += `<path d="M-40 1240 C180 1180 360 1240 540 1200 C720 1160 880 1220 1040 1170 L1040 1790 L-40 1790Z" fill="#57B893"/>`;
    s += `<path d="M-40 1360 C200 1300 400 1370 600 1320 C780 1280 920 1340 1040 1300 L1040 1790 L-40 1790Z" fill="#3FA07F"/>`;
    s += `<path d="M-40 1520 C240 1460 460 1530 660 1480 C820 1440 940 1500 1040 1460 L1040 1790 L-40 1790Z" fill="#1D4F42"/>`;

    // 제단
    s += `<g transform="translate(500 1280)">
      <ellipse cx="0" cy="120" rx="260" ry="40" fill="#0D2A23" opacity=".2"/>
      <path d="M-220 110 L220 110 L190 60 L-190 60Z" fill="#EAD7C6" stroke="#C9976F" stroke-width="5"/>
      <path d="M-190 60 L-190 20 L190 20 L190 60Z" fill="#D9BC9C"/>
      <path d="M-160 20 L160 20 L140 -6 L-140 -6Z" fill="#F3E2CE" stroke="#D0AE8B" stroke-width="4"/>
    </g>`;

    // 보물상자
    s += chest(500, 1210, 1.25);

    // 카멜레온 무늬
    s += lizard(196, 520, 0.62, -16, '#FFB99A');
    // 폭시니 (상자 위)
    s += `<g class="foxiny-spot" transform="translate(596 1120)">
      <ellipse cx="0" cy="34" rx="40" ry="12" fill="#0D2A23" opacity=".18"/>
    </g>`;

    // 반짝이 & 꽃잎
    for (let i = 0; i < 14; i++) {
      s += `<g class="petal" style="animation-delay:${(r() * 6).toFixed(2)}s">
        <ellipse cx="${U.rand(r, 40, 960)}" cy="${U.rand(r, 300, 1000)}" rx="9" ry="5" fill="${U.pick(r, ['#FFB99A', '#FFD9C4', '#F7A9A0'])}" opacity=".8" transform="rotate(${U.rand(r, 0, 180)})"/>
      </g>`;
    }

    // 전경
    s += plant(20, 1780, 2.0, 121, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(980, 1780, 2.0, 123, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(90, 1710, 1.5, 125, '#123A31');
    s += fern(920, 1730, 1.5, 127, '#123A31');
    s += use('fl-five', 250, 1600, 0.9, 0, '#FFB99A');
    s += use('fl-five', 780, 1620, 0.9, 0, '#FFD9C4');
    return wrap(s);
  }

  function chest(x, y, s, open) {
    return `<g class="chest" transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="86" rx="150" ry="34" fill="#0D2A23" opacity=".25"/>
      <g class="chest-base">
        <rect x="-128" y="-30" width="256" height="118" rx="14" fill="#C98B63" stroke="#8A5A3B" stroke-width="6"/>
        <rect x="-128" y="-30" width="256" height="118" rx="14" fill="none" stroke="#E0A183" stroke-width="2" opacity=".5"/>
        <path d="M-128 10 L128 10 M-128 48 L128 48" stroke="#8A5A3B" stroke-width="5" opacity=".5"/>
        <rect x="-22" y="-34" width="44" height="70" rx="8" fill="#F6C87A" stroke="#C9976F" stroke-width="4"/>
        <circle cx="0" cy="6" r="9" fill="#8A5A3B"/>
        <path d="M-8 10 q8 12 16 0" stroke="#8A5A3B" stroke-width="4" fill="none"/>
      </g>
      <g class="chest-lid">
        <path d="M-128 -30 C-128 -92 -70 -118 0 -118 C70 -118 128 -92 128 -30 L128 -26 L-128 -26Z" fill="#D9A276" stroke="#8A5A3B" stroke-width="6"/>
        <path d="M-128 -30 C-128 -92 -70 -118 0 -118 C70 -118 128 -92 128 -30" fill="none" stroke="#E0A183" stroke-width="2" opacity=".5"/>
        <path d="M-96 -46 C-80 -84 -40 -100 0 -100" stroke="#F6C87A" stroke-width="5" fill="none" opacity=".55"/>
        <path d="M-40 -118 L-40 -26 M40 -118 L40 -26" stroke="#C9976F" stroke-width="6" opacity=".8"/>
        <rect x="-22" y="-118" width="44" height="34" rx="8" fill="#F6C87A" stroke="#C9976F" stroke-width="4"/>
      </g>
      <!-- 상자가 열리면 뚜껑 위로 떠오르는 여덟 개의 소켓 (CSS: .chest.open) -->
      <g class="chest-sockets" transform="translate(0 -156)" aria-hidden="true">
        <ellipse cx="0" cy="4" rx="118" ry="30" fill="url(#g-glowwarm)" opacity=".55"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${-84 + i * 24}" cy="0" r="9" fill="#F6C87A" stroke="#FFF6EE" stroke-width="2.6"/>`).join('')}
      </g>
    </g>`;
  }

  /* ---------- 장면: 엔딩 ---------- */
  function sceneEnding() {
    const r = U.rng(1414);
    let s = `<rect width="1000" height="1750" fill="url(#g-dusk)"/>`;
    s += `<ellipse cx="500" cy="820" rx="560" ry="520" fill="url(#g-glowwarm)" opacity=".85"/>`;
    for (let i = 0; i < 44; i++) {
      s += `<circle cx="${U.rand(r, 30, 970)}" cy="${U.rand(r, 60, 1100)}" r="${U.rand(r, 1.5, 3.6)}" fill="#FFF6EE" opacity="${U.rand(r, 0.3, 0.85)}"/>`;
    }
    // 빛줄기
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 360;
      s += `<g transform="rotate(${a} 500 700)" opacity=".22"><path d="M500 700 L470 60 L530 60Z" fill="#FFF6EE" filter="url(#f-blur14)"/></g>`;
    }
    s += crystal(500, 470, 1.18, true);
    // 꽃가루
    for (let i = 0; i < 18; i++) {
      s += `<g class="petal" style="animation-delay:${(r() * 5).toFixed(2)}s"><ellipse cx="${U.rand(r, 60, 940)}" cy="${U.rand(r, 200, 1200)}" rx="10" ry="5" fill="${U.pick(r, ['#FFB99A', '#FFD9C4', '#F7A9A0', '#FFF6EE'])}" opacity=".85" transform="rotate(${U.rand(r, 0, 180)})"/></g>`;
    }
    // 바닥 언덕
    s += `<path d="M-40 1320 C160 1250 340 1330 540 1280 C720 1240 880 1310 1040 1260 L1040 1790 L-40 1790Z" fill="#3FA07F"/>`;
    s += `<path d="M-40 1470 C180 1410 400 1480 620 1430 C800 1390 920 1450 1040 1410 L1040 1790 L-40 1790Z" fill="#1D4F42"/>`;
    s += plant(40, 1790, 2.0, 131, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(960, 1790, 2.0, 133, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(120, 1700, 1.4, 135, '#123A31');
    s += fern(880, 1700, 1.4, 137, '#123A31');
    return wrap(s);
  }

  function wrap(inner) {
    return `<svg class="scene-svg" viewBox="0 0 1000 1750" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  function wrapW(inner) {
    return `<svg class="scene-svg" viewBox="0 0 1500 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  /* ================= PC(와이드) 장면들 ================= */
  function sceneTitleW() {
    const r = U.rng(3308);
    let s = `<rect width="1500" height="1000" fill="url(#g-sky-title)"/>`;
    s += sun(1284, 196, 104);
    s += cloud(900, 128, 0.95, 13) + cloud(1220, 320, 0.7, 17) + cloud(520, 210, 0.7, 19);
    s += bird(700, 300, 1) + bird(758, 278, 0.8);
    s += hillsLayers(700, { colors: ['#D8F1E2', '#B7E6CE', '#8FD3B4'] });
    let far = '';
    for (let i = 0; i < 18; i++) {
      far += plant(U.lerp(-20, 1520, i / 17), 676 + U.rand(r, -24, 30), U.rand(r, 0.85, 1.2), 400 + i * 11, { colors: ['#A9DFC9', '#8FD3B4', '#B7E6CE'], n: 5 });
    }
    s += `<g opacity=".8">${far}</g>`;
    s += `<ellipse cx="470" cy="380" rx="470" ry="400" fill="#FFF9F0" opacity=".45" filter="url(#f-blur28)"/>`;

    // 빛의 아치 (오른쪽)
    s += `<g>
      <ellipse cx="1150" cy="700" rx="300" ry="280" fill="url(#g-glowwarm)"/>
      <path d="M980 950 L980 716 C980 596 1052 532 1150 532 C1248 532 1320 596 1320 716 L1320 950 Z" fill="#2E7D63" opacity=".18"/>
      <path d="M1004 950 L1004 722 C1004 616 1072 562 1150 562 C1228 562 1296 616 1296 722 L1296 950 Z" fill="#FFF6E9" opacity=".6"/>
      <path d="M1150 562 C1228 562 1296 616 1296 722 L1296 950" stroke="#FFF9F1" stroke-width="9" fill="none" opacity=".85"/>
      <path d="M1004 950 L1004 722 C1004 616 1072 562 1150 562" stroke="#FFF9F1" stroke-width="9" fill="none" opacity=".85"/>
      <path d="M1150 562 C1228 562 1296 616 1296 722" stroke="#FFE7C4" stroke-width="3" fill="none" opacity=".5"/>
    </g>`;
    s += lightShaft(1150, 520, 100, 500, 0, 0.45);

    // 나무 (양 끝)
    s += tree(86, 980, 780, 92, 5, { leafColors: GREENS_DARK, clumps: 5, branches: 2 });
    s += tree(1452, 990, 720, 88, 9, { leafColors: GREENS, clumps: 5, branches: 2 });
    s += vine(230, 30, 340, 31, '#2E7D63');
    s += vine(290, 70, 250, 37, '#3FA07F');
    s += vine(1330, 20, 320, 41, '#2E7D63');
    s += vine(1388, 80, 240, 47, '#57B893');

    // 길
    s += `<path d="M760 1010 C900 940 980 920 1080 880" stroke="#F3D9BE" stroke-width="74" fill="none" stroke-linecap="round" opacity=".65"/>`;
    s += `<path d="M760 1010 C900 940 980 920 1080 880" stroke="#FFE9D6" stroke-width="44" fill="none" stroke-linecap="round" opacity=".45" stroke-dasharray="14 20"/>`;

    // 전경
    s += plant(30, 1020, 2.0, 61, { colors: GREENS_DARK, n: 9, spread: 70 });
    s += plant(1470, 1020, 2.1, 63, { colors: GREENS_DARK, n: 9, spread: 70 });
    s += plant(640, 1020, 1.2, 67, { colors: GREENS, n: 6 });
    s += plant(1180, 1015, 1.3, 69, { colors: GREENS, n: 6, flower: true });
    s += fern(560, 980, 1.15, 71, '#1D4F42');
    s += fern(1480, 980, 1.2, 73, '#17453A');
    s += use('rock', 350, 930, 0.85, 0, '#C9B49B');
    s += use('mush', 480, 900, 0.8, 0, '#FF9E6D');
    s += use('mush', 516, 916, 0.55, 0, '#F7A9A0');
    s += use('grass', 820, 950, 1.1, 0, '#2E7D63');
    s += use('fl-five', 980, 880, 0.9, 10, '#FFB99A');
    s += use('fl-five', 1290, 850, 0.8, -8, '#F7A9A0');

    // 09.14 팻말
    s += `<g transform="translate(1348 900) rotate(-4)">
      <rect x="-62" y="-32" width="124" height="54" rx="10" fill="#FFF1E4" stroke="#E0652F" stroke-width="3"/>
      <text x="0" y="4" text-anchor="middle" font-family="Georgia,serif" font-size="28" fill="#E0652F" letter-spacing="2">09.14</text>
      <path d="M-28 22 L-28 62 M28 22 L28 62" stroke="#B9805A" stroke-width="6" stroke-linecap="round"/>
    </g>`;
    s += lizard(880, 830, 0.8, -8, '#8FE0BE');
    s += `<g class="sparkle-float">${use('star4', 620, 520, 0.5, 0, '#FFF6EE')}${use('star4', 1020, 380, 0.45, 0, '#FFF1D6')}${use('star4', 420, 720, 0.4, 0, '#FFE7C4')}</g>`;
    return wrapW(s);
  }

  function sceneMapW() {
    const r = U.rng(9199);
    let s = `<rect width="1500" height="1000" fill="url(#g-sky-map)"/>`;
    for (let i = 0; i < 110; i++) {
      s += `<circle cx="${U.rand(r, 0, 1500)}" cy="${U.rand(r, 0, 1000)}" r="${U.rand(r, 2, 7)}" fill="#E5C0A0" opacity="${U.rand(r, 0.04, 0.12)}"/>`;
    }
    // 섬
    s += `<path d="M110 800 C60 660 120 540 220 480 C310 425 320 330 420 290 C520 250 590 290 690 260 C790 230 860 265 950 300 C1030 332 1100 300 1190 290 C1290 278 1360 330 1370 430 C1378 520 1330 570 1350 665 C1372 765 1310 830 1210 845 C1100 862 1010 825 900 845 C790 865 690 838 580 858 C470 878 370 858 290 868 C190 880 140 860 110 800Z" fill="#DCF3DC" stroke="#AFD9BC" stroke-width="9"/>`;
    s += `<path d="M160 770 C120 660 175 560 260 505 C345 452 355 365 448 328 C540 292 600 330 695 300 C792 270 858 305 942 338 C1020 368 1085 340 1168 330 C1255 320 1315 362 1323 448 C1330 525 1288 572 1306 658 C1326 748 1270 800 1178 815 C1078 830 992 795 884 815 C776 835 678 808 570 828 C462 848 365 828 288 838 C198 848 156 828 160 770Z" fill="#F1FBF1" opacity=".55"/>`;
    let ticks = '';
    for (let i = 0; i < 46; i++) {
      const tx = U.rand(r, 140, 1360), ty = U.rand(r, 340, 840);
      ticks += `<path d="M${tx} ${ty} l-5 -11 M${tx} ${ty} l0 -13 M${tx} ${ty} l5 -11" stroke="#9FCFAE" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>`;
    }
    s += `<g>${ticks}</g>`;

    // 강
    s += `<path d="M830 270 C880 350 800 410 850 480 C900 550 820 610 870 680 C920 750 850 810 900 890" stroke="#A9E7D8" stroke-width="42" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M830 270 C880 350 800 410 850 480 C900 550 820 610 870 680 C920 750 850 810 900 890" stroke="#E7FCF7" stroke-width="15" fill="none" stroke-linecap="round" opacity=".8" stroke-dasharray="14 20"/>`;

    // 흙길
    s += `<path d="M150 880 C190 800 215 750 250 700 C310 620 480 590 620 440 C700 355 880 590 980 700 C1080 810 1220 570 1290 420" stroke="#D9773F" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="2 22" opacity=".7"/>`;

    // 랜드마크
    s += `<g opacity=".95">
      ${plant(70, 966, 0.42, 12, { colors: GREENS, n: 5 })}
      ${plant(420, 972, 0.4, 15, { colors: GREENS_DARK, n: 5 })}
      ${plant(1150, 972, 0.4, 18, { colors: GREENS, n: 5 })}
    </g>`;
    // 다리
    s += `<g transform="translate(852 560) rotate(6)" opacity=".95">
      <path d="M-34 -12 C-12 -30 12 -30 34 -12" stroke="#C98B63" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M-34 8 L34 8" stroke="#C98B63" stroke-width="7" stroke-linecap="round"/>
      <path d="M-24 -12 L-24 8 M0 -20 L0 8 M24 -12 L24 8" stroke="#8A5A3B" stroke-width="4" stroke-linecap="round"/>
    </g>`;
    // 산
    s += `<g transform="translate(1290 240)" opacity=".95">
      <path d="M-80 56 C-66 -8 -28 -54 0 -56 C30 -54 68 -8 82 56 Z" fill="#E7CDB4" stroke="#D0AE8B" stroke-width="4"/>
      <path d="M-32 -4 L0 -48 L32 -4Z" fill="#FFF6EE" opacity=".92"/>
    </g>`;
    // 배
    s += `<g transform="translate(930 760) rotate(-6)" opacity=".9"><path d="M-24 4 q24 18 48 0 q-6 14 -24 14 q-18 0 -24 -14z" fill="#C98B63"/><path d="M0 -18 L0 4" stroke="#8A5A3B" stroke-width="4"/><path d="M0 -18 L16 4 L0 4Z" fill="#FFF6EE" opacity=".92"/></g>`;

    s += mapMedal(250, 700, 92, 1, 'forest', 'MYSTERY FOREST', '숨은 물건 5개');
    s += mapMedal(620, 440, 90, 2, 'river', 'LOST RIVER', '뗏목 항해 퍼즐');
    s += mapMedal(980, 700, 90, 3, 'temple', 'SECRET TEMPLE', '벽화 순서 퍼즐');
    s += mapMedal(1290, 420, 98, 4, 'treasure', 'DREAM TREASURE', '보물상자 열기');

    // START
    s += `<g transform="translate(140 910)">
      <rect x="-56" y="-18" width="112" height="36" rx="18" fill="#2E7D63"/>
      <text y="6" text-anchor="middle" font-family="Georgia,serif" font-size="14" letter-spacing="4" fill="#FFF6EE">START</text>
    </g>`;
    // 나침반
    s += `<g transform="translate(1400 860)" opacity=".92">
      <circle r="54" fill="#FFF6EE" stroke="#E0A183" stroke-width="4"/>
      <circle r="44" fill="none" stroke="#E0A183" stroke-width="2" stroke-dasharray="4 8"/>
      <path d="M0 -38 L10 0 L0 38 L-10 0Z" fill="#E0652F"/>
      <path d="M0 -38 L10 0 L0 0Z" fill="#FF9E6D"/>
      <path d="M0 -38 L-10 0 L0 0Z" fill="#FFD9C4"/>
      <text y="-64" text-anchor="middle" font-family="Georgia,serif" font-size="19" fill="#B9805A">N</text>
    </g>`;

    s += lizard(300, 590, 0.82, -12, '#8FE0BE');
    s += `<g class="sparkle-float">${use('star4', 1080, 560, 0.55, 0, '#FFB99A')}${use('star4', 480, 800, 0.45, 0, '#FFD9C4')}</g>`;
    return wrapW(s);
  }

  function sceneForestW() {
    const r = U.rng(6401);
    let s = `<rect width="1500" height="1000" fill="url(#g-sky-forest)"/>`;
    s += `<g opacity=".55">${lightShaft(700, -40, 90, 620, 6, 0.5)}${lightShaft(1000, -40, 80, 560, -5, 0.4)}</g>`;
    s += `<ellipse cx="800" cy="200" rx="520" ry="230" fill="#FFF8E7" opacity=".5" filter="url(#f-blur28)"/>`;
    let far = '';
    for (let i = 0; i < 12; i++) {
      far += tree(40 + i * 130, 700, U.rand(r, 300, 430), U.rand(r, 34, 50), 700 + i * 11, { leafColors: ['#A9DFC9', '#8FD3B4', '#79C7A6'], clumps: 4, branches: 1 });
    }
    s += `<g opacity=".4">${far}</g>`;
    // 바닥
    s += `<path d="M-40 620 C200 560 400 620 620 585 C840 550 1080 610 1280 575 C1380 555 1470 570 1540 550 L1540 1040 L-40 1040Z" fill="#3FA07F"/>`;
    s += `<path d="M-40 700 C220 645 440 710 660 675 C880 640 1100 700 1300 665 C1400 648 1480 660 1540 645 L1540 1040 L-40 1040Z" fill="#2E7D63"/>`;
    s += `<path d="M-40 840 C240 785 480 850 720 810 C960 770 1180 830 1380 795 C1440 784 1500 790 1540 780 L1540 1040 L-40 1040Z" fill="#1D4F42"/>`;
    for (let i = 0; i < 40; i++) {
      s += use('grass', U.rand(r, 20, 1480), U.rand(r, 660, 940), U.rand(r, 0.45, 0.95), 0, U.pick(r, GREENS));
    }
    // 연못
    s += `<ellipse cx="860" cy="830" rx="250" ry="86" fill="#7FD3C4" opacity=".9"/>`;
    s += `<ellipse cx="860" cy="826" rx="214" ry="66" fill="#A9E7D8" opacity=".85"/>`;
    s += `<ellipse cx="820" cy="818" rx="96" ry="24" fill="#DFFBF3" opacity=".55"/>`;
    // 큰 나무
    s += tree(300, 940, 780, 120, 31, { leafColors: GREENS, clumps: 7, branches: 4 });
    s += `<ellipse cx="284" cy="600" rx="26" ry="38" fill="#123A31"/>`;
    s += `<ellipse cx="284" cy="600" rx="18" ry="28" fill="#0D2A23"/>`;
    s += tree(1380, 960, 700, 100, 35, { leafColors: GREENS_DARK, clumps: 6, branches: 3 });
    // 덤불
    s += plant(90, 840, 1.6, 33, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(40, 980, 1.8, 35, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(240, 860, 1.3, 37, '#57B893');
    s += fern(1180, 900, 1.3, 39, '#3FA07F');
    // 바위
    s += use('rock', 1120, 790, 1.3, 0, '#BFD9C9');
    s += use('rock', 1164, 820, 0.95, 0, '#A9CCBA');
    s += use('rock', 540, 720, 0.85, 0, '#BFD9C9');
    // 꽃
    s += `<g>${use('fl-five', 430, 700, 0.8, 8, '#FFB99A')}${use('fl-five', 472, 682, 0.62, -12, '#FFD9C4')}${use('fl-five', 396, 730, 0.58, 18, '#F7A9A0')}${use('fl-five', 1020, 750, 0.7, 4, '#FFB99A')}${use('fl-five', 1290, 870, 0.72, -8, '#FFD9C4')}${use('fl-five', 190, 660, 0.7, 0, '#FF9E6D')}</g>`;
    s += use('mush', 470, 760, 0.9, 0, '#FF9E6D');
    s += use('mush', 510, 775, 0.6, 0, '#F7A9A0');
    s += use('mush', 1000, 840, 0.8, 0, '#FFB99A');
    // 덩굴
    s += vine(150, 20, 380, 51, '#2E7D63');
    s += vine(240, 0, 300, 53, '#3FA07F');
    s += vine(1400, 10, 340, 57, '#2E7D63');
    s += vine(1450, 60, 260, 59, '#3FA07F');
    // 숨은 물건
    s += `<g class="hidden-art" data-art="key" transform="translate(560 330) rotate(-18)">
      <circle cx="0" cy="0" r="19" fill="none" stroke="#F6C87A" stroke-width="8"/>
      <path d="M15 8 L56 42 M42 32 L52 42 M32 24 L42 34" stroke="#F6C87A" stroke-width="8" stroke-linecap="round"/>
      <circle cx="0" cy="-2" r="7" fill="#FFE7C4"/>
    </g>`;
    s += `<g class="hidden-art" data-art="compass" transform="translate(1136 764) rotate(14)">
      <circle r="29" fill="#FFF6EE" stroke="#E0652F" stroke-width="5"/>
      <circle r="19" fill="none" stroke="#E0A183" stroke-width="2" stroke-dasharray="3 6"/>
      <path d="M0 -21 L7 0 L0 21 L-7 0Z" fill="#E0652F"/>
      <text y="-33" text-anchor="middle" font-size="15" fill="#B9805A" font-family="Georgia,serif">N</text>
    </g>`;
    s += `<g class="hidden-art" data-art="gem" transform="translate(426 706)">
      <path d="M0 -25 L21 -6 L11 23 L-11 23 L-21 -6Z" fill="#8FE0BE" stroke="#FFF6EE" stroke-width="3"/>
      <path d="M0 -25 L0 23 M-21 -6 L21 -6" stroke="rgba(255,255,255,.85)" stroke-width="2"/>
    </g>`;
    s += `<g class="hidden-art" data-art="lantern" transform="translate(1246 370)">
      <path d="M0 -46 L0 -30" stroke="#8A5A3B" stroke-width="4"/>
      <rect x="-20" y="-28" width="40" height="52" rx="10" fill="#FFF1D6" stroke="#E0652F" stroke-width="4"/>
      <path d="M-12 -16 L12 -16 M-12 -4 L12 -4 M-12 8 L12 8" stroke="#F6C87A" stroke-width="4"/>
      <circle cx="0" cy="0" r="34" fill="#FFE7C4" opacity=".45"/>
    </g>`;
    s += `<g class="hidden-art" data-art="star" transform="translate(900 862)">
      <path d="M0 -26 L8 -8 L27 -8 L12 4 L18 24 L0 12 L-18 24 L-12 4 L-27 -8 L-8 -8Z" fill="#FFE7C4" stroke="#F6C87A" stroke-width="3"/>
    </g>`;
    s += lizard(980, 800, 1.0, -10, '#8FE0BE');
    s += `<g opacity=".85">${snake(1330, 700, 0.5, -8, '#A8E6CF')}</g>`;
    // 전경
    s += plant(10, 1030, 2.1, 61, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(1490, 1030, 2.1, 63, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(120, 980, 1.4, 71, '#123A31');
    s += fern(1420, 990, 1.4, 73, '#123A31');
    s += `<g class="sparkle-float">${use('star4', 660, 520, 0.5, 0, '#FFF6EE')}${use('star4', 1080, 430, 0.4, 0, '#FFF1D6')}</g>`;
    return wrapW(s);
  }

  function sceneRiverW() {
    const r = U.rng(2277);
    let s = `<rect width="1500" height="1000" fill="#EAF9EC"/>`;
    s += `<rect width="1500" height="1000" fill="url(#g-sky-forest)" opacity=".6"/>`;
    s += sun(1210, 180, 88);
    s += cloud(300, 170, 0.95, 21) + cloud(760, 120, 0.7, 23);
    // 절벽
    s += `<path d="M-40 420 C120 340 300 380 380 470 L380 760 L-40 760Z" fill="#2E7D63"/>`;
    s += `<path d="M1540 400 C1380 320 1200 360 1120 450 L1120 760 L1540 760Z" fill="#1D4F42"/>`;
    let topCanopy = '';
    for (let i = 0; i < 14; i++) {
      topCanopy += plant(U.lerp(-40, 1040, i / 13) + U.rand(r, -20, 20), 430 + U.rand(r, -30, 40), U.rand(r, 1.0, 1.5), 900 + i * 7, { colors: ['#3FA07F', '#2E7D63', '#57B893'], n: 6, spread: 78 });
    }
    s += `<g opacity=".55">${topCanopy}</g>`;
    s += mist(300, 160, 0.35);
    // 폭포
    s += `<path d="M690 300 L830 300 L816 470 L704 470Z" fill="url(#g-waterfall)" opacity=".95"/>`;
    s += `<path d="M706 300 L726 470 M760 300 L764 470 M790 300 L786 470 M812 300 L806 470" stroke="#FFF6EE" stroke-width="6" opacity=".55" fill="none"/>`;
    s += `<ellipse cx="760" cy="484" rx="140" ry="36" fill="#DFFBF3" opacity=".8"/>`;
    s += `<path d="M670 300 L850 300" stroke="#C9B49B" stroke-width="20" stroke-linecap="round"/>`;
    s += `<path d="M690 300 C710 274 736 290 758 268 C780 290 812 274 850 300" fill="none" stroke="#A9CCBA" stroke-width="11"/>`;
    // 강
    s += `<path d="M700 470 C650 560 790 630 720 720 C650 810 690 900 640 1000 L900 1000 C860 900 900 810 840 720 C780 630 900 560 840 470 Z" fill="url(#g-water)"/>`;
    s += `<path d="M700 470 C650 560 790 630 720 720 C650 810 690 900 640 1000" stroke="#DFFBF3" stroke-width="10" fill="none" opacity=".55"/>`;
    for (let i = 0; i < 24; i++) {
      const y = U.rand(r, 520, 960), x = U.rand(r, 650, 920);
      s += `<path d="M${x} ${y} q13 8 26 0 q13 -8 26 0" stroke="#FFF6EE" stroke-width="${U.rand(r, 2, 4)}" fill="none" opacity="${U.rand(r, 0.2, 0.45)}"/>`;
    }
    // 둑
    s += `<path d="M-40 640 C120 620 280 670 400 740 C500 800 520 880 500 1000 L-40 1000Z" fill="#2E7D63"/>`;
    s += `<path d="M-40 720 C120 700 250 745 350 810 C420 858 430 930 420 1000 L-40 1000Z" fill="#1D4F42"/>`;
    s += `<path d="M1540 620 C1380 600 1240 650 1120 720 C1020 780 1000 880 1020 1000 L1540 1000Z" fill="#3FA07F"/>`;
    s += `<path d="M1540 700 C1400 685 1280 725 1180 790 C1110 838 1100 930 1110 1000 L1540 1000Z" fill="#2E7D63"/>`;
    // 징검다리 7개
    const stones = [
      { x: 240, y: 690, d: 0 },
      { x: 380, y: 750, d: 1 },
      { x: 520, y: 690, d: 0 },
      { x: 660, y: 752, d: 2 },
      { x: 800, y: 690, d: 0 },
      { x: 940, y: 750, d: 3 },
      { x: 1080, y: 688, d: 4 },
    ];
    stones.forEach((st, i) => {
      s += `<g class="stone" data-stone="${i + 1}" data-dots="${st.d}">
        <ellipse cx="${st.x}" cy="${st.y + 15}" rx="44" ry="13" fill="#0D2A23" opacity=".22"/>
        <path d="M${st.x - 42} ${st.y} C${st.x - 44} ${st.y - 25} ${st.x - 19} ${st.y - 34} ${st.x} ${st.y - 32} C${st.x + 21} ${st.y - 30} ${st.x + 44} ${st.y - 19} ${st.x + 42} ${st.y} C${st.x + 38} ${st.y + 17} ${st.x - 38} ${st.y + 17} ${st.x - 42} ${st.y}Z" fill="#C9B9A4"/>
        <path d="M${st.x - 32} ${st.y - 8} C${st.x - 18} ${st.y - 21} ${st.x + 8} ${st.y - 23} ${st.x + 26} ${st.y - 10}" stroke="#E6D8C6" stroke-width="6" fill="none" stroke-linecap="round"/>
        <ellipse cx="${st.x - 10}" cy="${st.y + 4}" rx="15" ry="7" fill="#6FD3AE" opacity=".55"/>
      </g>`;
      if (st.d > 0) {
        let dots = '';
        for (let k = 0; k < st.d; k++) dots += `<circle cx="${st.x - (st.d - 1) * 9 + k * 18}" cy="${st.y - 62}" r="6" fill="#FFF1D6"/>`;
        s += `<g class="ff-dots" opacity=".95"><circle cx="${st.x}" cy="${st.y - 62}" r="30" fill="url(#g-glowwarm)" opacity=".8"/>${dots}</g>`;
        s += `<g class="firefly-here"><circle cx="${st.x + 22}" cy="${st.y - 84}" r="4.5" fill="#FFF6EE"/><circle cx="${st.x + 22}" cy="${st.y - 84}" r="12" fill="url(#g-glowwarm)"/></g>`;
      }
    });
    // 물빛 열쇠
    s += `<g class="water-key" transform="translate(1180 880)">
      <ellipse cx="0" cy="10" rx="50" ry="16" fill="#FFF6EE" opacity=".25"/>
      <g transform="rotate(28)"><circle cx="0" cy="0" r="13" fill="none" stroke="#FFE7C4" stroke-width="7"/><path d="M11 6 L38 28 M28 21 L36 28" stroke="#FFE7C4" stroke-width="7" stroke-linecap="round"/></g>
    </g>`;
    // 건너편 바위 / 배
    s += `<g transform="translate(1230 700)"><ellipse cx="0" cy="40" rx="52" ry="15" fill="#0D2A23" opacity=".2"/><use href="#rock" transform="scale(1.05)" style="color:#BFD9C9"/></g>`;
    s += `<g transform="translate(1360 860) rotate(-4)">
      <path d="M-66 18 q66 42 132 0 q-16 38 -66 38 q-50 0 -66 -38z" fill="#C98B63" stroke="#8A5A3B" stroke-width="4"/>
      <path d="M-58 18 q58 30 116 0" stroke="#8A5A3B" stroke-width="4" fill="none" opacity=".6"/>
      <path d="M2 -70 L2 18" stroke="#8A5A3B" stroke-width="6"/>
      <path d="M2 -70 L56 8 L2 8Z" fill="#FFF6EE" opacity=".92"/>
      <path d="M2 -70 L-46 8 L2 8Z" fill="#FFE1CE" opacity=".9"/>
    </g>`;
    s += `<g class="snake-wrap">${snake(880, 520, 0.8, -14, '#8FE0BE')}</g>`;
    // 수련잎 / 갈대
    for (let i = 0; i < 5; i++) {
      const lx = U.rand(r, 640, 900), ly = U.rand(r, 830, 950);
      s += `<g><ellipse cx="${lx}" cy="${ly}" rx="${U.rand(r, 30, 46)}" ry="${U.rand(r, 13, 19)}" fill="#3FA07F"/><path d="M${lx} ${ly} L${lx + 18} ${ly - 9}" stroke="#2E7D63" stroke-width="4"/></g>`;
    }
    s += use('fl-five', 700, 900, 0.8, 0, '#F7A9A0');
    for (let i = 0; i < 12; i++) {
      const gx = U.rand(r, 40, 1100), gy = U.rand(r, 740, 940);
      s += `<path d="M${gx} ${gy} q${U.rand(r, -18, 18)} -56 ${U.rand(r, -26, 26)} -100" stroke="#6FD3AE" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    s += plant(10, 1030, 2.0, 81, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(1490, 1030, 2.0, 83, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(90, 980, 1.4, 85, '#123A31');
    s += fern(1430, 990, 1.4, 87, '#123A31');
    s += use('mush', 150, 930, 0.75, 0, '#FFB99A');
    s += `<g class="sparkle-float">${use('star4', 560, 560, 0.5, 0, '#FFF6EE')}${use('star4', 1250, 560, 0.45, 0, '#FFF1D6')}</g>`;
    return wrapW(s);
  }

  function sceneTempleW() {
    const r = U.rng(7722);
    let s = `<rect width="1500" height="1000" fill="#EAF6EA"/>`;
    s += `<rect width="1500" height="1000" fill="url(#g-sky-forest)" opacity=".4"/>`;
    s += `<g opacity=".35">`;
    for (let i = 0; i < 12; i++) s += tree(-20 + i * 140, 600, U.rand(r, 240, 380), 40, 500 + i * 5, { leafColors: ['#8FD3B4', '#A9DFC9'], clumps: 3, branches: 1 });
    s += `</g>`;
    // 벽
    s += `<path d="M40 170 L1460 170 L1460 1000 L40 1000Z" fill="#EAD2B8"/>`;
    s += `<path d="M40 170 L1460 170 L1460 1000 L40 1000Z" fill="none" stroke="#C9A985" stroke-width="10"/>`;
    s += `<path d="M40 880 L1460 880 L1460 1000 L40 1000Z" fill="#C9A985" opacity=".55"/>`;
    s += `<path d="M40 170 C300 210 520 180 760 215 C1000 250 1240 200 1460 235 L1460 300 C1200 268 980 315 740 282 C500 250 260 290 40 258Z" fill="#C9A985" opacity=".28"/>`;
    for (let i = 0; i < 8; i++) {
      const y = 200 + i * 100;
      s += `<path d="M40 ${y} L1460 ${y}" stroke="#E2CBB0" stroke-width="4" opacity=".7"/>`;
      const off = i % 2 ? 0 : 70;
      for (let k = 0; k < 12; k++) {
        const x = 60 + off + k * 118;
        s += `<path d="M${x} ${y} L${x} ${y + 100}" stroke="#E2CBB0" stroke-width="3" opacity=".4"/>`;
      }
    }
    s += `<path d="M40 170 C200 200 320 170 460 210 C600 250 740 190 860 220 C980 250 1120 210 1240 240 C1340 265 1420 230 1460 245 L1460 320 C1320 300 1240 340 1100 310 C960 280 860 330 720 300 C580 270 480 320 340 290 C240 268 140 300 40 280Z" fill="#6FD3AE" opacity=".4"/>`;
    // 기둥
    s += `<g><rect x="330" y="420" width="76" height="580" fill="#EAD7C6" stroke="#D0AE8B" stroke-width="5"/><rect x="320" y="402" width="96" height="26" rx="7" fill="#D9BC9C"/><rect x="320" y="978" width="96" height="30" rx="7" fill="#D9BC9C"/></g>`;
    s += `<g><rect x="760" y="420" width="76" height="580" fill="#EAD7C6" stroke="#D0AE8B" stroke-width="5"/><rect x="750" y="402" width="96" height="26" rx="7" fill="#D9BC9C"/><rect x="750" y="978" width="96" height="30" rx="7" fill="#D9BC9C"/></g>`;
    // 고대 문
    s += `<g>
      <circle cx="1120" cy="470" r="230" fill="#D9BC9C"/>
      <circle cx="1120" cy="470" r="212" fill="#C9A985"/>
      <circle cx="1120" cy="470" r="190" fill="#B08C68"/>
      <circle cx="1120" cy="470" r="152" fill="#7A5C42"/>
      <circle cx="1120" cy="470" r="152" fill="none" stroke="#EAD7C6" stroke-width="6" opacity=".5"/>
      <g stroke="#EAD7C6" stroke-width="5" opacity=".5" fill="none">
        <circle cx="1120" cy="470" r="120"/><circle cx="1120" cy="470" r="86"/>
        <path d="M1120 350 L1120 590 M1000 470 L1240 470 M1036 386 L1204 554 M1204 386 L1036 554"/>
      </g>
      <g class="door-sockets">
        <circle cx="1120" cy="370" r="19" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
        <circle cx="1220" cy="470" r="19" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
        <circle cx="1120" cy="570" r="19" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
        <circle cx="1020" cy="470" r="19" fill="#5E4531" stroke="#EAD7C6" stroke-width="4"/>
      </g>
      <circle cx="1120" cy="470" r="50" fill="#FFE7C4" opacity=".22"/>
    </g>`;
    s += `<path d="M940 250 C990 210 1050 228 1100 200 C1150 228 1210 210 1260 250" stroke="#D9BC9C" stroke-width="15" fill="none" stroke-linecap="round"/>`;
    // 벽화
    s += `<g class="hidden-switch" transform="translate(368 700)">
      <rect x="-26" y="-26" width="52" height="52" rx="10" fill="#D9BC9C" stroke="#C9976F" stroke-width="4"/>
      <circle r="14" fill="#6FD3AE" opacity=".35"/>
      <path d="M-8 0 L8 0 M0 -8 L0 8" stroke="#FFF6EE" stroke-width="4" opacity=".5"/>
    </g>`;
    // 제단
    s += `<g transform="translate(760 900)">
      <path d="M-430 60 L430 60 L390 12 L-390 12Z" fill="#EAD7C6" stroke="#D0AE8B" stroke-width="5"/>
      <path d="M-390 12 L-390 -12 L390 -12 L390 12Z" fill="#D9BC9C"/>
      <path d="M-430 60 L430 60 L430 88 L-430 88Z" fill="#C9A985"/>
    </g>`;
    s += lizard(470, 470, 0.6, -6, '#57B893');
    s += vine(40, 170, 420, 91, '#2E7D63');
    s += vine(1460, 170, 380, 93, '#1D4F42');
    s += vine(250, 170, 220, 95, '#3FA07F');
    s += vine(900, 170, 260, 97, '#3FA07F');
    s += `<g transform="translate(240 640)"><path d="M0 -10 q-14 -26 0 -46 q14 20 0 46z" fill="#FF9E6D"/><circle cy="-24" r="34" fill="url(#g-glowwarm)" opacity=".7"/></g>`;
    s += `<g transform="translate(1400 620)"><path d="M0 -10 q-14 -26 0 -46 q14 20 0 46z" fill="#FF9E6D"/><circle cy="-24" r="34" fill="url(#g-glowwarm)" opacity=".7"/></g>`;
    s += statue(150, 790, 0.85);
    s += statue(1330, 800, 0.85);
    s += use('fl-five', 160, 880, 0.85, 0, '#FFB99A');
    s += use('fl-five', 1300, 890, 0.85, 0, '#F7A9A0');
    s += plant(10, 1030, 1.9, 101, { colors: GREENS_DARK, n: 7, spread: 65 });
    s += plant(1490, 1030, 1.9, 103, { colors: GREENS_DARK, n: 7, spread: 65 });
    s += `<g class="sparkle-float">${use('star4', 780, 330, 0.45, 0, '#FFF6EE')}${use('star4', 1010, 260, 0.4, 0, '#FFF1D6')}</g>`;
    return wrapW(s);
  }

  function sceneTreasureW() {
    const r = U.rng(5150);
    let s = `<rect width="1500" height="1000" fill="url(#g-dusk)"/>`;
    s += sun(1210, 220, 104);
    s += cloud(300, 190, 1.0, 71) + cloud(760, 140, 0.75, 73);
    for (let i = 0; i < 30; i++) {
      s += `<circle cx="${U.rand(r, 40, 1460)}" cy="${U.rand(r, 60, 520)}" r="${U.rand(r, 1.6, 3.2)}" fill="#FFF6EE" opacity="${U.rand(r, 0.3, 0.8)}"/>`;
    }
    s += `<g opacity=".9">
      <path d="M110 430 C200 392 300 412 336 468 C318 512 246 538 176 520 C126 508 102 478 110 430Z" fill="#6FD3AE"/>
      <path d="M110 450 C166 486 250 504 336 478 L318 540 C250 566 180 548 136 506Z" fill="#3FA07F"/>
      <path d="M1180 320 C1250 292 1330 308 1358 356 C1342 392 1282 410 1230 396 C1194 386 1178 352 1180 320Z" fill="#8FE0BE"/>
      ${plant(190, 430, 0.7, 75, { colors: GREENS_DARK, n: 5 })}
      ${plant(1266, 322, 0.62, 77, { colors: GREENS_DARK, n: 5 })}
    </g>`;
    // 꽃나무
    s += `<g>
      <path d="M760 800 L760 330" stroke="#B9805A" stroke-width="78" stroke-linecap="round"/>
      <path d="M760 560 C690 500 620 480 540 470 M760 510 C830 450 910 430 990 440" stroke="#B9805A" stroke-width="40" fill="none" stroke-linecap="round"/>
    </g>`;
    for (let i = 0; i < 10; i++) {
      const cx = 760 + U.rand(r, -330, 330), cy = 340 + U.rand(r, -170, 120);
      s += plant(cx, cy + 40, U.rand(r, 1.3, 1.9), 600 + i * 9, { colors: ['#F7A9A0', '#FFB99A', '#FFD9C4'], types: ['lf-round', 'fl-five', 'lf-round'], n: 6, spread: 80 });
    }
    // 바닥
    s += `<path d="M-40 720 C220 660 460 720 700 685 C940 650 1180 710 1380 675 C1440 664 1500 672 1540 662 L1540 1040 L-40 1040Z" fill="#57B893"/>`;
    s += `<path d="M-40 820 C240 765 500 830 760 790 C1020 750 1240 810 1440 775 L1540 760 L1540 1040 L-40 1040Z" fill="#3FA07F"/>`;
    s += `<path d="M-40 940 C260 885 540 950 800 910 C1060 870 1280 930 1480 895 L1540 885 L1540 1040 L-40 1040Z" fill="#1D4F42"/>`;
    // 제단
    s += `<g transform="translate(760 860)">
      <ellipse cx="0" cy="96" rx="270" ry="40" fill="#0D2A23" opacity=".2"/>
      <path d="M-230 90 L230 90 L200 44 L-200 44Z" fill="#EAD7C6" stroke="#C9976F" stroke-width="5"/>
      <path d="M-200 44 L-200 8 L200 8 L200 44Z" fill="#D9BC9C"/>
      <path d="M-170 8 L170 8 L150 -16 L-150 -16Z" fill="#F3E2CE" stroke="#D0AE8B" stroke-width="4"/>
    </g>`;
    s += lizard(210, 470, 0.62, -14, '#FFB99A');
    s += chest(760, 800, 1.15);
    s += `<g class="foxiny-spot" transform="translate(880 720)"><ellipse cx="0" cy="34" rx="38" ry="11" fill="#0D2A23" opacity=".18"/></g>`;
    for (let i = 0; i < 16; i++) {
      s += `<g class="petal" style="animation-delay:${(r() * 6).toFixed(2)}s"><ellipse cx="${U.rand(r, 40, 1460)}" cy="${U.rand(r, 200, 760)}" rx="9" ry="5" fill="${U.pick(r, ['#FFB99A', '#FFD9C4', '#F7A9A0'])}" opacity=".8" transform="rotate(${U.rand(r, 0, 180)})"/></g>`;
    }
    s += plant(10, 1030, 2.0, 121, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(1490, 1030, 2.0, 123, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(90, 980, 1.4, 125, '#123A31');
    s += fern(1420, 990, 1.4, 127, '#123A31');
    s += use('fl-five', 400, 930, 0.9, 0, '#FFB99A');
    s += use('fl-five', 1150, 940, 0.9, 0, '#FFD9C4');
    return wrapW(s);
  }

  function sceneEndingW() {
    const r = U.rng(7714);
    let s = `<rect width="1500" height="1000" fill="url(#g-dusk)"/>`;
    s += `<ellipse cx="1080" cy="420" rx="520" ry="470" fill="url(#g-glowwarm)" opacity=".85"/>`;
    for (let i = 0; i < 50; i++) {
      s += `<circle cx="${U.rand(r, 30, 1470)}" cy="${U.rand(r, 50, 900)}" r="${U.rand(r, 1.5, 3.4)}" fill="#FFF6EE" opacity="${U.rand(r, 0.3, 0.85)}"/>`;
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 360;
      s += `<g transform="rotate(${a} 1080 400)" opacity=".18"><path d="M1080 400 L1052 -60 L1108 -60Z" fill="#FFF6EE" filter="url(#f-blur14)"/></g>`;
    }
    s += crystal(1080, 400, 1.35, true);
    for (let i = 0; i < 20; i++) {
      s += `<g class="petal" style="animation-delay:${(r() * 5).toFixed(2)}s"><ellipse cx="${U.rand(r, 60, 1440)}" cy="${U.rand(r, 150, 760)}" rx="10" ry="5" fill="${U.pick(r, ['#FFB99A', '#FFD9C4', '#F7A9A0', '#FFF6EE'])}" opacity=".85" transform="rotate(${U.rand(r, 0, 180)})"/></g>`;
    }
    s += `<path d="M-40 800 C220 740 460 810 720 775 C980 740 1220 800 1420 765 C1470 757 1510 762 1540 756 L1540 1040 L-40 1040Z" fill="#3FA07F"/>`;
    s += `<path d="M-40 900 C240 845 500 910 760 870 C1020 830 1260 890 1460 855 L1540 845 L1540 1040 L-40 1040Z" fill="#1D4F42"/>`;
    s += plant(20, 1030, 2.0, 131, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += plant(1480, 1030, 2.0, 133, { colors: GREENS_DARK, n: 8, spread: 70 });
    s += fern(120, 980, 1.4, 135, '#123A31');
    s += fern(1380, 980, 1.4, 137, '#123A31');
    return wrapW(s);
  }

  function scene(name, wide) {
    if (wide) {
      const map = { title: sceneTitleW, map: sceneMapW, forest: sceneForestW, river: sceneRiverW, temple: sceneTempleW, treasure: sceneTreasureW, ending: sceneEndingW };
      return (map[name] || sceneTitleW)();
    }
    const map = { title: sceneTitle, map: sceneMap, forest: sceneForest, river: sceneRiver, temple: sceneTemple, treasure: sceneTreasure, ending: sceneEnding };
    return (map[name] || sceneTitle)();
  }

  HD.art = {
    P,
    GREENS,
    GREENS_DARK,
    scene,
    defs,
    sceneTitle,
    sceneMap,
    sceneForest,
    sceneRiver,
    sceneTemple,
    sceneTreasure,
    sceneEnding,
    sceneTitleW,
    sceneMapW,
    sceneForestW,
    sceneRiverW,
    sceneTempleW,
    sceneTreasureW,
    lizard,
    snake,
    lightstick,
    crystal,
    chest,
    use,
    plant,
  };
})();
