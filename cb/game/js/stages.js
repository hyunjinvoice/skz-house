/* ============================================================
   stages.js — 4개 스테이지 데이터
   ============================================================ */
(function () {
  'use strict';

  function coinRow(x, y, n, dx) {
    var out = [];
    for (var i = 0; i < n; i++) out.push({ x: x + i * (dx || 40), y: y, taken: false });
    return out;
  }
  function coinArc(x, y, n, dx, rise) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var p = n === 1 ? 0.5 : i / (n - 1);
      out.push({ x: x + i * dx, y: y - Math.sin(p * Math.PI) * (rise || 60), taken: false });
    }
    return out;
  }
  function coin(x, y) { return { x: x, y: y, taken: false }; }

  /* ------------------------------------------------------------
     STAGE 1 — 밤의 도시 질주
     ------------------------------------------------------------ */
  var S1 = {
    id: 1,
    code: 'STAGE 1',
    title: '밤의 도시 질주',
    goal: '네온 도시를 달리며 장애물을 넘고 <b>코인 10개</b>를 모아 출구로 탈출!',
    theme: 'city',
    world: { w: 3600, h: 540, groundY: 470, billboardX: 1120 },
    spawn: { x: 90, y: 470 },
    needCoins: 10,
    timeLimit: 0,
    platforms: [
      { x: 0, y: 470, w: 780, h: 110, type: 'solid' },
      { x: 830, y: 470, w: 670, h: 110, type: 'solid' },
      { x: 1560, y: 470, w: 720, h: 110, type: 'solid' },
      { x: 2350, y: 470, w: 650, h: 110, type: 'solid' },
      { x: 3060, y: 470, w: 560, h: 110, type: 'solid' },
      // 장애물 상자
      { x: 372, y: 428, w: 48, h: 42, type: 'solid', style: 'crate' },
      { x: 646, y: 432, w: 54, h: 38, type: 'solid', style: 'crate' },
      { x: 980, y: 420, w: 28, h: 50, type: 'solid', style: 'barrier' },
      { x: 1186, y: 428, w: 48, h: 42, type: 'solid', style: 'crate' },
      // 떠 있는 발판
      { x: 1290, y: 356, w: 156, h: 16, type: 'oneway', style: 'neon' },
      { x: 1700, y: 428, w: 48, h: 42, type: 'solid', style: 'crate' },
      { x: 1762, y: 384, w: 48, h: 86, type: 'solid', style: 'crate' },
      { x: 1950, y: 330, w: 166, h: 16, type: 'oneway', style: 'neon' },
      { x: 2482, y: 428, w: 48, h: 42, type: 'solid', style: 'crate' },
      { x: 2540, y: 384, w: 48, h: 86, type: 'solid', style: 'crate' },
      { x: 2762, y: 420, w: 28, h: 50, type: 'solid', style: 'barrier' },
      { x: 2906, y: 428, w: 50, h: 42, type: 'solid', style: 'crate' }
    ],
    coins: []
      .concat(coinRow(250, 432, 3, 42))
      .concat(coinArc(772, 410, 3, 32, 56))
      .concat(coinRow(1318, 316, 3, 42))
      .concat([coin(1505, 392), coin(1538, 392)])
      .concat(coinRow(1978, 290, 3, 48))
      .concat([coin(2295, 380), coin(2325, 380)])
      .concat(coinRow(2500, 330, 2, 46))
      .concat([coin(3010, 384), coin(3200, 430)]),
    enemies: [
      { type: 'bot', x: 900, y: 470, w: 34, h: 34, hp: 2, minX: 850, maxX: 1420, speed: 52 },
      { type: 'bot', x: 1880, y: 470, w: 34, h: 34, hp: 2, minX: 1600, maxX: 2200, speed: 59 },
      { type: 'drone', x: 2200, y: 236, w: 36, h: 28, hp: 2, ampY: 34, speed: 41, baseY: 236 },
      { type: 'bot', x: 2620, y: 470, w: 34, h: 34, hp: 2, minX: 2380, maxX: 2960, speed: 65 }
    ],
    pickups: [{ type: 'dumbbell', x: 2028, y: 306 }],
    exit: { x: 3468, y: 470 },
    boss: null
  };

  /* ------------------------------------------------------------
     STAGE 2 — 불꽃과 움직이는 발판 탈출
     ------------------------------------------------------------ */
  var S2 = {
    id: 2,
    code: 'STAGE 2',
    title: '불꽃과 움직이는 발판 탈출',
    goal: '용암과 불꽃을 피해 <b>움직이는 발판</b>을 타고 <b>85초</b> 안에 꼭대기 출구로!',
    theme: 'volcano',
    world: { w: 1900, h: 980, groundY: 880, lavaY: 930 },
    spawn: { x: 110, y: 880 },
    needCoins: 0,
    timeLimit: 85,
    platforms: [
      { x: 40, y: 880, w: 420, h: 100, type: 'solid' },
      { x: 540, y: 800, w: 160, h: 18, type: 'oneway' },
      { x: 760, y: 720, w: 140, h: 18, type: 'oneway', move: { axis: 'x', amp: 90, speed: 0.85, phase: 0 } },
      { x: 980, y: 650, w: 160, h: 18, type: 'oneway' },
      { x: 1200, y: 600, w: 132, h: 18, type: 'oneway', move: { axis: 'y', amp: 78, speed: 0.9, phase: 1.2 } },
      { x: 1400, y: 520, w: 160, h: 18, type: 'oneway' },
      { x: 1580, y: 440, w: 150, h: 18, type: 'oneway', move: { axis: 'x', amp: 95, speed: 0.75, phase: 0.6 } },
      { x: 1780, y: 380, w: 110, h: 20, type: 'solid' }
    ],
    coins: [
      coin(300, 830), coin(470, 830),
      coin(612, 760), coin(820, 672),
      coin(1050, 606), coin(1260, 520),
      coin(1470, 476), coin(1650, 396)
    ],
    enemies: [],
    pickups: [{ type: 'dumbbell', x: 1046, y: 602 }],
    exit: { x: 1842, y: 380 },
    emitters: [
      { x: 500, y: 928, type: 'up', interval: 2.35, phase: 0.2, vy: -585, size: 13 },
      { x: 900, y: 928, type: 'up', interval: 1.95, phase: 0.9, vy: -640, size: 12 },
      { x: 1290, y: 928, type: 'up', interval: 2.1, phase: 1.5, vy: -610, size: 13 },
      { x: 1660, y: 928, type: 'up', interval: 1.8, phase: 0.4, vy: -655, size: 12 },
      { x: 930, y: 700, type: 'side', dir: 1, interval: 2.9, phase: 0.5, vx: 340, size: 11 },
      { x: 1360, y: 470, type: 'side', dir: -1, interval: 3.2, phase: 1.4, vx: -340, size: 11 }
    ],
    boss: null
  };

  /* ------------------------------------------------------------
     STAGE 3 — 첫 번째 보스 (NOISE WARDEN)
     ------------------------------------------------------------ */
  var S3 = {
    id: 3,
    code: 'STAGE 3',
    title: '첫 번째 보스 · NOISE WARDEN',
    goal: '보스의 <b>돌진 · 투사체</b> 패턴을 피하고, <b>빈틈(스턴)</b>에 공격해서 격파!',
    theme: 'arena',
    world: { w: 1280, h: 540, groundY: 470 },
    spawn: { x: 170, y: 470 },
    needCoins: 0,
    timeLimit: 0,
    platforms: [
      { x: 0, y: 470, w: 1280, h: 90, type: 'solid' },
      { x: 0, y: 0, w: 16, h: 540, type: 'solid', style: 'wall' },
      { x: 1264, y: 0, w: 16, h: 540, type: 'solid', style: 'wall' }
    ],
    coins: [],
    enemies: [],
    pickups: [{ type: 'dumbbell', x: 300, y: 428 }],
    exit: null,
    boss: {
      kind: 'warden',
      name: 'NOISE WARDEN',
      x: 920, y: 300, w: 150, h: 132,
      hp: 116,
      contactDamage: 1
    }
  };

  /* ------------------------------------------------------------
     STAGE 4 — 최종 보스 (BOSS LEVEL)
     ------------------------------------------------------------ */
  var S4 = {
    id: 4,
    code: 'STAGE 4',
    title: '최종 보스 · BOSS LEVEL',
    goal: '여러 패턴을 연속으로 넘기고, 체력을 깎은 뒤 <b>마지막 타이밍 미션</b>을 성공시켜 최종 클리어!',
    theme: 'arena',
    world: { w: 1280, h: 540, groundY: 470 },
    spawn: { x: 170, y: 470 },
    needCoins: 0,
    timeLimit: 0,
    platforms: [
      { x: 0, y: 470, w: 1280, h: 90, type: 'solid' },
      { x: 0, y: 0, w: 16, h: 540, type: 'solid', style: 'wall' },
      { x: 1264, y: 0, w: 16, h: 540, type: 'solid', style: 'wall' }
    ],
    coins: [],
    enemies: [],
    pickups: [{ type: 'dumbbell', x: 290, y: 428 }],
    exit: null,
    boss: {
      kind: 'final',
      name: 'BOSS LEVEL · FINAL',
      x: 900, y: 210, w: 168, h: 200,
      hp: 186,
      contactDamage: 1
    }
  };

  window.STAGES = [S1, S2, S3, S4];
})();
