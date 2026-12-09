/* ============================================================
   cards.js — 결과 카드 · 08.11 한정 클리어 인증 카드 (PNG)
   ============================================================ */
(function () {
  'use strict';

  var W = 900, H = 1280;

  function rr(c, x, y, w, h, r) { SPR.rr(c, x, y, w, h, r); }

  function gradeOf(score) {
    if (score >= 16000) return 'LEGEND';
    if (score >= 12500) return 'MASTER';
    if (score >= 8500) return 'PRO';
    return 'ROOKIE';
  }

  function gradeColors(g) {
    if (g === 'LEGEND') return ['#FFF6C9', '#FFD166', '#FF9F43'];
    if (g === 'MASTER') return ['#F3E9FF', '#C77DFF', '#7C4DFF'];
    if (g === 'PRO') return ['#DFFBFF', '#5EF2FF', '#2E9BD6'];
    return ['#F0E8FF', '#A79BC4', '#6E5A9E'];
  }

  function bg(c, accent) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1B102E');
    g.addColorStop(0.45, '#2A1550');
    g.addColorStop(1, '#0B0616');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    // 글로우
    var rg = c.createRadialGradient(W * 0.5, H * 0.16, 40, W * 0.5, H * 0.16, W * 0.9);
    rg.addColorStop(0, accent.replace(')', ',0.30)').replace('rgb', 'rgba'));
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg;
    c.fillRect(0, 0, W, H);

    // 그리드
    c.strokeStyle = 'rgba(124,77,255,.16)';
    c.lineWidth = 1;
    for (var x = 0; x < W; x += 45) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
    }
    for (var y = 0; y < H; y += 45) {
      c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
    }
    // 비네트
    var vg = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(4,1,10,.75)');
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);
  }

  function stars(c, n, alpha) {
    for (var i = 0; i < n; i++) {
      var x = Math.random() * W, y = Math.random() * H;
      var r = Math.random() * 2.4 + 0.6;
      c.globalAlpha = (0.25 + Math.random() * 0.7) * (alpha || 1);
      c.fillStyle = ['#E9D8FF', '#FFC2E4', '#5EF2FF', '#FFD166'][i % 4];
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  }

  function lightstick(c, x, y, ang, col, s) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.scale(s || 1, s || 1);
    c.fillStyle = '#241442';
    rr(c, -6, 0, 12, 90, 6); c.fill();
    c.strokeStyle = 'rgba(233,216,255,.35)';
    c.lineWidth = 2;
    rr(c, -6, 0, 12, 90, 6); c.stroke();
    c.shadowColor = col; c.shadowBlur = 40;
    var g = c.createRadialGradient(0, -18, 2, 0, -18, 42);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(0, -18, 42, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(0, -18, 11, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function coinDeco(c, x, y, r) {
    var g = c.createLinearGradient(x, y - r, x, y + r);
    g.addColorStop(0, '#FFF3C4'); g.addColorStop(.5, '#FFD166'); g.addColorStop(1, '#E8A317');
    c.fillStyle = g;
    c.shadowColor = 'rgba(255,209,102,.8)'; c.shadowBlur = 18;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(140,90,0,.5)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, r * 0.66, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#8A5A00';
    c.font = 'bold ' + Math.round(r * 1.1) + 'px "GmarketSansBold", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('★', x, y + r * 0.05);
  }

  function fmtDate(d) {
    var m = ('0' + (d.getMonth() + 1)).slice(-2);
    var dd = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '.' + m + '.' + dd;
  }

  function label(c, txt, x, y, size, color, align) {
    c.font = 'bold ' + size + 'px "GmarketSansBold", sans-serif';
    c.fillStyle = color;
    c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    c.fillText(txt, x, y);
  }

  function tracks(c, txt, x, y, size, color, spacing, align) {
    var chars = String(txt).split('');
    c.font = 'bold ' + size + 'px "GmarketSansBold", sans-serif';
    var widths = chars.map(function (ch) { return c.measureText(ch).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + spacing * (chars.length - 1);
    var start = align === 'left' ? x : x - total / 2;
    c.fillStyle = color;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    var cur = start;
    for (var i = 0; i < chars.length; i++) {
      c.fillText(chars[i], cur, y);
      cur += widths[i] + spacing;
    }
    return total;
  }

  /* ============================================================
     결과 카드
     ============================================================ */
  function resultCard(sum, grade, stats) {
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var g = grade || gradeOf(sum.score);

    bg(c, 'rgb(255,92,184)');
    stars(c, 90, 1);

    // 워터마크 0811
    c.save();
    c.globalAlpha = 0.06;
    label(c, '0811', W / 2, H * 0.5, 420, '#E9D8FF');
    c.restore();

    // 프레임
    c.strokeStyle = 'rgba(233,216,255,.22)';
    c.lineWidth = 2;
    rr(c, 34, 34, W - 68, H - 68, 26); c.stroke();
    c.strokeStyle = 'rgba(255,92,184,.5)';
    c.lineWidth = 3;
    rr(c, 46, 46, W - 92, H - 92, 20); c.stroke();

    // 상단
    tracks(c, 'CHANGBIN · BIRTHDAY CAFE 2026', W / 2, 104, 17, 'rgba(233,216,255,.6)', 4);

    // 타이틀
    var tg = c.createLinearGradient(0, 140, 0, 250);
    tg.addColorStop(0, '#FFFFFF');
    tg.addColorStop(0.55, '#FFD6EC');
    tg.addColorStop(1, '#FF5CB8');
    c.font = 'bold 96px "GmarketSansBold", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(255,92,184,.8)'; c.shadowBlur = 40;
    c.fillStyle = tg;
    c.fillText('BOSS LEVEL', W / 2, 190);
    c.shadowBlur = 0;

    tracks(c, 'RESULT CARD', W / 2, 258, 16, 'rgba(255,194,228,.75)', 6);

    // 등급 링
    var cx = W / 2, cy = 470, R = 150;
    var cols = gradeColors(g);
    c.save();
    c.shadowColor = cols[1]; c.shadowBlur = 50;
    c.strokeStyle = cols[1]; c.lineWidth = 6;
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(233,216,255,.22)'; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, R + 16, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(cx, cy, R - 16, 0, Math.PI * 2); c.stroke();

    var rg = c.createRadialGradient(cx, cy - 30, 10, cx, cy, R);
    rg.addColorStop(0, 'rgba(255,255,255,.22)');
    rg.addColorStop(1, 'rgba(124,77,255,.04)');
    c.fillStyle = rg;
    c.beginPath(); c.arc(cx, cy, R - 2, 0, Math.PI * 2); c.fill();
    c.restore();

    var gg = c.createLinearGradient(0, cy - 60, 0, cy + 50);
    gg.addColorStop(0, cols[0]); gg.addColorStop(0.55, cols[1]); gg.addColorStop(1, cols[2]);
    c.font = 'bold 84px "GmarketSansBold", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = cols[1]; c.shadowBlur = 40;
    c.fillStyle = gg;
    c.fillText(g, cx, cy - 6);
    c.shadowBlur = 0;
    tracks(c, 'FINAL GRADE', cx, cy + 62, 15, 'rgba(233,216,255,.62)', 5);

    // 스탯
    var items = [
      { k: '최종 점수', v: sum.score.toLocaleString() },
      { k: '클리어 스테이지', v: (sum.stagesCleared || 0) + ' / 4' },
      { k: '획득 코인', v: (sum.coins || 0) + ' 개' }
    ];
    var bw = 236, gap = 20, totalW = bw * 3 + gap * 2, bx0 = (W - totalW) / 2, by = 700;
    items.forEach(function (it, i) {
      var x = bx0 + i * (bw + gap);
      c.fillStyle = 'rgba(11,6,22,.55)';
      rr(c, x, by, bw, 126, 18); c.fill();
      c.strokeStyle = 'rgba(233,216,255,.18)'; c.lineWidth = 1.6;
      rr(c, x, by, bw, 126, 18); c.stroke();
      label(c, it.k, x + bw / 2, by + 38, 16, 'rgba(233,216,255,.56)');
      label(c, it.v, x + bw / 2, by + 88, 32, '#FFFFFF');
    });

    // 한 줄 코멘트
    var comment = g === 'LEGEND' ? '완벽한 보스 레벨! 창빈이 울고 있다…'
      : g === 'MASTER' ? '보스도 인정한 실력! 무대를 장악했어요'
      : g === 'PRO' ? '좋아요! 한 번 더 하면 LEGEND 각'
      : '다음엔 더 잘할 수 있어요. 다시 도전!';
    label(c, comment, W / 2, 892, 22, 'rgba(255,243,196,.9)');

    // 응원봉 장식
    lightstick(c, 118, 950, -0.22, '#FF5CB8', 1.1);
    lightstick(c, W - 118, 950, 0.22, '#5EF2FF', 1.1);
    coinDeco(c, W / 2 - 250, 1022, 21);
    coinDeco(c, W / 2 + 250, 1022, 21);

    // 0811
    var bg811 = c.createLinearGradient(W / 2 - 170, 0, W / 2 + 170, 0);
    bg811.addColorStop(0, '#FFD166'); bg811.addColorStop(0.5, '#FF9F43'); bg811.addColorStop(1, '#FF5CB8');
    c.fillStyle = bg811;
    rr(c, W / 2 - 170, 1012, 340, 64, 32); c.fill();
    c.fillStyle = '#1B102E';
    tracks(c, '08.11', W / 2, 1046, 34, '#1B102E', 10);

    label(c, 'Stray Kids everywhere all around the world', W / 2, 1106, 19, 'rgba(233,216,255,.85)');
    label(c, 'You make Stray Kids STAY', W / 2, 1138, 19, 'rgba(255,194,228,.9)');

    // 크레딧 (제작자)
    var madeW = tracks(c, 'made by hyunjinvoice', W / 2, 1186, 17, 'rgba(255,194,228,.8)', 2.2);
    c.strokeStyle = 'rgba(255,194,228,.25)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(W / 2 - madeW / 2 - 24, 1186); c.lineTo(W / 2 - madeW / 2 - 8, 1186); c.stroke();
    c.beginPath(); c.moveTo(W / 2 + madeW / 2 + 8, 1186); c.lineTo(W / 2 + madeW / 2 + 24, 1186); c.stroke();
    label(c, '@현진이목소리감별사 · IG hyunjinvoice  ·  ' + fmtDate(sum.date || new Date()), W / 2, 1216, 12, 'rgba(233,216,255,.45)');

    return cv;
  }

  /* ============================================================
     08.11 한정 클리어 인증 카드
     ============================================================ */
  function certCard(sum, grade) {
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var g = grade || gradeOf(sum.score);

    bg(c, 'rgb(255,209,102)');
    stars(c, 120, 1);

    // 금장 테두리
    c.strokeStyle = 'rgba(255,209,102,.9)';
    c.lineWidth = 5;
    rr(c, 40, 40, W - 80, H - 80, 22); c.stroke();
    c.strokeStyle = 'rgba(255,209,102,.35)';
    c.lineWidth = 1.6;
    rr(c, 58, 58, W - 116, H - 116, 16); c.stroke();

    // 모서리 장식
    [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]].forEach(function (p) {
      c.save();
      c.translate(p[0], p[1]);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#FFD166';
      c.shadowColor = '#FFD166'; c.shadowBlur = 20;
      c.fillRect(-9, -9, 18, 18);
      c.restore();
    });

    // 상단
    tracks(c, 'LIMITED CLEAR CERTIFICATE', W / 2, 130, 20, 'rgba(255,243,196,.85)', 6);

    var tg = c.createLinearGradient(0, 190, 0, 330);
    tg.addColorStop(0, '#FFFBE6');
    tg.addColorStop(0.5, '#FFD166');
    tg.addColorStop(1, '#FF9F43');
    c.font = 'bold 200px "GmarketSansBold", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(255,209,102,.9)'; c.shadowBlur = 60;
    c.fillStyle = tg;
    c.fillText('08.11', W / 2, 260);
    c.shadowBlur = 0;

    tracks(c, 'HAPPY CHANGBIN DAY', W / 2, 372, 24, '#FFC2E4', 7);
    label(c, '창빈 생일 기념 한정 클리어 인증', W / 2, 420, 20, 'rgba(233,216,255,.72)');

    // 라인 박스
    var lx = 96, lw = W - 192, ly = 470, lh = 200;
    c.fillStyle = 'rgba(11,6,22,.6)';
    rr(c, lx, ly, lw, lh, 18); c.fill();
    c.strokeStyle = 'rgba(255,209,102,.55)';
    c.lineWidth = 2;
    c.setLineDash([10, 8]);
    rr(c, lx, ly, lw, lh, 18); c.stroke();
    c.setLineDash([]);

    c.font = 'bold 27px "GmarketSansBold", sans-serif';
    c.fillStyle = '#FFF3C4';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Stray Kids everywhere all around the world', W / 2, ly + 76);
    c.fillText('You make Stray Kids STAY', W / 2, ly + 128);
    c.font = 'bold 15px "GmarketSansBold", sans-serif';
    c.fillStyle = 'rgba(255,194,228,.7)';
    c.fillText('— BOSS LEVEL · ALL 4 STAGES CLEAR —', W / 2, ly + 166);

    // 등급 · 점수
    var cols = gradeColors(g);
    var gy2 = 760;
    var gg = c.createLinearGradient(0, gy2 - 40, 0, gy2 + 40);
    gg.addColorStop(0, cols[0]); gg.addColorStop(0.55, cols[1]); gg.addColorStop(1, cols[2]);
    c.font = 'bold 66px "GmarketSansBold", sans-serif';
    c.shadowColor = cols[1]; c.shadowBlur = 34;
    c.fillStyle = gg;
    c.fillText(g, W / 2, gy2);
    c.shadowBlur = 0;
    label(c, 'FINAL GRADE · ' + sum.score.toLocaleString() + ' PTS', W / 2, gy2 + 56, 17, 'rgba(233,216,255,.7)');

    // 응원봉
    lightstick(c, 128, 900, -0.18, '#FF5CB8', 1.25);
    lightstick(c, W - 128, 900, 0.18, '#5EF2FF', 1.25);

    // 인장
    c.save();
    c.translate(W / 2, 928);
    c.strokeStyle = 'rgba(255,92,184,.85)';
    c.lineWidth = 4;
    c.beginPath(); c.arc(0, 0, 66, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,92,184,.45)';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, 58, 0, Math.PI * 2); c.stroke();
    c.rotate(-0.12);
    c.fillStyle = '#FFC2E4';
    c.font = 'bold 22px "GmarketSansBold", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('BOSS', 0, -16);
    c.fillText('CLEAR', 0, 12);
    c.font = 'bold 11px "GmarketSansBold", sans-serif';
    c.fillText('0811', 0, 38);
    c.restore();

    // 하단
    label(c, 'CHANGBIN · BOSS LEVEL', W / 2, 1058, 26, '#FFD166');
    label(c, '@현진이목소리감별사 · IG hyunjinvoice', W / 2, 1104, 17, 'rgba(233,216,255,.62)');
    tracks(c, 'made by hyunjinvoice', W / 2, 1146, 15, 'rgba(255,194,228,.7)', 2.4);
    label(c, fmtDate(sum.date || new Date()) + '  ·  창빈 생일카페 한정 카드', W / 2, 1180, 13, 'rgba(233,216,255,.38)');

    return cv;
  }

  window.Cards = {
    gradeOf: gradeOf,
    result: resultCard,
    certificate: certCard,
    W: W, H: H
  };
})();
