/* ─────────────────────────────────────────────────────────────
   FRAME · 캔버스 렌더링 (프레임 · 스티커 · 글씨)
   ───────────────────────────────────────────────────────────── */
(function () {
  const U = SM.util;

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* 글자 사이 간격을 직접 벌려 그린다 (지마켓 서체에 공백 글리프가 없어서) */
  function drawTracked(ctx, text, x, y, tracking, font) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    let cx = x;
    for (const ch of text) {
      if (ch === ' ') { cx += ctx.measureText('M').width * 0.42 + tracking; continue; }
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + tracking;
    }
    const w = cx - x - tracking;
    ctx.restore();
    return w;
  }

  function trackedWidth(ctx, text, tracking, font) {
    ctx.save(); ctx.font = font; let w = 0;
    for (const ch of text) w += (ch === ' ' ? ctx.measureText('M').width * 0.42 : ctx.measureText(ch).width) + tracking;
    ctx.restore();
    return w - tracking;
  }

  function paintTheme(ctx, L, theme) {
    const g = ctx.createLinearGradient(0, 0, L.w, L.h);
    g.addColorStop(0, theme.bg);
    g.addColorStop(1, theme.bg2 || theme.bg);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, L.w, L.h);

    const line = theme.line || 'rgba(255,255,255,0.5)';
    ctx.save();
    if (theme.pattern === 'check') {
      const s = 46;
      ctx.globalAlpha = 0.55; ctx.fillStyle = line;
      for (let x = -L.h; x < L.w; x += s * 2) {
        ctx.fillRect(x, 0, s, L.h);
        ctx.fillRect(x + s * 0.5, 0, s * 0.16, L.h);
      }
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let y = 0; y < L.h; y += s * 2) ctx.fillRect(0, y, L.w, s);
      ctx.globalAlpha = 1;
    } else if (theme.pattern === 'dot') {
      ctx.fillStyle = line;
      const s = 40;
      for (let y = s; y < L.h; y += s) {
        for (let x = s / 2 + (Math.round(y / s) % 2 ? s / 2 : 0); x < L.w; x += s) {
          ctx.beginPath(); ctx.arc(x, y, 4.6, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (theme.pattern === 'stripe') {
      ctx.strokeStyle = line; ctx.lineWidth = 14; ctx.globalAlpha = .8;
      for (let x = -L.h; x < L.w + L.h; x += 46) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + L.h * 0.35, L.h); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (theme.pattern === 'paw') {
      ctx.globalAlpha = 0.16; ctx.fillStyle = theme.sub;
      const s = 86;
      for (let y = s * 0.7; y < L.h; y += s) {
        for (let x = s * 0.6 + (Math.round(y / s) % 2 ? s / 2 : 0); x < L.w; x += s) {
          drawSticker(ctx, 'paw', x, y, 26, -0.25, theme.sub);
        }
      }
      ctx.globalAlpha = 1;
    }
    // 종이 하이라이트
    const hl = ctx.createRadialGradient(L.w * 0.14, -L.h * 0.1, 0, L.w * 0.14, -L.h * 0.1, L.w * 0.9);
    hl.addColorStop(0, 'rgba(255,255,255,0.28)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl; ctx.fillRect(0, 0, L.w, L.h);
    const sh = ctx.createLinearGradient(0, L.h * 0.55, 0, L.h);
    sh.addColorStop(0, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.10)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, L.w, L.h);
    ctx.restore();
  }

  function drawStamp(ctx, cx, cy, r, theme) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.16);
    ctx.strokeStyle = theme.ink;
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = theme.ink;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = Math.max(1.6, r * 0.05);
    ctx.setLineDash([r * 0.10, r * 0.08]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(r * 0.62)}px Gmarket`;
    ctx.fillText('0922', 0, -r * 0.08);
    ctx.font = `600 ${Math.round(r * 0.26)}px NanumRound`;
    ctx.globalAlpha = 0.82;
    ctx.fillText('HAPPY DAY', 0, r * 0.4);
    ctx.restore();
    // 위쪽 강아지 발바닥
    drawSticker(ctx, 'paw', cx + r * 0.95, cy - r * 0.95, r * 0.52, 0.2, theme.ink, 0.55);
  }

  function drawCut(ctx, img, slot, radius, L) {
    ctx.save();
    // 흰 테두리
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    roundRect(ctx, slot.x - 7, slot.y - 7, slot.w + 14, slot.h + 14, radius + 7);
    ctx.fill();
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, radius);
    ctx.clip();
    if (img) {
      const scale = Math.max(slot.w / img.width, slot.h / img.height);
      const w = img.width * scale, h = img.height * scale;
      ctx.drawImage(img, slot.x + (slot.w - w) / 2, slot.y + (slot.h - h) / 2, w, h);
      // 사진 위 얇은 광택
      const g = ctx.createLinearGradient(slot.x, slot.y, slot.x, slot.y + slot.h);
      g.addColorStop(0, 'rgba(255,255,255,0.12)');
      g.addColorStop(0.35, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      ctx.setLineDash([9, 8]);
      ctx.strokeStyle = 'rgba(29,111,87,0.30)';
      ctx.lineWidth = 2.4;
      roundRect(ctx, slot.x + 12, slot.y + 12, slot.w - 24, slot.h - 24, radius * 0.8);
      ctx.stroke();
      ctx.setLineDash([]);
      const ic = Math.min(slot.w, slot.h) * 0.2;
      drawSticker(ctx, 'camera', slot.x + slot.w / 2, slot.y + slot.h / 2 - ic * 0.12, ic, 0, 'rgba(29,111,87,0.45)');
      ctx.fillStyle = 'rgba(29,111,87,0.45)';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.max(12, Math.round(L.w * 0.018))}px NanumRound`;
      ctx.fillText('PHOTO', slot.x + slot.w / 2, slot.y + slot.h / 2 + ic * 0.72);
    }
    ctx.restore();
  }

  /* ─────────── 메인 프레임 ─────────── */
  function drawFrame(ctx, L, theme, cuts, opts) {
    opts = opts || {};
    const u = L.w / 1040;
    ctx.save();
    roundRect(ctx, 0, 0, L.w, L.h, L.radius);
    ctx.clip();
    paintTheme(ctx, L, theme);

    const ink = theme.ink, sub = theme.sub;
    const pad = L.pad;

    // ── 헤더
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = ink;
    ctx.textBaseline = 'alphabetic';
    drawTracked(ctx, "SEUNGMIN'S", pad + 2, pad + 26 * u, 5 * u, `700 ${Math.round(19 * u)}px NanumRound`);
    ctx.restore();

    const titleSize = Math.round(56 * u);
    ctx.fillStyle = ink;
    drawTracked(ctx, 'LIFE 4 CUT', pad, pad + 96 * u, 1.8 * u, `700 ${titleSize}px Gmarket`);

    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = sub;
    ctx.font = `600 ${Math.round(11.5 * u)}px NanumRound`;
    ctx.fillText('SEOUL · PHOTOBOOTH · 09.22', pad + 2, pad + 124 * u);
    ctx.restore();

    drawStamp(ctx, L.w - pad - 68 * u, pad + 60 * u, 36 * u, theme);

    // ── 사진 칸
    const radius = 16 * u;
    L.slots.forEach((slot, i) => drawCut(ctx, cuts[i] || null, slot, radius, L));

    // ── 푸터
    const fy = L.h - pad - L.footer;
    ctx.save();
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.32; ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(pad, fy + 14); ctx.lineTo(L.w - pad, fy + 14); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = ink;
    drawTracked(ctx, 'PUPPYM  ·  LIFE 4 CUT', pad + 2, fy + 62 * u, 1.6 * u, `600 ${Math.round(13.5 * u)}px NanumRound`);
    ctx.textAlign = 'right';
    ctx.font = `700 ${Math.round(30 * u)}px Gmarket`;
    ctx.fillText('0922', L.w - pad - 2, fy + 66 * u);
    ctx.globalAlpha = 0.7;
    ctx.font = `600 ${Math.round(11.5 * u)}px NanumRound`;
    ctx.fillText('HAPPY SEUNGMIN DAY', L.w - pad - 2, fy + 88 * u);
    ctx.restore();

    drawSticker(ctx, 'paw', pad + 12 * u, L.h - pad - 24 * u, 22 * u, -0.2, ink, 0.5);
    drawSticker(ctx, 'paw', pad + 40 * u, L.h - pad - 14 * u, 16 * u, -0.2, ink, 0.4);

    // ── 테두리 마감
    ctx.restore();
    ctx.save();
    roundRect(ctx, 0, 0, L.w, L.h, L.radius);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    roundRect(ctx, 7, 7, L.w - 14, L.h - 14, L.radius - 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  /* ─────────── 스티커 ─────────── */
  function drawSticker(ctx, id, x, y, size, rot, color, alpha) {
    if (id === 'puppym' || id === 'puppycheer' || id === 'puppysleep') {
      const img = SM.assets && SM.assets.stickers[id];
      if (!img) return;
      const h = size * (img.height / img.width);
      ctx.save();
      ctx.translate(x, y); ctx.rotate(rot || 0);
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.drawImage(img, -size / 2, -h / 2, size, h);
      ctx.restore();
      return;
    }
    const s = size;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    const c = color || '#FF8FAE';
    switch (id) {
      case 'heart':
      case 'heartmint': {
        const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2);
        g.addColorStop(0, lighten(c, 30)); g.addColorStop(1, c);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.36);
        ctx.bezierCurveTo(-s * 0.62, -s * 0.02, -s * 0.34, -s * 0.52, 0, -s * 0.2);
        ctx.bezierCurveTo(s * 0.34, -s * 0.52, s * 0.62, -s * 0.02, 0, s * 0.36);
        ctx.fill();
        ctx.globalAlpha = (alpha == null ? 1 : alpha) * 0.55;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.ellipse(-s * 0.16, -s * 0.14, s * 0.1, s * 0.06, -0.5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'star': {
        ctx.fillStyle = c;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rr = i % 2 ? s * 0.22 : s * 0.5;
          const a = -Math.PI / 2 + i * Math.PI / 5;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'sparkle': {
        ctx.fillStyle = c;
        ctx.beginPath();
        const p = [[0, -.5], [.1, -.1], [.5, 0], [.1, .1], [0, .5], [-.1, .1], [-.5, 0], [-.1, -.1]];
        p.forEach((q, i) => i ? ctx.lineTo(q[0] * s, q[1] * s) : ctx.moveTo(q[0] * s, q[1] * s));
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'paw': {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.27, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-s * 0.29, -s * 0.14, s * 0.1, s * 0.13, -0.35, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-s * 0.09, -s * 0.29, s * 0.1, s * 0.13, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 0.13, -s * 0.27, s * 0.1, s * 0.13, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 0.31, -s * 0.09, s * 0.1, s * 0.13, 0.4, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'bone': {
        ctx.fillStyle = c;
        roundRect(ctx, -s * 0.3, -s * 0.11, s * 0.6, s * 0.22, s * 0.1); ctx.fill();
        [[-s * 0.3, -s * 0.12], [-s * 0.3, s * 0.12], [s * 0.3, -s * 0.12], [s * 0.3, s * 0.12]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(bx, by, s * 0.12, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case 'ball': {
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.10)'; ctx.lineWidth = s * 0.02; ctx.stroke();
        ctx.strokeStyle = '#E45C5C'; ctx.lineWidth = s * 0.045;
        ctx.beginPath(); ctx.arc(-s * 0.1, 0, s * 0.44, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.1, 0, s * 0.44, -Math.PI * 0.38, Math.PI * 0.38); ctx.stroke();
        break;
      }
      case 'bat': {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-s * 0.46, s * 0.06);
        ctx.quadraticCurveTo(-s * 0.1, -s * 0.12, s * 0.34, -s * 0.16);
        ctx.quadraticCurveTo(s * 0.5, -s * 0.14, s * 0.42, 0);
        ctx.quadraticCurveTo(s * 0.1, s * 0.06, -s * 0.36, s * 0.16);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(-s * 0.44, s * 0.11, s * 0.075, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = s * 0.02;
        ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.03); ctx.lineTo(s * 0.2, -s * 0.06); ctx.stroke();
        break;
      }
      case 'camera': {
        ctx.fillStyle = c;
        roundRect(ctx, -s * 0.46, -s * 0.3, s * 0.92, s * 0.62, s * 0.12); ctx.fill();
        roundRect(ctx, -s * 0.16, -s * 0.39, s * 0.3, s * 0.12, s * 0.05); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath(); ctx.arc(0, s * 0.01, s * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(0, s * 0.01, s * 0.115, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(-s * 0.05, -s * 0.04, s * 0.032, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,160,0.95)';
        roundRect(ctx, s * 0.29, -s * 0.24, s * 0.12, s * 0.1, s * 0.03); ctx.fill();
        break;
      }
      case 'ribbon': {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-s * 0.06, 0);
        ctx.bezierCurveTo(-s * 0.5, -s * 0.4, -s * 0.56, s * 0.12, -s * 0.06, s * 0.06);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(s * 0.06, 0);
        ctx.bezierCurveTo(s * 0.5, -s * 0.4, s * 0.56, s * 0.12, s * 0.06, s * 0.06);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = darken(c, 12);
        ctx.beginPath(); ctx.ellipse(0, s * 0.04, s * 0.1, s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-s * 0.02, s * 0.12); ctx.lineTo(-s * 0.18, s * 0.42); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.04, s * 0.12); ctx.lineTo(s * 0.16, s * 0.4); ctx.stroke();
        break;
      }
      case 'tape': {
        ctx.globalAlpha = (alpha == null ? 1 : alpha) * 0.92;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-s * 0.5, -s * 0.18);
        for (let i = 0; i < 8; i++) ctx.lineTo(-s * 0.5 + (i + 1) * s / 8, -s * 0.18 + (i % 2 ? s * 0.03 : 0));
        ctx.lineTo(s * 0.5, s * 0.18);
        for (let i = 0; i < 8; i++) ctx.lineTo(s * 0.5 - (i + 1) * s / 8, s * 0.18 - (i % 2 ? s * 0.03 : 0));
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = -4; i < 5; i++) ctx.fillRect(i * s * 0.14, -s * 0.2, s * 0.05, s * 0.4);
        break;
      }
      case 'flower': {
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * s * 0.22, Math.sin(a) * s * 0.22, s * 0.17, s * 0.15, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFE9A0';
        ctx.beginPath(); ctx.arc(0, 0, s * 0.13, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'cloud': {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(-s * 0.22, s * 0.04, s * 0.19, 0, Math.PI * 2);
        ctx.arc(0, -s * 0.07, s * 0.25, 0, Math.PI * 2);
        ctx.arc(s * 0.24, s * 0.04, s * 0.17, 0, Math.PI * 2);
        ctx.rect(-s * 0.24, s * 0.02, s * 0.48, s * 0.2);
        ctx.fill();
        break;
      }
      case 'stamp': {
        ctx.strokeStyle = c; ctx.lineWidth = s * 0.05;
        ctx.setLineDash([s * 0.09, s * 0.075]);
        ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.round(s * 0.3)}px Gmarket`;
        ctx.fillText('0922', 0, -s * 0.04);
        ctx.font = `700 ${Math.round(s * 0.11)}px NanumRound`;
        ctx.fillText('SEUNGMIN', 0, s * 0.22);
        break;
      }
      case 'film': {
        ctx.fillStyle = c;
        ctx.fillRect(-s * 0.5, -s * 0.34, s, s * 0.68);
        ctx.fillStyle = '#F6F2E6';
        for (let i = 0; i < 5; i++) {
          roundRect(ctx, -s * 0.44 + i * s * 0.2, -s * 0.3, s * 0.11, s * 0.09, s * 0.02); ctx.fill();
          roundRect(ctx, -s * 0.44 + i * s * 0.2, s * 0.21, s * 0.11, s * 0.09, s * 0.02); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(-s * 0.42, -s * 0.16, s * 0.84, s * 0.32);
        break;
      }
      case 'wordmark': {
        ctx.fillStyle = c;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `700 ${Math.round(s * 0.26)}px Gmarket`;
        ctx.fillText('PUPPYM', 0, -s * 0.04);
        ctx.font = `700 ${Math.round(s * 0.1)}px NanumRound`;
        ctx.globalAlpha = (alpha == null ? 1 : alpha) * 0.7;
        ctx.fillText('KIM SEUNGMIN · 0922', 0, s * 0.2);
        break;
      }
      default: break;
    }
    ctx.restore();
  }

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function lighten(hex, amt) {
    const { r, g, b } = hexToRgb(hex);
    return `rgb(${Math.min(255, r + amt)},${Math.min(255, g + amt)},${Math.min(255, b + amt)})`;
  }
  function darken(hex, amt) {
    const { r, g, b } = hexToRgb(hex);
    return `rgb(${Math.max(0, r - amt)},${Math.max(0, g - amt)},${Math.max(0, b - amt)})`;
  }

  /* ─────────── 꾸미기 오브젝트 ─────────── */
  function drawObject(ctx, obj) {
    ctx.save();
    ctx.translate(obj.x, obj.y);
    ctx.rotate(obj.rot || 0);
    if (obj.kind === 'text') {
      const fontCss = (SM.FONTS.find(f => f.id === obj.font) || SM.FONTS[0]).css;
      ctx.font = `700 ${obj.size}px ${fontCss}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = String(obj.text || '').split('\n');
      const lh = obj.size * 1.16;
      ctx.lineJoin = 'round';
      // 가독성용 흰 테두리
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = Math.max(3, obj.size * 0.16);
      lines.forEach((line, i) => ctx.strokeText(line, 0, (i - (lines.length - 1) / 2) * lh));
      ctx.fillStyle = obj.color;
      lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * lh));
      const w = Math.max.apply(null, lines.map(l => ctx.measureText(l).width)) + obj.size * 0.3;
      obj._w = w; obj._h = lh * lines.length + obj.size * 0.2;
    } else {
      drawSticker(ctx, obj.sid, 0, 0, obj.size, 0, obj.color, obj.alpha);
      const st = SM.STICKERS.find(s => s.id === obj.sid);
      let w = obj.size, h = obj.size;
      if (st && st.kind === 'img' && SM.assets.stickers[obj.sid]) {
        const img = SM.assets.stickers[obj.sid];
        h = obj.size * (img.height / img.width);
      }
      if (obj.sid === 'wordmark') h = obj.size * 0.42;
      if (obj.sid === 'tape') h = obj.size * 0.42;
      if (obj.sid === 'film') h = obj.size * 0.68;
      obj._w = w; obj._h = h;
    }
    ctx.restore();
  }

  function hitObject(obj, px, py) {
    const dx = px - obj.x, dy = py - obj.y;
    const a = -(obj.rot || 0);
    const lx = dx * Math.cos(a) - dy * Math.sin(a);
    const ly = dx * Math.sin(a) + dy * Math.cos(a);
    const w = (obj._w || obj.size) / 2, h = (obj._h || obj.size) / 2;
    return Math.abs(lx) <= w && Math.abs(ly) <= h;
  }

  window.SM.frame = { drawFrame, drawSticker, drawObject, hitObject, roundRect, drawTracked, trackedWidth };
})();
