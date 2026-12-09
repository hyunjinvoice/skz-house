/* ============================================================
   game.js — BOSS LEVEL 엔진
   4 스테이지 · 보스 AI · QTE · 파티클
   ============================================================ */
(function () {
  'use strict';

  var VIEW_W = 960, VIEW_H = 540;
  var GRAV = 2050;
  var canvas = null, ctx = null;
  var cw = 960, ch = 540, dpr = 1, scale = 1, viewW = 960, viewH = 540;

  var state = 'boot'; // boot | title | ready | play | paused | clear | dead | ending
  var hooks = {};
  var stage = null, world = null;
  var run = null;
  var player = null;
  var cam = { x: 0, y: 0, shake: 0, shakeT: 0 };
  var platforms = [], coins = [], enemies = [], projectiles = [], pickups = [], emitters = [], particles = [], texts = [];
  var boss = null, exitZone = null;
  var qte = null;
  var keys = { left: false, right: false, jump: false };
  var pressQ = { jump: false, dash: false, attack: false };
  var atkBufT = 0;
  var time = 0, stageTime = 0, timeLeft = 0, stageCoinBase = 0;
  var lastT = 0, rafId = null;
  var dwaekkiImg = null;
  var say = { text: '', t: 0 };
  var finished = false;
  var flash = 0;
  var introT = 0;

  var TEXTS = {
    coin: '+100',
    enemy: '+150',
    boost: '덤벨 파워업!',
    lock: '코인이 더 필요해!'
  };

  /* ---------------- helpers ---------------- */
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function len(x, y) { return Math.sqrt(x * x + y * y); }
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function nowMs() { return performance.now(); }

  function makeRun() {
    return {
      score: 0, coins: 0, maxCoins: 0,
      stagesCleared: 0, stageIndex: 0,
      hearts: 3, maxHearts: 3,
      startedAt: Date.now(),
      stageScores: [],
      totalTime: 0
    };
  }

  /* ---------------- init ---------------- */
  function init(opts) {
    canvas = opts.canvas;
    ctx = canvas.getContext('2d');
    hooks = opts.hooks || {};
    run = makeRun();
    dwaekkiImg = new Image();
    dwaekkiImg.src = 'assets/dwaekki.png';
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });

    canvas.addEventListener('pointerdown', function (e) {
      if (state === 'play') {
        if (qte && qte.active) { evalQte(); return; }
      }
    });

    setState('title');
    lastT = nowMs();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    var r = canvas.parentElement.getBoundingClientRect();
    var w = Math.max(240, r.width), h = Math.max(180, r.height);
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    cw = w; ch = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    scale = Math.max(w / VIEW_W, h / VIEW_H);
    viewW = w / scale;
    viewH = h / scale;
    // 모바일 세로: 월드 가로 520(보스전은 640)만큼 보이게 (세로는 잘라서 카메라 추적)
    if (w < 700) {
      var mw = (stage && stage.boss) ? 640 : 520;
      scale = w / mw;
      viewW = mw;
      viewH = h / scale;
    }
    if (world) { cam.x = clamp(cam.x, 0, Math.max(0, world.w - viewW)); cam.y = clamp(cam.y, 0, Math.max(0, world.h - viewH)); }
  }

  function setState(s) {
    state = s;
  }

  /* ---------------- stage setup ---------------- */
  function loadStage(index) {
    run.stageIndex = index;
    stage = window.STAGES[index];
    world = stage.world;
    platforms = stage.platforms.map(function (p) {
      var o = {
        x: p.x, y: p.y, w: p.w, h: p.h,
        type: p.type || 'solid', style: p.style || null,
        baseX: p.x, baseY: p.y, dx: 0, dy: 0,
        move: p.move || null
      };
      return o;
    });
    coins = stage.coins.map(function (c) { return { x: c.x, y: c.y, taken: false, r: 12 }; });
    enemies = stage.enemies.map(function (e) { return mkEnemy(e); });
    pickups = (stage.pickups || []).map(function (p) { return { type: p.type, x: p.x, y: p.y, taken: false }; });
    emitters = (stage.emitters || []).map(function (e) { return { t: (e.phase || 0) * 0.9, cfg: e }; });
    projectiles = [];
    particles = [];
    texts = [];
    cam.shake = 0; cam.shakeT = 0;
    flash = 0;
    say.t = 0;
    finished = false;
    qte = null;
    timeLeft = stage.timeLimit || 0;
    stageTime = 0;
    stageCoinBase = run.coins;

    run.hearts = 3;
    run.maxHearts = 3;

    player = {
      x: stage.spawn.x, y: stage.spawn.y,
      spawnX: stage.spawn.x, spawnY: stage.spawn.y,
      w: 30, h: 58, vx: 0, vy: 0, facing: 1,
      onGround: false, coyote: 0, jumpBuf: 0,
      hp: run.hearts, maxHp: 3,
      invuln: 0, dashT: 0, dashCd: 0, atkT: 0, atkCd: 0,
      attackHit: new Set(), boost: 0, anim: 'idle',
      standPlat: null, hurtFlash: 0, alive: true
    };

    boss = null;
    if (stage.boss) {
      var b = stage.boss;
      boss = {
        kind: b.kind, name: b.name,
        x: b.x, y: b.y, w: b.w, h: b.h,
        vx: 0, vy: 0, hp: b.hp, maxHp: b.hp,
        state: 'enter', st: 0, t: 0, dir: -1,
        vulnerable: false, hurt: 0, phase: 1,
        attackCd: 1.6, contactDamage: b.contactDamage || 1,
        pattern: 0, minions: []
      };
    }

    exitZone = stage.exit ? { x: stage.exit.x, y: stage.exit.y, w: 80, h: 110 } : null;

    // 스테이지에 맞춰 뷰/카메라 다시 계산
    resize();
    cam.x = clamp(player.x - viewW * 0.42, 0, Math.max(0, world.w - viewW));
    cam.y = clamp(player.y - viewH * 0.62, 0, Math.max(0, world.h - viewH));

    setState('ready');
    pushHud();
  }

  function mkEnemy(e) {
    var o = {
      type: e.type, x: e.x, y: e.y, w: e.w, h: e.h,
      hp: e.hp || 2, maxHp: e.hp || 2,
      vx: (e.speed || 60), dir: 1,
      minX: e.minX != null ? e.minX : e.x - 80,
      maxX: e.maxX != null ? e.maxX : e.x + 80,
      speed: e.speed || 60,
      baseY: e.baseY != null ? e.baseY : e.y,
      ampY: e.ampY || 0,
      hurt: 0, dead: false, t: Math.random() * 5
    };
    return o;
  }

  /* ---------------- input ---------------- */
  function key(name, down) {
    if (name === 'left' || name === 'right') { keys[name] = down; return; }
    if (name === 'jump') {
      if (down && !keys.jump) pressQ.jump = true;
      keys.jump = down;
      return;
    }
    if (down) { pressQ[name] = true; if (name === 'attack') wantAttack(); }
  }
  function press(name) {
    if (name === 'left' || name === 'right') { keys[name] = true; return; }
    if (name === 'jump') { pressQ.jump = true; keys.jump = true; return; }
    pressQ[name] = true;
    if (name === 'attack') wantAttack();
  }

  /* ---------------- 공격 (누른 즉시 100%) ----------------
     · state==='play' 이면 같은 순간에 바로 공격이 시작된다 (프레임 대기 없음)
     · 대시 · 쿨타임 중에 눌러도 0.28초까지 버퍼에 담아 두었다가 바로 이어서 나간다
     · QTE 중에는 타이밍 판정으로 넘긴다 */
  function wantAttack() {
    atkBufT = 0.28;
    if (state === 'play' && player && player.alive) {
      if (qte && qte.active) { atkBufT = 0; return; }
      if (player.atkCd <= 0 && player.dashT <= 0) { startPlayerAttack(); atkBufT = 0; }
    }
  }
  function startPlayerAttack() {
    var p = player;
    p.atkCount = (p.atkCount || 0) + 1;   /* 검수용: 실제로 나간 공격 횟수 */
    p.atkCd = 0.22;
    p.atkT = 0.2;
    p.slashT = 0.2;
    p.attackHit = new Set();
    window.SFX.play('attack');
    var reach = 70 + (p.boost > 0 ? 12 : 0);
    burst(p.x + p.facing * (16 + reach * 0.5), p.y - 44, p.boost > 0 ? '#5EF2FF' : '#FF5CB8', 7, 200, 2.6);
  }
  function release(name) {
    if (name === 'left' || name === 'right') { keys[name] = false; return; }
    if (name === 'jump') { keys.jump = false; }
  }
  function clearPresses() { pressQ.jump = pressQ.dash = pressQ.attack = false; }

  /* ---------------- camera ---------------- */
  function updateCamera(dt) {
    if (!player || !world) return;
    var tx = player.x - viewW * 0.42 + player.vx * 0.08;
    var ty = player.y - viewH * 0.62;
    if (world.w <= viewW + 4) tx = (world.w - viewW) / 2;
    else if (stage && stage.boss && boss) {
      var midX = player.x * 0.58 + (boss.x + boss.w / 2) * 0.42;
      tx = clamp(midX - viewW / 2, 0, world.w - viewW);
    }
    else tx = clamp(tx, 0, world.w - viewW);
    if (world.h <= viewH + 4) ty = (world.h - viewH) / 2;
    else ty = clamp(ty, 0, world.h - viewH);
    var k = Math.min(1, dt * 7);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
    if (cam.shakeT > 0) { cam.shakeT -= dt; }
  }
  function shake(mag, dur) {
    cam.shake = Math.max(cam.shake, mag);
    cam.shakeT = Math.max(cam.shakeT, dur || 0.25);
  }

  /* ---------------- particles ---------------- */
  function burst(x, y, color, n, spd, size) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = (0.35 + Math.random()) * (spd || 200);
      particles.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
        life: 0.5 + Math.random() * 0.5, max: 1,
        color: color, size: (size || 3) * (0.6 + Math.random() * 0.8),
        grav: 620, type: 'spark'
      });
    }
  }
  function floatText(x, y, txt, color) {
    texts.push({ x: x, y: y, text: txt, color: color || '#E9D8FF', life: 0.9, max: 0.9 });
  }

  /* ---------------- player ---------------- */
  function updatePlayer(dt) {
    var p = player;
    p.invuln = Math.max(0, p.invuln - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.atkCd = Math.max(0, p.atkCd - dt);
    p.atkT = Math.max(0, p.atkT - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    if (p.boost > 0) p.boost -= dt;
    p.coyote -= dt;
    p.jumpBuf -= dt;

    var move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (move !== 0 && p.dashT <= 0) p.facing = move;

    // 대시
    if (pressQ.dash && p.dashCd <= 0 && p.dashT <= 0) {
      p.dashT = 0.17;
      p.dashCd = 0.66;
      p.invuln = Math.max(p.invuln, 0.30);
      p.vx = p.facing * 900;
      p.vy = Math.min(p.vy, 60);
      window.SFX.play('dash');
      for (var i = 0; i < 8; i++) {
        particles.push({
          x: p.x - p.facing * i * 5, y: p.y - 26,
          vx: -p.facing * (60 + Math.random() * 90), vy: (Math.random() - 0.5) * 60,
          life: 0.35, max: 0.35, color: '#5EF2FF', size: 3, grav: 0, type: 'trail'
        });
      }
    }

    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = p.facing * 900;
      p.vy *= Math.pow(0.02, dt);
    } else {
      var target = move * 315;
      var accel = p.onGround ? 2600 : 1900;
      if (move !== 0) {
        var d = target - p.vx;
        p.vx += Math.sign(d) * Math.min(Math.abs(d), accel * dt);
      } else {
        p.vx *= Math.pow(p.onGround ? 0.0008 : 0.25, dt);
      }
      p.vy += GRAV * dt;
      if (p.vy > 1400) p.vy = 1400;
    }

    // 점프
    if (pressQ.jump) {
      p.jumpBuf = 0.13;
      sayCheer();
    }
    if (p.jumpBuf > 0 && (p.onGround || p.coyote > 0)) {
      p.vy = -730;
      p.jumpBuf = 0;
      p.coyote = 0;
      p.onGround = false;
      window.SFX.play('jump');
      burst(p.x, p.y, '#A07CFF', 6, 130, 3);
    }
    // 가변 점프 높이
    if (!keys.jump && p.vy < -230) p.vy = -230;

    // 공격 (즉시 입력 + 0.28초 버퍼)
    if (atkBufT > 0) {
      atkBufT -= dt;
      if (p.atkCd <= 0 && p.dashT <= 0) { startPlayerAttack(); atkBufT = 0; }
    }
    if (pressQ.attack && p.atkCd <= 0 && p.dashT <= 0) { startPlayerAttack(); atkBufT = 0; }
    if (p.slashT > 0) p.slashT = Math.max(0, p.slashT - dt);

    // 이동 + 충돌
    movePlayer(p, dt);

    // 용암 / 낙사 → 죽은 자리로 돌아가지 않고 라운드 시작점에서 리스폰
    if (stage.theme === 'volcano' && p.y > world.lavaY - 6) {
      lavaHit();
    } else if (p.y > world.h + 140) {
      fallDown();
    }

    // 애니메이션 상태
    if (p.dashT > 0) p.anim = 'dash';
    else if (p.atkT > 0) p.anim = 'attack';
    else if (!p.onGround) p.anim = 'jump';
    else if (Math.abs(p.vx) > 26) p.anim = 'run';
    else p.anim = 'idle';

    // 공격 판정
    if (p.atkT > 0) doAttack(p);
  }

  function movePlayer(p, dt) {
    // 발판 이동에 실려가기
    if (p.standPlat && p.standPlat.dx) p.x += p.standPlat.dx;
    if (p.standPlat && p.standPlat.dy) p.y += p.standPlat.dy;

    // X축
    p.x += p.vx * dt;
    var body = { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
    for (var i = 0; i < platforms.length; i++) {
      var pl = platforms[i];
      if (pl.type !== 'solid') continue;
      if (!overlap(body, pl)) continue;
      var minOver = Math.min(body.x + body.w - pl.x, pl.x + pl.w - body.x);
      if (minOver > 12) {
        if (p.vx > 0) p.x = pl.x - p.w / 2;
        else if (p.vx < 0) p.x = pl.x + pl.w + p.w / 2;
        p.vx = 0;
        body.x = p.x - p.w / 2;
      }
    }
    p.x = clamp(p.x, 20, world.w - 20);

    // Y축
    var prevFeet = p.y;
    p.y += p.vy * dt;
    var wasGround = p.onGround;
    p.onGround = false;
    p.standPlat = null;
    body = { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
    for (var j = 0; j < platforms.length; j++) {
      var q = platforms[j];
      if (!overlap(body, q)) continue;
      if (q.type === 'oneway') {
        if (p.vy >= 0 && prevFeet <= q.y + 8) {
          p.y = q.y; p.vy = 0; p.onGround = true; p.standPlat = q;
          body.y = p.y - p.h;
        }
      } else {
        if (p.vy >= 0) {
          p.y = q.y; p.vy = 0; p.onGround = true; p.standPlat = q;
          body.y = p.y - p.h;
        } else if (p.vy < 0) {
          p.y = q.y + q.h + p.h; p.vy = 0;
          body.y = p.y - p.h;
        }
      }
    }
    if (p.onGround) {
      p.coyote = 0.1;
      if (!wasGround && p.vy === 0) window.SFX.play('land');
      p.spawnX = clamp(p.x, 40, world.w - 40);
      p.spawnY = p.y;
    }
  }

  function doAttack(p) {
    var reach = 70 + (p.boost > 0 ? 12 : 0);
    var hb = {
      x: p.facing > 0 ? p.x + 2 : p.x - 2 - reach,
      y: p.y - 66, w: reach, h: 64
    };
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.dead || p.attackHit.has(e)) continue;
      if (overlap(hb, { x: e.x, y: e.y - e.h, w: e.w, h: e.h })) {
        p.attackHit.add(e);
        var dmg = p.boost > 0 ? 4 : 2;
        hitEnemy(e, dmg, p.facing);
      }
    }
    if (boss && boss.hp > 0 && !p.attackHit.has(boss)) {
      if (overlap(hb, { x: boss.x, y: boss.y, w: boss.w, h: boss.h })) {
        p.attackHit.add(boss);
        if (boss.vulnerable) hitBoss(p.boost > 0 ? 26 : 14);
        else {
          // 튕김
          burst(boss.x + boss.w / 2, boss.y + boss.h / 2, '#5EF2FF', 6, 160, 2.5);
          window.SFX.play('bossHit');
          floatText(boss.x + boss.w / 2, boss.y - 12, '빈틈을 노려!', '#5EF2FF');
        }
      }
    }
  }

  function hitEnemy(e, dmg, dir) {
    e.hp -= dmg;
    e.hurt = 0.16;
    e.x += dir * 10;
    burst(e.x + e.w / 2, e.y - e.h / 2, '#FF5CB8', 8, 200, 3);
    window.SFX.play('bossHit');
    if (e.hp <= 0) {
      e.dead = true;
      run.score += 150;
      floatText(e.x + e.w / 2, e.y - 26, TEXTS.enemy, '#FFD166');
      burst(e.x + e.w / 2, e.y - e.h / 2, '#A07CFF', 16, 260, 3.5);
      shake(4, 0.15);
      pushHud();
    }
  }

  function hitBoss(dmg) {
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hurt = 0.14;
    run.score += dmg * 9;
    window.SFX.play('bossHit');
    burst(boss.x + boss.w / 2 + (Math.random() - 0.5) * 40, boss.y + boss.h * 0.5, '#FFD166', 8, 210, 3);
    floatText(boss.x + boss.w / 2 + (Math.random() - 0.5) * 50, boss.y + 20, '-' + dmg, '#FFD166');
    pushHud();
    if (boss.kind === 'final') {
      var ratio = boss.hp / boss.maxHp;
      if (boss.hp <= 0 && boss.state !== 'qte' && boss.state !== 'down') startQte();
      else if (boss.phase === 1 && ratio <= 0.66) enterPhase(2);
      else if (boss.phase === 2 && ratio <= 0.33) enterPhase(3);
    } else if (boss.hp <= 0) {
      defeatBoss();
    }
  }

  /* 용암에 빠짐 = 죽음 → 라운드 시작점 리스폰 (죽은 자리 체크포인트로 돌아가지 않는다) */
  function lavaHit() {
    var p = player;
    if (!p || !p.alive || state !== 'play') return;
    p.hp = 0;
    run.hearts = 0;
    p.hurtFlash = 0.4;
    window.SFX.play('hit');
    shake(12, 0.3);
    flash = 0.3;
    pushHud();
    burst(p.x, p.y, '#FF6B2D', 18, 260, 4);
    sayText('돼끼: 뜨거워!!', 1.2);
    playerDown();
  }

  /* 허공으로 낙사 = 죽음 → 라운드 시작점 리스폰 */
  function fallDown() {
    var p = player;
    if (!p || !p.alive || state !== 'play') return;
    p.hp = 0;
    run.hearts = 0;
    window.SFX.play('hit');
    pushHud();
    burst(clamp(p.x, 20, world.w - 20), world.h - 60, '#FF5CB8', 14, 240, 4);
    sayText('돼끼: 떨어졌다!!', 1.2);
    playerDown();
  }

  function hurtPlayer(n, fromX, silentKnock) {
    var p = player;
    if (!p || !p.alive) return;
    if (p.invuln > 0 || p.dashT > 0) return;
    if (state !== 'play') return;
    p.hp -= n;
    run.hearts = p.hp;
    p.invuln = 1.55;
    p.hurtFlash = 0.35;
    p.vy = -330;
    if (!silentKnock) p.vx = (p.x < fromX ? -1 : 1) * 260;
    window.SFX.play('hit');
    shake(12, 0.32);
    flash = Math.max(flash, 0.28);
    burst(p.x, p.y - 30, '#FF4D6D', 14, 240, 3.5);
    pushHud();
    if (say.t <= 0) sayText('돼끼: 창빈아!!', 1.4);
    if (p.hp <= 0) playerDown();
  }

  /* 죽음 → GAME OVER 화면을 띄우고, 앱이 곧바로 이 스테이지 처음 상태로 되돌린다 */
  function playerDown() {
    if (finished) return;
    finished = true;
    if (player) {
      player.alive = false;
      burst(player.x, player.y - 28, '#FF5CB8', 30, 320, 4);
    }
    setState('dead');
    window.SFX.stopBgm();
    /* BGM(울트라)은 여기서 멈추지 않는다 — 리스폰 후에도 끊김 없이 이어지게. */
    window.SFX.play('gameover');
    run.hearts = 0;
    pushHud();
    if (hooks.onGameOver) hooks.onGameOver(summary(), stage ? { id: stage.id, code: stage.code, title: stage.title } : null);
  }

  /* ── 라운드 리스폰 ──────────────────────────────────────
     죽은 위치·체크포인트가 아니라 지금 스테이지의 첫 시작 위치와
     초기 상태(적 · 투사체 · 함정 · 타이머 · 체력 · 무적)로 되돌린다. */
  function restartRound() {
    if (!stage) return 0;
    var idx = Math.max(0, stage.id - 1);
    var keepScore = run.score, keepCoins = run.coins, keepCleared = run.stagesCleared;
    var keptStart = run.startedAt;
    loadStage(idx);                       /* 발판·코인·적·함정·보스·타이머·체력 모두 초기화 */
    run.score = keepScore;
    run.coins = keepCoins;
    run.stagesCleared = keepCleared;
    run.startedAt = keptStart;
    finished = false;
    clearPresses();
    atkBufT = 0;
    keys.left = keys.right = keys.jump = false;
    player.invuln = 1.6;                  /* 리스폰 직후 1.6초 무적 */
    player.hp = run.hearts;
    setState('play');
    pushHud();
    cam.x = clamp(player.x - viewW * 0.42, 0, Math.max(0, world.w - viewW));
    cam.y = clamp(player.y - viewH * 0.62, 0, Math.max(0, world.h - viewH));
    return stage.id;
  }

  /* ---------------- coins / pickups ---------------- */
  function updateItems(dt) {
    var p = player;
    for (var i = 0; i < coins.length; i++) {
      var c = coins[i];
      if (c.taken) continue;
      var dx = c.x - p.x, dy = c.y - (p.y - 28);
      if (dx * dx + dy * dy < 30 * 30) collectCoin(c);
    }
    // 돼끼 자동 수집 (근처)
    if (stage.theme !== 'arena') {
      for (var k = 0; k < coins.length; k++) {
        var cc = coins[k];
        if (cc.taken) continue;
        var ddx = cc.x - (p.x - p.facing * 52), ddy = cc.y - (p.y - 80);
        if (ddx * ddx + ddy * ddy < 74 * 74) collectCoin(cc, true);
      }
    }
    for (var j = 0; j < pickups.length; j++) {
      var it = pickups[j];
      if (it.taken) continue;
      if (Math.abs(it.x - p.x) < 34 && Math.abs(it.y - (p.y - 30)) < 40) {
        it.taken = true;
        p.boost = 14;
        window.SFX.play('powerup');
        floatText(it.x, it.y - 20, TEXTS.boost, '#5EF2FF');
        burst(it.x, it.y, '#5EF2FF', 18, 260, 3);
        if (say.t <= 0) sayText('돼끼: 덤벨 가져왔다! 💪', 1.8);
      }
    }
  }

  function collectCoin(c, byDwaekki) {
    c.taken = true;
    run.coins++;
    run.score += 100;
    window.SFX.play('coin');
    burst(c.x, c.y, '#FFD166', 8, 170, 2.6);
    floatText(c.x, c.y - 14, '+100', '#FFD166');
    if (byDwaekki) floatText(c.x, c.y - 34, '돼끼!', '#FFC2E4');
    pushHud();
  }

  /* ---------------- emitters & projectiles ---------------- */
  function updateEmitters(dt) {
    for (var i = 0; i < emitters.length; i++) {
      var em = emitters[i];
      em.t -= dt;
      if (em.t <= 0) {
        em.t = em.cfg.interval * (0.85 + Math.random() * 0.3);
        var cf = em.cfg;
        if (cf.type === 'up') {
          projectiles.push({ kind: 'fire', x: cf.x, y: cf.y - 6, vx: (Math.random() - 0.5) * 40, vy: cf.vy, r: cf.size, grav: 460, life: 4, hurt: 1 });
          burst(cf.x, cf.y, '#FF8A3D', 6, 140, 3);
        } else {
          projectiles.push({ kind: 'fire', x: cf.x, y: cf.y, vx: cf.vx, vy: 0, r: cf.size, grav: 60, life: 4, hurt: 1 });
        }
      }
    }
  }

  function updateProjectiles(dt) {
    var p = player;
    for (var i = projectiles.length - 1; i >= 0; i--) {
      var pr = projectiles[i];
      if (pr.kind === 'beam') {
        pr.life -= dt;
        if (pr.life <= 0) { projectiles.splice(i, 1); continue; }
        if (state === 'play') {
          var pb = { x: pr.x, y: pr.y, w: pr.w, h: pr.h };
          if (overlap(pb, { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h })) hurtPlayer(pr.hurt || 1, pr.x + pr.w / 2);
        }
        continue;
      }
      pr.life -= dt;
      pr.vy += (pr.grav || 0) * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      // 벽/바닥 충돌
      var hitWall = false;
      if (pr.kind === 'fire') {
        for (var q = 0; q < platforms.length; q++) {
          var pl = platforms[q];
          if (pl.type !== 'solid') continue;
          if (pr.x > pl.x && pr.x < pl.x + pl.w && pr.y > pl.y && pr.y < pl.y + pl.h) { hitWall = true; break; }
        }
      }
      if (pr.y > world.h + 40 || pr.y < -160 || pr.x < -60 || pr.x > world.w + 60) hitWall = true;
      if (hitWall) {
        if (pr.kind === 'fire' || pr.kind === 'note') burst(pr.x, pr.y, pr.kind === 'note' ? '#5EF2FF' : '#FF8A3D', 6, 130, 2.5);
        projectiles.splice(i, 1);
        continue;
      }

      if (state === 'play' && !qte) {
        var body = { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h };
        if (overlap({ x: pr.x - (pr.r || 6), y: pr.y - (pr.r || 6), w: (pr.r || 6) * 2, h: (pr.r || 6) * 2 }, body)) {
          hurtPlayer(pr.hurt || 1, pr.x);
          burst(pr.x, pr.y, '#FF4D6D', 10, 170, 3);
          projectiles.splice(i, 1);
          continue;
        }
      }
      if (pr.life <= 0) projectiles.splice(i, 1);
    }
  }

  function drawProjectile(pr) {
    if (pr.kind === 'beam') {
      var a = Math.min(1, pr.life * 4);
      ctx.save();
      ctx.globalAlpha = a * (0.6 + Math.random() * 0.4);
      var g = ctx.createLinearGradient(pr.x, 0, pr.x + pr.w, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,92,184,.95)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(pr.x, pr.y, pr.w, pr.h);
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.fillRect(pr.x + pr.w * 0.32, pr.y, pr.w * 0.36, pr.h);
      ctx.restore();
      return;
    }
    ctx.save();
    if (pr.kind === 'note') {
      glow(ctx, '#5EF2FF', 16);
      ctx.fillStyle = '#BFF9FF';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('♪', pr.x, pr.y);
      noGlow(ctx);
    } else if (pr.kind === 'wave') {
      glow(ctx, '#FF5CB8', 18);
      ctx.strokeStyle = '#FF9CCB';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y + 16, 16, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      noGlow(ctx);
    } else {
      var r = pr.r || 8;
      var g2 = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, r * 1.8);
      g2.addColorStop(0, '#FFF3C4');
      g2.addColorStop(0.4, '#FF9F43');
      g2.addColorStop(1, 'rgba(255,77,45,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE0A3';
      ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function noGlow(c) { c.shadowColor = 'transparent'; c.shadowBlur = 0; }
  function glow(c, col, b) { c.shadowColor = col; c.shadowBlur = b; }

  /* ---------------- enemies ---------------- */
  function updateEnemies(dt) {
    var p = player;
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.dead) continue;
      e.t += dt;
      e.hurt = Math.max(0, e.hurt - dt);
      if (e.type === 'bot') {
        e.x += e.dir * e.speed * dt;
        if (e.x < e.minX) { e.dir = 1; }
        if (e.x > e.maxX) { e.dir = -1; }
        // 벽 체크 간단히
        e.y = world.groundY;
        if (Math.abs(e.x - p.x) < 30 && Math.abs((e.y - 17) - (p.y - 27)) < 40) hurtPlayer(1, e.x);
      } else if (e.type === 'drone') {
        e.x += Math.sin(e.t * 0.9) * e.speed * dt;
        e.y = e.baseY + Math.sin(e.t * 1.8) * e.ampY;
        var ex = e.x + e.w / 2, ey = e.y + e.h / 2;
        if (Math.abs(ex - p.x) < 24 && Math.abs(ey - (p.y - 27)) < 32) hurtPlayer(1, ex);
      }
    }
    enemies = enemies.filter(function (e) { return !e.dead; });
  }

  /* ---------------- boss ---------------- */
  function updateBoss(dt) {
    if (!boss) return;
    var b = boss, p = player;
    b.t += dt;
    b.hurt = Math.max(0, b.hurt - dt);
    b.st -= dt;

    if (b.kind === 'warden') updateWarden(dt);
    else updateFinal(dt);

    // 접촉 데미지
    if (state === 'play' && !qte && b.hp > 0 && b.state !== 'qte' && b.state !== 'down' && b.state !== 'enter' && !b.vulnerable) {
      if (overlap({ x: b.x + 10, y: b.y + 12, w: b.w - 20, h: b.h - 16 }, { x: p.x - p.w / 2, y: p.y - p.h, w: p.w, h: p.h })) {
        hurtPlayer(b.contactDamage, b.x + b.w / 2);
      }
    }
    b.x = clamp(b.x, 30, world.w - b.w - 30);
  }

  function aimAt(fromX, fromY, speed) {
    var dx = player.x - fromX, dy = (player.y - 28) - fromY;
    var d = len(dx, dy) || 1;
    return { vx: (dx / d) * speed, vy: (dy / d) * speed };
  }

  function shoot(x, y, speed, kind, opt) {
    var v = aimAt(x, y, speed);
    projectiles.push(Object.assign({
      kind: kind || 'shot', x: x, y: y, vx: v.vx, vy: v.vy,
      r: 9, grav: 0, life: 4, hurt: 1
    }, opt || {}));
    window.SFX.play('bossRoar');
  }

  function updateWarden(dt) {
    var b = boss, p = player;
    var fast = b.hp < b.maxHp * 0.5 ? 0.78 : 1;

    switch (b.state) {
      case 'enter':
        b.y += (330 - b.y) * Math.min(1, dt * 3);
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.6 * fast; b.attackCd = 1.15; b.vulnerable = false; }
        break;
      case 'hover':
        b.vulnerable = false;
        var wantX = clamp(p.x + (p.x < world.w / 2 ? 300 : -300), 120, world.w - b.w - 120);
        b.x += (wantX - b.x) * Math.min(1, dt * 1.8);
        b.y += (300 - b.y) * Math.min(1, dt * 2);
        b.attackCd -= dt;
        if (b.attackCd <= 0) {
          b.attackCd = 1.5 * fast;
          shoot(b.x + b.w / 2, b.y + b.h * 0.55, 245, 'shot', { r: 9 });
        }
        if (b.st <= 0) {
          b.pattern = (b.pattern + 1) % 4;
          if (b.pattern === 0) beginDash();
          else if (b.pattern === 1) beginSlam();
          else if (b.pattern === 2) beginVolley();
          else beginSummon();
        }
        break;
      case 'telegraph':
        b.vulnerable = false;
        if (b.st <= 0) {
          b.state = 'dash'; b.st = 1.0;
          b.vx = b.dir * 690;
          window.SFX.play('bossRoar');
        }
        break;
      case 'dash':
        b.x += b.vx * dt;
        b.y += (p.y - 100 - b.y) * Math.min(1, dt * 2);
        if (b.x < 40 || b.x > world.w - b.w - 40) b.vx *= -0.6;
        if (b.st <= 0) { b.state = 'stun'; b.st = 1.9; b.vulnerable = true; shake(8, 0.25); floatText(b.x + b.w / 2, b.y - 46, '빈틈! 공격!', '#7CFFCB'); }
        break;
      case 'rise':
        b.y += (120 - b.y) * Math.min(1, dt * 4);
        if (b.st <= 0) { b.state = 'fall'; b.st = 1.2; b.vy = 0; }
        break;
      case 'fall':
        b.vy += 2600 * dt;
        b.y += b.vy * dt;
        if (b.y + b.h > world.groundY) {
          b.y = world.groundY - b.h;
          b.state = 'stun'; b.st = 1.45; b.vulnerable = true;
          shake(16, 0.4);
          window.SFX.play('bossDown');
          floatText(b.x + b.w / 2, b.y - 46, '빈틈! 공격!', '#7CFFCB');
          [-1, 1].forEach(function (s) {
            projectiles.push({ kind: 'wave', x: b.x + b.w / 2 + s * 40, y: world.groundY - 30, vx: s * 360, vy: 0, r: 16, grav: 0, life: 2.6, hurt: 1 });
          });
        }
        break;
      case 'volley':
        b.vulnerable = false;
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.4 * fast; b.attackCd = 1.1; }
        break;
      case 'summon':
        b.vulnerable = false;
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.4 * fast; b.attackCd = 1.1; }
        break;
      case 'stun':
        b.vulnerable = true;
        b.y += (world.groundY - b.h - 6 - b.y) * Math.min(1, dt * 5);
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.2 * fast; b.attackCd = 0.9; }
        break;
    }

    if (b.state === 'volley') {
      b.volleyT = (b.volleyT || 0) - dt;
      if (b.volleyT <= 0) {
        b.volleyT = 0.5;
        b.volleyN = (b.volleyN || 0) + 1;
        for (var k = -1; k <= 1; k++) {
          var v = aimAt(b.x + b.w / 2, b.y + b.h * 0.5, 275);
          var ang = Math.atan2(v.vy, v.vx) + k * 0.22;
          projectiles.push({ kind: 'shot', x: b.x + b.w / 2, y: b.y + b.h * 0.5, vx: Math.cos(ang) * 275, vy: Math.sin(ang) * 275, r: 8, grav: 0, life: 4, hurt: 1 });
        }
        window.SFX.play('bossRoar');
        if (b.volleyN >= 2) { b.state = 'hover'; b.st = 2.0 * fast; b.attackCd = 1.0; b.volleyN = 0; }
      }
    }
    if (b.state === 'summon') {
      b.sumT = (b.sumT || 0) - dt;
      if (b.sumT <= 0) {
        b.sumT = 0.55;
        b.sumN = (b.sumN || 0) + 1;
        if (enemies.length < 3) {
          var ex = b.x + (b.sumN % 2 ? -90 : 90);
          enemies.push(mkEnemy({ type: 'bot', x: clamp(ex, 40, world.w - 60), y: world.groundY, w: 34, h: 34, hp: 2, minX: ex - 120, maxX: ex + 120, speed: 90 }));
          burst(ex, world.groundY - 20, '#FF5CB8', 12, 180, 3);
          window.SFX.play('bossHit');
        }
        if (b.sumN >= 2) { b.state = 'hover'; b.st = 2.0 * fast; b.attackCd = 1.0; b.sumN = 0; }
      }
    }
  }

  function beginDash() {
    var b = boss;
    b.state = 'telegraph';
    b.st = 0.9;
    b.dir = player.x < b.x + b.w / 2 ? -1 : 1;
    b.vulnerable = false;
    window.SFX.play('bossRoar');
    floatText(b.x + b.w / 2, b.y - 18, '돌진!', '#FF4D6D');
  }
  function beginSlam() {
    var b = boss;
    b.state = 'rise';
    b.st = 0.55;
    b.vulnerable = false;
    floatText(b.x + b.w / 2, b.y - 18, '내려찍기!', '#FF4D6D');
  }
  function beginVolley() {
    var b = boss;
    b.state = 'volley';
    b.st = 1.3;
    b.volleyT = 0.1; b.volleyN = 0;
    b.vulnerable = false;
  }
  function beginSummon() {
    var b = boss;
    b.state = 'summon';
    b.st = 1.2;
    b.vulnerable = false;
    floatText(b.x + b.w / 2, b.y - 18, '소환!', '#FF4D6D');
  }

  /* ---------- final boss ---------- */
  function enterPhase(n) {
    var b = boss;
    b.phase = n;
    b.state = 'roar';
    b.st = 1.5;
    b.vulnerable = false;
    window.SFX.play('bossRoar');
    shake(14, 0.5);
    flash = 0.35;
    floatText(b.x + b.w / 2, b.y - 24, 'PHASE ' + n, '#FF5CB8');
    for (var i = 0; i < 24; i++) {
      burst(b.x + b.w / 2, b.y + b.h / 2, i % 2 ? '#FF5CB8' : '#5EF2FF', 1, 320, 3.5);
    }
    projectiles = projectiles.filter(function (p) { return p.kind === 'beam'; });
  }

  function updateFinal(dt) {
    var b = boss, p = player;
    var fast = b.phase === 3 ? 0.80 : (b.phase === 2 ? 0.94 : 1);

    if (b.state === 'qte' || b.state === 'down') {
      b.y += (160 - b.y) * Math.min(1, dt * 1.2);
      return;
    }

    switch (b.state) {
      case 'enter':
        b.y += (250 - b.y) * Math.min(1, dt * 2.4);
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.6 * fast; b.attackCd = 1.0; }
        break;
      case 'roar':
        b.vulnerable = false;
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.0 * fast; b.attackCd = 0.9; }
        break;
      case 'hover':
        b.vulnerable = false;
        var want = clamp(p.x + (p.x < world.w / 2 ? 330 : -330), 130, world.w - b.w - 130);
        b.x += (want - b.x) * Math.min(1, dt * 1.5);
        b.y += (250 - b.y) * Math.min(1, dt * 1.6);
        b.attackCd -= dt;
        if (b.attackCd <= 0) {
          b.attackCd = (b.phase === 3 ? 0.95 : 1.4) * fast;
          if (b.phase === 3) {
            for (var k = -1; k <= 1; k++) {
              var v = aimAt(b.x + b.w / 2, b.y + b.h * 0.4, 330);
              var ang = Math.atan2(v.vy, v.vx) + k * 0.2;
              projectiles.push({ kind: 'shot', x: b.x + b.w / 2, y: b.y + b.h * 0.4, vx: Math.cos(ang) * 272, vy: Math.sin(ang) * 272, r: 8, grav: 0, life: 4, hurt: 1 });
            }
            window.SFX.play('bossRoar');
          } else {
            shoot(b.x + b.w / 2, b.y + b.h * 0.4, 258, 'shot', { r: 9 });
          }
        }
        if (b.st <= 0) {
          b.pattern = (b.pattern + 1) % (b.phase >= 2 ? 5 : 4);
          if (b.pattern === 0) beginDash();
          else if (b.pattern === 1) beginSlam();
          else if (b.pattern === 2) finalVolley();
          else if (b.pattern === 3) finalNotes();
          else finalLaser();
        }
        break;
      case 'telegraph':
        b.vulnerable = false;
        if (b.st <= 0) {
          b.state = 'dash'; b.st = 0.95;
          b.vx = b.dir * (b.phase === 3 ? 820 : 715);
          window.SFX.play('bossRoar');
        }
        break;
      case 'dash':
        b.x += b.vx * dt;
        if (b.x < 30 || b.x > world.w - b.w - 30) b.vx *= -0.65;
        if (b.st <= 0) { b.state = 'stun'; b.st = 1.75; b.vulnerable = true; shake(9, 0.25); floatText(b.x + b.w / 2, b.y - 46, '빈틈! 공격!', '#7CFFCB'); }
        break;
      case 'rise':
        b.y += (90 - b.y) * Math.min(1, dt * 4);
        if (b.st <= 0) { b.state = 'fall'; b.st = 1.4; b.vy = 0; }
        break;
      case 'fall':
        b.vy += 2700 * dt;
        b.y += b.vy * dt;
        if (b.y + b.h > world.groundY) {
          b.y = world.groundY - b.h;
          b.state = 'stun'; b.st = 1.4; b.vulnerable = true;
          shake(18, 0.45);
          window.SFX.play('bossDown');
          floatText(b.x + b.w / 2, b.y - 46, '빈틈! 공격!', '#7CFFCB');
          [-1, 1].forEach(function (s) {
            projectiles.push({ kind: 'wave', x: b.x + b.w / 2 + s * 50, y: world.groundY - 36, vx: s * 400, vy: 0, r: 16, grav: 0, life: 2.6, hurt: 1 });
          });
        }
        break;
      case 'volley':
        b.vulnerable = false;
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.0 * fast; b.attackCd = 1.0; }
        break;
      case 'notes':
        b.vulnerable = false;
        b.noteT = (b.noteT || 0) - dt;
        if (b.noteT <= 0) {
          b.noteT = 0.34;
          var nx = 90 + Math.random() * (world.w - 180);
          projectiles.push({ kind: 'note', x: nx, y: -20, vx: 0, vy: 228 + Math.random() * 78, r: 10, grav: 0, life: 6, hurt: 1 });
        }
        if (b.st <= 0) { b.state = 'hover'; b.st = 1.8 * fast; b.attackCd = 1.0; }
        break;
      case 'laser':
        b.vulnerable = false;
        b.laserT = (b.laserT || 0) - dt;
        if (b.state === 'laser' && b.st > 0.35 && b.st < 0.45) { /* 텔레그래프 끝 */ }
        if (b.st <= 0) { b.state = 'hover'; b.st = 1.9 * fast; b.attackCd = 1.0; }
        break;
      case 'stun':
        b.vulnerable = true;
        b.y += (world.groundY - b.h - 4 - b.y) * Math.min(1, dt * 5);
        if (b.st <= 0) { b.state = 'hover'; b.st = 2.1 * fast; b.attackCd = 0.9; }
        break;
    }

    if (b.state === 'volley') {
      b.volleyT = (b.volleyT || 0) - dt;
      if (b.volleyT <= 0) {
        b.volleyT = 0.46;
        b.volleyN = (b.volleyN || 0) + 1;
        var count = b.phase === 3 ? 5 : 3;
        for (var i = 0; i < count; i++) {
          var vv = aimAt(b.x + b.w / 2, b.y + b.h * 0.4, 320);
          var ang2 = Math.atan2(vv.vy, vv.vx) + (i - (count - 1) / 2) * 0.18;
          projectiles.push({ kind: 'shot', x: b.x + b.w / 2, y: b.y + b.h * 0.4, vx: Math.cos(ang2) * 266, vy: Math.sin(ang2) * 266, r: 8, grav: 0, life: 4, hurt: 1 });
        }
        window.SFX.play('bossRoar');
        if (b.volleyN >= 2) { b.state = 'hover'; b.st = 1.9 * fast; b.attackCd = 1.0; b.volleyN = 0; }
      }
    }
  }

  function finalVolley() {
    boss.state = 'volley'; boss.st = 1.3; boss.volleyT = 0.1; boss.volleyN = 0; boss.vulnerable = false;
  }
  function finalNotes() {
    boss.state = 'notes'; boss.st = 2.4; boss.noteT = 0.1; boss.vulnerable = false;
    floatText(boss.x + boss.w / 2, boss.y - 20, '음표 폭격!', '#5EF2FF');
  }
  function finalLaser() {
    var b = boss;
    b.state = 'laser'; b.st = 1.25; b.vulnerable = false;
    var x = player.x;
    floatText(x, player.y - 130, '레이저!', '#FF4D6D');
    var w = 46;
    projectiles.push({ kind: 'beam', x: x - w / 2, y: 0, w: w, h: world.groundY, life: 0.7, hurt: 1 });
    window.SFX.play('bossRoar');
    shake(6, 0.3);
  }

  function defeatBoss() {
    var b = boss;
    b.state = 'down';
    b.hp = 0;
    projectiles = [];
    window.SFX.play('bossDown');
    shake(20, 0.8);
    flash = 0.5;
    for (var i = 0; i < 46; i++) {
      burst(b.x + b.w / 2 + (Math.random() - 0.5) * b.w, b.y + Math.random() * b.h,
        ['#FF5CB8', '#5EF2FF', '#FFD166', '#A07CFF'][i % 4], 1, 340, 4);
    }
    run.score += 2000;
    clearStage();
  }

  /* ---------------- QTE ---------------- */
  function startQte() {
    var b = boss;
    b.state = 'qte';
    b.vulnerable = false;
    projectiles = [];
    qte = {
      active: true, hits: 0, need: 3, pos: 0, dir: 1,
      speed: 0.78, zone: randZone(0.24), zoneW: 0.24,
      feedback: '', fbT: 0, t: 0, round: 1
    };
    player.invuln = 999;
    window.SFX.play('clear');
    if (hooks.onQte) hooks.onQte(true);
  }

  function randZone(w) {
    return 0.12 + Math.random() * (0.82 - w);
  }

  function evalQte() {
    if (!qte || !qte.active) return;
    var inZone = qte.pos >= qte.zone && qte.pos <= qte.zone + qte.zoneW;
    if (inZone) {
      qte.hits++;
      qte.feedback = 'PERFECT!';
      qte.fbT = 0.8;
      window.SFX.play('qteGood');
      shake(8, 0.2);
      burst(world.w / 2, world.groundY - 150, '#FFD166', 20, 260, 4);
      if (qte.hits >= qte.need) {
        qte.active = false;
        window.SFX.play('clear');
        finalClear();
        return;
      }
      qte.round++;
      qte.zoneW = Math.max(0.12, 0.24 - qte.round * 0.03);
      qte.zone = randZone(qte.zoneW);
      qte.speed += 0.17;
      qte.pos = 0;
      qte.dir = 1;
    } else {
      qte.feedback = 'MISS...';
      qte.fbT = 0.8;
      window.SFX.play('qteMiss');
      shake(12, 0.3);
      flash = 0.3;
      player.hp -= 1;
      run.hearts = player.hp;
      pushHud();
      if (player.hp <= 0) {
        qte.active = false;
        playerDown();
      }
    }
  }

  function updateQte(dt) {
    if (!qte || !qte.active) return;
    qte.t += dt;
    qte.pos += qte.dir * qte.speed * dt;
    if (qte.pos > 1) { qte.pos = 1; qte.dir = -1; }
    if (qte.pos < 0) { qte.pos = 0; qte.dir = 1; }
    if (qte.fbT > 0) qte.fbT -= dt;
  }

  /* ---------------- stage flow ---------------- */
  function clearStage() {
    if (finished) return;
    finished = true;
    setState('clear');
    window.SFX.stopBgm();
    /* BGM(울트라)은 다음 라운드로 넘어갈 때까지 그대로 재생 유지. */
    window.SFX.play('clear');
    var hearts = Math.max(0, player.hp);
    var clearBonus = 500 + stage.id * 250;
    var heartBonus = hearts * 300;
    var tBonus = 0;
    if (stage.timeLimit) tBonus = Math.max(0, Math.round(timeLeft) * 25);
    else tBonus = Math.max(0, Math.round(Math.max(0, 100 - stageTime) * 8));
    run.score += clearBonus + heartBonus + tBonus;
    run.stagesCleared = Math.max(run.stagesCleared, stage.id);
    run.hearts = hearts;
    pushHud();
    var info = {
      stage: stage.id, stageTitle: stage.title,
      score: run.score, coins: run.coins, hearts: hearts,
      clearBonus: clearBonus, heartBonus: heartBonus, timeBonus: tBonus,
      time: stageTime, isFinal: stage.id === window.STAGES.length
    };
    if (hooks.onStageClear) hooks.onStageClear(info);
  }

  function finalClear() {
    finished = true;
    setState('ending');
    window.SFX.stopBgm();
    window.SFX.play('clear');
    run.score += 3000;
    run.stagesCleared = 4;
    pushHud();
    // 응원봉 축포
    for (var i = 0; i < 80; i++) {
      burst(world.w / 2 + (Math.random() - 0.5) * 500, world.groundY - Math.random() * 300,
        ['#FF5CB8', '#5EF2FF', '#FFD166', '#A07CFF', '#7CFFCB'][i % 5], 1, 380, 4);
    }
    if (hooks.onEnding) hooks.onEnding(summary());
  }

  function summary() {
    return {
      score: Math.round(run.score),
      coins: run.coins,
      stagesCleared: run.stagesCleared,
      hearts: Math.max(0, player ? player.hp : 0),
      totalTime: Math.round((Date.now() - run.startedAt) / 1000),
      date: new Date()
    };
  }

  /* ---------------- update ---------------- */
  function update(dt) {
    if (state !== 'play') { updateParticles(dt); updateCamera(dt); return; }
    time += dt;
    stageTime += dt;
    if (stage.timeLimit) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        pushHud();
        playerDown();
        return;
      }
    }
    updatePlatforms(dt);
    updatePlayer(dt);
    updateItems(dt);
    updateEmitters(dt);
    updateEnemies(dt);
    updateBoss(dt);
    updateProjectiles(dt);
    updateQte(dt);
    if (qte && qte.active && pressQ.attack) evalQte();
    updateParticles(dt);
    updateCamera(dt);
    checkExit(dt);
    if (say.t > 0) say.t -= dt;
    if (flash > 0) flash = Math.max(0, flash - dt * 2.2);
    hudTick(dt);
    clearPresses();
  }

  function updatePlatforms(dt) {
    var tt = time;
    for (var i = 0; i < platforms.length; i++) {
      var p = platforms[i];
      if (!p.move) { p.dx = p.dy = 0; continue; }
      var nx = p.baseX, ny = p.baseY;
      if (p.move.axis === 'x') nx += Math.sin((tt + p.move.phase) * p.move.speed * 1.6) * p.move.amp;
      else ny += Math.sin((tt + p.move.phase) * p.move.speed * 1.6) * p.move.amp;
      p.dx = nx - p.x; p.dy = ny - p.y;
      p.x = nx; p.y = ny;
    }
  }

  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      p.vy += (p.grav || 0) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (var j = texts.length - 1; j >= 0; j--) {
      var t2 = texts[j];
      t2.life -= dt;
      t2.y -= 36 * dt;
      if (t2.life <= 0) texts.splice(j, 1);
    }
    if (cam.shakeT > 0) cam.shake *= Math.pow(0.02, dt);
    else cam.shake = 0;
  }

  function checkExit() {
    if (!exitZone) return;
    var got = run.coins - stageCoinBase;
    var locked = stage.needCoins && got < stage.needCoins;
    if (locked) {
      if (Math.abs(player.x - exitZone.x) < 70 && Math.abs(player.y - exitZone.y) < 90 && say.t <= 0) {
        sayText('돼끼: 코인 ' + (stage.needCoins - got) + '개 더!', 1.2);
      }
      return;
    }
    if (Math.abs(player.x - exitZone.x) < 46 && Math.abs(player.y - exitZone.y) < 80) {
      clearStage();
    }
  }

  function sayText(t, dur) { say.text = t; say.t = dur; }
  function sayCheer() {
    if (say.t > 0) return;
    var arr = ['돼끼: 가자 창빈!', '돼끼: 조심조심!', '돼끼: 멋져!', '돼끼: 코인이다!'];
    if (Math.random() < 0.25) sayText(arr[Math.floor(Math.random() * arr.length)], 1.2);
  }

  /* ---------------- HUD ---------------- */
  var hudAcc = 0;
  function hudTick(dt) {
    hudAcc += dt;
    if (hudAcc > 0.12) { hudAcc = 0; pushHud(); }
  }
  function pushHud() {
    if (!hooks.onHud) return;
    hooks.onHud({
      hp: player ? player.hp : 0, maxHp: 3,
      coins: run ? run.coins : 0,
      score: Math.round(run ? run.score : 0),
      stage: stage ? stage.code : 'STAGE 1',
      stageId: stage ? stage.id : 1,
      timeLeft: stage && stage.timeLimit ? Math.max(0, Math.ceil(timeLeft)) : null,
      boss: boss ? { name: boss.name, hp: Math.max(0, boss.hp), maxHp: boss.maxHp, active: true } : null,
      needCoins: stage ? stage.needCoins : 0,
      stageCoins: stage ? Math.max(0, run.coins - stageCoinBase) : 0
    });
  }

  /* ---------------- draw ---------------- */
  function draw() {
    if (!ctx) return;
    var sx = 0, sy = 0;
    if (cam.shakeT > 0 && cam.shake > 0.4) {
      sx = (Math.random() - 0.5) * cam.shake;
      sy = (Math.random() - 0.5) * cam.shake;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(sx, sy);

    if (state === 'title' || state === 'boot') {
      drawTitleScene();
      ctx.restore();
      return;
    }
    if (!stage) { ctx.restore(); return; }

    drawBackdrop();

    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    drawPlatforms();
    drawCoins();
    drawPickups();
    if (exitZone) SPR.exitPortal(ctx, exitZone.x, exitZone.y, time, !stageLocked());
    drawEnemies();
    if (boss) drawBoss();
    drawDwaekki();
    drawPlayer();
    drawParticles();
    drawProjectiles();
    ctx.restore();

    drawScreenFx();
    if (qte && qte.active) drawQte();
    ctx.restore();
  }

  function stageLocked() {
    if (!stage || !stage.needCoins) return false;
    return (run.coins - stageCoinBase) < stage.needCoins;
  }

  function drawTitleScene() {
    // 도시 배경 + 히어로 & 돼끼
    SPR.cityBackdrop(ctx, time * 46, viewW, viewH, time, { w: 3600, billboardX: 1500 });
    // 바닥
    ctx.fillStyle = '#1B0F31';
    ctx.fillRect(0, viewH * 0.86, viewW, viewH * 0.14);
    ctx.strokeStyle = 'rgba(124,77,255,.8)';
    ctx.lineWidth = 2;
    glow(ctx, '#7C4DFF', 18);
    ctx.beginPath(); ctx.moveTo(0, viewH * 0.86); ctx.lineTo(viewW, viewH * 0.86); ctx.stroke();
    noGlow(ctx);
    var gy = viewH * 0.86;
    SPR.drawHero(ctx, viewW * 0.42, gy, { facing: 1, t: time, anim: 'idle', boost: false });
    SPR.drawDwaekki(ctx, viewW * 0.62, gy - 30, time, dwaekkiImg, 0.18);
    // 떠다니는 코인
    for (var i = 0; i < 5; i++) {
      SPR.coin(ctx, viewW * 0.2 + i * 60 + Math.sin(time + i) * 8, viewH * 0.3 + Math.cos(time * 1.3 + i) * 12, time);
    }
  }

  function drawBackdrop() {
    if (stage.theme === 'city') {
      SPR.cityBackdrop(ctx, cam.x + sx0(), viewW, viewH, time, world);
      // 지면 아래 어둠 (구멍이 깊어 보이게)
      var gy = (world.groundY || 470) - cam.y;
      if (gy < viewH) {
        var pg = ctx.createLinearGradient(0, gy, 0, viewH);
        pg.addColorStop(0, 'rgba(6,3,14,.0)');
        pg.addColorStop(0.35, 'rgba(6,3,14,.85)');
        pg.addColorStop(1, '#05020C');
        ctx.fillStyle = pg;
        ctx.fillRect(0, gy, viewW, viewH - gy);
      }
    } else if (stage.theme === 'volcano') {
      ctx.save();
      ctx.translate(-cam.x, -cam.y);
      SPR.volcanoBackdrop(ctx, cam.x, cam.y, viewW, viewH, time, world);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(-cam.x, -cam.y);
      SPR.arenaBackdrop(ctx, cam.x, cam.y, viewW, viewH, time, world, boss && boss.phase === 3 ? 'pink' : 'purple');
      ctx.restore();
    }
  }
  function sx0() { return 0; }

  function drawPlatforms() {
    for (var i = 0; i < platforms.length; i++) {
      var p = platforms[i];
      if (p.x + p.w < cam.x - 60 || p.x > cam.x + viewW + 60) continue;
      var style = p.style || (stage.theme === 'volcano' ? 'rock' : stage.theme === 'arena' ? 'stage' : 'concrete');
      if (style === 'crate') drawCrate(p);
      else if (style === 'barrier') drawBarrier(p);
      else if (style === 'neon') drawNeonPlat(p);
      else if (style === 'rock') drawRock(p);
      else if (style === 'stage') drawStageSlab(p);
      else if (style === 'wall') { }
      else drawGround(p);
    }
  }

  function drawGround(p) {
    var g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    g.addColorStop(0, '#2E1A52');
    g.addColorStop(1, '#120A22');
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);
    // 노면 표시
    ctx.fillStyle = 'rgba(233,216,255,.08)';
    for (var x = p.x + 20; x < p.x + p.w - 20; x += 90) ctx.fillRect(x, p.y + 22, 44, 4);
    ctx.strokeStyle = 'rgba(124,77,255,.85)';
    ctx.lineWidth = 3;
    glow(ctx, '#7C4DFF', 14);
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 1); ctx.lineTo(p.x + p.w, p.y + 1); ctx.stroke();
    noGlow(ctx);
    // 네온 틈
    ctx.fillStyle = 'rgba(255,92,184,.35)';
    for (var y2 = p.y + 14; y2 < p.y + p.h; y2 += 26) ctx.fillRect(p.x, y2, p.w, 1);
  }

  function drawCrate(p) {
    ctx.fillStyle = '#33205E';
    SPR.rr(ctx, p.x, p.y, p.w, p.h, 6); ctx.fill();
    ctx.strokeStyle = '#A07CFF';
    ctx.lineWidth = 2;
    glow(ctx, '#7C4DFF', 12);
    SPR.rr(ctx, p.x, p.y, p.w, p.h, 6); ctx.stroke();
    noGlow(ctx);
    ctx.strokeStyle = 'rgba(233,216,255,.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 8, p.y + 8); ctx.lineTo(p.x + p.w - 8, p.y + p.h - 8);
    ctx.moveTo(p.x + p.w - 8, p.y + 8); ctx.lineTo(p.x + 8, p.y + p.h - 8);
    ctx.stroke();
  }

  function drawBarrier(p) {
    ctx.fillStyle = '#2A1550';
    SPR.rr(ctx, p.x, p.y, p.w, p.h, 4); ctx.fill();
    ctx.save();
    ctx.beginPath(); SPR.rr(ctx, p.x, p.y, p.w, p.h, 4); ctx.clip();
    for (var y = p.y - 20; y < p.y + p.h; y += 16) {
      ctx.fillStyle = 'rgba(255,209,102,.85)';
      ctx.beginPath();
      ctx.moveTo(p.x, y); ctx.lineTo(p.x + p.w, y + 10);
      ctx.lineTo(p.x + p.w, y + 20); ctx.lineTo(p.x, y + 10);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,209,102,.9)';
    ctx.lineWidth = 2;
    SPR.rr(ctx, p.x, p.y, p.w, p.h, 4); ctx.stroke();
  }

  function drawNeonPlat(p) {
    ctx.fillStyle = 'rgba(42,21,80,.9)';
    SPR.rr(ctx, p.x, p.y, p.w, p.h, 5); ctx.fill();
    ctx.strokeStyle = '#5EF2FF';
    ctx.lineWidth = 2;
    glow(ctx, '#5EF2FF', 16);
    ctx.beginPath(); ctx.moveTo(p.x + 2, p.y + 1); ctx.lineTo(p.x + p.w - 2, p.y + 1); ctx.stroke();
    noGlow(ctx);
    ctx.fillStyle = 'rgba(94,242,255,.5)';
    ctx.fillRect(p.x + p.w - 16, p.y + 4, 8, 2);
  }

  function drawRock(p) {
    var h = Math.max(p.h, 14);
    // 떠 있는 바위 밑동
    if (p.y < world.groundY - 40) {
      ctx.fillStyle = '#2E1226';
      ctx.beginPath();
      ctx.moveTo(p.x + 6, p.y + h - 2);
      ctx.lineTo(p.x + p.w * 0.55, p.y + h + 22);
      ctx.lineTo(p.x + p.w - 6, p.y + h - 2);
      ctx.closePath();
      ctx.fill();
    }
    var g = ctx.createLinearGradient(0, p.y, 0, p.y + h);
    g.addColorStop(0, '#4A2038');
    g.addColorStop(1, '#24101F');
    ctx.fillStyle = g;
    SPR.rr(ctx, p.x, p.y, p.w, h, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,60,.45)';
    ctx.fillRect(p.x + 4, p.y + h - 4, p.w - 8, 3);
    ctx.strokeStyle = 'rgba(255,138,61,.85)';
    ctx.lineWidth = 2;
    glow(ctx, '#FF6B2D', 14);
    ctx.beginPath(); ctx.moveTo(p.x + 2, p.y + 1); ctx.lineTo(p.x + p.w - 2, p.y + 1); ctx.stroke();
    noGlow(ctx);
    // 바위 결
    ctx.strokeStyle = 'rgba(255,160,90,.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p.x + p.w * 0.25, p.y + 3); ctx.lineTo(p.x + p.w * 0.18, p.y + h - 2);
    ctx.moveTo(p.x + p.w * 0.7, p.y + 3); ctx.lineTo(p.x + p.w * 0.78, p.y + h - 2);
    ctx.stroke();
  }

  function drawStageSlab(p) {
    if (p.style === 'wall') return;
    ctx.fillStyle = '#1C1038';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = 'rgba(124,77,255,.9)';
    ctx.lineWidth = 3;
    glow(ctx, '#7C4DFF', 16);
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 1); ctx.lineTo(p.x + p.w, p.y + 1); ctx.stroke();
    noGlow(ctx);
    ctx.strokeStyle = 'rgba(94,242,255,.15)';
    ctx.lineWidth = 1;
    for (var x = p.x; x < p.x + p.w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, p.y + 6); ctx.lineTo(x + 20, p.y + p.h); ctx.stroke();
    }
  }

  function drawCoins() {
    for (var i = 0; i < coins.length; i++) {
      var c = coins[i];
      if (c.taken) continue;
      if (c.x < cam.x - 40 || c.x > cam.x + viewW + 40) continue;
      SPR.coin(ctx, c.x, c.y, time);
    }
  }
  function drawPickups() {
    for (var i = 0; i < pickups.length; i++) {
      var it = pickups[i];
      if (it.taken) continue;
      SPR.dumbbell(ctx, it.x, it.y, time);
    }
  }
  function drawEnemies() {
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (e.x + e.w < cam.x - 60 || e.x > cam.x + viewW + 60) continue;
      if (e.type === 'drone') SPR.drone(ctx, e, time);
      else SPR.bot(ctx, e, time);
    }
  }
  function drawBoss() {
    if (boss.kind === 'warden') SPR.bossWarden(ctx, boss, time);
    else SPR.bossFinal(ctx, boss, time);
    // 텔레그래프 표시선
    if (boss.state === 'telegraph') {
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(time * 20) * 0.2;
      ctx.strokeStyle = '#FF4D6D';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(boss.x + boss.w / 2, boss.y + boss.h / 2);
      ctx.lineTo(boss.x + boss.w / 2 + boss.dir * 600, boss.y + boss.h / 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  function drawDwaekki() {
    if (!player) return;
    var dx = player.x - player.facing * 58;
    var dy = player.y - 126;
    SPR.drawDwaekki(ctx, dx, dy, time, dwaekkiImg, 0.155);
    if (say.t > 0) {
      ctx.save();
      ctx.font = 'bold 12px "GmarketSansBold", sans-serif';
      var tw = ctx.measureText(say.text).width;
      var bx = dx - tw / 2 - 10, by = dy - 78;
      ctx.fillStyle = 'rgba(11,6,22,.85)';
      SPR.rr(ctx, bx, by, tw + 20, 26, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(255,92,184,.7)';
      ctx.lineWidth = 1.4;
      SPR.rr(ctx, bx, by, tw + 20, 26, 9); ctx.stroke();
      ctx.fillStyle = '#FFC2E4';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(say.text, dx, by + 13);
      ctx.restore();
    }
  }
  function drawPlayer() {
    if (!player) return;
    if (player.alive || state === 'dead') {
      SPR.drawHero(ctx, player.x, player.y, {
        facing: player.facing, t: time, anim: player.anim,
        boost: player.boost > 0, hurt: player.hurtFlash,
        atkT: player.atkT, slash: player.slashT || 0
      });
      // 대시 잔상
      if (player.dashT > 0) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        for (var i = 1; i <= 3; i++) {
          ctx.save();
          ctx.globalAlpha = 0.3 / i;
          SPR.drawHero(ctx, player.x - player.facing * i * 16, player.y, { facing: player.facing, t: time, anim: 'dash' });
          ctx.restore();
        }
        ctx.restore();
      }
    }
  }
  function drawParticles() {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var a = Math.max(0, p.life / p.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.type === 'trail') {
        ctx.fillRect(p.x, p.y, p.size * 2.4, p.size * 0.7);
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (var j = 0; j < texts.length; j++) {
      var t2 = texts[j];
      ctx.save();
      ctx.globalAlpha = Math.min(1, t2.life / (t2.max * 0.5));
      ctx.font = 'bold 14px "GmarketSansBold", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0B0616';
      ctx.fillText(t2.text, t2.x + 1, t2.y + 1);
      ctx.fillStyle = t2.color;
      ctx.fillText(t2.text, t2.x, t2.y);
      ctx.restore();
    }
  }
  function drawProjectiles() {
    for (var i = 0; i < projectiles.length; i++) drawProjectile(projectiles[i]);
  }

  function drawScreenFx() {
    if (flash > 0) {
      ctx.save();
      ctx.globalAlpha = flash * 0.6;
      ctx.fillStyle = '#FF5CB8';
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
    // 위험 시 붉은 비네트
    if (player && player.hp === 1 && state === 'play') {
      var g = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * 0.25, viewW / 2, viewH / 2, viewH * 0.75);
      g.addColorStop(0, 'rgba(255,77,109,0)');
      g.addColorStop(1, 'rgba(255,77,109,' + (0.16 + Math.sin(time * 4) * 0.06) + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, viewW, viewH);
    }
    // 보스가 화면 밖에 있으면 방향 표시
    if (boss && boss.hp > 0 && state === 'play') {
      var bc = boss.x + boss.w / 2 - cam.x;
      if (bc < -10 || bc > viewW + 10) {
        var side = bc < 0 ? -1 : 1;
        var ax = side < 0 ? 22 : viewW - 22;
        var ay = viewH * 0.46;
        ctx.save();
        ctx.globalAlpha = 0.55 + Math.sin(time * 6) * 0.25;
        ctx.fillStyle = '#FF4D6D';
        ctx.beginPath();
        if (side < 0) { ctx.moveTo(ax - 12, ay); ctx.lineTo(ax + 6, ay - 12); ctx.lineTo(ax + 6, ay + 12); }
        else { ctx.moveTo(ax + 12, ay); ctx.lineTo(ax - 6, ay - 12); ctx.lineTo(ax - 6, ay + 12); }
        ctx.closePath(); ctx.fill();
        ctx.font = 'bold 11px "GmarketSansBold", sans-serif';
        ctx.fillStyle = '#FFC2E4';
        ctx.textAlign = 'center';
        ctx.fillText('BOSS', ax, ay + 30);
        ctx.restore();
      }
    }
    // 스테이지 목표 (상단)
    if (state === 'play' && stage.needCoins) {
      var got = run.coins - stageCoinBase;
      ctx.save();
      ctx.font = 'bold 12px "GmarketSansBold", sans-serif';
      ctx.textAlign = 'center';
      var txt = '코인 ' + Math.min(got, stage.needCoins) + ' / ' + stage.needCoins + (got >= stage.needCoins ? '  ·  EXIT OPEN!' : '');
      var tw = ctx.measureText(txt).width;
      ctx.fillStyle = 'rgba(11,6,22,.6)';
      SPR.rr(ctx, viewW / 2 - tw / 2 - 12, 12, tw + 24, 26, 13); ctx.fill();
      ctx.fillStyle = got >= stage.needCoins ? '#5EF2FF' : '#FFD166';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, viewW / 2, 26);
      ctx.restore();
    }
  }

  function drawQte() {
    var w = Math.min(560, viewW * 0.82);
    var x = (viewW - w) / 2, y = viewH * 0.66;
    ctx.save();
    // 패널
    ctx.fillStyle = 'rgba(11,6,22,.86)';
    SPR.rr(ctx, x - 18, y - 52, w + 36, 116, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,.6)';
    ctx.lineWidth = 2;
    glow(ctx, '#FFD166', 20);
    SPR.rr(ctx, x - 18, y - 52, w + 36, 116, 16); ctx.stroke();
    noGlow(ctx);

    ctx.font = 'bold 15px "GmarketSansBold", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD166';
    ctx.fillText('FINAL TIMING  ·  공격 버튼으로 맞춰!  (' + qte.hits + '/' + qte.need + ')', viewW / 2, y - 26);

    // 트랙
    ctx.fillStyle = 'rgba(59,30,109,.9)';
    SPR.rr(ctx, x, y, w, 26, 13); ctx.fill();
    // 성공 존
    var zx = x + qte.zone * w, zw = qte.zoneW * w;
    var zg = ctx.createLinearGradient(zx, 0, zx + zw, 0);
    zg.addColorStop(0, 'rgba(124,255,203,.65)');
    zg.addColorStop(0.5, 'rgba(124,255,203,.95)');
    zg.addColorStop(1, 'rgba(124,255,203,.65)');
    ctx.fillStyle = zg;
    SPR.rr(ctx, zx, y + 2, zw, 22, 11); ctx.fill();
    ctx.strokeStyle = '#7CFFCB';
    ctx.lineWidth = 1.6;
    SPR.rr(ctx, zx, y + 2, zw, 22, 11); ctx.stroke();
    // 바늘
    var px = x + qte.pos * w;
    glow(ctx, '#FF5CB8', 18);
    ctx.fillStyle = '#fff';
    ctx.fillRect(px - 3, y - 8, 6, 42);
    ctx.fillStyle = '#FF5CB8';
    ctx.fillRect(px - 2, y - 8, 4, 42);
    noGlow(ctx);

    if (qte.fbT > 0) {
      ctx.globalAlpha = Math.min(1, qte.fbT * 2);
      ctx.font = 'bold 22px "GmarketSansBold", sans-serif';
      ctx.fillStyle = qte.feedback === 'PERFECT!' ? '#7CFFCB' : '#FF4D6D';
      ctx.fillText(qte.feedback, viewW / 2, y + 56);
    }
    ctx.restore();
  }

  /* ---------------- loop ---------------- */
  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (ts - lastT) / 1000);
    lastT = ts;
    if (dt < 0) dt = 0;
    if (state === 'play') update(dt);
    else { updateParticles(dt); if (state === 'title') time += dt; }
    draw();
  }

  /* ---------------- public API ---------------- */
  var BL = {
    init: init,
    loadStage: loadStage,
    go: function () { clearPresses(); atkBufT = 0; keys.left = keys.right = keys.jump = false; setState('play'); pushHud(); if (window.BGM) window.BGM.start(); else window.SFX.startBgm(); },
    pause: function () { if (state === 'play') setState('paused'); },
    resume: function () { if (state === 'paused') setState('play'); },
    restartStage: function () { loadStage(stage ? stage.id - 1 : 0); },
    restartRound: restartRound,
    /* 게임 화면을 떠날 때 — 진행 중이던 판·타이머·월드를 모두 버리고 타이틀로 되돌린다.
       다시 들어오면 깨끗한 시작 화면에서 처음부터 새로 시작할 수 있다. */
    reset: function () {
      run = makeRun();
      stage = null; world = null; player = null; boss = null; exitZone = null;
      platforms = []; coins = []; enemies = []; projectiles = [];
      pickups = []; emitters = []; particles = []; texts = [];
      qte = null; finished = false; flash = 0; introT = 0;
      timeLeft = 0; stageTime = 0; stageCoinBase = 0;
      say.text = ''; say.t = 0;
      cam.shake = 0; cam.shakeT = 0; cam.x = 0; cam.y = 0;
      keys.left = keys.right = keys.jump = false;
      clearPresses();
      atkBufT = 0;
      setState('title');
    },
    setState: setState,
    get state() { return state; },
    key: key, press: press, release: release,
    newRun: function () { run = makeRun(); },
    get run() { return run; },
    resize: resize,
    /* 검수용 */
    debug: {
      state: function () {
        return {
          state: state,
          stage: stage ? stage.id : null,
          hp: player ? player.hp : 0,
          x: player ? Math.round(player.x) : 0,
          y: player ? Math.round(player.y) : 0,
          coins: run ? run.coins : 0,
          score: run ? Math.round(run.score) : 0,
          bossHp: boss ? boss.hp : null,
          bossState: boss ? boss.state : null,
          bossVuln: boss ? boss.vulnerable : null,
          timeLeft: stage && stage.timeLimit ? Math.round(timeLeft) : null,
          qte: qte ? { active: qte.active, hits: qte.hits, pos: qte.pos, zone: qte.zone, zoneW: qte.zoneW } : null,
          atkCount: player ? (player.atkCount || 0) : 0,
          counts: { coins: coins.length, enemies: enemies.length, projectiles: projectiles.length, particles: particles.length }
        };
      },
      teleport: function (x, y) { if (!player) return; player.x = x; player.y = y; player.vx = 0; player.vy = 0; },
      hurt: function (n) { if (player) hurtPlayer(n || 1, player.x + 40); },
      setHp: function (n) { if (player) { player.hp = n; run.hearts = n; pushHud(); } },
      collectAllCoins: function () {
        for (var i = 0; i < coins.length; i++) if (!coins[i].taken) collectCoin(coins[i]);
      },
      collectCoins: function (n) {
        var c = 0;
        for (var i = 0; i < coins.length && c < n; i++) if (!coins[i].taken) { collectCoin(coins[i]); c++; }
        return c;
      },
      bossDamage: function (n) { if (boss) hitBoss(n || 20); },
      stunBoss: function () { if (boss) { boss.state = 'stun'; boss.st = 3; boss.vulnerable = true; boss.y = world.groundY - boss.h - 6; } },
      killBoss: function () { if (boss) { boss.hp = 0; if (boss.kind === 'final') startQte(); else defeatBoss(); } },
      startQte: function () { startQte(); },
      qteHit: function () {
        if (!qte || !qte.active) return null;
        qte.pos = qte.zone + qte.zoneW / 2;
        evalQte();
        return qte ? { hits: qte.hits, active: qte.active } : null;
      },
      qteMiss: function () {
        if (!qte || !qte.active) return null;
        qte.pos = qte.zone > 0.5 ? 0.02 : 0.97;
        evalQte();
        return qte ? { hits: qte.hits, active: qte.active } : null;
      },
      setPos: function (x, y) { if (player) { player.x = x; player.y = y; player.vx = 0; player.vy = 0; } },
      toExit: function () {
        if (!exitZone || !player) return false;
        player.x = exitZone.x; player.y = exitZone.y; return true;
      },
      addCoin: function (n) {
        for (var i = 0; i < (n || 1); i++) {
          var c = { x: player.x, y: player.y - 30, taken: false, r: 12 };
          collectCoin(c);
        }
      },
      bossStateInfo: function () { return boss ? { hp: boss.hp, state: boss.state, vulnerable: boss.vulnerable, phase: boss.phase } : null; },
      atk: function () { return player ? { atkT: +player.atkT.toFixed(3), atkCd: +player.atkCd.toFixed(3), buf: +atkBufT.toFixed(3), facing: player.facing, count: player.atkCount || 0 } : null; },
      bossPos: function () { return boss ? { x: boss.x, y: boss.y, w: boss.w, h: boss.h, state: boss.state, vulnerable: boss.vulnerable } : null; },
      setInvuln: function (v) { if (player) player.invuln = v; },
      setTimeLeft: function (v) { timeLeft = v; },
      skipToStage: function (n) { loadStage(n - 1); setState('play'); },
      summary: summary,
      world: function () {
        return {
          platforms: platforms.map(function (p) { return { x: p.x, y: p.y, w: p.w, h: p.h, type: p.type }; }),
          coins: coins.filter(function (c) { return !c.taken; }).map(function (c) { return { x: c.x, y: c.y }; }),
          exit: exitZone ? { x: exitZone.x, y: exitZone.y } : null,
          player: player ? { x: player.x, y: player.y, onGround: player.onGround } : null
        };
      }
    }
  };

  window.BL = BL;
})();
