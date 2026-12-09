/* ==========================================================================
   PICK! 0320 · 인형뽑기 게임 엔진 (HTML5 Canvas)
   --------------------------------------------------------------------------
   · 좌우 이동 → DROP → 집게 하강 → 집기 → 들어올리기 → 출구로 이동 → 배출
   · 인형마다 당첨 등수가 정해져 있고, 뽑은 인형의 등수가 결과로 열림 (실제 재고는 PickStore 가 처리)
   ========================================================================== */
(function () {
  const CFG = window.PICK_CONFIG;
  const W = 900;
  const H = 860;
  const RAIL_Y = 98;
  const CLAW_REST = RAIL_Y + 40;
  const FLOOR_TOP = 576;
  const CHUTE = { x1: 40, x2: 196, top: 620, bottom: 812, cx: 118 };
  const MIN_X = 132;
  const MAX_X = 856;
  const MOVE_SPEED = 430;      // px/s
  const DROP_SPEED = 780;      // px/s
  const CARRY_SPEED = 400;     // px/s
  const CLAW_SCALE = 1.35;     // 집게 전체 크기
  const CLAW_REACH = 118;      // 집게 머리에서 갈고리 끝까지 (px)

  /* 인형이 누워있거나 기대는 각도 풀 (0 = 똑바로) */
  const ROT_POOL = [
    0, 0, 0, 0, 0.08, -0.1, 0.14, -0.16, 0.22, -0.24,
    0.3, -0.36, 0.52, -0.58, 0.84, -0.88, 1.04, -1.08
  ];

  /* ── 인형 배치: 5줄 40마리가 서로 겹쳐 바글바글하게 ──────────
     · 뒤(위)줄은 조금 작게 · 앞(아래)줄은 조금 크게 놓아 쌓인 더미처럼 보이게.
     · 줄마다 반 칸씩 엇갈려 놓아 인형 사이로 뒤 인형이 보입니다. */
  const PILE_ROWS = [
    { baseY: 532, h: [98, 114], n: 8, spread: [282, 800] },
    { baseY: 602, h: [104, 120], n: 8, spread: [264, 812] },
    { baseY: 674, h: [110, 128], n: 8, spread: [248, 822] },
    { baseY: 748, h: [118, 136], n: 8, spread: [226, 834] },
    { baseY: 820, h: [126, 146], n: 8, spread: [214, 838] }
  ];
  const PILE_WANT = PILE_ROWS.reduce((n, r) => n + r.n, 0);   // 40마리
  const PILE_MAX_W = 110;   // 아주 넓은 인형은 폭을 묶어 이웃을 덜 가리게

  const SPRITES = {
    casual: { src: 'assets/img/doll-jin-casual.png', weight: 0.125 },
    sorikkun: { src: 'assets/img/doll-jin-sorikkun.png', weight: 0.125 },
    spa: { src: 'assets/img/doll-jin-spa.png', weight: 0.125 },
    painter: { src: 'assets/img/doll-jin-painter.png', weight: 0.125 },
    cloud: { src: 'assets/img/doll-jin-cloud.png', weight: 0.125 },
    raincoat: { src: 'assets/img/doll-jin-raincoat.png', weight: 0.125 },
    nachim: { src: 'assets/img/doll-jin-nachim.png', weight: 0.125 },
    vinyl: { src: 'assets/img/doll-jin-vinyl.png', weight: 0.125 }
  };

  const RANK_STYLE = {
    1: { body: '#ffd35c', light: '#fff2c2', deep: '#b07c00', glow: 'rgba(255, 205, 60, .85)' },
    2: { body: '#cbb6f2', light: '#f1eaff', deep: '#6b53a8', glow: 'rgba(178, 149, 235, .8)' },
    3: { body: '#93dfca', light: '#e2fbf3', deep: '#25846c', glow: 'rgba(120, 210, 185, .75)' },
    0: { body: '#ffb3d0', light: '#ffeaf3', deep: '#c73a74', glow: 'rgba(255, 168, 201, .55)' }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* 금속 조각(갈고리 마디) 하나 그리기 — 양 끝 폭이 다른 사다리꼴 */
  function drawSeg(ctx, ax, ay, bx, by, w0, w1, dark, mid, lite) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const n0 = w0 / 2, n1 = w1 / 2;
    ctx.beginPath();
    ctx.moveTo(ax + nx * n0, ay + ny * n0);
    ctx.lineTo(bx + nx * n1, by + ny * n1);
    ctx.lineTo(bx - nx * n1, by - ny * n1);
    ctx.lineTo(ax - nx * n0, ay - ny * n0);
    ctx.closePath();
    const g = ctx.createLinearGradient(ax + nx * n0, ay + ny * n0, ax - nx * n0, ay - ny * n0);
    g.addColorStop(0, lite);
    g.addColorStop(0.42, mid);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(58, 48, 70, .55)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // 금속 광택
    ctx.beginPath();
    ctx.moveTo(ax + nx * n0 * 0.4, ay + ny * n0 * 0.4);
    ctx.lineTo(bx + nx * n1 * 0.4, by + ny * n1 * 0.4);
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = Math.max(0.9, w1 * 0.2);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  /* 관절 볼트 */
  function drawBolt(ctx, x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#cfd4e2');
    g.addColorStop(1, '#6f6a80');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(50, 42, 62, .6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /* ── 인형을 통통하게 — 비율은 유지하고 폭만 살짝 넓혀 입체감을 더해요 ──
     (원본 PNG 의 비율을 강제로 늘리지 않고, 캔버스에 한 번 구워서
      하이라이트·음영·볼 터치를 얹습니다. 어떤 화면 크기에서도 선명해요.) */
  const PLUMP_W = 1.0;       // 비율은 그대로 (가로로 늘리면 더 짜부돼 보여요)
  function plumpSprite(img) {
    const w = img.naturalWidth || img.width || 0;
    const h = img.naturalHeight || img.height || 0;
    if (!w || !h || !document.createElement) return img;
    const padX = Math.round(h * 0.05);
    const cw = Math.round(w * PLUMP_W) + padX * 2;
    const ch = h;
    const cv = document.createElement('canvas');
    cv.width = cw;
    cv.height = ch;
    const c = cv.getContext('2d');
    if (!c) return img;
    const dw = Math.round(w * PLUMP_W);
    c.drawImage(img, (cw - dw) / 2, 0, dw, ch);

    /* 인형 픽셀 안에서만 빛을 얹어요 (source-atop) */
    c.globalCompositeOperation = 'source-atop';

    // 위쪽에서 내려오는 부드러운 하이라이트 — 둥근 볼륨감
    const hi = c.createRadialGradient(cw * 0.42, ch * 0.18, ch * 0.03, cw * 0.44, ch * 0.34, ch * 0.72);
    hi.addColorStop(0, 'rgba(255,255,255,.34)');
    hi.addColorStop(0.42, 'rgba(255,255,255,.12)');
    hi.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hi;
    c.fillRect(0, 0, cw, ch);

    // 아래쪽은 살짝 가라앉는 음영 — 봉제인형의 그림자
    const sh = c.createLinearGradient(0, ch * 0.58, 0, ch);
    sh.addColorStop(0, 'rgba(150,60,100,0)');
    sh.addColorStop(1, 'rgba(150,60,100,.20)');
    c.fillStyle = sh;
    c.fillRect(0, 0, cw, ch);

    // 볼 터치 — 아주 옅은 핑크
    const bl = c.createRadialGradient(cw * 0.5, ch * 0.31, 0, cw * 0.5, ch * 0.31, ch * 0.18);
    bl.addColorStop(0, 'rgba(255,150,190,.14)');
    bl.addColorStop(1, 'rgba(255,150,190,0)');
    c.fillStyle = bl;
    c.fillRect(0, 0, cw, ch);

    // 왼쪽 위 가장자리 라이트 — 동글동글한 테두리
    c.globalCompositeOperation = 'source-atop';
    const edge = c.createLinearGradient(0, 0, cw * 0.55, ch * 0.5);
    edge.addColorStop(0, 'rgba(255,255,255,.18)');
    edge.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = edge;
    c.fillRect(0, 0, cw, ch);

    c.globalCompositeOperation = 'source-over';
    return cv;
  }

  class PickGame {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.opts = opts || {};
      this.K = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * this.K);
      canvas.height = Math.round(H * this.K);
      this.ctx.setTransform(this.K, 0, 0, this.K, 0, 0);

      this.clawX = 520;
      this.clawY = CLAW_REST;
      this.prongOpen = 1;
      this.targetX = this.clawX;
      this.keys = { left: false, right: false };
      this.phase = 'idle';
      this.phaseStart = 0;
      this.phaseDur = 0;
      this._pendingDoll = null;

      this.dolls = [];
      this.grab = null;
      this.busy = false;
      this.locked = false;
      this.images = {};
      this.hearts = [];
      this.sparkles = [];
      this.shake = 0;
      this.stock = { 1: 20, 0: 80 };
      this._buildHearts();
      this._loadImages();
      this._last = 0;
      this._raf = null;
      this._start();
    }

    /* ── 초기화 ─────────────────────────────────────────── */
    _loadImages() {
      const keys = Object.keys(SPRITES);
      let loaded = 0;
      const total = keys.length;
      keys.forEach((k) => {
        const img = new Image();
        img.onload = img.onerror = () => {
          loaded++;
          if (img.naturalWidth) this.images[k] = plumpSprite(img);
          if (loaded === total) this._buildDolls();
        };
        img.src = SPRITES[k].src;
      });
      // 이미지 로딩이 오래 걸려도 빈 기계가 보이지 않게
      setTimeout(() => { if (!this.dolls.length) this._buildDolls(); }, 1800);
    }

    _pickType() {
      const r = Math.random();
      let acc = 0;
      for (const k of Object.keys(SPRITES)) {
        acc += SPRITES[k].weight;
        if (r <= acc) return k;
      }
      return 'plush';
    }

    _pickRot() {
      return ROT_POOL[Math.floor(Math.random() * ROT_POOL.length)];
    }

    /** 줄마다 인형이 앉을 자리 — 한 번만 만들어 두고 다시 채울 때 그대로 씁니다 */
    _pileSlots() {
      if (this._slotList) return this._slotList;
      const slots = [];
      PILE_ROWS.forEach((row, ri) => {
        const step = (row.spread[1] - row.spread[0]) / (row.n - 1);
        for (let i = 0; i < row.n; i++) {
          const stagger = (ri % 2) ? step * 0.5 : 0;   // 홀수 줄은 반 칸 엇갈리게
          slots.push({
            x: row.spread[0] + step * i + stagger + rand(-16, 16),
            baseY: row.baseY + rand(-9, 9),
            h: row.h,
            row: ri
          });
        }
      });
      this._slotList = slots;
      return slots;
    }

    /** 자리 하나에 인형 한 마리 만들기 */
    _spawnDoll(slot, slotIdx, idPrefix) {
      const type = this._pickType();
      const img = this.images[type];
      const ratio = img ? img.width / img.height : 0.68;
      let h = rand(slot.h[0], slot.h[1]);
      if (h * ratio > PILE_MAX_W) h = PILE_MAX_W / ratio;   // 넓은 인형은 폭을 묶음
      const w = h * ratio;
      const rot = this._pickRot();
      const lying = Math.abs(rot) > 0.75;
      let x = slot.x + (lying ? rand(-16, 16) : 0);
      x = clamp(x, 214 + w / 2, W - 16 - w / 2);
      const num = 1 + Math.floor(Math.random() * 100);
      return {
        id: idPrefix + slotIdx + '-' + Math.floor(Math.random() * 1e6),
        type: type,
        x: x,
        baseY: slot.baseY + (lying ? rand(-8, 2) : 0),
        h: h,
        w: w,
        rot: rot,
        slot: slotIdx,
        depth: slot.row * 10 + (slotIdx % 10),
        phase: rand(0, Math.PI * 2),
        flip: Math.random() < 0.5,
        capsuleRank: 0,
        number: num,
        state: 'pile',
        glow: 0
      };
    }

    _buildDolls() {
      if (this.dolls.length) return;
      const slots = this._pileSlots();
      slots.forEach((slot, i) => {
        this.dolls.push(this._spawnDoll(slot, i, 'd'));
      });
      this._assignCapsules(true);
      this.dolls.sort((a, b) => a.baseY - b.baseY);
    }

    /** 현재 재고에 맞춰 인형마다 상품 당첨(1) / 참여상(0)을 다시 배정
        — 2026-12-03 단일 상품 통일: 당첨 등급 구분 없이 재고 수만큼만 당첨 인형을 둡니다.
        · 재고 숫자가 그대로면 다시 섞지 않아요(8초 새로고침마다 당첨 인형이 바뀌지 않게). */
    _assignCapsules(force) {
      const pile = this.dolls.filter((d) => d.state === 'pile');
      if (!pile.length) return;
      const need = Math.max(0, this.stock[1] | 0);
      if (!force && this._assignedNeed === need && this._assignedPile === pile.length) return;
      this._assignedNeed = need;
      this._assignedPile = pile.length;
      const order = pile.slice().sort(() => Math.random() - 0.5);

      // 이미 당첨으로 표시된 인형은 재고가 남아 있는 한 유지
      let keep = 0;
      order.forEach((d) => {
        if (d.capsuleRank === 1 && keep < need) keep++;
        else d.capsuleRank = 0;
      });
      let remain = need - keep;
      for (const d of order) {
        if (remain <= 0) break;
        if (d.capsuleRank === 0) { d.capsuleRank = 1; remain--; }
      }
    }

    setStock(stock) {
      if (!stock) return;
      this.stock = { 1: stock[1] | 0, 0: stock[0] | 0 };
      if (!this.dolls.length) return;
      this._assignCapsules();
      // 인형이 너무 적으면 다시 채워 넣기 (바글바글한 통을 유지)
      if (this.dolls.filter((d) => d.state === 'pile').length < PILE_WANT - 6) this._refill();
    }

    /** 뽑혀 나간 인형의 빈자리를 다시 채워 통을 늘 바글바글하게 유지 */
    _refill() {
      const pile = this.dolls.filter((d) => d.state === 'pile');
      if (pile.length >= PILE_WANT) return;
      const slots = this._pileSlots();
      const used = new Set(this.dolls.map((d) => d.slot));
      let n = this.dolls.length;
      slots.forEach((slot, i) => {
        if (n >= PILE_WANT || used.has(i)) return;
        this.dolls.push(this._spawnDoll(slot, i, 'r'));
        n++;
      });
      this.dolls.sort((a, b) => a.baseY - b.baseY);
      this._assignCapsules();
    }

    _buildHearts() {
      for (let i = 0; i < 14; i++) {
        this.hearts.push({
          x: rand(30, W - 30),
          y: rand(120, H - 40),
          r: rand(3, 7),
          sp: rand(6, 16),
          a: rand(0.12, 0.3),
          ph: rand(0, Math.PI * 2)
        });
      }
    }

    /* ── 입력 ───────────────────────────────────────────── */
    setKey(dir, down) {
      if (dir === 'left') this.keys.left = down;
      if (dir === 'right') this.keys.right = down;
    }

    setLocked(v) { this.locked = !!v; }
    isBusy() { return this.busy || this.phase !== 'idle'; }

    /** 회전(누움/기움) 을 반영한 인형 몸통 중심 */
    _bodyOf(d) {
      const rot = d.rot || 0;
      const r = d.h * 0.45;
      return { x: d.x + Math.sin(rot) * r, y: d.baseY - Math.cos(rot) * r };
    }

    /** 현재 집게 아래에 있는 인형 — 집게 중심과 가장 가까운 인형
        (여러 줄이 겹쳐 있을 때 거의 같은 거리면 앞줄=화면에 보이는 인형을 집습니다) */
    _dollUnderClaw() {
      let best = null;
      let bestD = Infinity;
      for (const d of this.dolls) {
        if (d.state !== 'pile') continue;
        const b = this._bodyOf(d);
        const dist = Math.abs(b.x - this.clawX);
        const reach = d.w * 0.36 + Math.abs(Math.sin(d.rot || 0)) * d.h * 0.12;
        if (dist > reach) continue;
        if (!best || dist < bestD - 6 || (Math.abs(dist - bestD) <= 6 && d.baseY > best.baseY)) {
          best = d;
          bestD = dist;
        }
      }
      return best;
    }

    /** 집게 끝이 얼마나 정확히 물었는지 */
    _gripInfo(d) {
      const G = (CFG && CFG.GRAB) || {};
      const b = this._bodyOf(d);
      const dx = this.clawX - b.x;
      const ax = Math.abs(dx);
      let quality = 'edge';
      if (ax <= d.w * (G.ALIGN_SOLID || 0.22)) quality = 'solid';
      else if (ax <= d.w * (G.ALIGN_LOOSE || 0.46)) quality = 'loose';

      /* 인형 두 마리 '사이 틈'을 물면 갈고리가 이웃에 걸려 잘 못 잡아요.
         바글바글하게 겹쳐 있어도 정확히 한 마리 중심을 겨냥하면 solid 가 유지됩니다. */
      let seam = false;
      for (const o of this.dolls) {
        if (o === d || o.state !== 'pile') continue;
        const ob = this._bodyOf(o);
        if (Math.abs(ob.y - b.y) > d.h * 0.4) continue;      // 같은 줄에서 옆에 있는 인형만
        const od = Math.abs(this.clawX - ob.x);
        if (od < ax - 6) continue;
        if (od - ax < (d.w + o.w) * 0.13) { seam = true; break; }
      }
      if (seam) quality = quality === 'solid' ? 'loose' : 'edge';

      return {
        dx: dx,
        quality: quality,
        rot: d.rot || 0,
        lying: Math.abs(d.rot || 0) > 0.75,
        seam: seam
      };
    }

    startDrop() {
      if (this.locked || this.isBusy()) return false;
      const target = this._dollUnderClaw();
      this.grab = null;
      this._pendingDoll = target;
      this._pendingGrip = target ? this._gripInfo(target) : null;
      let targetY = 610;
      if (target) {
        const b = this._bodyOf(target);
        // 앞줄 인형까지 집게가 닿도록 조금 더 내려갑니다
        targetY = clamp(b.y - target.h * 0.1, 330, 700);
      }
      this._setPhase('drop', Math.max(360, Math.abs(targetY - this.clawY) / DROP_SPEED * 1000));
      this._dropFrom = this.clawY;
      this._dropTo = targetY;
      this.busy = true;
      this._slipArmed = false;
      this._slippedOnce = false;
      this._emit('onDropStart', { target: target });
      return true;
    }

    /** 앱이 '미끄러짐'을 결정하면 호출 — 토큰/재고는 그대로, 인형만 똑 떨어뜨린다 */
    slipDoll() {
      if (this.phase !== 'hold' || !this.grab) return;
      this.grab.result = { ok: false, error: 'slip' };
      this._slipAt = rand(0.26, 0.62);
      this._slipArmed = true;
      this._beginLift();
    }

    _startSlip() {
      const g = this.grab;
      if (!g || !g.doll) return;
      const d = g.doll;
      this._slippedOnce = true;
      d.state = 'slipping';
      d.slip = {
        t: 0,
        x0: this.clawX,
        y0: this.clawY + 92,
        x1: g.homeX,
        y1: g.homeY,
        rot0: d.rot || 0,
        rot1: g.homeRot || 0,
        spin: rand(-1.1, 1.1)
      };
      g.doll = null;
      this.shake = 0.5;
      this._dust(this.clawX, this.clawY + 60);
      this._emit('onSlip', d);
    }

    /** 앱이 당첨 결과를 확정해 주면 호출 */
    setGrabResult(res) {
      if (this.phase !== 'hold' || !this.grab) return;
      this.grab.result = res;
      if (res && res.ok && this.grab.doll) {
        this.grab.doll.capsuleRank = res.rank;
        this.grab.doll.glow = 1;
        this._burst(this.clawX, this.clawY + 70, res.rank);
      }
      this._beginLift();
    }

    /** 당첨 실패/취소 → 인형을 원래 자리로 돌려놓고 들어올리기 */
    abortGrab(reason) {
      if (this.phase !== 'hold' || !this.grab) return;
      this.grab.reason = reason || 'abort';
      if (this.grab.doll) {
        const d = this.grab.doll;
        d.state = 'pile';
        d.x = this.grab.homeX;
        d.baseY = this.grab.homeY;
        d.glow = 0;
        this.grab.doll = null;
      }
      this._beginLift();
    }

    _beginLift() {
      const toY = CLAW_REST;
      this._setPhase('lift', Math.max(420, Math.abs(this.clawY - toY) / DROP_SPEED * 1000));
      this._liftFrom = this.clawY;
      this._liftTo = toY;
    }

    _setPhase(phase, dur) {
      this.phase = phase;
      this.phaseStart = performance.now();
      this.phaseDur = dur || 0;
    }

    _emit(name, data) {
      const fn = this.opts[name];
      if (typeof fn === 'function') { try { fn(data); } catch (e) { console.error(e); } }
    }

    /* ── 루프 ───────────────────────────────────────────── */
    _start() {
      const tick = (ts) => {
        const dt = Math.min(0.05, (ts - (this._last || ts)) / 1000);
        this._last = ts;
        this._update(dt, ts);
        this._render(ts);
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }

    _update(dt, ts) {
      const now = ts;

      // 좌우 이동 (idle 일 때만)
      if (this.phase === 'idle' && !this.locked) {
        let dir = 0;
        if (this.keys.left) dir -= 1;
        if (this.keys.right) dir += 1;
        if (dir) {
          this.clawX = clamp(this.clawX + dir * MOVE_SPEED * dt, MIN_X, MAX_X);
          this._moveSoundAcc = (this._moveSoundAcc || 0) + dt;
          if (this._moveSoundAcc > 0.09) {
            this._moveSoundAcc = 0;
            this._emit('onMove');
          }
        }
      }

      const p = this.phaseDur ? clamp((now - this.phaseStart) / this.phaseDur, 0, 1) : 1;

      switch (this.phase) {
        case 'drop': {
          this.clawY = lerp(this._dropFrom, this._dropTo, easeInOut(p));
          this.prongOpen = 1;
          if (p >= 1) {
            this._setPhase('close', 300);
            this._emit('onClose');
          }
          break;
        }
        case 'close': {
          this.prongOpen = 1 - easeOut(p);
          if (p >= 1) {
            this.prongOpen = 0;
            if (this._pendingDoll) {
              const d = this._pendingDoll;
              const g = this._pendingGrip;
              if (g && g.quality === 'edge' && Math.random() < 0.42) {
                // 끝자락만 스쳐 허공을 집은 것처럼 — 인형은 기계 안에 그대로
                d.x += (d.x >= this.clawX ? 1 : -1) * rand(4, 10);
                this._pendingDoll = null;
                this.grab = { doll: null, result: { ok: false, error: 'empty' }, startedAt: now };
                this._emit('onEmpty');
                this._beginLift();
                break;
              }
              this.grab = {
                doll: d,
                homeX: d.x,
                homeY: d.baseY,
                homeRot: d.rot || 0,
                grip: this._pendingGrip,
                result: null,
                startedAt: now
              };
              d.state = 'held';
              this._setPhase('hold', 0);
              this._emit('onGrab', { doll: d, grip: this._pendingGrip });
            } else {
              this.grab = { doll: null, result: { ok: false, error: 'empty' }, startedAt: now };
              this._emit('onEmpty');
              this._beginLift();
            }
          }
          break;
        }
        case 'hold': {
          // 앱이 결과를 줄 때까지 대기 (최대 5초)
          this.clawY += Math.sin(now / 160) * 0.25;
          if (now - this.grab.startedAt > 5000) {
            this.abortGrab('timeout');
          }
          break;
        }
        case 'lift': {
          this.clawY = lerp(this._liftFrom, this._liftTo, easeInOut(p));
          if (this._slipArmed && !this._slippedOnce && p >= this._slipAt) this._startSlip();
          if (p >= 1) {
            this.clawY = this._liftTo;
            if (this.grab && this.grab.doll) {
              this._setPhase('carry', Math.max(500, Math.abs(this.clawX - CHUTE.cx) / CARRY_SPEED * 1000));
              this._carryFrom = this.clawX;
            } else {
              this._setPhase('cool', 300);
            }
          }
          break;
        }
        case 'carry': {
          this.clawX = lerp(this._carryFrom, CHUTE.cx, easeInOut(p));
          if (p >= 1) {
            this._setPhase('release', 280);
            this._emit('onRelease');
          }
          break;
        }
        case 'release': {
          this.prongOpen = easeOut(p) * 1.2;
          if (p >= 1) {
            const d = this.grab && this.grab.doll;
            if (d) {
              d.state = 'falling';
              d.x = CHUTE.cx;
              d.fallY = this.clawY + 70;
              d.vy = 30;
              d.alpha = 1;
            }
            this._setPhase('falling', 520);
          }
          break;
        }
        case 'falling': {
          const d = this.grab && this.grab.doll;
          if (d && d.state === 'falling') {
            d.vy += 1500 * dt;
            d.fallY += d.vy * dt;
            d.alpha = clamp(1 - (d.fallY - (CHUTE.top + 40)) / 150, 0, 1);
          }
          if (p >= 1) {
            if (d) d.state = 'gone';
            this._setPhase('cool', 200);
          }
          break;
        }
        case 'cool': {
          if (p >= 1) {
            const result = this.grab ? this.grab.result : null;
            const doll = this.grab ? this.grab.doll : null;
            this.phase = 'idle';
            this.busy = false;
            this.prongOpen = 1;
            this.clawY = CLAW_REST;
            const g = this.grab;
            this.grab = null;
            this._pendingDoll = null;
            this._pendingGrip = null;
            this._slipArmed = false;
            if (doll) this.dolls = this.dolls.filter((x) => x.id !== doll.id);
            this._emit('onResult', { result: result, doll: doll, grab: g });
          }
          break;
        }
      }

      // 인형 살랑임 / 반짝임
      this.dolls.forEach((d) => {
        if (d.glow > 0) d.glow = Math.max(0, d.glow - dt * 0.6);
        if (d.state === 'slipping' && d.slip) {
          const s = d.slip;
          s.t += dt;
          const tt = clamp(s.t / 0.8, 0, 1);
          const e = tt * tt;
          d.x = lerp(s.x0, s.x1, e);
          d.baseY = lerp(s.y0, s.y1, e) - Math.sin(tt * Math.PI) * 34;
          d.rot = lerp(s.rot0, s.rot1, e) + Math.sin(tt * Math.PI * 2) * s.spin * (1 - tt);
          if (tt >= 1) {
            d.state = 'pile';
            d.x = s.x1;
            d.baseY = s.y1;
            d.rot = s.rot1;
            d.slip = null;
            this._dust(d.x, d.baseY - 6);
            this._emit('onLanded', d);
          }
        }
      });
      this.hearts.forEach((h) => {
        h.y -= h.sp * dt;
        if (h.y < 90) { h.y = H - 60; h.x = rand(30, W - 30); }
      });
      this.sparkles.forEach((s) => {
        s.life -= dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt;
      });
      this.sparkles = this.sparkles.filter((s) => s.life > 0);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3);

      if (this.clawY < CLAW_REST) this.clawY = CLAW_REST;
    }

    _dust(x, y) {
      for (let i = 0; i < 12; i++) {
        this.sparkles.push({
          x: x + rand(-12, 12),
          y: y + rand(-6, 6),
          vx: rand(-110, 110),
          vy: rand(-150, -20),
          life: rand(0.3, 0.75),
          max: 0.75,
          color: Math.random() < 0.5 ? '#ffe6f2' : '#ffffff',
          r: rand(2, 4.5)
        });
      }
    }

    _burst(x, y, rank) {
      const style = RANK_STYLE[rank] || RANK_STYLE[0];
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(60, 260);
        this.sparkles.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          life: rand(0.5, 1.1),
          max: 1.1,
          color: Math.random() < 0.5 ? style.body : '#ffffff',
          r: rand(2, 5)
        });
        }
      this.shake = rank === 1 ? 1 : 0.5;
    }

    /* ── 그리기 ─────────────────────────────────────────── */
    _render(ts) {
      const ctx = this.ctx;
      const t = ts / 1000;
      ctx.save();
      ctx.setTransform(this.K, 0, 0, this.K, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (this.shake > 0.02) {
        ctx.translate(Math.sin(ts / 18) * 5 * this.shake, Math.cos(ts / 14) * 4 * this.shake);
      }

      this._drawWall(t);
      this._drawFloor(t);
      this._drawHearts(t);
      this._drawChute(t);

      // 인형 (뒤 → 앞)
      const pile = this.dolls.filter((d) => d.state === 'pile').sort((a, b) => a.baseY - b.baseY);
      pile.forEach((d) => this._drawDoll(d, t));

      // 미끄러져 떨어지는 중인 인형
      this.dolls.filter((d) => d.state === 'slipping').forEach((d) => {
        this._drawDollAt(d, d.x, d.baseY, t, d.rot || 0, false);
      });

      // 낙하 중 인형
      this.dolls.filter((d) => d.state === 'falling').forEach((d) => {
        ctx.save();
        ctx.globalAlpha = clamp(d.alpha, 0, 1);
        this._drawDollAt(d, d.x, d.fallY + d.h, t, 0, true);
        ctx.restore();
      });

      this._drawClawRail(t);
      this._drawClaw(t);

      // 잡힌 인형은 집게 아래에 매달림
      if (this.grab && this.grab.doll && (this.phase === 'hold' || this.phase === 'lift' || this.phase === 'carry' || this.phase === 'release')) {
        const d = this.grab.doll;
        const swing = Math.sin(t * 2.6) * (this.phase === 'carry' ? 0.08 : 0.045);
        const topY = this.clawY + 96 + Math.sin(t * 2.2) * 2;
        ctx.save();
        ctx.translate(this.clawX, topY);
        ctx.rotate(swing);
        this._drawDollAt(d, 0, d.h, t, 0, true);
        ctx.restore();
      }

      this._drawSparkles(t);
      this._drawGlass(t);
      ctx.restore();
    }

    _drawWall(t) {
      const ctx = this.ctx;
      const g = ctx.createLinearGradient(0, 0, 0, FLOOR_TOP);
      g.addColorStop(0, '#fff4f9');
      g.addColorStop(0.55, '#ffe9f3');
      g.addColorStop(1, '#ffe0ee');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, FLOOR_TOP);

      // 스포트라이트
      ctx.save();
      const spot = ctx.createRadialGradient(W / 2, 40, 30, W / 2, 40, 760);
      spot.addColorStop(0, 'rgba(255, 255, 255, .55)');
      spot.addColorStop(0.55, 'rgba(255, 255, 255, .12)');
      spot.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, FLOOR_TOP);
      ctx.restore();

      // 도트 패턴
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#ffd2e4';
      for (let y = 60; y < FLOOR_TOP; y += 74) {
        for (let x = ((y / 74) % 2 ? 37 : 0); x < W; x += 74) {
          ctx.beginPath();
          ctx.arc(x, y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 하트 벽지
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#ff8cbb';
      const spots = [[130, 240], [330, 200], [640, 230], [790, 300], [200, 430], [500, 400], [720, 480], [380, 560], [860, 620], [90, 600]];
      spots.forEach(([x, y], i) => {
        const s = 14 + (i % 3) * 5;
        this._heartPath(ctx, x, y, s);
        ctx.fill();
      });
      ctx.restore();

      // 가랜드
      ctx.save();
      const stringY = 96;
      ctx.strokeStyle = 'rgba(214, 63, 124, .28)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 10) {
        const y = stringY + Math.sin((x / W) * Math.PI * 3 + 0.6) * 10;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const colors = ['#ffc6dd', '#ffe3ae', '#cfe6ff', '#e4d6ff', '#cdf3e7'];
      for (let i = 0; i < 13; i++) {
        const x = 34 + i * 66;
        const y = stringY + Math.sin((x / W) * Math.PI * 3 + 0.6) * 10 + 2;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.moveTo(x - 15, y);
        ctx.lineTo(x + 15, y);
        ctx.lineTo(x + Math.sin(t * 1.4 + i) * 3, y + 34);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 벽 워터마크
      ctx.save();
      ctx.translate(W / 2, 372);
      ctx.rotate(-0.06);
      ctx.globalAlpha = 0.34;
      ctx.font = '700 78px "GmarketSans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffb3d0';
      ctx.fillText('PICK! 0320', 0, 0);
      ctx.globalAlpha = 0.22;
      ctx.font = '700 26px "GmarketSans", system-ui, sans-serif';
      ctx.fillText('HAPPY HYUNJIN DAY', 0, 54);
      ctx.restore();

      // 풍선 장식
      this._drawBalloons(t);

      // 좌우 기둥
      const pg = ctx.createLinearGradient(0, 0, 30, 0);
      pg.addColorStop(0, '#fff8fb');
      pg.addColorStop(1, 'rgba(255, 248, 251, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, 30, FLOOR_TOP);
      ctx.save();
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
      ctx.fillRect(0, 0, 30, FLOOR_TOP);
      ctx.restore();
    }

    _drawBalloons(t) {
      const ctx = this.ctx;
      const groups = [
        { x: 706, y: 236, list: [[-52, 34, '#ffc6dd'], [-14, 4, '#ffe3ae'], [30, 42, '#cfe6ff'], [66, 16, '#e4d6ff']] },
        { x: 92, y: 262, list: [[-30, 10, '#ffd7e8'], [12, 40, '#f7e0bd'], [48, 6, '#dcd8ff']] }
      ];
      groups.forEach((g, gi) => {
        g.list.forEach(([dx, dy, color], i) => {
          const bx = g.x + dx;
          const by = g.y + dy + Math.sin(t * 1.1 + gi + i) * 4;
          const r = 26;
          ctx.save();
          ctx.strokeStyle = 'rgba(214, 63, 124, .22)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx, by + r * 1.15);
          ctx.quadraticCurveTo(bx + Math.sin(t + i) * 6, by + r * 2.4, bx - 6, by + r * 3.4);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(bx, by, r * 0.86, r, 0, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, .85)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(bx - r * 0.3, by - r * 0.36, r * 0.22, r * 0.3, -0.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, .8)';
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(bx - 5, by + r * 1.06);
          ctx.lineTo(bx + 5, by + r * 1.06);
          ctx.lineTo(bx, by + r * 1.2);
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
          ctx.restore();
        });
      });
    }

    _drawFloor(t) {
      const ctx = this.ctx;
      const g = ctx.createLinearGradient(0, FLOOR_TOP, 0, H);
      g.addColorStop(0, '#ffc9df');
      g.addColorStop(0.35, '#ffd7e8');
      g.addColorStop(1, '#ffc0d8');
      ctx.fillStyle = g;
      ctx.fillRect(0, FLOOR_TOP, W, H - FLOOR_TOP);

      // 바닥 스트라이프
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#ffffff';
      for (let x = -H; x < W + H; x += 46) {
        ctx.beginPath();
        ctx.moveTo(x, FLOOR_TOP);
        ctx.lineTo(x + 20, FLOOR_TOP);
        ctx.lineTo(x + 20 + 160, H);
        ctx.lineTo(x + 160, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 바닥 경계
      ctx.strokeStyle = 'rgba(214, 63, 124, .18)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_TOP + 3);
      ctx.lineTo(W, FLOOR_TOP + 3);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_TOP - 2);
      ctx.lineTo(W, FLOOR_TOP - 2);
      ctx.stroke();
    }

    _drawHearts(t) {
      const ctx = this.ctx;
      ctx.save();
      this.hearts.forEach((h) => {
        ctx.globalAlpha = h.a * (0.7 + 0.3 * Math.sin(t + h.ph));
        ctx.fillStyle = '#ff9cc4';
        this._heartPath(ctx, h.x + Math.sin(t * 0.8 + h.ph) * 8, h.y, h.r * 1.6);
        ctx.fill();
      });
      ctx.restore();
    }

    _heartPath(ctx, x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.32);
      ctx.bezierCurveTo(x, y - s * 0.15, x - s * 0.55, y - s * 0.15, x - s * 0.55, y + s * 0.18);
      ctx.bezierCurveTo(x - s * 0.55, y + s * 0.5, x - s * 0.1, y + s * 0.72, x, y + s);
      ctx.bezierCurveTo(x + s * 0.1, y + s * 0.72, x + s * 0.55, y + s * 0.5, x + s * 0.55, y + s * 0.18);
      ctx.bezierCurveTo(x + s * 0.55, y - s * 0.15, x, y - s * 0.15, x, y + s * 0.32);
      ctx.closePath();
    }

    _drawChute(t) {
      const ctx = this.ctx;
      const { x1, x2, top, bottom } = CHUTE;

      // 출구 박스
      ctx.save();
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, '#7d5a68');
      g.addColorStop(0.5, '#4a2b3a');
      g.addColorStop(1, '#2c1721');
      this._roundRect(ctx, x1, top, x2 - x1, bottom - top, 16);
      ctx.fillStyle = g;
      ctx.fill();

      // 안쪽 어둠
      const g2 = ctx.createRadialGradient((x1 + x2) / 2, bottom - 10, 10, (x1 + x2) / 2, bottom - 10, 130);
      g2.addColorStop(0, 'rgba(0,0,0,.65)');
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fill();

      // 배출구 플랩
      ctx.save();
      const flapH = (bottom - top) * 0.42;
      const fg = ctx.createLinearGradient(0, bottom - flapH, 0, bottom);
      fg.addColorStop(0, 'rgba(255, 255, 255, .28)');
      fg.addColorStop(1, 'rgba(255, 255, 255, .04)');
      ctx.fillStyle = fg;
      this._roundRect(ctx, x1 + 10, bottom - flapH, (x2 - x1) - 20, flapH - 10, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, .45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // 아래쪽 화살표
      ctx.save();
      ctx.globalAlpha = .5;
      ctx.fillStyle = '#ffffff';
      const cx0 = (x1 + x2) / 2;
      const ay = bottom - flapH / 2 - 2;
      ctx.beginPath();
      ctx.moveTo(cx0 - 13, ay - 12);
      ctx.lineTo(cx0 + 13, ay - 12);
      ctx.lineTo(cx0, ay + 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // PRIZE 간판
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      this._roundRect(ctx, x1 + 18, top - 26, x2 - x1 - 36, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#d63f7c';
      ctx.font = '700 15px "GmarketSans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎁 PRIZE', (x1 + x2) / 2 - 2, top - 10);

      // 출구 테두리
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(255, 255, 255, .55)';
      this._roundRect(ctx, x1, top, x2 - x1, bottom - top, 16);
      ctx.stroke();
      ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    _drawDoll(d, t) {
      const bob = Math.sin(t * 1.5 + d.phase) * 1.8;
      const base = d.rot || 0;
      const sway = Math.sin(t * 1.05 + d.phase) * (Math.abs(base) > 0.75 ? 0.02 : 0.011);
      this._drawDollAt(d, d.x, d.baseY + bob * (Math.abs(base) > 0.75 ? 0.5 : 1), t, base + sway, false);
    }

    _drawDollAt(d, x, baseY, t, rot, held) {
      const ctx = this.ctx;
      const img = this.images[d.type];
      const r = rot || 0;

      // 그림자 (회전은 반영하되 바닥에 깔리게)
      if (!held) {
        ctx.save();
        ctx.globalAlpha = 0.2;
        const shg = ctx.createRadialGradient(x, baseY + 2, 1, x, baseY + 2, Math.max(d.w * 0.52, 18));
        shg.addColorStop(0, 'rgba(138,60,96,.85)');
        shg.addColorStop(1, 'rgba(138,60,96,0)');
        ctx.fillStyle = shg;
        const rx = d.w * 0.46 + Math.abs(Math.sin(r)) * d.h * 0.3;
        ctx.beginPath();
        ctx.ellipse(x, baseY + 3, rx, d.w * 0.12 + Math.abs(Math.sin(r)) * 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(x, baseY);
      if (r) ctx.rotate(r);

      if (img) {
        if (d.flip) {
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(img, -d.w / 2, -d.h, d.w, d.h);
          ctx.restore();
        } else {
          ctx.drawImage(img, -d.w / 2, -d.h, d.w, d.h);
        }
      } else {
        // 이미지 로딩 전 임시 실루엣
        ctx.fillStyle = '#ffd9e7';
        ctx.beginPath();
        ctx.ellipse(0, -d.h / 2, d.w / 2, d.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 공(캡슐) 없이 지니렛 인형만 깔끔하게 표시
      ctx.restore();
    }

    _drawCapsule(x, y, r, rank, number, glow, held, t) {
      const ctx = this.ctx;
      const style = RANK_STYLE[rank] || RANK_STYLE[0];
      ctx.save();
      ctx.translate(x, y);

      if (glow > 0 || rank === 1) {
        ctx.save();
        ctx.globalAlpha = 0.45 + (rank === 1 ? 0.22 * Math.sin(t * 4) : glow * 0.4);
        ctx.shadowColor = style.glow;
        ctx.shadowBlur = 26;
        ctx.fillStyle = style.body;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 캡슐 몸통
      const g = ctx.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.48, style.light);
      g.addColorStop(1, style.body);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, r * 0.09);
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.stroke();

      // 위쪽 반투명 반
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,.62)';
      ctx.fill();
      ctx.restore();

      // 이음새
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, 0);
      ctx.lineTo(r * 0.96, 0);
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = Math.max(1.2, r * 0.07);
      ctx.stroke();

      // 번호 숨김: 깔끔한 가챠 캡슐만 표시

      // 광택
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, -r * 0.5, r * 0.2, r * 0.13, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fill();

      // 당첨 왕관
      if (rank === 1) {
        ctx.save();
        ctx.translate(r * 0.62, -r * 0.72);
        ctx.rotate(0.3);
        ctx.fillStyle = '#ffd35c';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.3, r * 0.1);
        ctx.lineTo(-r * 0.3, -r * 0.12);
        ctx.lineTo(-r * 0.12, r * 0.02);
        ctx.lineTo(0, -r * 0.2);
        ctx.lineTo(r * 0.12, r * 0.02);
        ctx.lineTo(r * 0.3, -r * 0.12);
        ctx.lineTo(r * 0.3, r * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawClawRail(t) {
      const ctx = this.ctx;
      // 레일
      ctx.save();
      const g = ctx.createLinearGradient(0, RAIL_Y - 12, 0, RAIL_Y + 12);
      g.addColorStop(0, '#ffe9f2');
      g.addColorStop(0.5, '#ffc3d8');
      g.addColorStop(1, '#e79ab8');
      ctx.fillStyle = g;
      this._roundRect(ctx, 96, RAIL_Y - 11, W - 192, 22, 11);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 볼트
      ctx.fillStyle = '#ffffffaa';
      for (let x = 120; x < W - 110; x += 120) {
        ctx.beginPath();
        ctx.arc(x, RAIL_Y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* ── 집게: 3갈래 갈고리형 크레인 클로 ────────────────── */
    _drawClaw(t) {
      const ctx = this.ctx;
      const x = this.clawX;
      const y = this.clawY;
      const open = clamp(this.prongOpen, 0, 1.18);
      const swing = Math.sin(t * 1.7) * (this.phase === 'idle' ? 1.5 : 0.6);
      const hx = x + swing;

      /* 레일 위 트롤리 */
      ctx.save();
      const tg = ctx.createLinearGradient(x - 52, RAIL_Y - 26, x + 52, RAIL_Y + 12);
      tg.addColorStop(0, '#fffafd');
      tg.addColorStop(0.42, '#ffd3e6');
      tg.addColorStop(1, '#e08cb0');
      ctx.fillStyle = tg;
      this._roundRect(ctx, x - 52, RAIL_Y - 26, 104, 40, 13);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(206, 82, 130, .22)';
      ctx.lineWidth = 1.4;
      this._roundRect(ctx, x - 45, RAIL_Y - 21, 90, 30, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, RAIL_Y - 6, 5.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, RAIL_Y - 6, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ff5c9d';
      ctx.fill();
      ctx.restore();

      /* 케이블 두 가닥 */
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#b98da0';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(x - 16, RAIL_Y + 9);
      ctx.lineTo(hx - 11, y - 4);
      ctx.moveTo(x + 16, RAIL_Y + 9);
      ctx.lineTo(hx + 11, y - 4);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x - 18, RAIL_Y + 9);
      ctx.lineTo(hx - 13, y - 4);
      ctx.moveTo(x + 14, RAIL_Y + 9);
      ctx.lineTo(hx + 9, y - 4);
      ctx.stroke();
      ctx.restore();

      /* 집게 머리 + 갈고리 */
      ctx.save();
      ctx.translate(hx, y);
      ctx.rotate(swing * 0.006);
      ctx.scale(CLAW_SCALE, CLAW_SCALE);

      this._prong(0.34, open, true);   // 뒤쪽 세 번째 갈고리
      this._prong(-1, open, false);    // 왼쪽
      this._prong(1, open, false);     // 오른쪽

      /* 하우징(기어박스) — 갈고리 어깨를 덮는다 */
      ctx.save();
      ctx.shadowColor = 'rgba(120, 60, 90, .32)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;
      const hg = ctx.createLinearGradient(-30, -36, 26, 24);
      hg.addColorStop(0, '#ffffff');
      hg.addColorStop(0.18, '#e7ecf6');
      hg.addColorStop(0.46, '#aeb6c8');
      hg.addColorStop(0.66, '#dde3ef');
      hg.addColorStop(1, '#7f8699');
      ctx.beginPath();
      ctx.moveTo(-33, -27);
      ctx.lineTo(33, -27);
      ctx.lineTo(24, 12);
      ctx.quadraticCurveTo(0, 25, -24, 12);
      ctx.closePath();
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(48, 40, 62, .55)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      /* 상단 캡 */
      const cg = ctx.createLinearGradient(0, -40, 0, -24);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(1, '#b4bccd');
      this._roundRect(ctx, -36, -40, 72, 15, 7);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(48, 40, 62, .5)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      /* 하트 엠블럼 */
      ctx.save();
      this._heartPath(ctx, 0, -14, 11.5);
      const eg = ctx.createLinearGradient(0, -22, 0, -3);
      eg.addColorStop(0, '#ff9cc4');
      eg.addColorStop(1, '#e0467f');
      ctx.fillStyle = eg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.9)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      drawBolt(ctx, -25, -6, 3.2);
      drawBolt(ctx, 25, -6, 3.2);

      /* 하단 피벗 링 */
      ctx.save();
      const pg = ctx.createLinearGradient(0, 10, 0, 24);
      pg.addColorStop(0, '#f4f7fd');
      pg.addColorStop(1, '#98a0b4');
      this._roundRect(ctx, -13, 12, 26, 12, 6);
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(48, 40, 62, .45)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    /* 갈고리 한 갈래 — 두 마디 + 관절 볼트 + 발톱 */
    _prong(side, open, back) {
      const ctx = this.ctx;
      const s = side;
      const isBack = !!back;
      const shoulderX = isBack ? 2 : s * 17;
      const shoulderY = isBack ? 15 : 10;
      const L1 = isBack ? 15 : 25;
      const L2 = isBack ? 22 : 33;
      const a1 = s * (0.14 + open * 0.44);
      const bend = -s * (0.18 + (1 - Math.min(open, 1)) * 0.5);
      const a2 = a1 + bend;
      const w0 = isBack ? 11 : 13.5;
      const w1 = isBack ? 8 : 10.5;
      const w2 = isBack ? 3.4 : 4.6;
      const dark = isBack ? '#4f4962' : '#6d667f';
      const mid = isBack ? '#8a8496' : '#bcc2d1';
      const lite = isBack ? '#c2bcca' : '#ffffff';

      const x0 = shoulderX, y0 = shoulderY;
      const x1 = x0 + Math.sin(a1) * L1;
      const y1 = y0 + Math.cos(a1) * L1;
      const x2 = x1 + Math.sin(a2) * L2;
      const y2 = y1 + Math.cos(a2) * L2;

      /* 어깨 브래킷 */
      ctx.save();
      const bg = ctx.createRadialGradient(x0 - 2, y0 - 3, 1, x0, y0, w0 * 0.62);
      bg.addColorStop(0, lite);
      bg.addColorStop(0.6, mid);
      bg.addColorStop(1, dark);
      ctx.beginPath();
      ctx.arc(x0, y0, w0 * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(45, 38, 58, .6)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      /* 바깥 어두운 테두리 */
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isBack ? 'rgba(35, 30, 48, .5)' : 'rgba(45, 38, 58, .62)';
      ctx.lineWidth = w0 + 3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      drawSeg(ctx, x0, y0, x1, y1, w0, w1, dark, mid, lite);
      drawBolt(ctx, x1, y1, w1 * 0.72);
      drawSeg(ctx, x1, y1, x2, y2, w1, w2 * 1.5, dark, mid, lite);

      /* 발톱 — 안쪽으로 날카롭게 말림 */
      ctx.save();
      ctx.translate(x2, y2);
      ctx.rotate(a2);
      const tg = ctx.createLinearGradient(0, 0, 0, 18);
      tg.addColorStop(0, lite);
      tg.addColorStop(0.45, mid);
      tg.addColorStop(1, dark);
      ctx.beginPath();
      ctx.moveTo(s * w2 * 0.75, -2);
      ctx.quadraticCurveTo(s * w2 * 0.4, 13, -s * 14.5, 17);
      ctx.quadraticCurveTo(-s * 5.5, 14, -s * 2.4, 4);
      ctx.lineTo(s * w2 * 0.1, -2);
      ctx.closePath();
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(45, 38, 58, .65)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // 발톱 하이라이트
      ctx.beginPath();
      ctx.moveTo(s * w2 * 0.45, 0);
      ctx.quadraticCurveTo(s * w2 * 0.15, 9, -s * 8.5, 13.5);
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }

    _drawSparkles(t) {
      const ctx = this.ctx;
      this.sparkles.forEach((s) => {
        ctx.save();
        ctx.globalAlpha = clamp(s.life / s.max, 0, 1);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      // 이동 업데이트는 _update 에서 (여기선 그리기만)
    }

    _drawGlass(t) {
      const ctx = this.ctx;
      ctx.save();
      // 유리 프레임
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.lineWidth = 10;
      this._roundRect(ctx, 5, 5, W - 10, H - 10, 22);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 168, 201, .35)';
      ctx.lineWidth = 4;
      this._roundRect(ctx, 14, 14, W - 28, H - 28, 16);
      ctx.stroke();

      // 유리 반사
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.moveTo(-40, 260);
      ctx.lineTo(210, 0);
      ctx.lineTo(330, 0);
      ctx.lineTo(-40, 420);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.moveTo(-40, 470);
      ctx.lineTo(400, 0);
      ctx.lineTo(460, 0);
      ctx.lineTo(-40, 560);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  window.PickGame = PickGame;
})();
