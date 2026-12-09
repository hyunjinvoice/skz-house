/* =========================================================
   용복이의 케이크 가게 — ending.js
   뽁아리 축하 · 0915 초 불기 · 케이크 자르기 · PNG 저장
   ========================================================= */
window.Ending = (function () {
  'use strict';

  let bound = false;
  let resized = false;

  let cv, ctx, W = 0, H = 0, dpr = 1;
  let state = null, opts = {};
  let raf = null, t0 = 0, phase = 'intro', phaseT = 0;
  let confetti = [], smoke = [], sparkles = [];
  let flame = 1, lit = true;
  let cutP = 0, clapPhase = 0, lastClap = 0, actionsShown = false;
  let layer = null, candleScreen = null, cutLineP = 0;
  let bokImg = null;

  const el = function (id) { return document.getElementById(id); };

  function start(st, o) {
    state = st; opts = o || {};
    cv = el('endingCanvas'); ctx = cv.getContext('2d');
    el('ending').classList.remove('hidden');
    document.body.classList.add('cg-ending-open');
    el('endingActions').classList.remove('show');
    el('slicePop').classList.add('hidden');
    actionsShown = false;
    phase = 'intro'; t0 = performance.now(); phaseT = 0;
    flame = 1; lit = true; cutP = 0; cutLineP = 0; clapPhase = 0; lastClap = 0;
    confetti = []; smoke = []; sparkles = [];
    layer = null;
    bokImg = new Image();
    bokImg.src = 'assets/bbokari-ending.png';

    resize();
    if (!resized) { resized = true; window.addEventListener('resize', resize); }
    if (!bound) {
      bound = true;
      cv.addEventListener('pointerdown', onTap);
      el('muteBtn').addEventListener('click', toggleMute);
      el('saveCakeBtn').addEventListener('click', saveCakePhoto);
      el('saveCardBtn').addEventListener('click', saveCard);
      el('replayBtn').addEventListener('click', function () {
        if (window.__endingRestart) window.__endingRestart();
      });
    }

    Sound.unlock();
    Sound.startMusic();
    if (window.Bgm) Bgm.pause();   /* 엔딩 생일축하 노래와 겹치지 않게 BGM은 잠깐 쉼 */
    el('muteBtn').textContent = Sound.isMuted() ? '🔇' : '🔊';
    setCaption('<strong>짝짝짝!</strong> 뽁아리 파티시에가 축하하러 왔어요');
    seedConfetti(70);
    loop(performance.now());
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    Sound.stopMusic();
    if (window.Bgm) Bgm.resume();
    document.body.classList.remove('cg-ending-open');
    if (el('ending')) el('ending').classList.add('hidden');
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
  }

  function setCaption(html) {
    const c = el('endingCaption');
    if (c) c.innerHTML = html;
  }

  function toggleMute() {
    const m = !Sound.isMuted();
    Sound.setMuted(m);
    el('muteBtn').textContent = m ? '🔇' : '🔊';
  }

  /* ---------------- 레이어 ---------------- */
  function cakeLayer() {
    if (layer) return layer;
    const c = document.createElement('canvas');
    c.width = 900; c.height = 900;
    const x = c.getContext('2d');
    Cake.render(x, state, { bg: false, package: false, flame: 0 });
    layer = c;
    return c;
  }

  function layout() {
    const mobile = W < 720;
    const cb = Cake.contentBounds(state);
    const cw = cb.halfW * 2, chgt = cb.bottom - cb.top;
    const cakeS = Math.min(W * (mobile ? 0.86 : 0.80) / cw, H * (mobile ? 0.48 : 0.60) / chgt);
    const cx = W * (mobile ? 0.47 : 0.455);
    const baseY = H * (mobile ? 0.70 : 0.755);
    const bokH = mobile ? Math.min(H * 0.19, W * 0.32) : Math.min(H * 0.30, W * 0.40);
    const bokX = W * (mobile ? 0.855 : 0.79);
    const bokBaseY = H * (mobile ? 0.805 : 0.805);
    return { cakeS: cakeS, cx: cx, baseY: baseY, bokH: bokH, bokX: bokX, bokBaseY: bokBaseY };
  }

  /* ---------------- 색종이 ---------------- */
  const CONF_COLORS = ['#FFD23F', '#FF8FA8', '#8CC9F0', '#9BE7B8', '#C7A6FF', '#FFB06B', '#FFFFFF'];
  function seedConfetti(n) {
    for (let i = 0; i < n; i++) {
      confetti.push({
        x: Math.random() * W,
        y: Math.random() * -H,
        w: 5 + Math.random() * 7,
        h: 8 + Math.random() * 9,
        vy: 0.6 + Math.random() * 1.5,
        vx: (Math.random() - 0.5) * 0.8,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.09,
        c: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)],
        sway: Math.random() * 6.28
      });
    }
  }

  /* ---------------- 그리기 ---------------- */
  function drawBg(now) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFF6D8');
    g.addColorStop(0.45, '#FFE7A9');
    g.addColorStop(1, '#F7C978');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 보케
    ctx.save();
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 14; i++) {
      const bx = (i * 137.5 + 60) % W;
      const by = (i * 211 + 90) % (H * 0.62);
      const r = 24 + (i % 5) * 18;
      const rg = ctx.createRadialGradient(bx, by, 1, bx, by, r);
      rg.addColorStop(0, 'rgba(255,255,255,.95)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
    }
    ctx.restore();

    // 테이블
    const ty = H * 0.80;
    const tg = ctx.createLinearGradient(0, ty - 30, 0, H);
    tg.addColorStop(0, '#F3D19B');
    tg.addColorStop(1, '#D9A664');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(0, ty);
    ctx.quadraticCurveTo(W / 2, ty - 46, W, ty);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, ty + 2);
    ctx.quadraticCurveTo(W / 2, ty - 44, W, ty + 2);
    ctx.stroke();

    // 조명
    const lg = ctx.createRadialGradient(W * 0.45, H * 0.30, 20, W * 0.45, H * 0.36, Math.max(W, H) * 0.55);
    lg.addColorStop(0, 'rgba(255,255,255,.75)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H * 0.8);
  }

  function drawCake(L, now) {
    const s = L.cakeS;
    ctx.save();
    ctx.translate(L.cx, L.baseY);
    ctx.scale(s, s);
    ctx.translate(-450, -760);
    const li = cakeLayer();
    ctx.drawImage(li, 0, 0);

    // 초 불꽃 (동적)
    if (state.decor.candle === '0915') {
      const g = Cake.geometry(state);
      const items = Cake.candleGeom(state, g);
      items.sort(function (a, b) { return a.y - b.y; }).forEach(function (c, i) {
        if (flame <= 0.02) return;
        const wob = Math.sin(now / 150 + i * 2) * 2;
        ctx.save();
        ctx.globalAlpha = Math.min(1, flame);
        ctx.translate(c.x + wob * 0.6, c.y - c.h - 14);
        ctx.scale(flame, flame);
        const fg = ctx.createRadialGradient(0, 4, 1, 0, 0, 16);
        fg.addColorStop(0, '#FFFDF0');
        fg.addColorStop(0.35, '#FFD54A');
        fg.addColorStop(0.75, '#FF9A2E');
        fg.addColorStop(1, 'rgba(255,140,40,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(10, -8, 9, 9, 0, 11);
        ctx.bezierCurveTo(-9, 9, -10, -8, 0, -18);
        ctx.fill();
        // 잔불
        ctx.globalAlpha = 0.5 * flame;
        ctx.fillStyle = 'rgba(255,240,200,.9)';
        ctx.beginPath(); ctx.arc(0, 2, 4, 0, 7); ctx.fill();
        ctx.restore();
      });
      candleScreen = items.map(function (c) {
        return {
          x: L.cx + (c.x - 450) * s,
          y: L.baseY + (c.y - c.h - 10 - 760) * s
        };
      });
    } else {
      candleScreen = null;
    }
    ctx.restore();
  }

  function drawCutLine(L) {
    if (cutLineP <= 0) return;
    const s = L.cakeS;
    const g = Cake.geometry(state);
    const top = g.topTier.topY + g.topTier.ry * 0.2;
    const bottom = g.tiers[0].botY - 6;
    const x0 = 450, x1 = 450;
    const yTop = L.baseY + (top - 760) * s;
    const yBot = L.baseY + (bottom - 760) * s;
    const w = 380 * s * 0.35;
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = 'rgba(120,80,20,.55)';
    ctx.lineWidth = Math.max(1.5, 3 * s);
    ctx.beginPath();
    ctx.moveTo(L.cx + x0 * 0 + 0, yTop);
    ctx.lineTo(L.cx, yTop + (yBot - yTop) * cutLineP);
    ctx.stroke();
    // 잘린 틈 (살짝 벌어짐)
    if (cutLineP > 0.6) {
      const open = (cutLineP - 0.6) / 0.4;
      ctx.globalAlpha = 0.5 * open;
      ctx.fillStyle = 'rgba(120,70,20,.55)';
      ctx.beginPath();
      ctx.moveTo(L.cx - 1, yTop);
      ctx.lineTo(L.cx - w * 0.08 * open, yBot);
      ctx.lineTo(L.cx + w * 0.08 * open, yBot);
      ctx.lineTo(L.cx + 1, yTop);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawKnife(L, now) {
    if (phase !== 'cut') return;
    const p = Math.min(1, cutLineP);
    const topY = L.baseY - 400 * L.cakeS;
    const botY = L.baseY - 30 * L.cakeS;
    const y = topY + (botY - topY) * p;
    const x = L.cx + 8;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.05);
    // 칼날
    const g = ctx.createLinearGradient(0, -10, 0, 34);
    g.addColorStop(0, '#F4F6F8');
    g.addColorStop(0.5, '#C9D3DC');
    g.addColorStop(1, '#8E9AA6');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-13, -16);
    ctx.lineTo(13, -16);
    ctx.lineTo(13, 44);
    ctx.quadraticCurveTo(0, 58, -13, 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,90,100,.5)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // 손잡이
    ctx.fillStyle = '#6B4A2A';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-9, -96, 18, 82, 6);
    else ctx.rect(-9, -96, 18, 82);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.fillRect(-4, -94, 4, 78);
    ctx.restore();
  }

  function drawBbokari(L, now) {
    if (!bokImg || !bokImg.complete || !bokImg.naturalWidth) return;
    const aspect = bokImg.naturalWidth / bokImg.naturalHeight;
    const h = L.bokH;
    const w = h * aspect;
    // 등장
    const tin = Math.min(1, (now - t0) / 750);
    const ease = 1 - Math.pow(1 - tin, 3);
    const x = L.bokX + (1 - ease) * W * 0.35;
    const y = L.bokBaseY;

    // 박수 바운스
    let bounce = 0, tilt = 0;
    if (phase !== 'done' && now - lastClap < 260) {
      const k = (now - lastClap) / 260;
      bounce = Math.sin(k * Math.PI) * h * 0.045;
      tilt = Math.sin(k * Math.PI * 2) * 0.035;
    }
    const breathe = Math.sin(now / 900) * h * 0.006;

    ctx.save();
    ctx.globalAlpha = ease;
    ctx.translate(x, y - bounce - breathe);
    ctx.rotate(tilt);

    // 그림자
    ctx.save();
    ctx.globalAlpha = 0.22 * ease;
    ctx.fillStyle = '#7A4A12';
    ctx.beginPath();
    ctx.ellipse(0, 6, w * 0.34, h * 0.035, 0, 0, 7);
    ctx.fill();
    ctx.restore();

    ctx.drawImage(bokImg, -w / 2, -h, w, h);
    ctx.restore();

    // 짝! 글자
    if (phase !== 'done' && now - lastClap < 420) {
      const k = (now - lastClap) / 420;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.95;
      ctx.font = '800 ' + Math.round(18 + 10 * (1 - k)) + 'px system-ui, sans-serif';
      ctx.fillStyle = '#FF6E8E';
      ctx.textAlign = 'center';
      ctx.fillText('짝!', x - w * 0.55, y - h * 0.72 - k * 26);
      ctx.fillText('짝!', x + w * 0.55, y - h * 0.80 - k * 26);
      ctx.restore();
    }
  }

  function drawConfetti(dt) {
    confetti.forEach(function (p) {
      p.y += p.vy * dt * 0.06 * 16;
      p.x += Math.sin((p.y + p.sway) / 40) * 0.8;
      p.rot += p.vr;
      if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.5 + Math.abs(Math.cos(p.rot)) * 0.5));
      ctx.restore();
    });
  }

  function drawSmoke(dt) {
    smoke.forEach(function (p, i) {
      p.y -= 0.9 * dt * 0.06 * 16;
      p.x += p.vx;
      p.r += 0.5;
      p.a -= 0.012;
      if (p.a <= 0) { smoke.splice(i, 1); return; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.a);
      ctx.fillStyle = '#D9C7A8';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      ctx.restore();
    });
  }

  function drawSparkles(dt) {
    sparkles.forEach(function (p, i) {
      p.life -= dt;
      if (p.life <= 0) { sparkles.splice(i, 1); return; }
      const k = 1 - p.life / p.max;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.translate(p.x, p.y + k * 20);
      ctx.rotate(k * 2);
      ctx.fillStyle = p.c;
      star(ctx, 0, 0, p.r * (1 - k * 0.5), 5);
      ctx.fill();
      ctx.restore();
    });
  }

  function star(c, x, y, r, n) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + i * Math.PI / n;
      const rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath();
  }

  function drawHint(now) {
    if (phase !== 'wait' && phase !== 'intro') return;
    if (!candleScreen || !candleScreen.length) return;
    const p = candleScreen[Math.floor(candleScreen.length / 2)];
    const k = (Math.sin(now / 320) + 1) / 2;
    ctx.save();
    ctx.globalAlpha = 0.55 + k * 0.45;
    ctx.strokeStyle = '#FF7D3B';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(p.x, p.y - 10, 46 + k * 8, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  /* ---------------- 루프 ---------------- */
  let last = 0;
  function loop(now) {
    const dt = Math.min(40, now - last || 16);
    last = now;
    const T = now - t0;
    const L = layout();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawBg(now);
    drawConfetti(dt);
    drawCake(L, now);
    drawCutLine(L);
    drawKnife(L, now);
    drawBbokari(L, now);
    drawSmoke(dt);
    drawSparkles(dt);
    drawHint(now);

    // 박수
    if (phase === 'intro' || phase === 'wait') {
      if (now - lastClap > 640) {
        lastClap = now;
        Sound.clap();
        sparkles.push({
          x: L.bokX + (Math.random() - 0.5) * 40,
          y: L.bokBaseY - L.bokH * 0.85,
          r: 6 + Math.random() * 6, life: 600, max: 600,
          c: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)]
        });
      }
    }

    // 진행
    if (phase === 'intro' && T > 2500) {
      phase = 'wait';
      setCaption('<strong>0915</strong> 초를 후~ 불어서 꺼 주세요! (초를 콕 눌러도 돼요)');
    }
    if (phase === 'wait' && T > 16000) {
      doBlow();
    }
    if (phase === 'blow') {
      flame = Math.max(0, 1 - (now - phaseT) / 620);
      if (flame <= 0 && lit) { lit = false; }
      if (now - phaseT > 950) { phase = 'precut'; phaseT = now; setCaption('이제 케이크를 잘라 볼까요? 🔪'); }
    }
    if (phase === 'precut' && now - phaseT > 800) {
      phase = 'cut'; phaseT = now;
      Sound.knife();
    }
    if (phase === 'cut') {
      cutLineP = Math.min(1, (now - phaseT) / 1000);
      if (cutLineP >= 1 && !actionsShown) {
        phase = 'done'; phaseT = now;
        showSlice();
      }
    }
    if (phase === 'done' && !actionsShown && now - phaseT > 1100) {
      actionsShown = true;
      el('endingActions').classList.add('show');
      setCaption('단면까지 완벽해! <strong>필릭스 생일 축하해 🎂</strong>');
    }
    if (now - phaseT < 1500 && phase === 'done') {
      if (Math.random() < 0.4) {
        sparkles.push({
          x: W * (0.2 + Math.random() * 0.6),
          y: H * (0.2 + Math.random() * 0.4),
          r: 5 + Math.random() * 7, life: 900, max: 900,
          c: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)]
        });
      }
    }

    raf = requestAnimationFrame(loop);
  }

  function onTap(e) {
    if (phase === 'wait') {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (!candleScreen) return;
      const hit = candleScreen.some(function (p) { return Math.hypot(p.x - x, p.y - y) < 110; });
      if (hit) doBlow();
      else doBlow();
    }
  }

  function doBlow() {
    if (phase !== 'wait' && phase !== 'intro') return;
    if (phase === 'intro') { phase = 'wait'; }
    phase = 'blow'; phaseT = performance.now();
    Sound.blow();
    const L = layout();
    const pts = candleScreen || [{ x: L.cx, y: L.baseY - 250 }];
    pts.forEach(function (p) {
      for (let i = 0; i < 3; i++) {
        smoke.push({
          x: p.x + (Math.random() - 0.5) * 12,
          y: p.y - 14,
          r: 4 + Math.random() * 4,
          vx: (Math.random() - 0.5) * 0.6,
          a: 0.55
        });
      }
    });
    setCaption('후~ 🌬️ 초가 꺼졌어요!');
  }

  function showSlice() {
    const box = el('slicePop');
    const c = el('endingSlice');
    c.width = 560; c.height = 560;
    Cake.renderSlice(c.getContext('2d'), state, 560, 560);
    const names = state.filling.map(function (k, i) {
      return tierLabel(i) + ' ' + Cake.FILLINGS[k].name;
    }).join(' · ');
    el('slicePopText').textContent = names;
    box.classList.remove('hidden');
    Sound.sparkle();
    setCaption('칼로 싹! 단면까지 예쁘게 나왔어요');
    setTimeout(function () { box.classList.add('hidden'); }, 3600);
  }

  function tierLabel(i) {
    const n = state.tiers;
    if (n === 1) return '1단';
    if (n === 2) return i === 0 ? '아래단' : '위단';
    return ['아래단', '가운데단', '위단'][i];
  }

  /* ---------------- PNG 저장 ---------------- */
  function download(canvas, name) {
    canvas.toBlob(function (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }, 'image/png');
    if (window.__toast) window.__toast('PNG로 저장했어요! 사진첩을 확인해 보세요');
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
  }

  function drawCakeTo(c, x, y, w, h) {
    const src = document.createElement('canvas');
    src.width = 900; src.height = 900;
    Cake.render(src.getContext('2d'), state, { bg: true, package: false, flame: 0 });
    c.save();
    roundRect(c, x, y, w, h, 28);
    c.clip();
    const zoom = 1.46;
    const sw = 900 / zoom;
    const sx = 450 - sw / 2;
    const sy = 600 - sw / 2;
    const k = Math.max(w / sw, h / sw);
    const dw = sw * k, dh = sw * k;
    c.drawImage(src, sx, sy, sw, sw, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    c.restore();
  }

  function saveCakePhoto() {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1350;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 1350);
    g.addColorStop(0, '#FFFBEB'); g.addColorStop(1, '#FFE7A9');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);

    x.fillStyle = '#D98A00';
    x.font = '900 30px "Trebuchet MS", system-ui, sans-serif';
    x.textAlign = 'center';
    x.fillText('0915  BAKERY', 540, 84);
    x.fillStyle = '#6B4A12';
    x.font = '900 52px system-ui, sans-serif';
    x.fillText('용복이의 케이크 가게', 540, 146);
    x.fillStyle = '#B09055';
    x.font = '600 24px system-ui, sans-serif';
    x.fillText('FELIX BIRTHDAY CAKE · ' + new Date().toLocaleDateString('ko-KR'), 540, 186);

    drawCakeTo(x, 60, 220, 960, 960);
    x.strokeStyle = 'rgba(217,164,60,.5)'; x.lineWidth = 4;
    roundRect(x, 60, 220, 960, 960, 28); x.stroke();

    const info = [
      Cake.SHAPE_NAMES[state.shape] + ' · ' + state.tiers + '단 · ' + (state.size === 'mini' ? '미니' : '홀케이크'),
      Cake.COLORS[state.cream.color].name + ' 크림',
      state.filling.map(function (k, i) { return tierLabel(i) + ' ' + Cake.FILLINGS[k].name; }).join(' / ')
    ];
    x.fillStyle = '#8A6A2E';
    x.font = '700 22px system-ui, sans-serif';
    info.forEach(function (t, i) { x.fillText(t, 540, 1218 + i * 30); });

    // 제작자 크레딧
    x.fillStyle = '#B9A075';
    x.font = '600 18px system-ui, sans-serif';
    x.fillText('made by @현진이목소리감별사  ·  IG hyunjinvoice', 540, 1326);

    download(c, 'felix-cake.png');
  }

  function saveCard() {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1500;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 1500);
    g.addColorStop(0, '#FFFBEB'); g.addColorStop(0.55, '#FFF3D2'); g.addColorStop(1, '#FFE4A6');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1500);

    // 테두리
    x.strokeStyle = '#F2C14E'; x.lineWidth = 8;
    roundRect(x, 26, 26, 1028, 1448, 40); x.stroke();

    x.textAlign = 'center';
    x.fillStyle = '#D98A00';
    x.font = '900 28px "Trebuchet MS", system-ui, sans-serif';
    x.fillText('0915  BAKERY', 540, 100);
    x.fillStyle = '#6B4A12';
    x.font = '900 56px system-ui, sans-serif';
    x.fillText('용복이의 케이크 가게', 540, 166);
    x.fillStyle = '#B09055';
    x.font = '700 24px system-ui, sans-serif';
    x.fillText('FELIX · 0915 HAPPY BIRTHDAY', 540, 204);

    // 케이크
    drawCakeTo(x, 60, 236, 600, 600);
    x.strokeStyle = 'rgba(217,164,60,.5)'; x.lineWidth = 4;
    roundRect(x, 60, 236, 600, 600, 24); x.stroke();

    // 단면
    const sc = document.createElement('canvas');
    sc.width = 560; sc.height = 560;
    Cake.renderSlice(sc.getContext('2d'), state, 560, 560);
    x.fillStyle = '#FFFDF4';
    roundRect(x, 690, 236, 330, 600, 24); x.fill();
    x.strokeStyle = 'rgba(217,164,60,.5)'; x.stroke();
    x.fillStyle = '#B0567A';
    x.font = '900 22px system-ui, sans-serif';
    x.fillText('단면 인증', 855, 280);
    x.drawImage(sc, 700, 300, 310, 360);
    x.fillStyle = '#8A6A2E';
    x.font = '700 18px system-ui, sans-serif';
    state.filling.forEach(function (k, i) {
      const f = Cake.FILLINGS[k];
      x.fillStyle = f.color;
      x.beginPath(); x.arc(724, 700 + i * 30, 9, 0, 7); x.fill();
      x.fillStyle = '#8A6A2E';
      x.textAlign = 'left';
      x.fillText(tierLabel(i) + ' · ' + f.name, 744, 707 + i * 30);
      x.textAlign = 'center';
    });

    // 정보
    const rows = [
      ['시트', Cake.SHAPE_NAMES[state.shape] + ' · ' + state.tiers + '단 · ' + (state.size === 'mini' ? '미니 케이크' : '홀케이크')],
      ['크림', Cake.COLORS[state.cream.color].name + ' · ' + { solid: '단색', gradient: '그라데이션', twotone: '투톤', mix: '직접 믹스' }[state.cream.style]],
      ['파이핑', '손짜기 · ' + (Cake.TIPS[state.piping.tip] ? Cake.TIPS[state.piping.tip].name : '별 모양')],
      ['포장', Cake.BOXES[state.box.design].name + ' · 리본'],
      ['토핑', state.toppings.length + '개 · 스프링클 ' + state.sprinkles.length + '줄']
    ];
    x.textAlign = 'left';
    rows.forEach(function (r, i) {
      const y = 900 + i * 46;
      x.fillStyle = '#C79A4A';
      x.font = '800 22px system-ui, sans-serif';
      x.fillText(r[0], 100, y);
      x.fillStyle = '#6B4A12';
      x.font = '600 22px system-ui, sans-serif';
      x.fillText(r[1], 250, y);
      x.strokeStyle = 'rgba(217,164,60,.25)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(100, y + 16); x.lineTo(980, y + 16); x.stroke();
    });

    // 메시지 카드
    x.fillStyle = '#FFFDF4';
    roundRect(x, 100, 1140, 880, 190, 24); x.fill();
    x.strokeStyle = '#F5D57F'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#FF8FA8';
    x.font = '900 24px system-ui, sans-serif';
    x.fillText('MESSAGE', 132, 1186);
    x.fillStyle = '#8A6A2E';
    x.font = '600 26px system-ui, sans-serif';
    const lines = wrap(x, state.box.card || '', 800, 26).slice(0, 4);
    lines.forEach(function (l, i) { x.fillText(l, 132, 1236 + i * 36); });
    x.fillStyle = '#D98A00';
    x.font = '800 22px system-ui, sans-serif';
    x.fillText('🎂  용복아 생일 축하해!  ·  0915', 132, 1300);

    // 엔딩 캐릭터
    if (bokImg && bokImg.complete && bokImg.naturalWidth) {
      const h = 200, w = h * bokImg.naturalWidth / bokImg.naturalHeight;
      x.drawImage(bokImg, 900 - w, 1090, w, h);
    }

    x.textAlign = 'center';
    x.fillStyle = '#B09055';
    x.font = '700 20px system-ui, sans-serif';
    x.fillText('made with ♥  ·  0915 BAKERY', 540, 1400);
    x.fillStyle = '#B9A075';
    x.font = '600 18px system-ui, sans-serif';
    x.fillText('made by @현진이목소리감별사  ·  IG hyunjinvoice', 540, 1432);

    download(c, 'felix-cake-card.png');
  }

  function wrap(c, text, maxW, size) {
    c.save();
    c.font = '600 ' + size + 'px system-ui, sans-serif';
    const lines = [];
    let line = '';
    String(text).split('').forEach(function (ch) {
      if (ch === '\n') { lines.push(line); line = ''; return; }
      const tst = line + ch;
      if (c.measureText(tst).width > maxW && line) { lines.push(line); line = ch; }
      else line = tst;
    });
    if (line) lines.push(line);
    c.restore();
    return lines;
  }

  return { start: start, stop: stop, saveCakePhoto: saveCakePhoto, saveCard: saveCard };
})();
