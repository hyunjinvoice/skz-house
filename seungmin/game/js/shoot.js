/* ─────────────────────────────────────────────────────────────
   SHOOT · 랜덤 방향 타이밍 4컷
   ───────────────────────────────────────────────────────────── */
(function () {
  const S = {
    running: false,
    index: 0,
    card: null,
    t: 0,
    dur: 2.4,
    dir: 'right',
    waiting: 0,
    lastImg: null,
    lastDir: null,
    vf: null,
    flashAsked: false,
    hintT: 0
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* 지금 고른 프레임 모양의 사진 풀만 사용 (2×2 → 그리드용 / 1×4 → 스트립용)
     고른 칸이 비어 있으면 샘플 토글과 상관없이 샘플 사진으로 폴백한다 */
  function pool() {
    const key = SM.poolOfShape(SM.state.shape);
    const admin = ((SM.assets.adminPhotos && SM.assets.adminPhotos[key]) || []);
    const list = [];
    if (SM.state.useSamples !== false || !admin.length) {
      SM.assets.samples.forEach(img => list.push({ img, name: 'sample' }));
    }
    admin.forEach(p => list.push({ img: p.img, name: p.name || 'admin' }));
    return list;
  }

  function pickImage() {
    const list = pool();
    if (!list.length) return null;
    let pick = list[Math.floor(Math.random() * list.length)];
    let guard = 0;
    while (list.length > 1 && pick.img === S.lastImg && guard++ < 8) pick = list[Math.floor(Math.random() * list.length)];
    S.lastImg = pick.img;
    return pick.img;
  }

  function geom(vf, cardAspect, dir) {
    const horizontal = dir === 'left' || dir === 'right';
    let w, h;
    if (horizontal) { h = vf.h * 0.72; w = h * cardAspect; }
    else { w = vf.w * 0.72; h = w / cardAspect; }
    if (w > vf.w * 1.6) { w = vf.w * 1.6; h = w / cardAspect; }
    const cx = vf.x + vf.w / 2;
    const cy = vf.y + vf.h / 2;
    const margin = 40;
    let sx, sy, ex, ey;
    if (dir === 'right') { sx = -w / 2 - margin; ex = vf.x + vf.w + w / 2 + margin; sy = ey = cy; }
    else if (dir === 'left') { sx = vf.x + vf.w + w / 2 + margin; ex = -w / 2 - margin; sy = ey = cy; }
    else if (dir === 'down') { sy = -h / 2 - margin; ey = vf.y + vf.h + h / 2 + margin; sx = ex = cx; }
    else { sy = vf.y + vf.h + h / 2 + margin; ey = -h / 2 - margin; sx = ex = cx; }
    return { w, h, sx, sy, ex, ey };
  }

  function spawn() {
    const dirs = ['right', 'left', 'down', 'up'];
    let dir = dirs[Math.floor(Math.random() * 4)];
    if (dir === S.lastDir && Math.random() < 0.8) dir = dirs[(dirs.indexOf(dir) + 1 + Math.floor(Math.random() * 3)) % 4];
    S.lastDir = dir;
    S.dir = dir;
    const img = pickImage();
    if (!img) return;
    const aspect = SM.state.aspect;
    const g = geom(S.vf, aspect, dir);
    S.card = {
      img, x: g.sx, y: g.sy, w: g.w, h: g.h,
      sx: g.sx, sy: g.sy, ex: g.ex, ey: g.ey
    };
    S.t = 0;
    S.dur = [2.65, 2.45, 2.3, 2.12][S.index % 4];
    S.waiting = 0;
  }

  const EASE = t => t - 0.42 * Math.sin(2 * Math.PI * t) / (2 * Math.PI);

  function positionAt(t) {
    const c = S.card;
    const e = EASE(clamp(t, 0, 1));
    return { x: lerp(c.sx, c.ex, e), y: lerp(c.sy, c.ey, e) };
  }

  function overlapRatio(card, vf) {
    const ix = Math.max(0, Math.min(card.x + card.w / 2, vf.x + vf.w) - Math.max(card.x - card.w / 2, vf.x));
    const iy = Math.max(0, Math.min(card.y + card.h / 2, vf.y + vf.h) - Math.max(card.y - card.h / 2, vf.y));
    return (ix * iy) / (vf.w * vf.h);
  }

  function capture(card, vf, img) {
    const slot = SM.state.layout.slots[0];
    const W = 760, H = Math.round(760 / SM.state.aspect);
    // 카드에서 프레임 안에 보이는 영역만 잘라 컷으로 만든다
    const left = Math.max(card.x - card.w / 2, vf.x);
    const right = Math.min(card.x + card.w / 2, vf.x + vf.w);
    const top = Math.max(card.y - card.h / 2, vf.y);
    const bottom = Math.min(card.y + card.h / 2, vf.y + vf.h);
    const fx = (left - (card.x - card.w / 2)) / card.w;
    const fw = (right - left) / card.w;
    const fy = (top - (card.y - card.h / 2)) / card.h;
    const fh = (bottom - top) / card.h;

    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const sw = img.width * fw, sh = img.height * fh;
    const sxa = img.width * fx, sya = img.height * fy;
    const scale = Math.max(W / sw, H / sh);
    const dw = sw * scale, dh = sh * scale;
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.drawImage(img, sxa, sya, sw, sh, (W - dw) / 2, (H - dh) / 2, dw, dh);
    return c;
  }

  const Shoot = {
    get active() { return S.running; },

    start(index) {
      S.index = index == null ? SM.state.cuts.findIndex(c => !c) : index;
      if (S.index < 0) S.index = 0;
      S.running = true;
      S.card = null;
      S.lastDir = null;
      S.needSpawn = true;
      if (!S.vf) S.vf = SM.state.vf || null;
      if (SM.state.cuts[S.index]) SM.state.cuts[S.index] = null;
      if (S.vf) { S.needSpawn = false; spawn(); }
      SM.audio.tap();
    },

    stop() {
      if (!S.running || !S.card || S.waiting > 0) return null;
      const vf = S.vf;
      if (!vf) return null;
      const ratio = overlapRatio(S.card, vf);
      if (ratio < 0.30) {
        SM.audio.miss();
        SM.app.rating('miss', 'MISS…', '아쉬워요! 사진이 프레임 밖이었어요');
        S.waiting = 0.55;
        S.card.out = true;
        return { ok: false };
      }
      // 정확도 — 프레임 중심과 사진 중심의 거리
      const cx = S.card.x, cy = S.card.y;
      const dx = Math.abs(cx - (vf.x + vf.w / 2)) / (vf.w / 2);
      const dy = Math.abs(cy - (vf.y + vf.h / 2)) / (vf.h / 2);
      const off = Math.max(dx, dy);
      const rating = off < 0.13 && ratio > 0.42 ? 'perfect' : off < 0.32 ? 'good' : 'ok';
      const cut = capture(S.card, vf, S.card.img);
      const url = cut.toDataURL('image/jpeg', 0.86);
      SM.state.cuts[S.index] = { canvas: cut, url, rating, name: S.card.img._name || '' };

      const copy = SM.COPY.ratings[rating];
      SM.audio.shutter();
      if (rating === 'perfect') SM.audio.perfect();
      else if (rating === 'good') SM.audio.good();
      else SM.audio.ok();
      SM.app.flash();
      SM.app.rating(rating, copy[0], copy[1]);
      SM.app.renderStrip();
      S.running = false;
      S.card = null;
      SM.app.onShotDone(S.index);
      return { ok: true, rating };
    },

    cancel() { S.running = false; S.card = null; S.waiting = 0; },

    update(dt, vf) {
      S.vf = vf;
      if (!S.running) return;
      if (S.needSpawn) { S.needSpawn = false; spawn(); }
      if (!S.card) return;
      if (S.waiting > 0) {
        S.waiting -= dt;
        if (S.waiting <= 0) spawn();
        return;
      }
      S.t += dt / S.dur;
      if (S.t >= 1) {
        S.waiting = 0.28;
        S.t = 1;
      }
      const p = positionAt(S.t);
      S.card.x = p.x;
      S.card.y = p.y;
    },

    drawCard(ctx, card, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      const x = card.x - card.w / 2, y = card.y - card.h / 2;
      ctx.shadowColor = 'rgba(18,59,51,.28)';
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = '#fff';
      SM.frame.roundRect(ctx, x - 9, y - 9, card.w + 18, card.h + 18, 14);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.save();
      SM.frame.roundRect(ctx, x, y, card.w, card.h, 8);
      ctx.clip();
      const g = ctx.createLinearGradient(x, y, x + card.w, y + card.h);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#F0FBF6');
      ctx.fillStyle = g; ctx.fillRect(x, y, card.w, card.h);
      const img = card.img;
      const sc = Math.max(card.w / img.width, card.h / img.height);
      ctx.drawImage(img, x + (card.w - img.width * sc) / 2, y + (card.h - img.height * sc) / 2, img.width * sc, img.height * sc);
      ctx.restore();
      // 사진 위 광택
      const gl = ctx.createLinearGradient(x, y, x, y + card.h);
      gl.addColorStop(0, 'rgba(255,255,255,.22)');
      gl.addColorStop(.4, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl;
      SM.frame.roundRect(ctx, x, y, card.w, card.h, 8);
      ctx.fill();
      ctx.restore();
    },

    card: () => S.card,
    state: S
  };

  window.SM.shoot = Shoot;
})();
