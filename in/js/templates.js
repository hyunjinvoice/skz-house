/* ==========================================================================
   빵집 정인 0208 · 생일 스토리 템플릿 20종 (1080 × 1920)
   attachments/index-1.html 의 캔버스 렌더링 로직을 그대로 옮겨 왔습니다.
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const W = 1080, H = 1920;
  let g = null; // current 2d context

  const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function box(x, y, w, h, c, r = 0) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function dot(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function txt(s, x, y, size, font, c, max = 980, o = {}) {
    g.save(); g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    let z = size;
    const set = () => (g.font = `${o.w || 400} ${z}px "${font}", sans-serif`);
    set();
    while (g.measureText(s).width > max && z > 14) { z -= 2; set(); }
    if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 35; }
    if (o.stroke) { g.lineWidth = z * 0.16; g.lineJoin = 'round'; g.strokeStyle = o.stroke; g.strokeText(s, x, y); }
    g.fillStyle = c; g.fillText(s, x, y); g.restore();
  }
  function heartPath(x, y, w, h) {
    g.moveTo(x + w / 2, y + h);
    g.bezierCurveTo(x - w * 0.22, y + h * 0.52, x + w * 0.02, y - h * 0.14, x + w / 2, y + h * 0.2);
    g.bezierCurveTo(x + w * 0.98, y - h * 0.14, x + w * 1.22, y + h * 0.52, x + w / 2, y + h);
    g.closePath();
  }
  function heart(x, y, s, c) { g.fillStyle = c; g.beginPath(); heartPath(x - s / 2, y - s / 2, s, s); g.fill(); }
  function star(x, y, r, c, n = 4, k = 0.3) {
    g.fillStyle = c; g.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.fill();
  }
  function flower(x, y, r, c, m) {
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; dot(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, c); }
    dot(x, y, r * 0.34, m);
  }
  function torn(x, y, w, h, c, seed) {
    const R = rnd(seed), p = [];
    const e = (ax, ay, bx, by) => { for (let i = 0; i < 22; i++) { const t = i / 22; p.push([ax + (bx - ax) * t + (R() - 0.5) * 16, ay + (by - ay) * t + (R() - 0.5) * 16]); } };
    e(x, y, x + w, y); e(x + w, y, x + w, y + h); e(x + w, y + h, x, y + h); e(x, y + h, x, y);
    g.save(); g.shadowColor = '#0003'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = c;
    g.beginPath(); p.forEach((q) => g.lineTo(...q)); g.fill(); g.restore();
  }
  function tape(x, y, a, c) { g.save(); g.translate(x, y); g.rotate(a); box(-90, -24, 180, 48, c); g.restore(); }
  function grid(c, step) {
    g.strokeStyle = c; g.lineWidth = 2;
    for (let x = 0; x <= W; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  }
  function scatter(seed, n, f) { const R = rnd(seed); for (let i = 0; i < n; i++) f(R() * W, R() * H, R); }
  function cut(s, y, size) {
    const cs = ['#c9478a', '#4f6296', '#a98bd0', '#8fb0de', '#e8dcc0', '#d76a36', '#a4806a'], a = [...s], w = Math.min(size, 980 / a.length);
    let x = 540 - w * a.length / 2;
    a.forEach((ch, i) => {
      if (ch !== ' ') {
        g.save(); g.translate(x + w / 2, y); g.rotate((i % 3 - 1) * 0.07);
        const c = cs[i % 7]; box(-w * 0.47, -w * 0.62, w * 0.94, w * 1.24, c);
        txt(ch, 0, 4, w * 0.95, i % 2 ? 'Abril Fatface' : 'Black Han Sans', i % 7 == 4 ? '#4f6296' : '#fffaf0', w * 0.9);
        g.restore();
      }
      x += w;
    });
  }
  function bow(x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#b92d36';
    for (const d of [-1, 1]) {
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 80, -110, d * 190, -90, d * 160, 0); g.bezierCurveTo(d * 190, 80, d * 70, 70, 0, 0); g.fill();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(d * 100, 150); g.lineTo(d * 55, 135); g.lineTo(d * 35, 170); g.fill();
    }
    dot(0, 0, 34, '#8f1f28'); g.restore();
  }

  /* slot: [x, y, w, h, rotationDeg, shape] · frame: [pad, color, bottomPad] */
  const T = [
    {
      n: '스크랩북', title: 'HAPPY BIRTHDAY', msg: '태어나줘서 고마워',
      slots: [[50, 170, 500, 520, -5, 'heart'], [560, 330, 460, 480, 4], [50, 1250, 460, 560, -4], [540, 1170, 490, 500, 5]],
      bg() { box(0, 0, W, H, '#d9c0aa'); box(0, 0, W, 880, '#eee3d8'); grid('#cdbbab66', 72); box(0, 880, W, 1040, '#d9c0aa'); },
      under(s, i) { const [x, y, w, h] = s; if (i) torn(x - 24, y - 24, w + 48, h + 48, '#fbf8f2', i + 3); else { g.fillStyle = '#b8926f'; g.beginPath(); heartPath(x - 30, y - 28, w + 60, h + 60); g.fill(); } },
      over(t, m) {
        flower(120, 140, 85, '#7c93c9', '#fff'); flower(110, 850, 75, '#c77d78', '#eee3d8'); flower(990, 1100, 80, '#b7a0d4', '#fff');
        star(930, 880, 48, '#efbd45'); star(990, 945, 28, '#efbd45'); heart(870, 190, 190, '#eeb0bb'); txt('♥', 870, 180, 56, 'Gaegu', '#a82f45');
        const p = t.split(' '); cut(p[0], 930, 140); cut(p.slice(1).join(' '), 1085, 118);
        torn(240, 1790, 600, 90, '#fbf8f2', 9); txt(m, 540, 1836, 52, 'Gaegu', '#5a4034', 560, { w: 700 });
      }
    },
    {
      n: '폴라로이드', title: '생일 축하해!', msg: '오늘의 주인공은 너', frame: [28, '#fffdf8', 100],
      slots: [[110, 330, 520, 500, -7], [470, 780, 500, 480, 6], [130, 1300, 540, 430, -3]],
      bg() { box(0, 0, W, H, '#b98b5e'); scatter(5, 2600, (x, y, R) => dot(x, y, 2 + R() * 4, R() > 0.5 ? '#9c6f45' : '#d2a97c')); },
      over(t, m) {
        torn(100, 120, 880, 150, '#fdf3c9', 2); txt(t, 540, 198, 100, 'Gaegu', '#3d2b1f', 820, { w: 700 });
        [[370, 300], [720, 750], [400, 1270]].forEach(([x, y], i) => tape(x, y, (i - 1) * 0.15, '#f2d8a7cc'));
        heart(880, 520, 130, '#d9534f'); star(150, 1090, 70, '#ffe27a', 5, 0.45);
        torn(200, 1790, 680, 100, '#fffdf8', 7); txt(m, 540, 1840, 54, 'Gaegu', '#3d2b1f', 630, { w: 700 });
      }
    },
    {
      n: '네컷사진', title: 'HBD', msg: '2026 우리의 생일 네컷',
      slots: [[150, 150, 780, 370], [150, 545, 780, 370], [150, 940, 780, 370], [150, 1335, 780, 370]],
      bg() { box(0, 0, W, H, '#bcd3f2'); for (let x = 0; x < W; x += 90) box(x, 0, 45, H, '#c9ddf7'); box(110, 100, 860, 1750, '#141416', 16); },
      over(t, m) { txt(t, 540, 1752, 70, 'Abril Fatface', '#fff', 780); txt(m, 540, 1815, 36, 'Gowun Dodum', '#c9c9cf', 780); heart(120, 110, 110, '#ff7fa5'); star(965, 1330, 70, '#ffe369', 5, 0.45); }
    },
    {
      n: 'Y2K 창', title: 'HAPPY B-DAY', msg: 'level up! 생일 축하해',
      slots: [[90, 420, 700, 520], [330, 1060, 660, 420], [90, 1560, 420, 270]],
      bg() { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#8fd3ff'); l.addColorStop(1, '#ffb3e6'); box(0, 0, W, H, l); grid('#ffffff55', 90); },
      under([x, y, w, h]) {
        box(x - 8, y - 62, w + 16, h + 70, '#2b2a60'); box(x - 4, y - 58, w + 8, h + 62, '#d7d5e8'); box(x, y - 52, w, 44, '#6a5acd');
        txt('birthday.jpg', x + 14, y - 30, 36, 'VT323', '#fff', w - 140, { align: 'left' });
        [0, 1, 2].forEach((i) => { box(x + w - 46 - i * 46, y - 48, 38, 36, '#eeedf7'); txt(['×', '□', '–'][i], x + w - 27 - i * 46, y - 31, 32, 'VT323', '#222'); });
      },
      over(t, m) { txt(t, 540, 200, 170, 'VT323', '#fff', 980, { stroke: '#5b2a86' }); txt(m, 540, 310, 54, 'Jua', '#5b2a86'); star(920, 520, 80, '#fff36d'); star(180, 1180, 100, '#fff'); star(900, 1700, 110, '#fff36d'); heart(900, 860, 150, '#ff4fa8'); }
    },
    {
      n: '매거진', title: 'BIRTHDAY', msg: '오늘의 커버 스타',
      slots: [[0, 0, W, H]],
      bg() { box(0, 0, W, H, '#222'); },
      over(t, m) {
        let l = g.createLinearGradient(0, 0, 0, 520); l.addColorStop(0, '#000b'); l.addColorStop(1, '#0000'); box(0, 0, W, 520, l);
        l = g.createLinearGradient(0, 1350, 0, H); l.addColorStop(0, '#0000'); l.addColorStop(1, '#000d'); box(0, 1350, W, 570, l);
        txt(t, 540, 330, 230, 'Abril Fatface', '#fff', 990); txt('HAPPY · SPECIAL ISSUE', 540, 470, 36, 'Gowun Dodum', '#fff');
        txt(m, 70, 1600, 100, 'Nanum Myeongjo', '#fff', 940, { align: 'left', w: 800 }); box(70, 1670, 180, 8, '#ff5a4e');
        txt('단 하루뿐인 특별판', 70, 1730, 44, 'Gowun Dodum', '#fff', 900, { align: 'left' });
      }
    },
    {
      n: '영화 필름', title: 'HAPPY BIRTHDAY', msg: '너라는 영화의 새 장면',
      slots: [[140, 380, 800, 400], [140, 820, 800, 400], [140, 1260, 800, 400]],
      bg() { box(0, 0, W, H, '#12100e'); box(60, 330, 960, 1380, '#2a2521'); for (let y = 350; y < 1690; y += 70) { box(78, y, 40, 38, '#e9e0cf', 7); box(962, y, 40, 38, '#e9e0cf', 7); } },
      over(t, m) { txt(t, 540, 190, 100, 'Abril Fatface', '#e9c873'); txt('★ ★ ★', 540, 280, 36, 'Gowun Dodum', '#e9c873'); txt(m, 540, 1800, 58, 'Nanum Myeongjo', '#f1e9da'); }
    },
    {
      n: '러블리 하트', title: 'Happy Birthday', msg: '세상에서 제일 사랑해',
      slots: [[190, 370, 700, 660, 0, 'heart'], [60, 1130, 470, 450, -6, 'heart'], [550, 1280, 470, 450, 6, 'heart']],
      bg() { box(0, 0, W, H, '#ffdbe5'); scatter(11, 70, (x, y, R) => heart(x, y, 20 + R() * 35, R() > 0.5 ? '#ffc0d1' : '#fff0f4')); },
      under([x, y, w, h]) {
        g.fillStyle = '#fff'; g.beginPath(); heartPath(x - 20, y - 20, w + 40, h + 40); g.fill();
        g.save(); g.setLineDash([2, 34]); g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = '#ff8fab';
        g.beginPath(); heartPath(x - 34, y - 32, w + 68, h + 66); g.stroke(); g.restore();
      },
      over(t, m) { txt(t, 540, 210, 130, 'Pacifico', '#e0426f', 960, { stroke: '#fff' }); txt(m, 540, 1830, 66, 'Jua', '#b72e57'); }
    },
    {
      n: '네온 파티', title: 'HAPPY BIRTHDAY', msg: '오늘 밤은 네가 주인공',
      slots: [[100, 430, 880, 640, 0, 'round'], [100, 1130, 420, 520, 0, 'round'], [560, 1130, 420, 520, 0, 'round']],
      bg() { box(0, 0, W, H, '#0d0a24'); scatter(3, 220, (x, y, R) => dot(x, y, 1 + R() * 3, '#ffffffaa')); },
      under([x, y, w, h], i) { g.save(); g.shadowColor = g.strokeStyle = ['#ff4fd8', '#3ee6ff', '#ffe45c'][i]; g.shadowBlur = 45; g.lineWidth = 24; g.beginPath(); g.roundRect(x, y, w, h, 40); g.stroke(); g.restore(); },
      over(t, m) {
        const p = t.split(' ');
        txt(p[0], 540, 180, 150, 'Black Han Sans', '#fff', 960, { glow: '#ff4fd8' });
        txt(p.slice(1).join(' '), 540, 320, 130, 'Black Han Sans', '#fff', 960, { glow: '#3ee6ff' });
        txt(m, 540, 1780, 64, 'Jua', '#ffe45c', 960, { glow: '#ff9d00' });
        star(80, 380, 60, '#ffe45c'); star(1000, 1090, 50, '#ff4fd8');
      }
    },
    {
      n: '미니멀', title: '생일 축하해', msg: '12월의 어느 좋은 날',
      slots: [[110, 150, 860, 1000], [520, 1200, 450, 500]],
      bg() { box(0, 0, W, H, '#f4f4f1'); },
      over(t, m) {
        txt(t, 110, 1320, 72, 'Nanum Myeongjo', '#1d1d1b', 370, { align: 'left', w: 800 }); box(110, 1400, 70, 3, '#1d1d1b');
        txt(m, 110, 1460, 34, 'Nanum Myeongjo', '#55554f', 380, { align: 'left' }); txt('happy birthday to you', 110, 1780, 30, 'Nanum Myeongjo', '#88887f', 800, { align: 'left' });
      }
    },
    {
      n: '체크 리본', title: 'HAPPY BIRTHDAY', msg: '달콤한 하루 보내', frame: [22, '#fffaf0', 22],
      slots: [[200, 420, 680, 680, 0, 'circle'], [90, 1220, 430, 500, -4], [560, 1220, 430, 500, 4]],
      bg() { box(0, 0, W, H, '#fff7e8'); for (let i = 0; i < W; i += 120) box(i, 0, 60, H, '#c7373d30'); for (let i = 0; i < H; i += 120) box(0, i, W, 60, '#c7373d30'); },
      over(t, m) {
        box(70, 110, 940, 220, '#fffaf0', 110); txt(t, 540, 190, 84, 'Abril Fatface', '#a5252c', 840);
        txt(m, 540, 278, 46, 'Gaegu', '#a5252c', 760, { w: 700 }); bow(540, 420, 1); bow(300, 1215, 0.5); bow(780, 1215, 0.5);
        for (let i = 0; i < 5; i++) { const x = 380 + i * 80; box(x, 1790, 18, 80, '#7aa6d6'); star(x + 9, 1765, 26, '#f4a62a', 4, 0.5); }
      }
    },
    {
      n: '에어메일', title: '생일 축하 편지', msg: 'To. 소중한 너에게', frame: [24, '#fffdf6', 24],
      slots: [[150, 420, 780, 650, -3], [110, 1190, 400, 480, 4], [570, 1210, 400, 480, -5]],
      bg() {
        box(0, 0, W, H, '#eadcc0');
        for (let i = -H; i < W + H; i += 110) { g.save(); g.translate(i, 0); g.rotate(0.7); box(0, -800, 45, 3200, (i / 110) % 2 ? '#c9473f' : '#35629b'); g.restore(); }
        box(55, 55, 970, 1810, '#f6edd8');
      },
      over(t, m) {
        txt(t, 540, 190, 100, 'Nanum Myeongjo', '#35405c', 880, { w: 800 }); txt(m, 540, 300, 52, 'Gaegu', '#8a4b3a', 860, { w: 700 });
        g.strokeStyle = '#c9473f'; g.lineWidth = 7; for (const r of [95, 70]) { g.beginPath(); g.arc(880, 1080, r, 0, 7); g.stroke(); }
        txt('HBD', 880, 1080, 54, 'Abril Fatface', '#c9473f'); heart(540, 1780, 100, '#c9473f');
      }
    },
    {
      n: '생일 신문', title: '오늘은 네 생일!', msg: '전 국민이 축하해야 할 소식',
      slots: [[80, 500, 920, 760], [80, 1340, 440, 420]],
      bg() { box(0, 0, W, H, '#e9e5da'); },
      over(t, m) {
        box(80, 90, 920, 6, '#222'); txt('THE BIRTHDAY TIMES', 540, 160, 76, 'Abril Fatface', '#222', 920); box(80, 220, 920, 3, '#222');
        txt(t, 540, 320, 120, 'Black Han Sans', '#1c1c1c', 920); txt(m, 540, 435, 48, 'Nanum Myeongjo', '#333', 900, { w: 800 });
        txt('속보', 570, 1380, 64, 'Black Han Sans', '#b3261e', 400, { align: 'left' });
        for (let i = 0; i < 11; i++) box(570, 1445 + i * 29, i % 4 == 3 ? 270 : 430, 9, '#8d897f');
        box(80, 1820, 920, 6, '#222');
      }
    },
    {
      n: '메시지창', title: '생일 축하해 🎉', msg: '올해도 같이 놀자!',
      slots: [[90, 430, 640, 600, 0, 'round'], [350, 1090, 640, 520, 0, 'round']],
      bg() { box(0, 0, W, H, '#cfe3d4'); },
      under([x, y, w, h], i) { box(x - 18, y - 18, w + 36, h + 36, i ? '#ffe27a' : '#fff', 55); },
      over(t, m) {
        box(70, 150, 760, 170, '#fff', 60); txt(t, 450, 235, 72, 'Jua', '#222', 690);
        box(250, 1690, 760, 150, '#ffe27a', 60); txt(m, 630, 1765, 58, 'Jua', '#222', 690); txt('오전 12:00', 860, 285, 32, 'Gowun Dodum', '#55685b');
      }
    },
    {
      n: '플레이리스트', title: 'Happy Birthday To You', msg: '너를 위한 오늘의 노래',
      slots: [[110, 260, 860, 860, 0, 'round']],
      bg() { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#6e4a7e'); l.addColorStop(1, '#171019'); box(0, 0, W, H, l); },
      over(t, m) {
        txt('NOW PLAYING', 540, 160, 38, 'Gowun Dodum', '#e5d6ea'); txt(t, 110, 1240, 66, 'Jua', '#fff', 860, { align: 'left' });
        txt(m, 110, 1325, 42, 'Gowun Dodum', '#cdbbd3', 860, { align: 'left' });
        box(110, 1430, 860, 10, '#ffffff44', 5); box(110, 1430, 520, 10, '#fff', 5); dot(630, 1435, 20, '#fff');
        dot(540, 1600, 90, '#fff'); box(505, 1555, 24, 90, '#32223a'); box(551, 1555, 24, 90, '#32223a');
        for (const d of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(540 + d * 270, 1600); g.lineTo(540 + d * 200, 1555); g.lineTo(540 + d * 200, 1645); g.fill(); }
      }
    },
    {
      n: '겨울 눈', title: 'Happy Birthday', msg: '겨울에 태어난 소중한 너', frame: [20, '#fff', 20],
      slots: [[190, 390, 700, 740, 0, 'circle'], [100, 1240, 410, 460, -4], [570, 1240, 410, 460, 4]],
      bg() { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#24456f'); l.addColorStop(1, '#a9c8e4'); box(0, 0, W, H, l); scatter(21, 260, (x, y, R) => dot(x, y, 3 + R() * 8, '#ffffffcc')); },
      over(t, m) { txt(t, 540, 220, 130, 'Pacifico', '#fff', 960); txt(m, 540, 1810, 58, 'Jua', '#17345a'); [[130, 420, 55], [950, 1080, 70], [920, 360, 38]].forEach(([x, y, r]) => star(x, y, r, '#fff', 6, 0.25)); }
    },
    {
      n: '풍선 파티', title: '생일 축하해!', msg: '파티 타임', frame: [24, '#fff', 24],
      slots: [[160, 580, 760, 620, 2], [120, 1300, 390, 410, -5], [570, 1300, 390, 410, 5]],
      bg() { box(0, 0, W, H, '#fff4c9'); scatter(8, 170, (x, y, R) => { g.save(); g.translate(x, y); g.rotate(R() * 6); box(0, 0, 28, 11, ['#ef5b5b', '#3aa6a0', '#5876d6', '#f29f3d'][R() * 4 | 0]); g.restore(); }); },
      over(t, m) {
        [[150, 200, '#ef5b5b'], [330, 140, '#f29f3d'], [750, 140, '#3aa6a0'], [930, 210, '#5876d6']].forEach(([x, y, c]) => {
          g.strokeStyle = '#7b6a55'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 100); g.quadraticCurveTo(x + 40, y + 180, x, y + 260); g.stroke();
          g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 80, 105, 0, 0, 7); g.fill(); dot(x - 28, y - 40, 16, '#ffffff77');
        });
        txt(t, 540, 470, 110, 'Black Han Sans', '#d9434e', 920, { stroke: '#fff' }); txt(m, 540, 1820, 70, 'Jua', '#2f4f9c');
      }
    },
    {
      n: '체크리스트', title: '생일 할 일 목록', msg: '오늘은 전부 네 마음대로',
      slots: [[100, 1080, 420, 620, -3], [560, 1080, 420, 620, 3]],
      bg() { box(0, 0, W, H, '#fdfcf7'); for (let y = 180; y < H; y += 100) box(0, y, W, 3, '#bcd0e6'); box(120, 0, 4, H, '#e59a9a'); },
      over(t, m) {
        txt(t, 560, 230, 96, 'Gaegu', '#27364f', 820, { w: 700 });
        ['케이크 먹기', '선물 잔뜩 받기', '사진 많이 찍기', '행복하기'].forEach((s, i) => {
          const y = 430 + i * 130; g.strokeStyle = '#27364f'; g.lineWidth = 6; g.strokeRect(180, y - 32, 64, 64);
          txt('✓', 215, y - 10, 90, 'Gaegu', '#d9434e', 90, { w: 700 }); txt(s, 285, y, 70, 'Gaegu', '#27364f', 700, { align: 'left', w: 700 });
        });
        tape(310, 1075, -0.1, '#f3d77ecc'); tape(770, 1075, 0.1, '#a9d5c4cc'); txt(m, 540, 1820, 62, 'Gaegu', '#27364f', 900, { w: 700 });
      }
    },
    {
      n: '단아한 한지', title: '생신을 축하합니다', msg: '늘 건강하고 행복하세요',
      slots: [[190, 390, 700, 760, 0, 'circle'], [240, 1240, 600, 430]],
      bg() { box(0, 0, W, H, '#efe6d2'); scatter(31, 1400, (x, y, R) => box(x, y, 2 + R() * 16, 2, '#a8946c44')); g.strokeStyle = '#7c2f2a'; g.lineWidth = 6; g.strokeRect(50, 50, 980, 1820); },
      over(t, m) {
        txt(t, 540, 230, 92, 'Nanum Myeongjo', '#4a2a22', 900, { w: 800 }); txt(m, 540, 1780, 48, 'Nanum Myeongjo', '#4a2a22', 880);
        for (const [x, y] of [[190, 420], [900, 1130], [165, 1700]]) { flower(x, y, 65, '#c8646a', '#f2c14e'); flower(x + 70, y + 45, 34, '#e39a9a', '#f2c14e'); }
      }
    },
    {
      n: '팝아트 만화', title: 'HAPPY BIRTHDAY!', msg: '주인공 등장!', frame: [16, '#111', 16],
      slots: [[80, 420, 920, 600], [80, 1080, 440, 620], [560, 1080, 440, 620]],
      bg() { box(0, 0, W, H, '#ffd93b'); for (let y = 0; y < H; y += 48) for (let x = (y / 48 % 2) * 24; x < W; x += 48) dot(x, y, 7, '#f29b2c'); },
      over(t, m) {
        g.save(); g.translate(540, 230); g.scale(1, 0.31); star(0, 0, 530, '#ffffffdd', 16, 0.8); g.restore();
        txt(t, 540, 230, 100, 'Black Han Sans', '#e5343a', 860, { stroke: '#111' });
        box(190, 1750, 700, 120, '#fff', 60); g.strokeStyle = '#111'; g.lineWidth = 9; g.stroke(); txt(m, 540, 1812, 66, 'Black Han Sans', '#111', 620);
      }
    },
    {
      n: '우주여행', title: 'HAPPY BIRTHDAY', msg: '나의 우주, 생일 축하해',
      slots: [[160, 430, 760, 760, 0, 'circle'], [80, 1300, 420, 420, 0, 'circle'], [580, 1300, 420, 420, 0, 'circle']],
      bg() { box(0, 0, W, H, '#111a3a'); scatter(41, 350, (x, y, R) => dot(x, y, 1 + R() * 3, '#fff')); },
      under([x, y, w, h], i) { dot(x + w / 2, y + h / 2, w / 2 + 18, ['#ffb86b', '#8be0d0', '#c7a6ff'][i]); },
      over(t, m) {
        txt(t, 540, 220, 100, 'Black Han Sans', '#fff', 960); txt(m, 540, 1810, 58, 'Jua', '#ffd9a0');
        g.strokeStyle = '#ffd9a0'; g.lineWidth = 9; g.beginPath(); g.ellipse(540, 810, 500, 135, -0.25, 0, Math.PI); g.stroke();
        dot(920, 390, 60, '#e98274'); star(120, 1170, 55, '#ffe36e', 5, 0.45);
      }
    }
  ];

  /* ── 상태 (템플릿별 제목·메시지·사진) ─────────────────── */
  function newState() { return T.map((t) => ({ title: t.title, msg: t.msg, p: t.slots.map(() => null) })); }

  function path(s) {
    const [, , w, h, , shape] = s;
    g.beginPath();
    if (shape === 'heart') heartPath(-w / 2, -h / 2, w, h);
    else if (shape === 'circle') g.ellipse(0, 0, w / 2, h / 2, 0, 0, 7);
    else g.roundRect(-w / 2, -h / 2, w, h, shape === 'round' ? 40 : 0);
  }
  function clamp(p, s) {
    const k = Math.max(s[2] / p.img.width, s[3] / p.img.height) * p.z;
    const mx = (p.img.width * k - s[2]) / 2, my = (p.img.height * k - s[3]) / 2;
    p.x = Math.max(-mx, Math.min(mx, p.x)); p.y = Math.max(-my, Math.min(my, p.y));
    return k;
  }

  function render(ctx, i, mark, st, sel) {
    g = ctx;
    const t = T[i];
    ctx.clearRect(0, 0, W, H);
    t.bg();
    t.slots.forEach((s, j) => {
      const [x, y, w, h, r = 0, shape] = s, p = st.p[j];
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(r * Math.PI / 180); g.translate(-x - w / 2, -y - h / 2);
      if (t.under) t.under(s, j);
      if (t.frame) {
        const [a, c, b] = t.frame;
        g.save(); g.shadowColor = '#0004'; g.shadowBlur = 22; g.shadowOffsetY = 10; g.fillStyle = c;
        g.beginPath();
        if (shape === 'circle') g.ellipse(x + w / 2, y + h / 2, w / 2 + a, h / 2 + a, 0, 0, 7);
        else g.rect(x - a, y - a, w + a * 2, h + a + b);
        g.fill(); g.restore();
      }
      g.translate(x + w / 2, y + h / 2); g.save(); path(s); g.clip();
      if (p) {
        const k = clamp(p, s);
        g.drawImage(p.img, p.x - p.img.width * k / 2, p.y - p.img.height * k / 2, p.img.width * k, p.img.height * k);
      } else {
        g.fillStyle = ['#a9a3b5', '#bcb6c6', '#9a94a8', '#b2adbd'][j % 4];
        g.fillRect(-w / 2, -h / 2, w, h);
        if (w < W) { txt('+', 0, -30, 100, 'Jua', '#fff'); txt('사진 ' + (j + 1), 0, 60, 46, 'Jua', '#fff', w - 40); }
        else txt('+ 사진 넣기', 0, 0, 70, 'Jua', '#fff');
      }
      g.restore();
      if (mark && j === sel) { g.setLineDash([24, 16]); g.lineWidth = 10; g.strokeStyle = '#6b45c6'; path(s); g.stroke(); }
      g.restore();
    });
    t.over(st.title, st.msg);
  }

  function hit(st, i, pt) {
    const s = T[i].slots;
    for (let j = s.length - 1; j >= 0; j--) {
      const [x, y, w, h, r = 0] = s[j];
      const a = -r * Math.PI / 180, dx = pt[0] - x - w / 2, dy = pt[1] - y - h / 2;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2) return j;
    }
    return -1;
  }

  function local(pt, s) {
    const [x, y, w, h, r = 0] = s;
    const a = -r * Math.PI / 180, dx = pt[0] - x - w / 2, dy = pt[1] - y - h / 2;
    return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function loadPhoto(file) {
    return new Promise((ok, no) => {
      const im = new Image(), u = URL.createObjectURL(file);
      im.onload = () => {
        URL.revokeObjectURL(u);
        const k = Math.min(1, 2400 / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        ok(c);
      };
      im.onerror = no; im.src = u;
    });
  }

  IN.TPL = { W, H, T, newState, render, hit, local, loadPhoto, helpers: { txt, box, dot, heart, star, flower } };
})();
