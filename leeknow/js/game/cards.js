/* 리노의 고양이 카페 1025 — 결과 카드 4종 (1080×1350 PNG) — 하단 made by hyunjinvoice */
window.Cards = (function () {
  const W = 1080, H = 1350;
  const C = {
    bg1: '#FBF6FF', bg2: '#EFE1FC', panel: '#FFFFFF', line: '#E7D7F7',
    deep: '#7D52B8', deep2: '#5E3D92', ink: '#4A3566', ink2: '#7A6698', accent: '#C4A5EE',
    pink: '#F7C9E0', butter: '#FBE7B2', mint: '#BFE8D8'
  };
  const F = (px, bold) => `${bold ? 900 : 400} ${px}px NanumRound`;

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrap(ctx, text, x, y, maxW, lh, maxLines) {
    const words = String(text).split(' ');
    let line = '', lines = [];
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    if (maxLines) lines = lines.slice(0, maxLines);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return lines.length;
  }
  function starPath(ctx, cx, cy, R, r, n) {
    n = n || 5; ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r : R;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function starRow(ctx, x, y, size, gap, stars) {
    for (let i = 0; i < 5; i++) {
      const cx = x + i * (size + gap) + size / 2;
      starPath(ctx, cx, y, size / 2, size / 4.6);
      ctx.fillStyle = '#EFE4FB'; ctx.fill();
      const fill = Math.max(0, Math.min(1, stars - i));
      if (fill > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(cx - size / 2, y - size / 2, size * fill, size); ctx.clip();
        starPath(ctx, cx, y, size / 2, size / 4.6); ctx.fillStyle = '#F6C95B'; ctx.fill();
        ctx.strokeStyle = '#E2AE35'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      }
      starPath(ctx, cx, y, size / 2, size / 4.6); ctx.strokeStyle = '#E7D5C0'; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
  function paw(ctx, x, y, s, color) {
    ctx.save(); ctx.fillStyle = color; ctx.translate(x, y); ctx.scale(s / 20, s / 20);
    ctx.beginPath(); ctx.ellipse(0, 5, 6.4, 5.2, 0, 0, Math.PI * 2); ctx.fill();
    [[-7, -4], [-2.4, -8], [2.4, -8], [7, -4]].forEach(p => { ctx.beginPath(); ctx.ellipse(p[0], p[1], 2.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
  }
  function heart(ctx, x, y, s, color) {
    ctx.save(); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.32);
    ctx.bezierCurveTo(x, y - s * 0.1, x - s * 0.55, y - s * 0.15, x - s * 0.55, y + s * 0.17);
    ctx.bezierCurveTo(x - s * 0.55, y + s * 0.46, x - s * 0.15, y + s * 0.62, x, y + s * 0.82);
    ctx.bezierCurveTo(x + s * 0.15, y + s * 0.62, x + s * 0.55, y + s * 0.46, x + s * 0.55, y + s * 0.17);
    ctx.bezierCurveTo(x + s * 0.55, y - s * 0.15, x, y - s * 0.1, x, y + s * 0.32);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function base(ctx, opts) {
    opts = opts || {};
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, opts.g1 || C.bg1); g.addColorStop(0.55, '#F6ECFF'); g.addColorStop(1, opts.g2 || C.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // dots & paws
    ctx.save(); ctx.globalAlpha = 0.55;
    for (let y = 40; y < H; y += 76) for (let x = 36; x < W; x += 76) {
      if ((Math.round(x / 76) + Math.round(y / 76)) % 4 === 0) paw(ctx, x, y, 15, 'rgba(196,165,238,.22)');
      else { ctx.fillStyle = 'rgba(196,165,238,.16)'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    // rounded panel
    ctx.save(); ctx.shadowColor = 'rgba(94,63,152,.16)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(ctx, 54, 46, W - 108, H - 108, 44); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; rr(ctx, 54, 46, W - 108, H - 108, 44); ctx.stroke();
    // header
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(125,82,184,.62)'; ctx.font = F(20, true);
    ctx.fillText('리노의 고양이 카페 · LEE KNOW 1025', W / 2, 118);
    // footer
    ctx.fillStyle = 'rgba(122,102,152,.55)'; ctx.font = F(15, true);
    ctx.fillText('made by hyunjinvoice', W / 2, H - 62);
  }

  function title(ctx, main, sub, y) {
    ctx.textAlign = 'center';
    ctx.fillStyle = C.deep2; ctx.font = F(52, true);
    ctx.fillText(main, W / 2, y);
    if (sub) { ctx.fillStyle = C.ink2; ctx.font = F(23, true); ctx.fillText(sub, W / 2, y + 42); }
  }

  function ribbon(ctx, x, y, w, text, color) {
    ctx.save(); ctx.fillStyle = color || '#F1E4FE'; rr(ctx, x - w / 2, y - 24, w, 48, 24); ctx.fill();
    ctx.fillStyle = C.deep; ctx.font = F(21, true); ctx.textAlign = 'center'; ctx.fillText(text, x, y + 8); ctx.restore();
  }

  /* ---------------- 1. 운영 등급 ---------------- */
  function cardGrade(stats) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    base(ctx);
    title(ctx, '오늘의 카페 운영 등급', 'TODAY\'S CAFE GRADE', 214);

    // seal
    const cx = W / 2, cy = 520;
    ctx.save(); ctx.translate(cx, cy);
    // scallop
    ctx.beginPath();
    const petals = 24;
    for (let i = 0; i <= petals; i++) {
      const a = i / petals * Math.PI * 2;
      const r = i % 2 ? 218 : 202;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, -220, 0, 220); sg.addColorStop(0, '#F6ECFF'); sg.addColorStop(1, '#E3D0F9');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#D3B8F0'; ctx.lineWidth = 4; ctx.stroke();
    circle(ctx, 0, 0, 168); ctx.strokeStyle = 'rgba(125,82,184,.28)'; ctx.lineWidth = 3; ctx.setLineDash([9, 9]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(125,82,184,.7)'; ctx.font = F(20, true); ctx.textAlign = 'center';
    ctx.fillText('C A T   C A F E   M A S T E R', 0, -104);
    // grade
    ctx.fillStyle = C.deep; ctx.font = F(64, true);
    ctx.fillText(stats.grade.name, 0, 10);
    starRow(ctx, -118, 76, 46, 12, stats.stars);
    ctx.fillStyle = C.ink2; ctx.font = F(22, true);
    ctx.fillText(`총 별점 ${stats.stars.toFixed(1)} / 5.0`, 0, 136);
    ctx.restore();

    // stats chips
    const chips = [
      ['방문 고양이', `${stats.visits}마리`],
      ['서빙', `${stats.served}잔`],
      ['최고 콤보', `${stats.bestCombo || 0}`]
    ];
    const cw = 250, gap = 24, startX = W / 2 - (cw * 3 + gap * 2) / 2;
    chips.forEach((c, i) => {
      const x = startX + i * (cw + gap);
      ctx.fillStyle = '#FBF5FF'; rr(ctx, x, 800, cw, 96, 22); ctx.fill();
      ctx.strokeStyle = '#EBDDFB'; ctx.lineWidth = 2; rr(ctx, x, 800, cw, 96, 22); ctx.stroke();
      ctx.fillStyle = C.ink2; ctx.font = F(19, true); ctx.textAlign = 'center';
      ctx.fillText(c[0], x + cw / 2, 834);
      ctx.fillStyle = C.deep; ctx.font = F(29, true);
      ctx.fillText(c[1], x + cw / 2, 872);
    });

    // comment
    ctx.fillStyle = C.ink2; ctx.font = F(25, true); ctx.textAlign = 'center';
    wrap(ctx, stats.grade.line, W / 2, 946, 740, 36, 2);

    // satisfaction
    ctx.fillStyle = 'rgba(125,82,184,.12)'; rr(ctx, 236, 1000, 608, 96, 30); ctx.fill();
    ctx.fillStyle = C.ink2; ctx.font = F(22, true); ctx.textAlign = 'left';
    ctx.fillText('오늘의 카페 만 족 도', 268, 1058);
    ctx.textAlign = 'right';
    ctx.fillStyle = C.deep; ctx.font = F(50, true);
    ctx.fillText(`${stats.sat}%`, 812, 1062);

    // rino & cat
    Art.drawCat(ctx, DATA.CAT_TYPES[1], 300, 1240, 1.15, 0, { mood: 'happy' });
    Art.drawRino(ctx, 780, 1245, 1.02, 0, { wave: true });
    Art.paw(ctx, 540, 1200, 26, 'rgba(196,165,238,.35)');
    ctx.fillStyle = 'rgba(125,82,184,.55)'; ctx.font = F(19, true); ctx.textAlign = 'center';
    ctx.fillText(stats.dateText, W / 2, 1205);

    return finish(cv, '운영등급', '운영 등급');
  }

  /* ---------------- 2. 고양이 도감 ---------------- */
  function cardBook(stats) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    base(ctx, { g1: '#FFF9FF', g2: '#F0E2FC' });
    title(ctx, '오늘 만난 고양이 도감', 'CAT ENCYCLOPEDIA', 214);

    const n = DATA.CAT_TYPES.filter(c => stats.met[c.id]).length;
    ribbon(ctx, W / 2, 282, 300, `${n} / 5 마리 만남`);

    const cols = 3, tw = 288, th = 336, gx = 22, gy = 22;
    const startX = W / 2 - (tw * cols + gx * (cols - 1)) / 2;
    DATA.CAT_TYPES.forEach((cat, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = startX + col * (tw + gx), y = 336 + row * (th + gy);
      const met = stats.met[cat.id] || 0;
      ctx.save();
      ctx.fillStyle = met ? '#FFFDFF' : '#FAF6FE';
      rr(ctx, x, y, tw, th, 26); ctx.fill();
      ctx.strokeStyle = met ? '#E6D3F8' : '#EFE6F8'; ctx.lineWidth = 2.5; rr(ctx, x, y, tw, th, 26); ctx.stroke();
      // portrait circle
      ctx.fillStyle = met ? '#F6ECFF' : '#F1EAF8';
      ctx.beginPath(); ctx.arc(x + tw / 2, y + 104, 78, 0, Math.PI * 2); ctx.fill();
      if (met) {
        Art.drawCatHead(ctx, cat, x + tw / 2, y + 124, 106, i);
      } else {
        ctx.save(); ctx.globalAlpha = 0.35; Art.drawCatHead(ctx, cat, x + tw / 2, y + 124, 106, i); ctx.restore();
        ctx.fillStyle = 'rgba(74,53,102,.55)'; ctx.font = F(34, true); ctx.textAlign = 'center';
        ctx.fillText('?', x + tw / 2, y + 116);
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = met ? C.deep2 : '#A79AB9'; ctx.font = F(28, true);
      ctx.fillText(cat.name, x + tw / 2, y + 218);
      ctx.fillStyle = met ? C.ink2 : '#B7ABC6'; ctx.font = F(17, true);
      wrap(ctx, cat.persona, x + tw / 2, y + 246, tw - 30, 24, 2);
      if (met) {
        ctx.fillStyle = '#F4E8FE'; rr(ctx, x + tw / 2 - 62, y + 292, 124, 32, 16); ctx.fill();
        ctx.fillStyle = C.deep; ctx.font = F(16, true);
        ctx.fillText(`만남 ${met}회`, x + tw / 2, y + 314);
      } else {
        ctx.fillStyle = '#EFE6F8'; rr(ctx, x + tw / 2 - 76, y + 292, 152, 32, 16); ctx.fill();
        ctx.fillStyle = '#A79AB9'; ctx.font = F(15, true);
        ctx.fillText('아직 못 만났어요', x + tw / 2, y + 314);
      }
      ctx.restore();
    });

    // note
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink2; ctx.font = F(21, true);
    ctx.fillText(n === 5 ? '순둥도리 급으로 다정한 다섯 고양이를 모두 만났어요!' : '다음 영업에서는 못 만난 고양이도 꼭 만나 보세요.', W / 2, 1200);
    paw(ctx, 150, 1210, 26, 'rgba(196,165,238,.3)');
    paw(ctx, 930, 1210, 26, 'rgba(196,165,238,.3)');
    return finish(cv, '고양이도감', '고양이 도감', stats);
  }

  /* ---------------- 3. 만족도 & 별점 ---------------- */
  function cardStars(stats) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    base(ctx, { g1: '#FFFBFF', g2: '#EFE3FC' });
    title(ctx, '카페 만족도와 총 별점', 'SATISFACTION & STARS', 214);

    // big stars
    starRow(ctx, W / 2 - (5 * 86 + 4 * 14) / 2, 360, 86, 14, stats.stars);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.deep; ctx.font = F(92, true);
    ctx.fillText(`${stats.sat}%`, W / 2, 530);
    ctx.fillStyle = C.ink2; ctx.font = F(28, true);
    ctx.fillText(`총 별점 ${stats.stars.toFixed(1)} / 5.0 · 오늘 만난 고양이 ${stats.visits}마리`, W / 2, 580);

    // bars
    const rows = [
      ['자리 안내', stats.subs.seat],
      ['간식 서빙', stats.subs.food],
      ['손님 지킴', stats.subs.keep != null ? stats.subs.keep : 100],
      ['콤보', stats.subs.combo != null ? stats.subs.combo : 0]
    ];
    const x = 210, w = 660;
    rows.forEach((r, i) => {
      const y = 676 + i * 100;
      ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = F(24, true);
      ctx.fillText(r[0], x, y - 14);
      ctx.textAlign = 'right'; ctx.fillStyle = C.deep; ctx.font = F(24, true);
      ctx.fillText(`${Math.round(r[1])}%`, x + w, y - 14);
      ctx.fillStyle = '#F1E7FB'; rr(ctx, x, y, w, 26, 13); ctx.fill();
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#C4A5EE'); g.addColorStop(1, '#8F63CC');
      ctx.fillStyle = g; rr(ctx, x, y, Math.max(26, w * r[1] / 100), 26, 13); ctx.fill();
    });

    // comment box
    ctx.fillStyle = '#FBF4FF'; rr(ctx, 150, 1090, 780, 104, 26); ctx.fill();
    ctx.strokeStyle = '#EBDDFB'; ctx.lineWidth = 2; rr(ctx, 150, 1090, 780, 104, 26); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = C.ink2; ctx.font = F(23, true);
    wrap(ctx, stats.comment || '고양이들이 골골송을 부르는 하루였어요.', W / 2, 1136, 700, 33, 2);

    // cats row
    DATA.CAT_TYPES.slice(0, 5).forEach((cat, i) => {
      const cx = 250 + i * 145;
      ctx.save(); ctx.globalAlpha = stats.met[cat.id] ? 1 : 0.3;
      Art.drawCatHead(ctx, cat, cx, 1216, 54, i);
      ctx.restore();
    });
    return finish(cv, '만족도', '만족도·별점', stats);
  }

  /* ---------------- 4. 생일 인증 카드 ---------------- */
  function cardBirthday(stats) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    // background
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FDF8FF'); g.addColorStop(0.5, '#F3E6FE'); g.addColorStop(1, '#E6D3FA');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // confetti
    const cols = ['#C4A5EE', '#F7C9E0', '#FBE7B2', '#BFE8D8', '#FFFFFF'];
    for (let i = 0; i < 70; i++) {
      const x = (i * 137.5) % W, y = (i * 83.3) % H;
      ctx.save(); ctx.translate(x, y); ctx.rotate(i * 0.7);
      ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.55;
      ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
    // garland
    ctx.strokeStyle = '#D9C4F3'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(40, 60); ctx.quadraticCurveTo(W / 2, 130, W - 40, 60); ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const p = i / 10, x = 40 + p * (W - 80), y = 60 + Math.sin(Math.PI * p) * 70;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.lineTo(x, y + 38); ctx.closePath(); ctx.fill();
    }
    // panel
    ctx.save(); ctx.shadowColor = 'rgba(94,63,152,.2)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.fillStyle = 'rgba(255,255,255,.95)'; rr(ctx, 60, 150, W - 120, H - 240, 44); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6; rr(ctx, 60, 150, W - 120, H - 240, 44); ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(125,82,184,.7)'; ctx.font = F(24, true);
    ctx.fillText('HAPPY LEE KNOW DAY · 10.25', W / 2, 218);
    // big 1025
    ctx.save();
    const dg = ctx.createLinearGradient(0, 240, 0, 420); dg.addColorStop(0, '#9E72D8'); dg.addColorStop(1, '#6C42A6');
    ctx.fillStyle = dg; ctx.font = F(168, true);
    ctx.fillText('1025', W / 2, 386);
    ctx.restore();
    ctx.fillStyle = C.ink2; ctx.font = F(26, true);
    ctx.fillText('리노의 고양이 카페 · 영업 인증 카드', W / 2, 442);
    ctx.fillStyle = 'rgba(125,82,184,.55)'; ctx.font = F(22, true);
    ctx.fillText('순둥도리와 함께한 하루, 오늘도 고양이들이 골골송을 불렀어요', W / 2, 498);

    // cake
    const ckx = W / 2, cky = 664;
    ctx.save(); ctx.translate(ckx, cky);
    ctx.fillStyle = 'rgba(125,82,184,.12)'; ctx.beginPath(); ctx.ellipse(0, 96, 170, 24, 0, 0, Math.PI * 2); ctx.fill();
    // stand
    ctx.fillStyle = '#EAD7C4'; ctx.beginPath(); ctx.ellipse(0, 84, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#C9A98D'; rr(ctx, -12, 86, 24, 26, 8); ctx.fill();
    ctx.fillStyle = '#EAD7C4'; ctx.beginPath(); ctx.ellipse(0, 114, 60, 14, 0, 0, Math.PI * 2); ctx.fill();
    // tiers
    ctx.fillStyle = '#FFF8F1'; rr(ctx, -132, 18, 264, 66, 18); ctx.fill();
    ctx.fillStyle = '#F7C9E0'; rr(ctx, -132, 18, 264, 22, 12); ctx.fill();
    ctx.fillStyle = '#FFF8F1'; rr(ctx, -96, -30, 192, 58, 16); ctx.fill();
    ctx.fillStyle = '#E7D3F8'; rr(ctx, -96, -30, 192, 18, 10); ctx.fill();
    // dots
    ['#C4A5EE', '#F7C9E0', '#FBE7B2', '#BFE8D8'].forEach((col, i) => {
      ctx.fillStyle = col;
      circle(ctx, -86 + i * 56, 56, 7); ctx.fill();
      circle(ctx, -56 + i * 38, -4, 5.5); ctx.fill();
    });
    // candles
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = '#fff'; rr(ctx, i * 34 - 4, -78, 8, 46, 4); ctx.fill();
      ctx.fillStyle = '#F6A24E'; ctx.beginPath(); ctx.ellipse(i * 34, -86, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FBE7B2'; ctx.beginPath(); ctx.ellipse(i * 34, -88, 2.4, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // three cats 순이 둥이 도리
    const looks = [
      { look: { fur: '#F8DDB8', fur2: '#EFC48B', pattern: 'cheese', ear: '#F3C79C', eye: '#8A6A48', acc: 'ribbon', accColor: '#F7C9E0', nose: '#E79FB0' }, name: '순이' },
      { look: { fur: '#FBE6C8', fur2: '#EBCFA1', pattern: 'cheese', ear: '#F0D3A9', eye: '#8A6A48', acc: 'bell', accColor: '#8FC8E8', nose: '#F0A878' }, name: '둥이' },
      { look: { fur: '#BDB9CC', fur2: '#9893AE', pattern: 'mackerel', ear: '#ACA7BE', eye: '#6FA98F', acc: 'scarf', accColor: '#A9DECB', nose: '#9E98B0' }, name: '도리' }
    ];
    looks.forEach((c, i) => {
      const x = 232 + i * 152;
      Art.drawCat(ctx, c, x, 906, 1.0, i, { mood: 'happy' });
      ctx.fillStyle = C.deep; ctx.font = F(21, true); ctx.textAlign = 'center';
      ctx.fillText(c.name, x, 948);
    });
    // 실루엣 rino right? keep text focus
    // stamp
    ctx.save(); ctx.translate(850, 848); ctx.rotate(-0.16);
    ctx.strokeStyle = 'rgba(180,85,122,.7)'; ctx.lineWidth = 5;
    circle(ctx, 0, 0, 76); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,85,122,.45)'; ctx.lineWidth = 2; circle(ctx, 0, 0, 64); ctx.stroke();
    ctx.fillStyle = 'rgba(180,85,122,.78)'; ctx.font = F(21, true); ctx.textAlign = 'center';
    ctx.fillText('영업', 0, -8); ctx.fillText('인증', 0, 22);
    ctx.fillStyle = 'rgba(180,85,122,.6)'; ctx.font = F(11, true); ctx.fillText('1025', 0, 45);
    ctx.restore();

    // message
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink; ctx.font = F(31, true);
    ctx.fillText('리노야, 생일 축하해!', W / 2, 1006);
    ctx.fillStyle = C.ink2; ctx.font = F(23, true);
    wrap(ctx, '오늘도 고양이들이 골골송을 부르는 카페였어. 순둥도리도, 우리도 리노를 응원해.', W / 2, 1050, 720, 34, 2);

    // date ribbon
    ribbon(ctx, W / 2, 1148, 340, `영업일 ${stats.dateText}`, '#F4E8FE');
    ctx.fillStyle = 'rgba(122,102,152,.55)'; ctx.font = F(15, true);
    ctx.fillText('made by hyunjinvoice', W / 2, 1236);

    return finish(cv, '생일인증', '생일 인증 카드', stats);
  }

  function finish(cv, key, label, stats) {
    return { key, label, canvas: cv, dataUrl: cv.toDataURL('image/png') };
  }

  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }

  async function ensureFonts() {
    if (!document.fonts) return;
    try {
      await Promise.all([
        document.fonts.load('900 40px NanumRound'),
        document.fonts.load('400 40px NanumRound')
      ]);
      await document.fonts.ready;
    } catch (e) {}
  }

  async function renderAll(stats) {
    await ensureFonts();
    const list = [cardGrade(stats), cardBook(stats), cardStars(stats), cardBirthday(stats)];
    return list;
  }

  return { renderAll, W, H };
})();
