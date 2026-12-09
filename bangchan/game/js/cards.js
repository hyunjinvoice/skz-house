/* =========================================================
   CHAN'S BACKSTAGE MISSION · cards.js
   결과 카드 PNG (1080 x 1350) — 제작자 표기 포함
   ========================================================= */
window.Cards = (function () {
  'use strict';

  const W = 1080, H = 1350;
  const C = {
    ink: '#4A1919', ink2: '#7C4B46', ink3: '#A87C76',
    coral: '#FF6B6B', coralD: '#E04848', coralDD: '#B62F2F',
    coralL: '#FFE2DC', cream: '#FFF3F1', paper: '#FFFCFB', gold: '#F3B15E', goldL: '#FFE0AE'
  };
  const FONT = 'GmarketSans, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

  function loadImage(src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitText(ctx, text, maxW, startSize, weight, family) {
    let size = startSize;
    do {
      ctx.font = `${weight} ${size}px ${family || FONT}`;
      if (ctx.measureText(text).width <= maxW) break;
      size -= 2;
    } while (size > 12);
    return size;
  }

  function mmss(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function iconURI(id) {
    if (id === 'wolfchan') return null;
    const svg = Art.icon(id);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  async function build(r) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');

    try {
      await document.fonts.load(`900 60px GmarketSans`);
      await document.fonts.load(`700 30px GmarketSans`);
      await document.fonts.ready;
    } catch (e) {}

    /* ---------- background ---------- */
    ctx.fillStyle = C.cream;
    ctx.fillRect(0, 0, W, H);

    const band = ctx.createLinearGradient(0, 0, 240, 640);
    band.addColorStop(0, '#FF9A88');
    band.addColorStop(.45, '#F35E5E');
    band.addColorStop(1, '#C93535');
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, W, 620);

    // spotlight cones
    ctx.save();
    ctx.globalAlpha = .16;
    const beam = (ox, spread) => {
      const g = ctx.createLinearGradient(0, 0, 0, 640);
      g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ox - 24, -20); ctx.lineTo(ox + 24, -20);
      ctx.lineTo(ox + spread, 640); ctx.lineTo(ox - spread, 640);
      ctx.closePath(); ctx.fill();
    };
    beam(250, 300); beam(830, 320);
    ctx.restore();

    // 1003 watermark
    ctx.save();
    ctx.globalAlpha = .07;
    ctx.fillStyle = '#FFF6EE';
    ctx.font = `900 260px ${FONT}`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('1003', W - 20, 588);
    ctx.restore();

    // little stars
    ctx.save();
    ctx.fillStyle = 'rgba(255,246,238,.55)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 173 + 60) % W, y = (i * 97 + 40) % 600;
      const rr = 1.6 + (i % 3);
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    /* ---------- cream sheet ---------- */
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.moveTo(0, 632);
    ctx.quadraticCurveTo(W / 2, 574, W, 632);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fill();

    // dotted texture on sheet
    ctx.save();
    ctx.fillStyle = 'rgba(74,25,25,.06)';
    for (let y = 660; y < H; y += 26) {
      for (let x = 18; x < W; x += 26) {
        ctx.beginPath(); ctx.arc(x, y, 1.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    /* ---------- header ---------- */
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(255,229,220,.95)';
    ctx.font = `700 25px ${FONT}`;
    ctx.letterSpacing = '8px';
    ctx.fillText('BANG CHAN · 1997.10.03', W / 2, 96);
    ctx.letterSpacing = '0px';

    ctx.fillStyle = '#FFF6F1';
    let s = fitText(ctx, "CHAN'S BACKSTAGE", 880, 74, 900);
    ctx.font = `900 ${s}px ${FONT}`;
    ctx.fillText("CHAN'S BACKSTAGE", W / 2, 196);

    s = fitText(ctx, 'MISSION', 880, 74, 900);
    ctx.fillStyle = C.goldL;
    ctx.font = `900 ${s}px ${FONT}`;
    ctx.fillText('MISSION', W / 2, 278);

    ctx.fillStyle = 'rgba(255,229,220,.9)';
    ctx.font = `700 24px ${FONT}`;
    ctx.letterSpacing = '6px';
    ctx.fillText(r.success ? 'STAGE REPORT · CURTAIN UP' : 'STAGE REPORT · TIME UP', W / 2, 328);
    ctx.letterSpacing = '0px';

    /* ---------- grade stamp ---------- */
    const cx = W / 2, cy = 486, R = 118;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-7 * Math.PI / 180);
    ctx.beginPath(); ctx.arc(0, 0, R + 16, 0, Math.PI * 2);
    ctx.setLineDash([9, 9]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,236,224,.75)';
    ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = C.paper; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = C.coralD; ctx.stroke();
    ctx.fillStyle = C.coralDD;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText('FINAL GRADE', 0, -54);
    const gtxt = r.grade.short;
    s = fitText(ctx, gtxt, R * 1.6, 52, 900);
    ctx.font = `900 ${s}px ${FONT}`;
    ctx.fillStyle = C.coralDD;
    ctx.fillText(gtxt, 0, 18);
    ctx.fillStyle = C.ink2;
    ctx.font = `700 18px ${FONT}`;
    ctx.fillText(r.success ? '무대 완성' : '다시 도전', 0, 56);
    ctx.restore();

    /* ---------- stats panel ---------- */
    const PX = 84, PY = 656, PW = W - PX * 2, PH = 330;
    ctx.save();
    ctx.shadowColor = 'rgba(74,25,25,.10)';
    ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.paper;
    roundRect(ctx, PX, PY, PW, PH, 34); ctx.fill();
    ctx.restore();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#F6CFC6';
    roundRect(ctx, PX, PY, PW, PH, 34); ctx.stroke();

    const rows = [
      ['수집한 아이템', `${r.collected} / ${r.total}`],
      ['무대 설치 정확도', `${r.accuracy}%`],
      ['남은 시간', mmss(r.left)],
      ['오답 클릭', `${r.wrong}회`]
    ];
    rows.forEach((row, i) => {
      const y = PY + 62 + i * 62;
      ctx.textAlign = 'left';
      ctx.fillStyle = C.ink2;
      ctx.font = `700 27px ${FONT}`;
      ctx.fillText(row[0], PX + 42, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.ink;
      ctx.font = `900 36px ${FONT}`;
      ctx.fillText(row[1], PX + PW - 42, y + 2);
      if (i < rows.length - 1) {
        ctx.beginPath(); ctx.moveTo(PX + 42, y + 24); ctx.lineTo(PX + PW - 42, y + 24);
        ctx.strokeStyle = 'rgba(246,207,198,.85)'; ctx.lineWidth = 2; ctx.stroke();
      }
    });
    // accuracy bar
    const bx = PX + 42, by = PY + PH - 42, bw = PW - 84;
    ctx.fillStyle = '#FFE7E1';
    roundRect(ctx, bx, by, bw, 12, 6); ctx.fill();
    ctx.fillStyle = C.coralD;
    roundRect(ctx, bx, by, Math.max(16, bw * (r.accuracy / 100)), 12, 6); ctx.fill();

    /* ---------- item icons ---------- */
    const icons = DATA.ITEMS;
    const iw = 66, gap = (W - 120 - iw * icons.length) / (icons.length - 1);
    const iy = 1032;
    const imgs = await Promise.all(icons.map(it => {
      if (it.icon === 'wolfchan') return loadImage('assets/wolfchan.png');
      return loadImage(iconURI(it.icon));
    }));
    icons.forEach((it, i) => {
      const x = 60 + i * (iw + gap);
      const got = r.got[it.id];
      ctx.save();
      ctx.globalAlpha = got ? 1 : .22;
      const im = imgs[i];
      if (im) ctx.drawImage(im, x, iy, iw, iw);
      ctx.restore();
      if (!got) {
        ctx.strokeStyle = 'rgba(74,25,25,.18)';
        ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
        roundRect(ctx, x - 3, iy - 3, iw + 6, iw + 6, 10); ctx.stroke(); ctx.setLineDash([]);
      }
    });

    /* ---------- quote ---------- */
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink;
    s = fitText(ctx, 'Stray Kids everywhere all around the world', 940, 34, 900);
    ctx.font = `900 ${s}px ${FONT}`;
    ctx.fillText('Stray Kids everywhere all around the world', W / 2, 1168);

    ctx.fillStyle = C.coralD;
    s = fitText(ctx, 'You make Stray Kids STAY', 940, 34, 900);
    ctx.font = `900 ${s}px ${FONT}`;
    ctx.fillText('You make Stray Kids STAY', W / 2, 1212);

    ctx.fillStyle = C.ink3;
    ctx.font = `700 20px ${FONT}`;
    ctx.letterSpacing = '5px';
    ctx.fillText('10.03 HAPPY BIRTHDAY, CHAN', W / 2, 1262);
    ctx.letterSpacing = '0px';

    /* ---------- wolfchan ---------- */
    const wolf = await loadImage('assets/wolfchan.png');
    if (wolf) ctx.drawImage(wolf, W - 128, 1120, 104, 104);

    /* ---------- credit ---------- */
    ctx.textAlign = 'center';
    ctx.fillStyle = C.ink3;
    ctx.font = `700 17px ${FONT}`;
    ctx.letterSpacing = '2px';
    ctx.fillText('made by hyunjinvoice', W / 2, 1308);
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = 'rgba(168,124,118,.9)';
    ctx.fillText('@현진이목소리감별사 · IG hyunjinvoice', W / 2, 1332);
    ctx.letterSpacing = '0px';

    return { canvas: cv, dataURL: cv.toDataURL('image/png') };
  }

  return { build };
})();
