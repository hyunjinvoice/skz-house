/* 리노의 고양이 카페 1025 — 캔버스 아트 (자체 드로잉, 외부 에셋 없음) */
window.Art = (function () {
  const C = {
    bg: '#F8F2FE', light: '#EFE3FB', mid: '#E3D0F8', accent: '#C8A2E8',
    deep: '#8A5CC0', deep2: '#6B3FA0', ink: '#3F2C57', ink2: '#6E5A8A',
    cream: '#FFFCF8', wall: '#FDF9FF', wall2: '#F3E8FD',
    wood: '#EBDCC9', wood2: '#DDC7AC', wood3: '#C7A78B',
    pink: '#F7C9E0', mint: '#BFE8D8', butter: '#FBE7B2', sky: '#DDEEFB'
  };
  const F = { r: (px) => `${px}px NanumRound`, b: (px) => `900 ${px}px NanumRound` };

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function shadow(ctx, x, y, rx, ry, a) {
    ctx.save(); ctx.globalAlpha = a == null ? 0.16 : a;
    ctx.fillStyle = '#5E3F8A'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.32);
    ctx.bezierCurveTo(x, y - s * 0.1, x - s * 0.55, y - s * 0.15, x - s * 0.55, y + s * 0.17);
    ctx.bezierCurveTo(x - s * 0.55, y + s * 0.46, x - s * 0.15, y + s * 0.62, x, y + s * 0.82);
    ctx.bezierCurveTo(x + s * 0.15, y + s * 0.62, x + s * 0.55, y + s * 0.46, x + s * 0.55, y + s * 0.17);
    ctx.bezierCurveTo(x + s * 0.55, y - s * 0.15, x, y - s * 0.1, x, y + s * 0.32);
    ctx.closePath();
  }
  function starPath(ctx, cx, cy, R, r, n) {
    n = n || 5; ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / n;
      const rad = i % 2 ? r : R;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function paw(ctx, x, y, s, color) {
    ctx.save(); ctx.fillStyle = color || 'rgba(200,162,232,.5)'; ctx.translate(x, y); ctx.scale(s / 20, s / 20);
    ctx.beginPath(); ctx.ellipse(0, 4, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    [[-6.5, -4], [-2.2, -7.2], [2.2, -7.2], [6.5, -4]].forEach(p => { ctx.beginPath(); ctx.ellipse(p[0], p[1], 2.4, 3, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function shine(ctx, x, y, s, color) {
    ctx.save(); ctx.strokeStyle = color || 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); ctx.stroke(); ctx.restore();
  }

  /* ================= ICONS (40x40 design space) ================= */
  function icon(ctx, id, cx, cy, size, opt) {
    opt = opt || {};
    const k = size / 40;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    switch (id) {
      case 'cushion': {
        rr(ctx, -17, -13, 34, 27, 10); ctx.fillStyle = '#DCC6F6'; ctx.fill();
        ctx.strokeStyle = '#B991E4'; ctx.lineWidth = 2; ctx.stroke();
        circle(ctx, 0, 0, 3.4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#B79BE0'; ctx.lineWidth = 1.5; ctx.stroke();
        break;
      }
      case 'ball': {
        circle(ctx, 0, 0, 14); ctx.fillStyle = '#F7B8D4'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 14, -0.4, Math.PI * 0.6); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        starPath(ctx, 0, 0, 6, 2.6); ctx.fillStyle = '#fff'; ctx.fill();
        break;
      }
      case 'star': {
        starPath(ctx, 0, 1, 16, 7); ctx.fillStyle = '#FBE7B2'; ctx.fill();
        ctx.strokeStyle = '#DDB94F'; ctx.lineWidth = 2; ctx.stroke();
        break;
      }
      case 'sun': {
        circle(ctx, 0, 0, 9); ctx.fillStyle = '#FBD982'; ctx.fill();
        ctx.strokeStyle = '#DFAE3E'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.stroke(); }
        break;
      }
      case 'fish': {
        ctx.fillStyle = '#9FD3EC';
        ctx.beginPath(); ctx.ellipse(-2, 0, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(19, -7); ctx.lineTo(19, 7); ctx.closePath(); ctx.fill();
        circle(ctx, -6, -2, 1.8); ctx.fillStyle = '#4C6C8C'; ctx.fill();
        break;
      }
      case 'tuna': {
        ctx.fillStyle = '#B9C7D6'; rr(ctx, -13, -14, 26, 28, 6); ctx.fill();
        ctx.fillStyle = '#E7EEF5'; rr(ctx, -13, -14, 26, 6, 3); ctx.fill();
        ctx.strokeStyle = '#7E8FA3'; ctx.lineWidth = 1.8; rr(ctx, -13, -14, 26, 28, 6); ctx.stroke();
        circle(ctx, 0, 4, 7); ctx.fillStyle = '#F2B6CC'; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = F.b(6); ctx.textAlign = 'center'; ctx.fillText('CAT', 0, 6.5);
        break;
      }
      case 'salmon': {
        ctx.fillStyle = '#F6A98C';
        ctx.beginPath(); ctx.moveTo(-14, 8); ctx.quadraticCurveTo(-4, -16, 14, -8); ctx.quadraticCurveTo(10, 10, -14, 8); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#DC8163'; ctx.lineWidth = 1.8;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 7, -4 - i * 2); ctx.lineTo(-8 + i * 7, 6 - i); ctx.stroke(); }
        break;
      }
      case 'catnip': {
        ctx.fillStyle = '#fff'; rr(ctx, -12, -6, 24, 18, 7); ctx.fill();
        ctx.strokeStyle = '#B79BE0'; ctx.lineWidth = 1.8; rr(ctx, -12, -6, 24, 18, 7); ctx.stroke();
        ctx.fillStyle = '#BFE8D8'; ctx.beginPath(); ctx.ellipse(0, -6, 8, 4, 0, 0, Math.PI); ctx.fill();
        ctx.strokeStyle = '#8FCBB4'; ctx.lineWidth = 1.6;
        [[-4, -13], [0, -16], [4, -13]].forEach((p) => { ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(p[0] * 0.6, p[1] + 2, p[0], p[1]); ctx.stroke(); });
        break;
      }
      case 'milk': {
        ctx.fillStyle = '#fff'; rr(ctx, -9, -8, 18, 24, 6); ctx.fill();
        ctx.strokeStyle = '#9FC9E8'; ctx.lineWidth = 1.8; rr(ctx, -9, -8, 18, 24, 6); ctx.stroke();
        ctx.fillStyle = '#A9D3F0'; rr(ctx, -6, -17, 12, 10, 3); ctx.fill();
        ctx.fillStyle = '#6B3FA0'; ctx.font = F.b(7); ctx.textAlign = 'center'; ctx.fillText('MILK', 0, 8);
        break;
      }
      case 'churu': {
        ctx.save(); ctx.rotate(-0.5);
        ctx.fillStyle = '#F3C1D4'; rr(ctx, -6, -14, 12, 28, 5); ctx.fill();
        ctx.strokeStyle = '#D08AA7'; ctx.lineWidth = 1.4; rr(ctx, -6, -14, 12, 28, 5); ctx.stroke();
        ctx.fillStyle = '#E36D7E'; rr(ctx, -4, -18, 8, 5, 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'pet': {
        ctx.fillStyle = '#F7D6C2';
        ctx.beginPath(); ctx.ellipse(0, 4, 11, 12, 0, 0, Math.PI * 2); ctx.fill();
        [[-11, -10], [-4, -14], [4, -14], [11, -10]].forEach(p => { ctx.beginPath(); ctx.ellipse(p[0], p[1], 3, 5, 0, 0, Math.PI * 2); ctx.fill(); });
        ctx.strokeStyle = '#D9A68C'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 3, 6, 0.2, Math.PI - 0.2); ctx.stroke();
        heartPath(ctx, 10, 8, 9); ctx.fillStyle = '#F08CB6'; ctx.fill();
        break;
      }
      case 'yarn': {
        /* 코랄 실타래 — 라일락 배경에서도 확 띄는 색 + 진한 외곽선 */
        circle(ctx, 0, 0, 13); ctx.fillStyle = '#FF6B4A'; ctx.fill();
        ctx.strokeStyle = '#5A2A12'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(-2, 0, 9, -1.1, 2.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(2, 2, 7, 1.4, 4.6); ctx.stroke();
        break;
      }
      case 'feather': {
        ctx.strokeStyle = '#B08E6E'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(8, -10); ctx.stroke();
        ctx.fillStyle = '#F7B8D4';
        ctx.beginPath(); ctx.ellipse(9, -11, 7, 4, -0.7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'mouse': {
        ctx.fillStyle = '#B3A7CF'; ctx.beginPath(); ctx.ellipse(0, 3, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
        circle(ctx, -7, -5, 4); ctx.fill(); circle(ctx, 5, -6, 3.4); ctx.fill();
        ctx.strokeStyle = '#B3A7CF'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(11, 4); ctx.quadraticCurveTo(18, 8, 15, 13); ctx.stroke();
        circle(ctx, -3, 2, 1.5); ctx.fillStyle = '#3F2C57'; ctx.fill();
        break;
      }
      case 'duck': {
        ctx.fillStyle = '#FBD982'; circle(ctx, 0, 2, 11); ctx.fill();
        circle(ctx, 6, -8, 7); ctx.fill();
        ctx.fillStyle = '#F09A4C'; ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(19, -5); ctx.lineTo(12, -3); ctx.fill();
        circle(ctx, 8, -10, 1.4); ctx.fillStyle = '#3F2C57'; ctx.fill();
        break;
      }
      case 'cup': {
        ctx.fillStyle = '#fff'; rr(ctx, -10, -8, 20, 18, 6); ctx.fill();
        ctx.strokeStyle = '#9FC9E8'; ctx.lineWidth = 2; rr(ctx, -10, -8, 20, 18, 6); ctx.stroke();
        ctx.beginPath(); ctx.arc(12, 0, 5, -1.2, 1.2); ctx.stroke();
        break;
      }
      case 'clock': {
        circle(ctx, 0, 0, 15); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.accent; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.strokeStyle = C.deep; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -5); ctx.moveTo(0, 0); ctx.lineTo(5, 6); ctx.stroke();
        break;
      }
      case 'cake': {
        ctx.fillStyle = '#FFF6EC'; rr(ctx, -14, -2, 28, 14, 4); ctx.fill();
        ctx.fillStyle = '#F7C9E0'; rr(ctx, -14, -2, 28, 5, 2); ctx.fill();
        ctx.fillStyle = '#F6A24E'; ctx.beginPath(); ctx.ellipse(0, -8, 2.6, 5, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      default: {
        circle(ctx, 0, 0, 12); ctx.fillStyle = C.mid; ctx.fill();
      }
    }
    ctx.restore();
  }

  /* ================= CAT ================= */
  function catEyes(ctx, look, t, closing) {
    const blink = (Math.sin((t || 0) * 1.7 + (look.seed || 0)) > 0.985) || closing;
    ctx.strokeStyle = C.ink; ctx.fillStyle = C.ink; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    if (blink) {
      ctx.beginPath(); ctx.arc(-8, -68, 3.4, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -68, 3.4, 0.15, Math.PI - 0.15); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(-8, -68, 3.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -68, 3.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; circle(ctx, -9.2, -69.6, 1.4); ctx.fill(); circle(ctx, 6.8, -69.6, 1.4); ctx.fill();
      ctx.fillStyle = C.ink;
    }
  }
  function drawCat(ctx, type, x, y, s, t, opt) {
    opt = opt || {};
    const L = type.look; const bob = Math.sin((t || 0) * 2.1 + ((type.id || 'cat').length)) * 1.6 * (opt.still ? 0 : 1);
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
    if (opt.shadow !== false) shadow(ctx, 0, 4, 32, 8, 0.18);
    // tail
    ctx.strokeStyle = L.fur2; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -12); ctx.bezierCurveTo(-42, -16, -44, -48, -30, -54); ctx.stroke();
    if (L.pattern === 'cheese' || L.pattern === 'mackerel') {
      ctx.strokeStyle = L.fur2; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-38, -34); ctx.lineTo(-31, -34); ctx.moveTo(-39, -44); ctx.lineTo(-32, -44); ctx.stroke();
    }
    // body
    const bodyG = ctx.createLinearGradient(0, -52, 0, 0);
    bodyG.addColorStop(0, L.fur); bodyG.addColorStop(1, L.fur2);
    ctx.fillStyle = bodyG;
    ctx.beginPath(); ctx.moveTo(-22, -2); ctx.bezierCurveTo(-24, -36, -16, -50, 0, -50);
    ctx.bezierCurveTo(16, -50, 24, -36, 22, -2); ctx.quadraticCurveTo(0, 4, -22, -2); ctx.closePath(); ctx.fill();
    // belly
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0, -22, 11, 16, 0, 0, Math.PI * 2); ctx.fill();
    // paws
    ctx.fillStyle = L.fur; ctx.beginPath(); ctx.ellipse(-11, -2, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -2, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    // body stripes
    if (L.pattern === 'mackerel') {
      ctx.strokeStyle = 'rgba(90,80,110,.35)'; ctx.lineWidth = 3;
      [-38, -29, -20].forEach((yy, i) => { ctx.beginPath(); ctx.moveTo(-25 + i, yy); ctx.quadraticCurveTo(-18, yy - 2, -11, yy); ctx.stroke(); });
    } else if (L.pattern === 'cheese') {
      ctx.strokeStyle = 'rgba(214,150,86,.45)'; ctx.lineWidth = 3;
      [-40, -31].forEach((yy, i) => { ctx.beginPath(); ctx.moveTo(14 - i, yy); ctx.quadraticCurveTo(20, yy - 2, 25, yy); ctx.stroke(); });
    }
    if (L.pattern === 'calico') {
      ctx.fillStyle = '#EFC48B'; ctx.beginPath(); ctx.ellipse(14, -34, 11, 13, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8E86A8'; ctx.beginPath(); ctx.ellipse(-14, -18, 8, 9, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    // ears
    ctx.fillStyle = L.fur;
    ctx.beginPath(); ctx.moveTo(-21, -82); ctx.lineTo(-13, -104); ctx.lineTo(-4, -88); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(21, -82); ctx.lineTo(13, -104); ctx.lineTo(4, -88); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F5BCCB';
    ctx.beginPath(); ctx.moveTo(-18, -85); ctx.lineTo(-14, -97); ctx.lineTo(-9, -87); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -85); ctx.lineTo(14, -97); ctx.lineTo(9, -87); ctx.closePath(); ctx.fill();
    // head
    ctx.fillStyle = L.fur; circle(ctx, 0, -68, 24); ctx.fill();
    if (L.pattern === 'cheese' || L.pattern === 'mackerel') {
      ctx.strokeStyle = L.pattern === 'cheese' ? 'rgba(214,150,86,.6)' : 'rgba(90,80,110,.45)'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-6, -90); ctx.lineTo(-4, -83); ctx.moveTo(2, -91); ctx.lineTo(3, -84); ctx.moveTo(10, -89); ctx.lineTo(9, -82); ctx.stroke();
    }
    if (L.pattern === 'calico') {
      ctx.fillStyle = '#EFC48B'; ctx.beginPath(); ctx.moveTo(0, -92); ctx.bezierCurveTo(12, -92, 20, -80, 18, -70); ctx.bezierCurveTo(8, -76, 2, -84, 0, -92); ctx.fill();
      ctx.fillStyle = '#8E86A8'; ctx.beginPath(); ctx.moveTo(-2, -92); ctx.bezierCurveTo(-14, -90, -20, -80, -19, -72); ctx.bezierCurveTo(-10, -78, -4, -84, -2, -92); ctx.fill();
    }
    // cheeks & muzzle
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.beginPath(); ctx.ellipse(-6, -60, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -60, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    catEyes(ctx, L, t, opt.closing);
    // nose
    ctx.fillStyle = L.nose; ctx.beginPath(); ctx.moveTo(0, -63); ctx.lineTo(-3.4, -66.5); ctx.lineTo(3.4, -66.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, -63); ctx.lineTo(0, -60.5); ctx.moveTo(0, -60.5); ctx.quadraticCurveTo(-3.6, -57.4, -5.6, -59.6); ctx.moveTo(0, -60.5); ctx.quadraticCurveTo(3.6, -57.4, 5.6, -59.6); ctx.stroke();
    // whiskers
    ctx.strokeStyle = 'rgba(63,44,87,.45)'; ctx.lineWidth = 1.2;
    [[-11, -62], [-12, -58], [-11, -54]].forEach((p, i) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(-30, -64 + i * 4.5); ctx.stroke(); });
    [[11, -62], [12, -58], [11, -54]].forEach((p, i) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(30, -64 + i * 4.5); ctx.stroke(); });
    // blush
    ctx.fillStyle = 'rgba(240,140,182,.3)'; ctx.beginPath(); ctx.ellipse(-14, -58, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -58, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    // accessories
    const A = L.acc;
    if (A === 'ribbon') {
      ctx.fillStyle = L.accColor; ctx.beginPath(); ctx.moveTo(-16, -43); ctx.lineTo(-26, -50); ctx.lineTo(-26, -36); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-16, -43); ctx.lineTo(-6, -50); ctx.lineTo(-6, -36); ctx.closePath(); ctx.fill();
      circle(ctx, -16, -43, 3.4); ctx.fillStyle = '#fff'; ctx.fill();
    } else if (A === 'bib') {
      ctx.fillStyle = L.accColor; ctx.beginPath(); ctx.moveTo(-14, -44); ctx.quadraticCurveTo(0, -30, 14, -44); ctx.quadraticCurveTo(0, -36, -14, -44); ctx.fill();
    } else if (A === 'bell') {
      ctx.strokeStyle = L.accColor; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-16, -43); ctx.quadraticCurveTo(0, -36, 16, -43); ctx.stroke();
      circle(ctx, 0, -38.5, 4); ctx.fillStyle = '#FCD86E'; ctx.fill(); ctx.strokeStyle = '#DBAE35'; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (A === 'heart') {
      heartPath(ctx, 16, -90, 13); ctx.fillStyle = L.accColor; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (A === 'scarf') {
      ctx.fillStyle = L.accColor; rr(ctx, -18, -48, 36, 9, 5); ctx.fill();
      ctx.beginPath(); ctx.moveTo(9, -42); ctx.lineTo(15, -28); ctx.lineTo(8, -26); ctx.lineTo(4, -40); ctx.closePath(); ctx.fill();
    }
    if (opt.mood === 'happy') {
      ctx.fillStyle = '#F08CB6'; heartPath(ctx, 30, -98, 14); ctx.fill();
      heartPath(ctx, -32, -106, 9); ctx.fill();
    }
    ctx.restore();
  }

  function drawCatHead(ctx, type, cx, cy, size, t) {
    const L = type.look, s = size / 100;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.fillStyle = L.fur;
    ctx.beginPath(); ctx.moveTo(-30, -8); ctx.lineTo(-19, -40); ctx.lineTo(-6, -18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(19, -40); ctx.lineTo(6, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F5BCCB';
    ctx.beginPath(); ctx.moveTo(-25, -12); ctx.lineTo(-19, -32); ctx.lineTo(-12, -16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(25, -12); ctx.lineTo(19, -32); ctx.lineTo(12, -16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = L.fur; circle(ctx, 0, 6, 33); ctx.fill();
    if (L.pattern === 'cheese' || L.pattern === 'mackerel') {
      ctx.strokeStyle = L.pattern === 'cheese' ? 'rgba(214,150,86,.6)' : 'rgba(90,80,110,.45)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(-5, -8); ctx.moveTo(3, -20); ctx.lineTo(4, -9); ctx.moveTo(13, -16); ctx.lineTo(12, -7); ctx.stroke();
    }
    if (L.pattern === 'calico') {
      ctx.fillStyle = '#EFC48B'; ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(16, -24, 26, -8, 24, 4); ctx.bezierCurveTo(12, -4, 4, -14, 0, -24); ctx.fill();
      ctx.fillStyle = '#8E86A8'; ctx.beginPath(); ctx.moveTo(-2, -24); ctx.bezierCurveTo(-18, -22, -26, -8, -25, 2); ctx.bezierCurveTo(-13, -6, -5, -14, -2, -24); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.beginPath(); ctx.ellipse(-8, 14, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, 14, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.ellipse(-11, 4, 4.4, 5.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, 4, 4.4, 5.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; circle(ctx, -12.6, 2, 1.8); ctx.fill(); circle(ctx, 9.4, 2, 1.8); ctx.fill();
    ctx.fillStyle = L.nose; ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-4.6, 9.6); ctx.lineTo(4.6, 9.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 17.5); ctx.moveTo(0, 17.5); ctx.quadraticCurveTo(-4.8, 22, -7.4, 18.8); ctx.moveTo(0, 17.5); ctx.quadraticCurveTo(4.8, 22, 7.4, 18.8); ctx.stroke();
    ctx.strokeStyle = 'rgba(63,44,87,.42)'; ctx.lineWidth = 1.4;
    [[-15, 12], [-16, 17], [-15, 22]].forEach((p, i) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(-38, 10 + i * 5); ctx.stroke(); });
    [[15, 12], [16, 17], [15, 22]].forEach((p, i) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(38, 10 + i * 5); ctx.stroke(); });
    ctx.fillStyle = 'rgba(240,140,182,.32)'; ctx.beginPath(); ctx.ellipse(-19, 18, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(19, 18, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (L.acc === 'ribbon') {
      ctx.fillStyle = L.accColor; ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(38, -36); ctx.lineTo(38, -16); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(22, -26); ctx.lineTo(8, -36); ctx.lineTo(8, -16); ctx.closePath(); ctx.fill();
    } else if (L.acc === 'heart') {
      heartPath(ctx, 26, -30, 16); ctx.fillStyle = L.accColor; ctx.fill();
    } else if (L.acc === 'bell') {
      ctx.strokeStyle = L.accColor; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-26, 34); ctx.quadraticCurveTo(0, 44, 26, 34); ctx.stroke();
    } else if (L.acc === 'scarf') {
      ctx.fillStyle = L.accColor; rr(ctx, -30, 34, 60, 12, 6); ctx.fill();
    }
    ctx.restore();
  }

  /* ================= RINO ================= */
  function drawRino(ctx, x, y, s, t, opt) {
    opt = opt || {};
    const walk = opt.walk || 0;
    const bob = walk ? Math.abs(Math.sin(walk * 9)) * 3 : Math.sin((t || 0) * 1.6) * 1.2;
    ctx.save(); ctx.translate(x, y - bob); ctx.scale(s, s);
    if (opt.shadow !== false) shadow(ctx, 0, 5 + bob, 26, 7, 0.2);
    // legs
    const sw = walk ? Math.sin(walk * 9) * 5 : 0;
    ctx.fillStyle = '#4C3D63';
    ctx.beginPath(); ctx.ellipse(-8 + sw, -4, 6.5, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8 - sw, -4, 6.5, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-8 + sw, 5, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8 - sw, 5, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
    // body (apron)
    const g = ctx.createLinearGradient(0, -60, 0, -6); g.addColorStop(0, '#EBD9FB'); g.addColorStop(1, '#C9A9ED');
    ctx.fillStyle = g;
    rr(ctx, -17, -58, 34, 52, 14); ctx.fill();
    ctx.fillStyle = '#FFF6E9'; rr(ctx, -13, -52, 26, 30, 10); ctx.fill();
    ctx.strokeStyle = '#B79BE0'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-15, -44); ctx.lineTo(-19, -30); ctx.moveTo(15, -44); ctx.lineTo(19, -30); ctx.stroke();
    ctx.fillStyle = '#fff'; rr(ctx, -9, -46, 18, 11, 4); ctx.fill();
    ctx.fillStyle = C.deep; ctx.font = F.b(6.5); ctx.textAlign = 'center'; ctx.fillText('1025', 0, -38);
    // arms
    ctx.strokeStyle = '#E3CBB4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -52); ctx.quadraticCurveTo(-26, -44, -22, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -52); ctx.quadraticCurveTo(27, -46, 25, -36); ctx.stroke();
    // tray
    ctx.fillStyle = '#C9A98D'; ctx.beginPath(); ctx.ellipse(26, -33, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; rr(ctx, 20, -45, 11, 12, 4); ctx.fill();
    ctx.strokeStyle = '#B79BE0'; ctx.lineWidth = 1.4; rr(ctx, 20, -45, 11, 12, 4); ctx.stroke();
    // head
    ctx.fillStyle = '#F8DCC6'; circle(ctx, 0, -72, 17); ctx.fill();
    ctx.fillStyle = '#2E2438';
    ctx.beginPath(); ctx.arc(0, -76, 18, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, -80); ctx.quadraticCurveTo(-12, -72, -3, -75); ctx.quadraticCurveTo(-9, -82, -18, -80); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, -80); ctx.quadraticCurveTo(12, -72, 3, -75); ctx.quadraticCurveTo(9, -82, 18, -80); ctx.fill();
    // cat headband
    ctx.fillStyle = '#C8A2E8';
    ctx.beginPath(); ctx.moveTo(-15, -80); ctx.lineTo(-18, -95); ctx.lineTo(-7, -86); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(15, -80); ctx.lineTo(18, -95); ctx.lineTo(7, -86); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F5BCCB';
    ctx.beginPath(); ctx.moveTo(-14, -83); ctx.lineTo(-16, -91); ctx.lineTo(-10, -86); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(14, -83); ctx.lineTo(16, -91); ctx.lineTo(10, -86); ctx.closePath(); ctx.fill();
    // eyes
    ctx.fillStyle = '#3A2A46';
    ctx.beginPath(); ctx.ellipse(-6, -68, 2.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -68, 2.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#B4626F'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, -62, 4.6, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = 'rgba(240,140,182,.34)'; ctx.beginPath(); ctx.ellipse(-10, -62, 3.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -62, 3.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    if (opt.wave) {
      ctx.strokeStyle = '#E3CBB4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(18, -52); ctx.quadraticCurveTo(30, -58, 30, -68); ctx.stroke();
    }
    ctx.restore();
  }

  /* ================= ROOM (1000 × 900) ================= */
  /* 카페 바깥 여백 — 카페를 한 장의 그림처럼 감싸는 라일락 배경 + 부드러운 그림자 */
  function roomShell(ctx, x0, y0, x1, y1, t) {
    const bg = ctx.createLinearGradient(0, y0, 0, y1);
    bg.addColorStop(0, '#FBF5FF'); bg.addColorStop(0.6, '#F3E7FD'); bg.addColorStop(1, '#EDDCFB');
    ctx.fillStyle = bg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const RW = DATA.WORLD.w, RH = DATA.WORLD.h;
    if (x0 < 0 || y0 < 0 || x1 > RW || y1 > RH) {
      ctx.save();
      for (let i = 9; i >= 1; i--) {
        ctx.strokeStyle = 'rgba(122,79,168,' + (0.055 - i * 0.004).toFixed(3) + ')';
        ctx.lineWidth = 16;
        rr(ctx, -i * 5, -i * 5, RW + i * 10, RH + i * 10, 16 + i * 4);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawWindow(ctx, x, y, w, h, t) {
    ctx.fillStyle = '#fff'; rr(ctx, x - 10, y - 12, w + 20, h + 24, 14); ctx.fill();
    ctx.strokeStyle = '#E2CDF6'; ctx.lineWidth = 4; rr(ctx, x - 10, y - 12, w + 20, h + 24, 14); ctx.stroke();
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#CBE6FB'); sky.addColorStop(1, '#EDF7FF');
    ctx.fillStyle = sky; rr(ctx, x, y, w, h, 8); ctx.fill();
    ctx.fillStyle = '#FFE9A8'; circle(ctx, x + w - 34, y + 42, 22); ctx.fill();
    ctx.globalAlpha = 0.45; circle(ctx, x + w - 34, y + 42, 32); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    [[x + 34, y + 74, 17], [x + 52, y + 68, 13], [x + 70, y + 76, 14]].forEach(c => { circle(ctx, c[0], c[1], c[2]); ctx.fill(); });
    [[x + 60, y + 160, 13], [x + 80, y + 152, 16], [x + 100, y + 162, 12]].forEach(c => { circle(ctx, c[0], c[1], c[2]); ctx.fill(); });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.55); ctx.lineTo(x + w, y + h * 0.55); ctx.stroke();
    ctx.fillStyle = '#E7D3F8';
    ctx.beginPath(); ctx.moveTo(x - 16, y - 18); ctx.quadraticCurveTo(x + 6, y + 50, x - 2, y + h - 8); ctx.lineTo(x - 26, y + h - 14); ctx.lineTo(x - 26, y - 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w + 16, y - 18); ctx.quadraticCurveTo(x + w - 6, y + 50, x + w + 2, y + h - 8); ctx.lineTo(x + w + 26, y + h - 14); ctx.lineTo(x + w + 26, y - 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#F6E7D6'; rr(ctx, x - 18, y + h + 8, w + 36, 14, 6); ctx.fill();
    // 화분
    ctx.save(); ctx.translate(x + w - 24, y + h + 10);
    ctx.fillStyle = '#EBC7A9'; rr(ctx, -14, -8, 28, 24, 6); ctx.fill();
    ctx.fillStyle = '#A9DECB';
    [[-8, -20, 10, 5], [8, -26, 11, 5], [0, -34, 9, 4.5]].forEach(p => { ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], p[3], -0.3, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }

  function roomBack(ctx, W, H, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FEFBFF'); g.addColorStop(0.45, '#F5EAFD'); g.addColorStop(1, '#EFE0FB');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 380);
    // 벽지
    ctx.save(); ctx.globalAlpha = 0.55;
    for (let y = 44; y < 330; y += 52) for (let x = 30; x < W; x += 58) {
      if (((x / 58 | 0) + (y / 52 | 0)) % 4 === 0) paw(ctx, x, y, 10, 'rgba(200,162,232,.22)');
      else { circle(ctx, x, y, 2.6); ctx.fillStyle = 'rgba(200,162,232,.24)'; ctx.fill(); }
    }
    ctx.restore();
    // 걸이 리본
    ctx.strokeStyle = '#DCC5F4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(W / 2, 78, W, 26); ctx.stroke();
    const cols = ['#C8A2E8', '#F7C9E0', '#FBE7B2', '#BFE8D8'];
    for (let i = 0; i < 13; i++) {
      const p = i / 12, x = p * W, y = 26 + Math.sin(Math.PI * p) * 44;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 22); ctx.closePath(); ctx.fill();
    }
    // 창문
    drawWindow(ctx, 530, 70, 180, 180, t);
    // 문
    const dx = 22, dy = 250, dw = 130, dh = 128;
    ctx.fillStyle = '#E7D3F8'; rr(ctx, dx - 8, dy - 8, dw + 16, dh + 14, 10); ctx.fill();
    ctx.fillStyle = '#FAF3EA'; rr(ctx, dx, dy, dw, dh, 6); ctx.fill();
    ctx.strokeStyle = '#D8BE9F'; ctx.lineWidth = 2.4; rr(ctx, dx + 8, dy + 8, dw - 16, dh - 16, 4); ctx.stroke();
    ctx.fillStyle = '#EBDCFB'; rr(ctx, dx + 16, dy + 16, dw - 32, dh * 0.42, 4); ctx.fill();
    ctx.save(); ctx.translate(dx + dw / 2, dy + 62);
    ctx.fillStyle = '#fff'; rr(ctx, -30, -15, 60, 30, 9); ctx.fill();
    ctx.strokeStyle = '#E4D2F3'; ctx.lineWidth = 2; rr(ctx, -30, -15, 60, 30, 9); ctx.stroke();
    ctx.fillStyle = C.deep2; ctx.font = F.b(14); ctx.textAlign = 'center'; ctx.fillText('OPEN', 0, 5);
    ctx.restore();
    ctx.fillStyle = '#DCC3AB'; rr(ctx, dx + dw / 2 - 22, dy + dh - 46, 44, 38, 8); ctx.fill();
    ctx.fillStyle = '#F6E7D6'; rr(ctx, dx + dw / 2 - 16, dy + dh - 41, 32, 28, 6); ctx.fill();
    paw(ctx, dx + dw / 2, dy + dh - 27, 13, 'rgba(200,162,232,.6)');
    circle(ctx, dx + dw - 20, dy + dh / 2 + 10, 4.5); ctx.fillStyle = '#C9A98D'; ctx.fill();
    // 소품 선반
    const sx = 178, sy = 120, sw = 190;
    ctx.fillStyle = '#C9A98D'; rr(ctx, sx, sy + 52, sw, 11, 4); ctx.fill();
    ctx.fillStyle = '#DCC3AB'; rr(ctx, sx + 6, sy + 30, sw - 12, 26, 3); ctx.fill();
    ctx.fillStyle = '#B99A7D'; ctx.fillRect(sx + 20, sy + 62, 9, 10); ctx.fillRect(sx + sw - 30, sy + 62, 9, 10);
    const props = ['pudding', 'dumbbell', 'lightstick'];
    ctx.save(); ctx.translate(sx + 40, sy + 48);
    ctx.fillStyle = '#F7E7C6'; ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(12, -16); ctx.lineTo(9, 9); ctx.lineTo(-9, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8B5E3C'; ctx.beginPath(); ctx.ellipse(0, -16, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; circle(ctx, 0, -16, 2.4); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(sx + 104, sy + 44);
    ctx.fillStyle = '#9E7BD5'; rr(ctx, -20, -3, 40, 7, 3.5); ctx.fill();
    ctx.fillStyle = '#7D52B8'; rr(ctx, -27, -11, 9, 22, 4); ctx.fill(); rr(ctx, 18, -11, 9, 22, 4); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(sx + 172, sy + 40); ctx.rotate(-0.16);
    ctx.fillStyle = '#F4EDE2'; rr(ctx, -5, -6, 10, 34, 5); ctx.fill();
    ctx.fillStyle = '#C8A2E8'; circle(ctx, 0, -16, 15); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; circle(ctx, 0, -16, 15); ctx.stroke();
    ctx.restore();
    // 메뉴판
    const mx = 226, my = 210, mw = 104, mh = 116;
    ctx.fillStyle = 'rgba(138,92,192,.14)'; rr(ctx, mx + 4, my + 5, mw, mh, 9); ctx.fill();
    ctx.fillStyle = '#FFFDF8'; rr(ctx, mx, my, mw, mh, 9); ctx.fill();
    ctx.strokeStyle = '#D9BE9D'; ctx.lineWidth = 3; rr(ctx, mx, my, mw, mh, 9); ctx.stroke();
    ctx.strokeStyle = '#C9A98D'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(mx + 20, my); ctx.lineTo(mx + 30, my - 16); ctx.moveTo(mx + mw - 20, my); ctx.lineTo(mx + mw - 30, my - 16); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.deep2; ctx.font = F.b(20); ctx.fillText('오늘의 메뉴', mx + mw / 2, my + 30);
    ctx.strokeStyle = '#E4D2F3'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx + 14, my + 40); ctx.lineTo(mx + mw - 14, my + 40); ctx.stroke();
    ctx.fillStyle = C.ink2; ctx.font = F.b(15);
    ['참치캔  2,500', '연어트릿  3,000', '캣닢티  3,500', '우유  2,000', '츄르  1,500'].forEach((l, i) => ctx.fillText(l, mx + mw / 2, my + 58 + i * 13));
    // 1025 포스터
    const px = 368, py = 74, pw = 150, ph = 170;
    ctx.fillStyle = 'rgba(138,92,192,.14)'; rr(ctx, px + 5, py + 6, pw, ph, 12); ctx.fill();
    ctx.fillStyle = '#fff'; rr(ctx, px, py, pw, ph, 12); ctx.fill();
    ctx.strokeStyle = '#E2CDF6'; ctx.lineWidth = 3.5; rr(ctx, px, py, pw, ph, 12); ctx.stroke();
    ctx.fillStyle = '#F8EFFF'; rr(ctx, px + 9, py + 9, pw - 18, ph - 18, 8); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.deep; ctx.font = F.b(17); ctx.fillText('HAPPY', px + pw / 2, py + 46);
    ctx.fillStyle = C.deep2; ctx.font = F.b(26); ctx.fillText('LEE KNOW', px + pw / 2, py + 80);
    ctx.fillStyle = '#9B6BCC'; ctx.font = F.b(17); ctx.fillText('DAY · 10.25', px + pw / 2, py + 108);
    paw(ctx, px + pw / 2 - 22, py + 134, 17, 'rgba(122,79,168,.5)');
    paw(ctx, px + pw / 2 + 20, py + 138, 13, 'rgba(122,79,168,.36)');
    // 시계 (문 위쪽 벽)
    ctx.save(); ctx.translate(100, 104);
    ctx.fillStyle = '#fff'; circle(ctx, 0, 0, 46); ctx.fill();
    ctx.strokeStyle = C.accent; ctx.lineWidth = 6; circle(ctx, 0, 0, 43); ctx.stroke();
    ctx.strokeStyle = '#E8D8FA'; ctx.lineWidth = 2; circle(ctx, 0, 0, 34); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, r1 = 32, r2 = i % 3 === 0 ? 24 : 28;
      ctx.strokeStyle = i % 3 === 0 ? C.deep : '#B79BE0'; ctx.lineWidth = i % 3 === 0 ? 3 : 1.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); ctx.stroke();
    }
    const hA = ((10 + 25 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mA = (25 / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = C.deep; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hA) * 19, Math.sin(hA) * 19); ctx.stroke();
    ctx.lineWidth = 3.2; ctx.strokeStyle = '#8F63CC';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mA) * 28, Math.sin(mA) * 28); ctx.stroke();
    circle(ctx, 0, 0, 3.4); ctx.fillStyle = C.accent; ctx.fill();
    ctx.fillStyle = C.deep; ctx.font = F.b(15); ctx.textAlign = 'center'; ctx.fillText('1025', 0, 64);
    ctx.restore();
    // 고양이 액자 (순이·둥이 — 창문 아래)
    const frames = [
      { x: 580, y: 268, look: { fur: '#F8DDB8', fur2: '#EFC48B', pattern: 'cheese', acc: 'none', accColor: '#fff', nose: '#E79FB0' }, name: '순이' },
      { x: 664, y: 268, look: { fur: '#FBE6C8', fur2: '#EBCFA1', pattern: 'cheese', acc: 'none', accColor: '#fff', nose: '#F0A878' }, name: '둥이' }
    ];
    frames.forEach((f, i) => {
      const w = 84, h = 100;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate((i - 1) * 0.03);
      ctx.fillStyle = 'rgba(138,92,192,.14)'; rr(ctx, -w / 2 + 3, 5, w, h, 8); ctx.fill();
      ctx.fillStyle = '#fff'; rr(ctx, -w / 2, 0, w, h, 8); ctx.fill();
      ctx.strokeStyle = '#DCC6F0'; ctx.lineWidth = 3.5; rr(ctx, -w / 2, 0, w, h, 8); ctx.stroke();
      ctx.fillStyle = '#FBF1FF'; rr(ctx, -w / 2 + 6, 6, w - 12, h - 30, 5); ctx.fill();
      drawCatHead(ctx, { look: f.look }, 0, 58, 58, i);
      ctx.fillStyle = C.deep2; ctx.font = F.b(17); ctx.textAlign = 'center'; ctx.fillText(f.name, 0, h - 8);
      ctx.restore();
    });
    // 바닥
    const fg = ctx.createLinearGradient(0, 380, 0, H);
    fg.addColorStop(0, '#F0DDC7'); fg.addColorStop(1, '#DCC0A0');
    ctx.fillStyle = fg; ctx.fillRect(0, 380, W, H - 380);
    ctx.strokeStyle = 'rgba(158,120,88,.2)'; ctx.lineWidth = 2;
    for (let y = 404; y < H; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let y = 404, row = 0; y < H; y += 44, row++) {
      for (let x = (row % 2) * 90; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 44); ctx.stroke(); }
    }
    // 러그 (가운데를 부드럽게 덮는 라일락 러그 — 자리 색이 잘 보이게 옅게)
    ctx.save(); ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#EFE2FB'; ctx.beginPath(); ctx.ellipse(420, 720, 272, 268, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#DCC6F2'; ctx.lineWidth = 3.5; ctx.setLineDash([12, 12]);
    ctx.beginPath(); ctx.ellipse(420, 720, 246, 242, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    // 문 앞 발판 + 발자국
    ctx.save(); ctx.globalAlpha = 0.7;
    rr(ctx, 22, 400, 128, 70, 20); ctx.fillStyle = '#FFF3E9'; ctx.fill();
    for (let i = 0; i < 3; i++) paw(ctx, 50 + i * 34, 436, 13, '#D9C4F3');
    ctx.restore();
    // 고양이 터널 + 밥그릇 + 장난감
    ctx.save();
    ctx.fillStyle = 'rgba(138,92,192,.12)'; ctx.beginPath(); ctx.ellipse(714, 372, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#D9C4F3'; ctx.beginPath(); ctx.arc(696, 352, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C8A2E8'; ctx.beginPath(); ctx.arc(696, 352, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7D52B8'; ctx.globalAlpha = .3; ctx.beginPath(); ctx.arc(696, 352, 11, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    [[636, 368], [664, 374]].forEach((p, i) => {
      ctx.fillStyle = i ? '#BFE8D8' : '#F7C9E0';
      ctx.beginPath(); ctx.ellipse(p[0], p[1], 16, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.ellipse(p[0], p[1] - 2, 10, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  /* ---- 자리 (바닥 표식 + 가구) ---- */
  function seatBase(ctx, seat, kind, t, active) {
    const col = kind.color;
    ctx.save();
    // 바닥 그림자
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#5E3F8A';
    ctx.beginPath(); ctx.ellipse(seat.x, seat.y + 12, 62, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    // 자리 색 원
    const rg = ctx.createLinearGradient(0, seat.y - 26, 0, seat.y + 30);
    rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(1, col);
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(seat.x, seat.y + 4, 56, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(seat.x, seat.y + 4, 56, 24, 0, 0, Math.PI * 2); ctx.stroke();
    // 종류별 소품
    if (kind.id === 'corner') {
      ctx.fillStyle = 'rgba(180,140,220,.5)'; ctx.beginPath(); ctx.ellipse(seat.x - 52, seat.y - 6, 12, 20, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(seat.x + 52, seat.y - 6, 12, 20, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (kind.id === 'center' || kind.id === 'counter') {
      ctx.fillStyle = '#EAD7C4'; ctx.beginPath(); ctx.ellipse(seat.x + 62, seat.y + 6, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C9A98D'; ctx.fillStyle = '#D3B391'; ctx.fillRect(seat.x + 58, seat.y + 8, 8, 16);
      ctx.fillStyle = '#fff'; rr(ctx, seat.x + 52, seat.y - 12, 18, 16, 5); ctx.fill();
      ctx.fillStyle = '#BFE8D8'; ctx.beginPath(); ctx.ellipse(seat.x + 61, seat.y - 13, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (kind.id === 'toy') {
      /* 장난감 자리 소품 — 코랄 실타래 + 노란 방울 (진한 외곽선) */
      circle(ctx, seat.x - 58, seat.y + 8, 10); ctx.fillStyle = '#FF6B4A'; ctx.fill();
      ctx.strokeStyle = '#5A2A12'; ctx.lineWidth = 2.6; circle(ctx, seat.x - 58, seat.y + 8, 10); ctx.stroke();
      circle(ctx, seat.x - 40, seat.y + 15, 8); ctx.fillStyle = '#FFC531'; ctx.fill();
      ctx.strokeStyle = '#5A2A12'; ctx.lineWidth = 2.4; circle(ctx, seat.x - 40, seat.y + 15, 8); ctx.stroke();
    } else if (kind.id === 'window') {
      ctx.fillStyle = '#FBE7B2'; circle(ctx, seat.x + 56, seat.y - 4, 10); ctx.fill();
      ctx.strokeStyle = '#E9BC55'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(seat.x + 56 + Math.cos(a) * 12, seat.y - 4 + Math.sin(a) * 12); ctx.lineTo(seat.x + 56 + Math.cos(a) * 17, seat.y - 4 + Math.sin(a) * 17); ctx.stroke(); }
    }
    // 아이콘 (바닥)
    icon(ctx, kind.icon, seat.x, seat.y + 6, 44);
    // 활성 링: 손님이 이 자리를 원할 때
    if (active) {
      const pulse = 0.55 + Math.sin((t || 0) * 6) * 0.3;
      ctx.globalAlpha = pulse; ctx.strokeStyle = '#7A4FA8'; ctx.lineWidth = 6; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.ellipse(seat.x, seat.y + 6, 66, 30, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      // 이름표
      const label = kind.short;
      ctx.font = F.b(22);
      const w = ctx.measureText(label).width + 34;
      ctx.fillStyle = '#7A4FA8'; rr(ctx, seat.x - w / 2, seat.y - 54, w, 34, 17); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, seat.x, seat.y - 29);
    }
    ctx.restore();
  }

  /* ---- 말풍선 (크고 또렷하게) ---- */
  function bubble(ctx, x, y, icons, opt) {
    opt = opt || {};
    const n = Math.max(1, icons.length);
    const size = opt.big ? 58 : 50;
    const bw = size * n + 34, bh = size + 26;
    const bx = x - bw / 2, by = y - bh;
    const pulse = 1 + Math.sin((opt.t || 0) * 3) * 0.02;
    ctx.save();
    ctx.translate(x, by + bh / 2); ctx.scale(pulse, pulse); ctx.translate(-x, -(by + bh / 2));
    ctx.fillStyle = opt.bad ? '#FFF0F5' : '#fff';
    ctx.shadowColor = 'rgba(94,63,152,.28)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
    rr(ctx, bx, by, bw, bh, 20); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = opt.bad ? '#F3B7CE' : (opt.hot ? '#8A5CC0' : '#DCC5F4');
    ctx.lineWidth = opt.hot ? 4 : 3;
    rr(ctx, bx, by, bw, bh, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 9, by + bh - 2); ctx.lineTo(x + 9, by + bh - 2); ctx.lineTo(x, by + bh + 13); ctx.closePath();
    ctx.fillStyle = opt.bad ? '#FFF0F5' : '#fff'; ctx.fill();
    icons.forEach((ic, i) => icon(ctx, ic, bx + 17 + size / 2 + i * size, by + 13 + size / 2, size));
    ctx.restore();
    // 남은 인내심 게이지
    if (opt.patience != null) {
      const p = Math.max(0, Math.min(1, opt.patience));
      const gw = bw - 16;
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      rr(ctx, bx + 8, by + bh + 6, gw, 9, 5); ctx.fill();
      ctx.fillStyle = p > 0.5 ? '#8CD3A8' : p > 0.25 ? '#F2C94C' : '#E86A8A';
      rr(ctx, bx + 8, by + bh + 6, Math.max(6, gw * p), 9, 5); ctx.fill();
      ctx.restore();
    }
    if (opt.label) {
      ctx.fillStyle = 'rgba(63,44,87,.92)'; ctx.font = F.b(22); ctx.textAlign = 'center';
      ctx.fillText(opt.label, x, by - 10);
    }
  }

  /* ---- 바닥에 굴러간 장난감 (코랄 + 노랑 · 굵은 외곽선 · 후광) ---- */
  function drawFloorToy(ctx, x, y, t) {
    const tt = t || 0;
    const bob = Math.sin(tt * 4) * 3;
    ctx.save();
    ctx.translate(x, y + bob);
    /* 후광 — 시선을 바로 끄는 코랄/노랑 링 */
    const pr = 40 + Math.sin(tt * 5) * 5;
    ctx.globalAlpha = 0.30 + Math.sin(tt * 5) * 0.10;
    ctx.fillStyle = '#FFB01F';
    ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#FF6B4A'; ctx.lineWidth = 3; ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.arc(0, 0, pr + 6, tt * 1.4, tt * 1.4 + Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    shadow(ctx, 0, 18, 24, 6, 0.22);
    /* 실타래 본체 */
    circle(ctx, 0, 0, 24); ctx.fillStyle = '#FF6B4A'; ctx.fill();
    ctx.strokeStyle = '#5A2A12'; ctx.lineWidth = 4; circle(ctx, 0, 0, 24); ctx.stroke();
    ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-2, 0, 16, -1.15, 2.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(3, 2, 11.5, 1.35, 4.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 7, -2.6, 0.6); ctx.stroke();
    /* 삐져나온 실 + 노란 방울 */
    ctx.strokeStyle = '#FF6B4A'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(15, 9); ctx.quadraticCurveTo(40, 16, 33, 33); ctx.stroke();
    ctx.strokeStyle = '#5A2A12'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(15, 9); ctx.quadraticCurveTo(40, 16, 33, 33); ctx.stroke();
    circle(ctx, 21, 12, 6.5); ctx.fillStyle = '#FFC531'; ctx.fill();
    ctx.strokeStyle = '#5A2A12'; ctx.lineWidth = 2.4; circle(ctx, 21, 12, 6.5); ctx.stroke();
    ctx.restore();
  }

  /* ---- 타이틀 그림 ---- */
  function titleArt(ctx, W, H, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFFBFF'); g.addColorStop(0.55, '#F3E7FD'); g.addColorStop(1, '#E7D5F8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 창
    ctx.save();
    ctx.fillStyle = '#FDF6FF';
    ctx.beginPath(); ctx.moveTo(90, 380); ctx.lineTo(90, 190); ctx.quadraticCurveTo(90, 90, 230, 90); ctx.quadraticCurveTo(370, 90, 370, 190); ctx.lineTo(370, 380); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#E4D2F3'; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = '#DCEFFB';
    ctx.beginPath(); ctx.moveTo(108, 372); ctx.lineTo(108, 192); ctx.quadraticCurveTo(108, 110, 230, 110); ctx.quadraticCurveTo(352, 110, 352, 192); ctx.lineTo(352, 372); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFE9A8'; circle(ctx, 305, 180, 28); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    [[170, 210, 17], [194, 202, 14], [218, 214, 15], [160, 300, 14], [184, 292, 17], [208, 302, 13]].forEach(c => { circle(ctx, c[0], c[1], c[2]); ctx.fill(); });
    ctx.restore();
    // 바닥
    const fg = ctx.createLinearGradient(0, 380, 0, H);
    fg.addColorStop(0, '#F2DFC9'); fg.addColorStop(1, '#E3C8AE');
    ctx.fillStyle = fg; ctx.fillRect(0, 380, W, H - 380);
    ctx.strokeStyle = 'rgba(158,120,88,.2)'; ctx.lineWidth = 2;
    for (let y = 406; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // 어닝
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = i % 2 ? '#E7D3F8' : '#FFF6FB';
      ctx.beginPath(); ctx.moveTo(370 + i * 44, 60); ctx.lineTo(414 + i * 44, 60); ctx.lineTo(400 + i * 44, 104); ctx.quadraticCurveTo(392 + i * 44, 118, 384 + i * 44, 104); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#D9C4F3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(364, 60); ctx.lineTo(W - 10, 60); ctx.stroke();
    ctx.fillStyle = '#fff'; rr(ctx, 610, 14, 300, 44, 15); ctx.fill();
    ctx.strokeStyle = '#DCC6F0'; ctx.lineWidth = 3; rr(ctx, 610, 14, 300, 44, 15); ctx.stroke();
    ctx.fillStyle = C.deep2; ctx.font = F.b(22); ctx.textAlign = 'center'; ctx.fillText('CAT CAFE · 1025', 760, 45);
    // 테이블 + 케이크
    ctx.fillStyle = '#EAD7C4'; ctx.beginPath(); ctx.ellipse(600, 400, 80, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C9A98D'; rr(ctx, 590, 406, 20, 34, 7); ctx.fill();
    ctx.fillStyle = '#fff'; rr(ctx, 552, 344, 96, 48, 11); ctx.fill();
    ctx.fillStyle = '#F7C9E0'; rr(ctx, 552, 344, 96, 18, 9); ctx.fill();
    ctx.fillStyle = '#FBE7B2'; for (let i = 0; i < 3; i++) { circle(ctx, 576 + i * 26, 349, 4.4); ctx.fill(); }
    ctx.strokeStyle = '#E08FAE'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(600, 320); ctx.lineTo(600, 340); ctx.stroke();
    ctx.fillStyle = '#F6A24E'; ctx.beginPath(); ctx.ellipse(600, 314, 3.4, 7, 0, 0, Math.PI * 2); ctx.fill();
    // 고양이 5
    const looks = DATA.CAT_TYPES;
    const spots = [180, 330, 480, 700, 840];
    spots.forEach((x, i) => {
      drawCat(ctx, looks[i], x, 452 + (i % 2) * 6, 1.04, t + i * 0.6, { mood: 'happy' });
      ctx.fillStyle = 'rgba(122,79,168,.8)'; ctx.font = F.b(19); ctx.textAlign = 'center';
      ctx.fillText(looks[i].name, x, 474 + (i % 2) * 6);
    });
    // 리노
    drawRino(ctx, 930, 458, 1.36, t, { wave: true });
    ctx.fillStyle = 'rgba(122,79,168,.85)'; ctx.font = F.b(20); ctx.textAlign = 'center';
    ctx.fillText('리노', 930, 480);
    // 발자국
    for (let i = 0; i < 4; i++) paw(ctx, 240 + i * 50, 424 + (i % 2) * 14, 14, 'rgba(200,162,232,.45)');
    [[110, 120], [560, 160], [880, 130], [420, 250]].forEach((p, i) => shine(ctx, p[0], p[1], 5 + (i % 2) * 3, 'rgba(255,255,255,.85)'));
  }


  /* ---- 앞쪽 소품 (깊이감) ---- */
  function roomFront(ctx, t) {
    // 카운터 카트 (아래 왼쪽)
    ctx.save();
    ctx.fillStyle = 'rgba(122,79,168,.14)';
    ctx.beginPath(); ctx.ellipse(150, 954, 138, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F3E3D5'; rr(ctx, 20, 918, 260, 44, 12); ctx.fill();
    ctx.strokeStyle = '#DCC3AB'; ctx.lineWidth = 2.4; rr(ctx, 20, 918, 260, 44, 12); ctx.stroke();
    ctx.fillStyle = '#E7D3F8'; rr(ctx, 30, 926, 240, 18, 8); ctx.fill();
    ctx.fillStyle = '#C9A98D'; circle(ctx, 50, 962, 7); ctx.fill(); circle(ctx, 250, 962, 7); ctx.fill();
    // 티팟
    ctx.fillStyle = '#fff'; circle(ctx, 62, 912, 12); ctx.fill();
    ctx.beginPath(); ctx.arc(75, 910, 7, -1.2, 1.2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#E7D3F8'; rr(ctx, 55, 900, 14, 4, 2); ctx.fill();
    // 케이크 돔
    ctx.fillStyle = '#F6E7D6'; ctx.beginPath(); ctx.ellipse(140, 918, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(140, 910, 26, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#F2A7BE'; circle(ctx, 140, 908, 6); ctx.fill();
    // 컵
    ctx.fillStyle = '#fff'; rr(ctx, 196, 906, 15, 12, 4); ctx.fill(); rr(ctx, 228, 908, 14, 11, 4); ctx.fill();
    ctx.fillStyle = 'rgba(122,79,168,.85)'; ctx.font = F.b(13); ctx.textAlign = 'center';
    ctx.fillText('리노의 카운터 · 1025', 150, 944);
    ctx.restore();
    // 화분 (카운터 옆)
    ctx.save(); ctx.translate(318, 918);
    ctx.fillStyle = '#EBC7A9'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(14, 32); ctx.lineTo(-14, 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#A9DECB';
    [[-16, -16, 15, 6, -0.5], [15, -24, 17, 7, 0.5], [0, -38, 16, 6.5, 0.1], [-5, -2, 13, 5.5, 0.4]].forEach((p2) => {
      ctx.beginPath(); ctx.ellipse(p2[0], p2[1], p2[2], p2[3], p2[4], 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    // 책 더미 + 실바구니
    ctx.save(); ctx.translate(392, 946);
    ctx.fillStyle = '#C8A2E8'; rr(ctx, -26, -4, 52, 9, 3); ctx.fill();
    ctx.fillStyle = '#F7C9E0'; rr(ctx, -23, -12, 46, 9, 3); ctx.fill();
    ctx.fillStyle = '#FBE7B2'; rr(ctx, -20, -20, 40, 9, 3); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(466, 948);
    ctx.fillStyle = '#EBC7A9'; ctx.beginPath(); ctx.moveTo(-19, -4); ctx.lineTo(19, -4); ctx.lineTo(14, 18); ctx.lineTo(-14, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C8A2E8'; circle(ctx, -6, -8, 8); ctx.fill();
    ctx.fillStyle = '#F7B8D4'; circle(ctx, 8, -9, 6); ctx.fill();
    ctx.restore();
    // 바닥 발자국
    paw(ctx, 420, 760, 11, 'rgba(200,162,232,.35)');
    paw(ctx, 452, 772, 9, 'rgba(200,162,232,.28)');
  }

  return {
    C, F, rr, circle, shadow, lerp, ease, heartPath, starPath, paw, shine, icon,
    drawCat, drawCatHead, drawRino, roomShell, roomBack, roomFront, seatBase, bubble, drawFloorToy, titleArt
  };
})();
