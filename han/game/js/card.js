/* 클리어 인증 카드 PNG (1080 × 1350) */
(function () {
  'use strict';
  const HD = window.HD;

  const W = 1080;
  const H = 1350;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function leaf(ctx, x, y, len, wid, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid, -len * 0.3, -wid * 0.9, -len * 0.85, 0, -len);
    ctx.bezierCurveTo(wid * 0.9, -len * 0.85, wid, -len * 0.3, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, -len * 0.92);
    ctx.stroke();
    ctx.restore();
  }

  function drawCrystal(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 220 * s);
    g.addColorStop(0, 'rgba(255,246,230,0.95)');
    g.addColorStop(0.45, 'rgba(255,214,178,0.55)');
    g.addColorStop(1, 'rgba(168,230,207,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 220 * s, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createLinearGradient(-90 * s, -130 * s, 90 * s, 130 * s);
    grad.addColorStop(0, '#FFF4E6');
    grad.addColorStop(0.35, '#FFC9A2');
    grad.addColorStop(0.7, '#8FE0BE');
    grad.addColorStop(1, '#F7A9A0');
    ctx.beginPath();
    ctx.moveTo(0, -130 * s);
    ctx.lineTo(52 * s, -40 * s);
    ctx.lineTo(34 * s, 70 * s);
    ctx.lineTo(0, 110 * s);
    ctx.lineTo(-34 * s, 70 * s);
    ctx.lineTo(-52 * s, -40 * s);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,238,0.95)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -130 * s);
    ctx.lineTo(0, 110 * s);
    ctx.moveTo(-52 * s, -40 * s);
    ctx.lineTo(52 * s, -40 * s);
    ctx.stroke();

    // 반짝임
    [[-140, -70, 22], [130, -30, 16], [90, 80, 12]].forEach(([x, y, r]) => {
      ctx.fillStyle = 'rgba(255,246,238,0.95)';
      ctx.beginPath();
      ctx.moveTo(x * s, (y - r) * s);
      ctx.quadraticCurveTo(x * s, y * s, (x + r) * s, y * s);
      ctx.quadraticCurveTo(x * s, y * s, x * s, (y + r) * s);
      ctx.quadraticCurveTo(x * s, y * s, (x - r) * s, y * s);
      ctx.quadraticCurveTo(x * s, y * s, x * s, (y - r) * s);
      ctx.fill();
    });
    ctx.restore();
  }

  function loadImages(keys) {
    return Promise.all(
      keys.map(
        (k) =>
          new Promise((resolve) => {
            const it = HD.data.items.find((x) => x.key === k);
            if (!it || !it.img) return resolve(null);
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = it.img;
          })
      )
    );
  }

  async function render() {
    const st = HD.data.state;
    const c = document.getElementById('cardCanvas');
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // 배경
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF7EF');
    bg.addColorStop(0.45, '#FFE9D6');
    bg.addColorStop(1, '#FFDCC4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 태양
    const sun = ctx.createRadialGradient(850, 220, 20, 850, 220, 300);
    sun.addColorStop(0, 'rgba(255,231,196,0.95)');
    sun.addColorStop(0.5, 'rgba(255,214,169,0.5)');
    sun.addColorStop(1, 'rgba(255,214,169,0)');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(850, 220, 300, 0, Math.PI * 2);
    ctx.fill();

    // 잎 장식
    const greens = ['#1D4F42', '#2E7D63', '#3FA07F', '#57B893', '#6FD3AE'];
    const leaves = [
      [10, 400, 190, 95, -0.35], [26, 560, 160, 82, 0.3],
      [1080, 420, 200, 100, 0.4], [1074, 600, 160, 80, -0.25],
      [14, 1080, 170, 88, 0.55], [1086, 1080, 170, 88, -0.55],
    ];
    leaves.forEach(([x, y, l, w, r], i) => leaf(ctx, x, y, l, w, r, greens[i % greens.length], 0.85));

    // 테두리
    ctx.strokeStyle = 'rgba(224,101,47,0.55)';
    ctx.lineWidth = 4;
    roundRect(ctx, 34, 34, W - 68, H - 68, 40);
    ctx.stroke();
    ctx.setLineDash([3, 12]);
    ctx.strokeStyle = 'rgba(224,101,47,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, 52, 52, W - 104, H - 104, 32);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';

    // 상단 문구
    ctx.fillStyle = 'rgba(122,82,64,0.8)';
    ctx.font = '600 20px Georgia, "Apple SD Gothic Neo", serif';
    ctx.letterSpacing = '6px';
    ctx.fillText("STRAY KIDS · HAN · BIRTHDAY ADVENTURE", W / 2, 140);

    // 타이틀
    ctx.fillStyle = '#B94A1D';
    ctx.font = '700 54px Georgia, "Apple SD Gothic Neo", serif';
    ctx.fillText("HAN'S DREAM", W / 2, 210);

    const tg = ctx.createLinearGradient(0, 230, 0, 330);
    tg.addColorStop(0, '#E0652F');
    tg.addColorStop(0.6, '#FF9E6D');
    tg.addColorStop(1, '#F6C87A');
    ctx.fillStyle = tg;
    ctx.font = '800 104px Georgia, "Apple SD Gothic Neo", serif';
    ctx.fillText('ADVENTURE', W / 2, 320);

    ctx.fillStyle = '#2E7D63';
    ctx.font = '700 38px Georgia, "Apple SD Gothic Neo", serif';
    ctx.letterSpacing = '14px';
    ctx.fillText('J U N G L E', W / 2, 380);
    ctx.letterSpacing = '0px';

    // 수정
    drawCrystal(ctx, W / 2, 560, 1.0);

    // 배지
    ctx.fillStyle = 'rgba(74,42,28,0.92)';
    roundRect(ctx, W / 2 - 168, 690, 336, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#FFF6EE';
    ctx.font = '700 17px Georgia, serif';
    ctx.letterSpacing = '3.4px';
    ctx.fillText('DREAM CRYSTAL CLEAR', W / 2, 720);
    ctx.letterSpacing = '0px';

    // 아이콘 8개 (여덟 개의 빛 = 스키주 8마리)
    const keys = ['bbokari', 'leebit', 'dwaekki', 'jiniret', 'puppym', 'foxiny', 'wolfchan', 'hanquokka'];
    const imgs = await loadImages(keys);
    const n = keys.length;
    const gap = 112;
    const startX = W / 2 - ((n - 1) * gap) / 2;
    const iy = 840;
    keys.forEach((k, i) => {
      const cx = startX + i * gap;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(cx, iy, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224,101,47,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (imgs[i]) {
        const img = imgs[i];
        const max = 74;
        const scale = Math.min(max / img.width, max / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, cx - w / 2, iy + 34 - h, w, h);
      }
    });

    // 09.14
    ctx.fillStyle = '#4A2A1C';
    ctx.font = '700 34px Georgia, "Apple SD Gothic Neo", serif';
    ctx.letterSpacing = '10px';
    ctx.fillText('HAPPY HAN DAY', W / 2, 980);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#E0652F';
    ctx.font = '800 92px Georgia, "Apple SD Gothic Neo", serif';
    ctx.letterSpacing = '12px';
    ctx.fillText('09.14', W / 2, 1072);
    ctx.letterSpacing = '0px';

    // 스탯
    const mins = HD.data.state.endedAt && HD.data.state.startedAt ? Math.max(1, Math.round((HD.data.state.endedAt - HD.data.state.startedAt) / 60000)) : 0;
    const stats = [
      ['LIGHTS', '8 / 8'],
      ['CLUES', '3 / 3'],
      ['REPTILES', `${HD.data.state.reptiles.length} / 4`],
      ['TIME', mins ? `${mins} MIN` : '—'],
    ];
    const sw = 168;
    const sx0 = W / 2 - (stats.length * sw) / 2;
    stats.forEach(([label, val], i) => {
      const x = sx0 + i * sw + sw / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      roundRect(ctx, x - 76, 1112, 152, 66, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224,101,47,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#B94A1D';
      ctx.font = '700 22px Georgia, serif';
      ctx.fillText(val, x, 1143);
      ctx.fillStyle = 'rgba(122,82,64,0.85)';
      ctx.font = '600 12px Georgia, serif';
      ctx.letterSpacing = '2px';
      ctx.fillText(label, x, 1165);
      ctx.letterSpacing = '0px';
    });

    ctx.fillStyle = 'rgba(122,82,64,0.9)';
    ctx.font = '500 22px "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
    ctx.fillText('한이의 꿈속 정글을 끝까지 걸었어요 · 여덟 개의 빛을 모두 모았어요', W / 2, 1222);

    // 제작자 크레딧 (하단)
    ctx.fillStyle = 'rgba(255,251,245,0.82)';
    roundRect(ctx, W / 2 - 250, 1246, 500, 66, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,101,47,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(74,42,28,0.55)';
    ctx.font = '600 18px Georgia, "Apple SD Gothic Neo", serif';
    ctx.letterSpacing = '1.5px';
    ctx.fillText('@현진이목소리감별사  ·  IG hyunjinvoice', W / 2, 1276);
    ctx.fillStyle = 'rgba(74,42,28,0.4)';
    ctx.font = '500 13px Georgia, "Apple SD Gothic Neo", serif';
    ctx.fillText('made by hyunjinvoice', W / 2, 1302);
    ctx.letterSpacing = '0px';

    return c;
  }

  async function download() {
    const c = await render();
    const name = 'HAN_DREAM_JUNGLE_0914.png';
    return new Promise((resolve) => {
      if (c.toBlob) {
        c.toBlob((blob) => {
          if (!blob) return resolve(false);
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            URL.revokeObjectURL(url);
            a.remove();
          }, 1500);
          resolve(true);
        }, 'image/png');
      } else {
        const a = document.createElement('a');
        a.href = c.toDataURL('image/png');
        a.download = name;
        a.click();
        resolve(true);
      }
    });
  }

  HD.card = { render, download };
})();
