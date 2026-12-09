/* ============================================================
   sprites.js — 캔버스 드로잉 (창빈 히어로 · 돼끼 · 보스 · 배경)
   ============================================================ */
(function () {
  'use strict';

  var SPR = {};

  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  SPR.rr = rr;

  function glow(ctx, color, blur) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }
  function noGlow(ctx) {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  /* ==========================================================
     히어로 — 창빈 (청키한 체형의 치비 캐릭터)
     팔은 어깨 → 팔꿈치 → 손 두 마디로 그린다. 먼 쪽 팔은 몸통보다 먼저(뒤에) 그려서
     어깨·팔꿈치·손 위치가 자연스럽게 이어지도록 했다.
     ========================================================== */
  function capsule(ctx, x1, y1, x2, y2, w, col) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  /* 어깨(sx,sy)에서 a1 방향으로 위팔, a2 방향으로 아래팔 → 손
     한 줄기(어깨-팔꿈치-손)로 이어 그려서 팔꿈치가 꺾여도 이음매가 없고,
     어두운 테두리를 먼저 깔아 후디 위에서도 팔이 또렷하게 보인다. */
  function limb(ctx, sx, sy, a1, a2, w, col, handR, glowCol, outline) {
    var L1 = 11, L2 = 10;
    var ex = sx + Math.cos(a1) * L1, ey = sy + Math.sin(a1) * L1;
    var hx = ex + Math.cos(a2) * L2, hy = ey + Math.sin(a2) * L2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outline || '#2A1550';
    ctx.lineWidth = w + 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    ctx.stroke();
    if (glowCol) glow(ctx, glowCol, 12);
    ctx.fillStyle = '#FFD9C0';
    ctx.beginPath(); ctx.arc(hx, hy, handR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,44,24,.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(hx, hy, handR, 0, Math.PI * 2); ctx.stroke();
    if (glowCol) {
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(hx, hy, handR + 2.6, 0, Math.PI * 2); ctx.stroke();
      noGlow(ctx);
    }
    return { x: hx, y: hy };
  }

  SPR.drawHero = function (ctx, x, y, o) {
    o = o || {};
    var f = o.facing || 1;
    var t = o.t || 0;
    var anim = o.anim || 'idle';
    var boost = !!o.boost;
    var hurt = o.hurt || 0;

    ctx.save();
    ctx.translate(x, y);
    var S = o.scale || 1.22;
    ctx.scale(S, S);

    /* 그림자 */
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#05020C';
    ctx.beginPath();
    ctx.ellipse(0, 1, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (boost) {
      glow(ctx, '#5EF2FF', 26);
      ctx.strokeStyle = 'rgba(94,242,255,.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -28, 27 + Math.sin(t * 7) * 2, 40, 0, 0, Math.PI * 2);
      ctx.stroke();
      noGlow(ctx);
    }

    /* 피격 깜빡임 */
    if (hurt > 0 && Math.floor(t * 24) % 2 === 0) ctx.globalAlpha = 0.45;

    ctx.scale(f, 1);

    var run = anim === 'run';
    var air = anim === 'jump';
    var dash = anim === 'dash';
    var atk = anim === 'attack';
    var atkK = atk ? Math.min(1, Math.max(0, (o.atkT != null ? o.atkT : 0.2) / 0.12)) : 0;
    var bob = run ? Math.sin(t * 15) * 1.6 : Math.sin(t * 3) * 1.2;
    var lean = run ? 0.05 : (dash ? 0.14 : (atk ? 0.05 : 0));
    ctx.rotate(lean);

    var hipY = -22 + bob * 0.3;
    var bodyY = -48 + bob;
    var shY = bodyY + 11;
    var legSwing = run ? Math.sin(t * 15) : 0;

    /* ---- 다리 ---- */
    ctx.save();
    ctx.translate(0, hipY);
    ctx.save();
    ctx.rotate(run ? legSwing * 0.55 : (air ? -0.5 : 0));
    ctx.fillStyle = '#2C1B4D';
    rr(ctx, -9, 0, 9, 20, 4); ctx.fill();
    ctx.fillStyle = '#F2ECFF';
    rr(ctx, -12, 16, 15, 8, 4); ctx.fill();
    ctx.fillStyle = '#7C4DFF';
    rr(ctx, -12, 20, 15, 4, 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(run ? -legSwing * 0.55 : (air ? 0.35 : 0));
    ctx.fillStyle = '#3B2470';
    rr(ctx, 1, 0, 9, 20, 4); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    rr(ctx, -2, 16, 15, 8, 4); ctx.fill();
    ctx.fillStyle = '#FF5CB8';
    rr(ctx, -2, 20, 15, 4, 2); ctx.fill();
    ctx.restore();
    ctx.restore();

    /* ---- 팔 각도 ---- */
    var fa1 = 1.56, fb = 0.12;     /* 먼팔(뒤) 위팔각 · 팔꿈치 굽힘 */
    var na1 = 1.2, nb = 0.26;      /* 앞팔 */
    if (run) {
      var sw = Math.sin(t * 15);
      fa1 = 1.42 - sw * 0.5;  fb = 0.5 + Math.max(0, -sw) * 0.45;
      na1 = 1.3 + sw * 0.5;   nb = 0.55 + Math.max(0, sw) * 0.45;
    } else if (air) {
      fa1 = -0.7; fb = 0.35;
      na1 = -0.35; nb = 0.5;
    } else if (dash) {
      fa1 = 2.5; fb = 0.1;
      na1 = 2.28; nb = 0.14;
    } else if (atk) {
      fa1 = 2.0 - atkK * 0.12; fb = 0.45;
      na1 = 1.2 - atkK * 1.22; nb = 0.24 - atkK * 0.12;
    } else {
      var br = Math.sin(t * 2.4) * 0.05;
      na1 += br; fa1 -= br;
    }

    /* ---- 먼팔 (몸통보다 뒤) ---- */
    limb(ctx, -14.5, shY, fa1, fa1 - fb, 8.2, '#5A2FC0', 4.2, null, '#231040');

    /* ---- 몸통 (후디) ---- */
    var g = ctx.createLinearGradient(0, bodyY, 0, hipY + 4);
    g.addColorStop(0, '#8A5CFF');
    g.addColorStop(0.55, '#6B3BE0');
    g.addColorStop(1, '#3E1F86');
    ctx.fillStyle = g;
    rr(ctx, -16, bodyY, 32, 28, 11); ctx.fill();
    ctx.fillStyle = '#5530B0';
    ctx.beginPath();
    ctx.ellipse(-2, bodyY + 3, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(233,216,255,.16)';
    rr(ctx, -10, bodyY + 17, 20, 7, 3); ctx.fill();
    ctx.strokeStyle = '#E9D8FF';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, bodyY + 6); ctx.lineTo(-4, bodyY + 12);
    ctx.moveTo(3, bodyY + 6); ctx.lineTo(3, bodyY + 12);
    ctx.stroke();

    /* ---- 응원봉 (등 뒤) ---- */
    if (!dash) {
      ctx.save();
      ctx.translate(-21, bodyY + 2);
      ctx.rotate(-0.8 + Math.sin(t * 2.2) * 0.08);
      ctx.fillStyle = '#E9D8FF';
      rr(ctx, -1.6, -2, 3.2, 21, 1.6); ctx.fill();
      ctx.fillStyle = '#A07CFF';
      rr(ctx, -1.6, 12, 3.2, 7, 1.6); ctx.fill();
      glow(ctx, '#FF5CB8', 14);
      ctx.fillStyle = '#FFC2E4';
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      noGlow(ctx);
      ctx.restore();
    }

    /* ---- 앞팔 ---- */
    var hand = limb(ctx, 14.5, shY, na1, na1 - nb, 8.8, '#8B5CF6', atk ? 5.4 : 4.7, boost ? '#5EF2FF' : null, '#2A1550');

    /* ---- 머리 ---- */
    var headY = bodyY - 15;
    ctx.fillStyle = '#F5C4A8';
    rr(ctx, -5, headY + 10, 10, 7, 3); ctx.fill();
    ctx.fillStyle = '#FFD9C0';
    ctx.beginPath();
    ctx.ellipse(0, headY, 16.5, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(-16, headY + 2, 3.6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#171022';
    ctx.beginPath();
    ctx.ellipse(0, headY - 5, 17, 12.5, 0, Math.PI * 1.02, Math.PI * 2.02);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, headY - 4);
    ctx.quadraticCurveTo(-12, headY + 6, -6, headY + 1);
    ctx.quadraticCurveTo(-3, headY - 2, 0, headY - 4);
    ctx.quadraticCurveTo(2, headY + 6, 8, headY + 2);
    ctx.quadraticCurveTo(14, headY - 1, 16, headY - 5);
    ctx.quadraticCurveTo(8, headY - 18, 0, headY - 18);
    ctx.quadraticCurveTo(-9, headY - 18, -16, headY - 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(160,124,255,.75)';
    ctx.beginPath();
    ctx.ellipse(5, headY - 11, 7, 3.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1A1024';
    if (hurt > 0) {
      ctx.lineWidth = 2; ctx.strokeStyle = '#1A1024';
      ctx.beginPath();
      ctx.moveTo(2, headY - 1); ctx.lineTo(7, headY + 3);
      ctx.moveTo(7, headY - 1); ctx.lineTo(2, headY + 3);
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(4.5, headY + 1, 2.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(11, headY + 1, 2.3, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(5.3, headY - 0.4, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(11.8, headY - 0.4, 0.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#1A1024';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1.5, headY - 4); ctx.lineTo(7, headY - 5.4);
    ctx.moveTo(8.8, headY - 5.2); ctx.lineTo(13.5, headY - 3.6);
    ctx.stroke();
    ctx.strokeStyle = '#B4455E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (atk) ctx.arc(8, headY + 7, 3.2, 0, Math.PI, false);
    else ctx.arc(7.5, headY + 6.5, 2.6, 0.15, Math.PI - 0.3, false);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,124,170,.35)';
    ctx.beginPath(); ctx.ellipse(1.5, headY + 6, 3.4, 2, 0, 0, Math.PI * 2); ctx.fill();

    /* ---- 헤드폰 ---- */
    ctx.strokeStyle = '#A07CFF';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, headY - 2, 17.5, Math.PI * 0.86, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = '#7C4DFF';
    rr(ctx, -21, headY - 4, 7, 12, 3.2); ctx.fill();
    ctx.fillStyle = '#E9D8FF';
    rr(ctx, -19.5, headY - 1.5, 4, 7, 2); ctx.fill();

    /* ---- 공격 이펙트 (휘두른 자국) ---- */
    if (atk || (o.slash || 0) > 0) {
      var k = atk ? atkK : 1;
      ctx.save();
      ctx.globalAlpha = (atk ? 0.55 + 0.45 * k : 0.5) * (o.slash > 0 ? Math.min(1, o.slash * 6) : 1);
      glow(ctx, boost ? '#5EF2FF' : '#FF5CB8', 22);
      ctx.strokeStyle = boost ? 'rgba(94,242,255,.95)' : 'rgba(255,92,184,.95)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 20, -1.15 + (1 - k) * 0.5, 0.55 - (1 - k) * 0.3);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 26, -1.0 + (1 - k) * 0.5, 0.4 - (1 - k) * 0.3);
      ctx.stroke();
      noGlow(ctx);
      ctx.restore();
    }

    ctx.restore();
  };

  /* ==========================================================
     돼끼 (동행) — 실제 스키주 PNG를 둥실둥실
     ========================================================== */
  SPR.drawDwaekki = function (ctx, x, y, t, img, scale) {
    var s = scale || 0.24;
    var bob = Math.sin(t * 2.2) * 5;
    var tilt = Math.sin(t * 1.6) * 0.05;
    ctx.save();
    ctx.translate(x, y + bob);
    // 발밑 빛무리
    var g = ctx.createRadialGradient(0, 14, 2, 0, 14, 34);
    g.addColorStop(0, 'rgba(255,92,184,.28)');
    g.addColorStop(1, 'rgba(255,92,184,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 14, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(tilt);
    if (img && img.complete && img.naturalWidth) {
      var w = img.naturalWidth * s, h = img.naturalHeight * s;
      ctx.drawImage(img, -w / 2, -h + 12, w, h);
    } else {
      // 이미지 로드 실패 시 간단한 돼지
      ctx.fillStyle = '#FF9CCB';
      ctx.beginPath(); ctx.arc(0, -18, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF6FA8';
      ctx.beginPath(); ctx.ellipse(-14, -30, 5, 8, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(14, -30, 5, 8, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -12, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  /* ==========================================================
     코인 · 덤벨 · 응원봉 · 출구
     ========================================================== */
  SPR.coin = function (ctx, x, y, t) {
    var s = Math.abs(Math.cos(t * 3 + x * 0.01));
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 4 + x * 0.02) * 2);
    glow(ctx, '#FFD166', 16);
    var g = ctx.createLinearGradient(0, -11, 0, 11);
    g.addColorStop(0, '#FFF3C4'); g.addColorStop(.5, '#FFD166'); g.addColorStop(1, '#E8A317');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 11 * (0.35 + 0.65 * s), 11, 0, 0, Math.PI * 2); ctx.fill();
    noGlow(ctx);
    ctx.strokeStyle = 'rgba(120,70,0,.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(0, 0, 7 * (0.35 + 0.65 * s), 7, 0, 0, Math.PI * 2); ctx.stroke();
    if (s > 0.5) {
      ctx.fillStyle = '#8A5A00';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('★', 0, 0.5);
    }
    ctx.restore();
  };

  SPR.dumbbell = function (ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 3) * 3);
    ctx.rotate(Math.sin(t * 2) * 0.18);
    glow(ctx, '#5EF2FF', 18);
    ctx.fillStyle = '#2A1550';
    rr(ctx, -13, -3, 26, 6, 3); ctx.fill();
    ctx.fillStyle = '#7C4DFF';
    rr(ctx, -17, -9, 7, 18, 3); ctx.fill();
    rr(ctx, 10, -9, 7, 18, 3); ctx.fill();
    ctx.fillStyle = '#E9D8FF';
    rr(ctx, -16, -7, 4, 14, 2); ctx.fill();
    rr(ctx, 11, -7, 4, 14, 2); ctx.fill();
    noGlow(ctx);
    ctx.restore();
  };

  SPR.lightstick = function (ctx, x, y, t, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 3) * 0.12);
    ctx.fillStyle = '#241442';
    rr(ctx, -2, 0, 4, 22, 2); ctx.fill();
    glow(ctx, color || '#FF5CB8', 24);
    ctx.fillStyle = '#FFF';
    ctx.beginPath(); ctx.arc(0, -6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color || '#FF5CB8';
    ctx.beginPath(); ctx.arc(0, -6, 5, 0, Math.PI * 2); ctx.fill();
    noGlow(ctx);
    ctx.restore();
  };

  SPR.exitPortal = function (ctx, x, y, t, open) {
    ctx.save();
    ctx.translate(x, y);
    var col = open ? '#5EF2FF' : '#7C4DFF';
    var pulse = 0.75 + Math.sin(t * 4) * 0.25;
    var g = ctx.createRadialGradient(0, -44, 4, 0, -44, 52 * pulse);
    g.addColorStop(0, open ? 'rgba(94,242,255,.95)' : 'rgba(124,77,255,.55)');
    g.addColorStop(0.5, open ? 'rgba(94,242,255,.35)' : 'rgba(124,77,255,.2)');
    g.addColorStop(1, 'rgba(94,242,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -44, 40 * pulse, 50 * pulse, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    glow(ctx, col, 22);
    ctx.beginPath(); ctx.ellipse(0, -44, 26, 42, 0, 0, Math.PI * 2); ctx.stroke();
    // 문 안쪽
    ctx.fillStyle = open ? 'rgba(94,242,255,.18)' : 'rgba(124,77,255,.14)';
    ctx.beginPath(); ctx.ellipse(0, -44, 23, 39, 0, 0, Math.PI * 2); ctx.fill();
    noGlow(ctx);
    // 표지판
    ctx.fillStyle = 'rgba(11,6,22,.7)';
    rr(ctx, -30, -100, 60, 18, 9); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1;
    rr(ctx, -30, -100, 60, 18, 9); ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = 'bold 11px "GmarketSansBold", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(open ? 'EXIT' : 'LOCK', 0, -91);
    ctx.restore();
  };

  /* ==========================================================
     잡몹
     ========================================================== */
  SPR.bot = function (ctx, e, t) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h);
    var hurt = e.hurt > 0;
    ctx.fillStyle = hurt ? '#fff' : '#3A1E70';
    rr(ctx, -e.w / 2, -e.h + 8, e.w, e.h - 8, 6); ctx.fill();
    ctx.fillStyle = hurt ? '#fff' : '#7C4DFF';
    rr(ctx, -e.w / 2 + 3, -e.h + 11, e.w - 6, 6, 3); ctx.fill();
    // 눈
    glow(ctx, '#FF5CB8', 12);
    ctx.fillStyle = hurt ? '#fff' : '#FF5CB8';
    ctx.beginPath(); ctx.arc(0, -e.h + 22, 4, 0, Math.PI * 2); ctx.fill();
    noGlow(ctx);
    // 다리
    ctx.fillStyle = '#241442';
    var s = Math.sin(t * 9 + e.x) * 2;
    rr(ctx, -8, -8 + s, 5, 8, 2); ctx.fill();
    rr(ctx, 3, -8 - s, 5, 8, 2); ctx.fill();
    ctx.restore();
  };

  SPR.drone = function (ctx, e, t) {
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + Math.sin(t * 3 + e.x) * 4);
    glow(ctx, '#5EF2FF', 14);
    ctx.fillStyle = e.hurt > 0 ? '#fff' : '#2A1550';
    ctx.beginPath(); ctx.ellipse(0, 0, e.w / 2, e.h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5EF2FF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, e.w / 2, e.h / 2, 0, 0, Math.PI * 2); ctx.stroke();
    noGlow(ctx);
    ctx.fillStyle = '#FF4D6D';
    ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
    // 프로펠러
    ctx.strokeStyle = 'rgba(233,216,255,.5)';
    ctx.lineWidth = 1.4;
    var sp = Math.sin(t * 40) * 10;
    ctx.beginPath(); ctx.moveTo(-16 - sp * 0.2, -10); ctx.lineTo(-6 + sp * 0.2, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6 - sp * 0.2, -10); ctx.lineTo(16 + sp * 0.2, -10); ctx.stroke();
    ctx.restore();
  };

  /* ==========================================================
     보스 1 — NOISE WARDEN (스피커 외눈 몬스터)
     ========================================================== */
  SPR.bossWarden = function (ctx, b, t) {
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    var hurt = b.hurt > 0;
    var stun = b.state === 'stun';
    var tele = b.state === 'telegraph';
    ctx.save();
    ctx.translate(cx, cy);

    // 그림자
    ctx.fillStyle = 'rgba(5,2,12,.4)';
    ctx.beginPath(); ctx.ellipse(0, b.h / 2 + 6, b.w * 0.45, 10, 0, 0, Math.PI * 2); ctx.fill();

    var col = hurt ? '#fff' : (stun ? '#6E5A9E' : (tele ? '#FF6B6B' : '#6B3BE0'));

    // 링
    ctx.save();
    ctx.rotate(t * (stun ? 0.4 : 1.1));
    ctx.strokeStyle = 'rgba(255,92,184,.55)';
    ctx.lineWidth = 3;
    glow(ctx, '#FF5CB8', 18);
    for (var i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, b.w * 0.62, b.h * 0.34, (i * Math.PI) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    noGlow(ctx);
    ctx.restore();

    // 본체
    var g = ctx.createRadialGradient(-10, -12, 6, 0, 0, b.w * 0.55);
    g.addColorStop(0, hurt ? '#fff' : '#9B7BFF');
    g.addColorStop(0.5, col);
    g.addColorStop(1, '#241442');
    ctx.fillStyle = g;
    rr(ctx, -b.w / 2, -b.h / 2, b.w, b.h, b.h * 0.42); ctx.fill();
    ctx.strokeStyle = tele ? '#FF4D6D' : 'rgba(233,216,255,.35)';
    ctx.lineWidth = 2.4;
    rr(ctx, -b.w / 2, -b.h / 2, b.w, b.h, b.h * 0.42); ctx.stroke();

    // 스피커 원
    ctx.fillStyle = 'rgba(11,6,22,.75)';
    ctx.beginPath(); ctx.arc(0, 4, b.w * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,124,255,.7)';
    ctx.lineWidth = 1.6;
    for (var k = 1; k <= 3; k++) {
      ctx.beginPath(); ctx.arc(0, 4, b.w * 0.09 * k, 0, Math.PI * 2); ctx.stroke();
    }

    // 눈
    var eyeY = -b.h * 0.26;
    var blink = stun ? 0.2 : (Math.sin(t * 2.4) > 0.96 ? 0.15 : 1);
    glow(ctx, '#FF5CB8', 20);
    ctx.fillStyle = tele ? '#FFF06B' : '#FF5CB8';
    ctx.beginPath();
    ctx.ellipse(0, eyeY, b.w * 0.19, b.h * 0.11 * blink, 0, 0, Math.PI * 2);
    ctx.fill();
    noGlow(ctx);
    ctx.fillStyle = '#160B26';
    ctx.beginPath();
    ctx.ellipse(Math.sin(t * 1.4) * 5, eyeY, b.w * 0.06, b.h * 0.075 * blink, 0, 0, Math.PI * 2);
    ctx.fill();

    // 이빨
    ctx.fillStyle = '#E9D8FF';
    for (var j = -2; j <= 2; j++) {
      ctx.beginPath();
      ctx.moveTo(j * 12 - 4, b.h * 0.28);
      ctx.lineTo(j * 12, b.h * 0.4);
      ctx.lineTo(j * 12 + 4, b.h * 0.28);
      ctx.closePath(); ctx.fill();
    }

    // 주먹
    var swing = Math.sin(t * (stun ? 1 : 3.4)) * 14;
    [-1, 1].forEach(function (s) {
      ctx.save();
      ctx.translate(s * (b.w * 0.6), b.h * 0.18 + (s > 0 ? swing : -swing));
      ctx.fillStyle = hurt ? '#fff' : '#4A2A93';
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(233,216,255,.4)';
      ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,92,184,.7)';
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // 스턴 별
    if (stun) {
      for (var n = 0; n < 3; n++) {
        var a = t * 3 + (n * Math.PI * 2) / 3;
        ctx.fillStyle = '#FFD166';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', Math.cos(a) * 34, -b.h * 0.55 + Math.sin(a) * 8);
      }
    }
    ctx.restore();
  };

  /* ==========================================================
     보스 2 — BOSS LEVEL (최종: 아케이드 캐비닛 로봇)
     ========================================================== */
  SPR.bossFinal = function (ctx, b, t) {
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    var hurt = b.hurt > 0;
    var phase = b.phase || 1;
    var tele = b.state === 'telegraph';
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = 'rgba(5,2,12,.45)';
    ctx.beginPath(); ctx.ellipse(0, b.h / 2 + 6, b.w * 0.46, 11, 0, 0, Math.PI * 2); ctx.fill();

    // 다리
    ctx.fillStyle = '#1A1024';
    rr(ctx, -b.w * 0.32, b.h * 0.18, 16, b.h * 0.32, 6); ctx.fill();
    rr(ctx, b.w * 0.32 - 16, b.h * 0.18, 16, b.h * 0.32, 6); ctx.fill();
    ctx.fillStyle = '#7C4DFF';
    rr(ctx, -b.w * 0.34, b.h * 0.46, 22, 8, 4); ctx.fill();
    rr(ctx, b.w * 0.34 - 22, b.h * 0.46, 22, 8, 4); ctx.fill();

    // 몸체 (캐비닛)
    var g = ctx.createLinearGradient(0, -b.h / 2, 0, b.h / 2);
    g.addColorStop(0, hurt ? '#ffffff' : '#4B2A99');
    g.addColorStop(0.6, hurt ? '#fff' : '#2A1550');
    g.addColorStop(1, '#150A29');
    ctx.fillStyle = g;
    rr(ctx, -b.w / 2, -b.h * 0.42, b.w, b.h * 0.72, 12); ctx.fill();
    ctx.strokeStyle = tele ? '#FF4D6D' : (phase === 3 ? '#FF5CB8' : '#A07CFF');
    ctx.lineWidth = 2.6;
    rr(ctx, -b.w / 2, -b.h * 0.42, b.w, b.h * 0.72, 12); ctx.stroke();

    // 스크린
    var sw = b.w * 0.7, sh = b.h * 0.34;
    ctx.fillStyle = '#0A0418';
    rr(ctx, -sw / 2, -b.h * 0.36, sw, sh, 8); ctx.fill();
    var flick = 0.72 + Math.sin(t * 9) * 0.08;
    ctx.save();
    ctx.globalAlpha = flick;
    var sg = ctx.createLinearGradient(0, -b.h * 0.36, 0, -b.h * 0.36 + sh);
    sg.addColorStop(0, phase === 3 ? '#FF5CB8' : '#5EF2FF');
    sg.addColorStop(1, '#7C4DFF');
    ctx.fillStyle = sg;
    ctx.font = 'bold ' + Math.floor(b.h * 0.2) + 'px "GmarketSansBold", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = phase === 3 ? '#FF5CB8' : '#5EF2FF';
    ctx.shadowBlur = 18;
    ctx.fillText('0811', 0, -b.h * 0.19);
    ctx.restore();
    noGlow(ctx);

    // 스크린 스캔라인
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 1;
    for (var y = -b.h * 0.36; y < -b.h * 0.36 + sh; y += 4) {
      ctx.beginPath(); ctx.moveTo(-sw / 2, y); ctx.lineTo(sw / 2, y); ctx.stroke();
    }

    // 버튼 패널
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = ['#FF5CB8', '#5EF2FF', '#FFD166', '#7CFFCB', '#A07CFF'][(i + Math.floor(t * 2)) % 5];
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(-b.w * 0.22 + i * (b.w * 0.11), b.h * 0.1, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 팔 (캐논)
    var armY = -b.h * 0.1 + Math.sin(t * 2.6) * 5;
    [-1, 1].forEach(function (s) {
      ctx.save();
      ctx.translate(s * (b.w * 0.56), armY);
      ctx.rotate(s * (tele ? 0.5 : 0.12) - s * Math.sin(t * 2.6) * 0.06);
      ctx.fillStyle = hurt ? '#fff' : '#3B2470';
      rr(ctx, -10, -12, 20, 34, 8); ctx.fill();
      ctx.fillStyle = '#7C4DFF';
      ctx.beginPath(); ctx.arc(0, 24, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tele ? '#FFF06B' : (phase === 3 ? '#FF5CB8' : '#5EF2FF');
      glow(ctx, ctx.fillStyle, 16);
      ctx.beginPath(); ctx.arc(0, 24, 5.4, 0, Math.PI * 2); ctx.fill();
      noGlow(ctx);
      ctx.restore();
    });

    // 응원봉 안테나
    [-1, 1].forEach(function (s) {
      ctx.save();
      ctx.translate(s * b.w * 0.3, -b.h * 0.42);
      ctx.rotate(s * 0.35 + Math.sin(t * 1.8 + s) * 0.08);
      ctx.fillStyle = '#241442';
      rr(ctx, -2.5, -30, 5, 32, 2); ctx.fill();
      glow(ctx, '#FF5CB8', 22);
      ctx.fillStyle = '#FFC2E4';
      ctx.beginPath(); ctx.arc(0, -34, 8, 0, Math.PI * 2); ctx.fill();
      noGlow(ctx);
      ctx.restore();
    });

    // 페이즈 오라
    if (phase === 3) {
      ctx.strokeStyle = 'rgba(255,77,109,' + (0.25 + Math.sin(t * 6) * 0.15) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.w * 0.75, b.h * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ==========================================================
     배경 — 밤의 도시
     ========================================================== */
  function rnd(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  SPR.cityBackdrop = function (ctx, camX, viewW, viewH, t, world) {
    // 하늘
    var sky = ctx.createLinearGradient(0, 0, 0, viewH);
    sky.addColorStop(0, '#150A29');
    sky.addColorStop(0.45, '#2A1550');
    sky.addColorStop(1, '#4A1E63');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, viewW, viewH);

    // 별
    ctx.save();
    for (var i = 0; i < 70; i++) {
      var sx = (rnd(i * 3.1) * 2200 - camX * 0.08) % (viewW + 200);
      if (sx < 0) sx += viewW + 200;
      var sy = rnd(i * 7.7) * viewH * 0.55;
      var tw = 0.35 + Math.abs(Math.sin(t * 1.4 + i)) * 0.65;
      ctx.globalAlpha = tw * 0.8;
      ctx.fillStyle = i % 7 === 0 ? '#FFC2E4' : '#E9D8FF';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();

    // 달
    ctx.save();
    var mx = viewW * 0.82 - camX * 0.04, my = viewH * 0.16;
    glow(ctx, '#E9D8FF', 40);
    ctx.fillStyle = '#F3E9FF';
    ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
    noGlow(ctx);
    ctx.fillStyle = 'rgba(160,124,255,.18)';
    ctx.beginPath(); ctx.arc(mx - 9, my - 7, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mx + 10, my + 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 원경 스카이라인
    var layers = [
      { p: 0.12, col: '#22123C', h: 0.62, n: 16, seed: 2 },
      { p: 0.24, col: '#1B0F31', h: 0.82, n: 12, seed: 9 },
      { p: 0.38, col: '#150A28', h: 1.0, n: 9, seed: 17 }
    ];
    layers.forEach(function (L) {
      var baseY = viewH * 0.868;
      var bw = (viewW + 400) / L.n;
      for (var i = 0; i < L.n + 2; i++) {
        var bx = i * bw - ((camX * L.p) % (bw * L.n)) - bw;
        var bh = (0.28 + rnd(i + L.seed) * 0.55) * viewH * L.h;
        ctx.fillStyle = L.col;
        ctx.fillRect(bx, baseY - bh, bw - 6, bh);
        // 창문
        ctx.fillStyle = L.p < 0.3 ? 'rgba(124,77,255,.22)' : 'rgba(255,92,184,.16)';
        for (var wy = baseY - bh + 12; wy < baseY - 10; wy += 14) {
          for (var wx = bx + 8; wx < bx + bw - 16; wx += 12) {
            if (rnd(wx * 0.3 + wy * 0.7 + L.seed) > 0.55) ctx.fillRect(wx, wy, 5, 6);
          }
        }
      }
    });

    // 네온 간판 (월드 좌표 느낌으로 카메라 연동)
    var signs = [
      { x: 420, y: 0.42, text: 'BOSS LEVEL', col: '#FF5CB8' },
      { x: 1180, y: 0.5, text: 'STAY', col: '#5EF2FF' },
      { x: 1900, y: 0.36, text: 'CHANGBIN', col: '#A07CFF' },
      { x: 2700, y: 0.46, text: 'SKZOO', col: '#7CFFCB' }
    ];
    signs.forEach(function (s, idx) {
      var sx = s.x - camX * 0.55;
      if (sx < -220 || sx > viewW + 220) return;
      var sy = viewH * s.y;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.03);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = 'rgba(11,6,22,.62)';
      rr(ctx, -60, -16, 120, 32, 6); ctx.fill();
      ctx.strokeStyle = s.col;
      ctx.lineWidth = 1.6;
      glow(ctx, s.col, 16);
      rr(ctx, -60, -16, 120, 32, 6); ctx.stroke();
      ctx.fillStyle = s.col;
      ctx.font = 'bold 15px "GmarketSansBold", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s.text, 0, 1);
      noGlow(ctx);
      ctx.restore();
    });

    // 0811 전광판 (시그니처)
    var billX = (world ? world.billboardX : 1200) - camX * 0.85;
    if (billX > -320 && billX < viewW + 320) {
      var billY = viewH * 0.2;
      ctx.save();
      ctx.translate(billX, billY);
      ctx.fillStyle = 'rgba(8,4,16,.85)';
      rr(ctx, -110, -52, 220, 104, 8); ctx.fill();
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 2;
      glow(ctx, '#FFD166', 22);
      rr(ctx, -110, -52, 220, 104, 8); ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = 'bold 52px "GmarketSansBold", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = 0.75 + Math.sin(t * 3) * 0.25;
      ctx.fillText('0811', 0, -6);
      ctx.globalAlpha = 1;
      ctx.font = 'bold 11px "GmarketSansBold", sans-serif';
      ctx.fillStyle = '#FFC2E4';
      ctx.fillText('HAPPY CHANGBIN DAY', 0, 34);
      noGlow(ctx);
      // 빛줄기
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.moveTo(-110, 52); ctx.lineTo(110, 52); ctx.lineTo(210, viewH); ctx.lineTo(-210, viewH);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  };

  /* ==========================================================
     배경 — 불꽃 동굴
     ========================================================== */
  SPR.volcanoBackdrop = function (ctx, camX, camY, viewW, viewH, t, world) {
    var g = ctx.createLinearGradient(0, camY, 0, camY + viewH);
    g.addColorStop(0, '#12061E');
    g.addColorStop(0.6, '#2A0F2E');
    g.addColorStop(1, '#4A1210');
    ctx.fillStyle = g;
    ctx.fillRect(camX, camY, viewW, viewH);

    // 동굴 벽 실루엣
    ctx.fillStyle = '#1A0A22';
    for (var i = 0; i < 9; i++) {
      var bx = (i * 320 - camX * 0.35) % (viewW + 700) - 200 + camX;
      var bh = 120 + rnd(i * 5.3) * 130;
      ctx.beginPath();
      ctx.moveTo(bx, camY + viewH);
      ctx.lineTo(bx + 70, camY + viewH - bh);
      ctx.lineTo(bx + 150, camY + viewH - bh * 0.4);
      ctx.lineTo(bx + 230, camY + viewH);
      ctx.closePath(); ctx.fill();
    }

    // 용암
    var lavaY = world ? world.lavaY : 930;
    var lg = ctx.createLinearGradient(0, lavaY, 0, lavaY + 140);
    lg.addColorStop(0, '#FF8A3D');
    lg.addColorStop(0.35, '#FF4D2D');
    lg.addColorStop(1, '#7A0E1A');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(camX - 40, camY + viewH + 40);
    for (var x = camX - 40; x < camX + viewW + 60; x += 24) {
      ctx.lineTo(x, lavaY + Math.sin(x * 0.02 + t * 2.4) * 5);
    }
    ctx.lineTo(camX + viewW + 60, camY + viewH + 40);
    ctx.closePath(); ctx.fill();
    // 용암 광
    ctx.save();
    glow(ctx, '#FF6B2D', 60);
    ctx.fillStyle = 'rgba(255,120,60,.28)';
    ctx.fillRect(camX - 40, lavaY - 14, viewW + 80, 26);
    noGlow(ctx);
    ctx.restore();

    // 불티
    for (var e = 0; e < 34; e++) {
      var ex = camX + ((rnd(e * 2.7) * world.w - camX * 0.0 + t * 26 * (0.4 + rnd(e) * 0.8)) % viewW + viewW) % viewW;
      var ey = camY + viewH - ((t * (30 + rnd(e * 9) * 60) + rnd(e) * 600) % viewH);
      ctx.globalAlpha = 0.25 + rnd(e * 3.3) * 0.5;
      ctx.fillStyle = e % 3 === 0 ? '#FFD166' : '#FF6B2D';
      ctx.fillRect(ex, ey, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;

    // 원경 화산
    ctx.fillStyle = '#2A0F26';
    var vx = 700 - camX * 0.2;
    ctx.beginPath();
    ctx.moveTo(vx - 260, camY + 760);
    ctx.lineTo(vx, camY + 300);
    ctx.lineTo(vx + 260, camY + 760);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,90,40,.35)';
    ctx.beginPath();
    ctx.moveTo(vx - 40, camY + 360);
    ctx.lineTo(vx, camY + 316);
    ctx.lineTo(vx + 40, camY + 360);
    ctx.closePath(); ctx.fill();
  };

  /* ==========================================================
     배경 — 보스 아레나
     ========================================================== */
  SPR.arenaBackdrop = function (ctx, camX, camY, viewW, viewH, t, world, bossHue) {
    var gy = (world && world.groundY) || 470;
    var x0 = camX - 80, y0 = camY - 80, w0 = viewW + 160, h0 = viewH + 160;
    var g = ctx.createLinearGradient(0, y0, 0, gy);
    g.addColorStop(0, bossHue === 'pink' ? '#2A0520' : '#12042A');
    g.addColorStop(0.55, bossHue === 'pink' ? '#3A0B33' : '#1B0B3A');
    g.addColorStop(1, '#0B0418');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, w0, gy - y0 + 4);

    // 스포트라이트
    for (var i = 0; i < 5; i++) {
      var bx = camX + viewW * (0.1 + i * 0.2);
      var grad = ctx.createLinearGradient(bx, y0, bx + (i % 2 ? 90 : -90), gy);
      grad.addColorStop(0, i % 2 ? 'rgba(255,92,184,.16)' : 'rgba(124,77,255,.18)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx - 12, y0);
      ctx.lineTo(bx + 12, y0);
      ctx.lineTo(bx + (i % 2 ? 170 : -170), gy - 10);
      ctx.lineTo(bx + (i % 2 ? 46 : -46), gy - 10);
      ctx.closePath(); ctx.fill();
    }

    // 관중 실루엣 + 응원봉
    for (var c = 0; c < 26; c++) {
      var cx2 = camX - 60 + ((c * 78 + 20) % (viewW + 140));
      var cy2b = gy - 86 + Math.sin(c * 1.7) * 6;
      ctx.fillStyle = 'rgba(8,3,16,.85)';
      ctx.beginPath();
      ctx.arc(cx2, cy2b, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx2 - 12, cy2b + 8, 24, 60);
      if (c % 3 === 0) {
        SPR.lightstick(ctx, cx2 + 14, cy2b - 6, t + c, c % 6 === 0 ? '#FF5CB8' : '#5EF2FF');
      }
    }

    // 무대 바닥
    var fy = gy;
    var fg = ctx.createLinearGradient(0, fy, 0, fy + 100);
    fg.addColorStop(0, '#2A1550');
    fg.addColorStop(1, '#0E0620');
    ctx.fillStyle = fg;
    ctx.fillRect(x0, fy, w0, 110);
    // 네온 그리드
    ctx.strokeStyle = 'rgba(124,77,255,.35)';
    ctx.lineWidth = 1;
    for (var x2 = camX - 100; x2 < camX + viewW + 100; x2 += 48) {
      ctx.beginPath();
      ctx.moveTo(x2, fy);
      ctx.lineTo(x2 + 80, fy + 100);
      ctx.stroke();
    }
    for (var yy = fy; yy < fy + 100; yy += 14) {
      ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + w0, yy); ctx.stroke();
    }
    ctx.strokeStyle = bossHue === 'pink' ? 'rgba(255,92,184,.8)' : 'rgba(94,242,255,.75)';
    ctx.lineWidth = 3;
    glow(ctx, ctx.strokeStyle, 18);
    ctx.beginPath(); ctx.moveTo(x0, fy); ctx.lineTo(x0 + w0, fy); ctx.stroke();
    noGlow(ctx);
  };

  window.SPR = SPR;
})();
