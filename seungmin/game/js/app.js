/* ─────────────────────────────────────────────────────────────
   APP · 화면 흐름 · 레이아웃 · 패널
   ───────────────────────────────────────────────────────────── */
(function () {
  const $ = id => document.getElementById(id);
  const el = {};
  let last = 0, dirty = true;

  SM.state = {
    shape: 'grid',
    theme: 'mint',
    cuts: [null, null, null, null],
    mode: 'setup',
    tab: 'frame',
    useSamples: true,
    dpr: 1,
    view: { ox: 0, oy: 0, scale: 1 },
    layout: SM.layoutOf('grid'),
    aspect: 0.8,
    returnTo: null,
    paused: false,
    pendingAfterShot: null,
    pendingNext: null
  };
  SM.assets = { samples: [], stickers: {}, adminPhotos: { grid: [], strip: [] } };

  function layout() { return SM.state.layout; }
  function theme() { return SM.themeOf(SM.state.theme); }
  function hasCompleteCuts() { return SM.state.cuts.every(c => c && c.canvas); }

  /* ─────────── 레이어 · 브라우저 뒤로가기 ─────────── */
  const layerStack = [];

  const layers = {
    open(id) {
      const n = $(id);
      if (!n || !n.hidden) return;
      n.hidden = false;
      layerStack.push(id);
      try {
        if (history.state && history.state.skzLayer) history.replaceState({ skzLayer: id }, '');
        else history.pushState({ skzLayer: id }, '');
      } catch (e) {}
    },
    swap(from, to) {
      const a = $(from);
      if (a) a.hidden = true;
      const i = layerStack.lastIndexOf(from);
      if (i >= 0) layerStack.splice(i, 1);
      const n = $(to);
      if (!n) return;
      n.hidden = false;
      layerStack.push(to);
      try {
        if (history.state && history.state.skzLayer) history.replaceState({ skzLayer: to }, '');
        else history.pushState({ skzLayer: to }, '');
      } catch (e) {}
    },
    close(id, opts) {
      const n = $(id);
      if (!n) return;
      const wasOpen = !n.hidden;
      n.hidden = true;
      const i = layerStack.lastIndexOf(id);
      if (i >= 0) layerStack.splice(i, 1);
      if (!wasOpen || (opts && opts.silent)) return;
      try {
        if (history.state && history.state.skzLayer === id) setTimeout(() => { try { history.back(); } catch (e) {} }, 0);
      } catch (e) {}
    },
    closeTop() {
      const id = layerStack[layerStack.length - 1];
      if (id) layers.close(id);
      return id;
    },
    anyOpen() { return layerStack.some(id => $(id) && !$(id).hidden); }
  };

  function hideAllLayers() {
    while (layerStack.length) {
      const id = layerStack.pop();
      const n = $(id);
      if (n) n.hidden = true;
    }
  }

  function initHistory() {
    try {
      const u = location.href.split('#')[0];
      history.replaceState({ skz: 'base' }, '', u);
      history.pushState({ skz: 'guard' }, '', u);
    } catch (e) {}
    window.addEventListener('popstate', (e) => {
      const st = e.state || {};
      if (st.skzLayer) {
        while (layerStack.length && layerStack[layerStack.length - 1] !== st.skzLayer) {
          const id = layerStack.pop();
          const n = $(id);
          if (n) n.hidden = true;
        }
        return;
      }
      hideAllLayers();
    });
  }

  /* ─────────── toast / rating / flash ─────────── */
  let toastTimer = null;
  function toast(msg, ms) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2200);
  }

  let ratingTimer = null;
  function rating(type, title, sub) {
    const r = $('rating');
    r.className = 'rating show' + (type === 'miss' ? ' miss shake' : '');
    $('ratingTitle').textContent = title;
    $('ratingSub').textContent = sub || '';
    clearTimeout(ratingTimer);
    ratingTimer = setTimeout(() => { r.className = 'rating'; }, type === 'miss' ? 1200 : 1000);
  }

  function flash() {
    const f = $('flash');
    f.classList.remove('on');
    void f.offsetWidth;
    f.classList.add('on');
  }

  /* ─────────── 캔버스 크기 ─────────── */
  function ensureSize() {
    const canvas = $('stageCanvas');
    const wrap = $('stageWrap');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    SM.state.dpr = dpr;
    const wW = Math.max(260, wrap.clientWidth);
    const wH = Math.max(220, wrap.clientHeight);

    if (SM.state.mode === 'shoot') {
      canvas.style.width = wW + 'px';
      canvas.style.height = wH + 'px';
      canvas.width = Math.round(wW * dpr);
      canvas.height = Math.round(wH * dpr);
      const margin = Math.max(18, Math.min(wW, wH) * 0.04);
      const aspect = SM.state.aspect;
      let w = wW - margin * 2, h = w / aspect;
      if (h > wH - margin * 2) { h = wH - margin * 2; w = h * aspect; }
      SM.state.view = { ox: 0, oy: 0, scale: 1, w: wW, h: wH };
      SM.state.vf = { x: (wW - w) / 2, y: (wH - h) / 2, w, h };
      return;
    }

    const L = layout();
    const pad = 14;
    const scale = Math.min((wW - pad * 2) / L.w, (wH - pad * 2) / L.h);
    const cssW = Math.round(L.w * scale), cssH = Math.round(L.h * scale);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    SM.state.view = { ox: 0, oy: 0, scale, w: cssW, h: cssH };
  }

  function draw() {
    const canvas = $('stageCanvas');
    const ctx = canvas.getContext('2d');
    const dpr = SM.state.dpr;
    const s = SM.state.view.scale;

    if (SM.state.mode === 'shoot') {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawBooth(ctx, SM.state.view.w, SM.state.view.h, SM.state.vf);
      return;
    }

    const L = layout();
    ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
    ctx.clearRect(0, 0, L.w, L.h);
    if (SM.state.mode === 'deco') {
      SM.deco.draw(ctx, SM.state.view);
    } else {
      const cuts = SM.state.cuts.map(c => c && c.canvas);
      SM.frame.drawFrame(ctx, L, theme(), cuts, {});
    }
  }

  /* ─────────── 부스 화면 ─────────── */
  function drawBooth(ctx, W, H, vf) {
    // 배경
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#F7FFFC');
    g.addColorStop(1, '#DFF7EC');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.fillStyle = 'rgba(85,199,161,.16)';
    for (let y = 16; y < H; y += 26) {
      for (let x = 16 + ((y / 26) % 2 ? 13 : 0); x < W; x += 26) {
        ctx.beginPath(); ctx.arc(x, y, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    // 위쪽 커튼 스캘럽
    ctx.save();
    ctx.fillStyle = '#C9F3E3';
    ctx.fillRect(0, 0, W, 20);
    for (let x = 0; x < W + 30; x += 30) {
      ctx.beginPath(); ctx.arc(x + 15, 20, 15, 0, Math.PI); ctx.fill();
    }
    ctx.restore();

    // 뷰파인더 안쪽 (촬영 영역)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    (function hole(x, y, w, h, r) {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    })(vf.x, vf.y, vf.w, vf.h, 22);
    ctx.save();
    ctx.clip('evenodd');
    const hg = ctx.createLinearGradient(vf.x, vf.y, vf.x, vf.y + vf.h);
    hg.addColorStop(0, '#FFFFFF');
    hg.addColorStop(1, '#F2FDF8');
    ctx.fillStyle = hg;
    ctx.fillRect(vf.x, vf.y, vf.w, vf.h);
    ctx.fillStyle = 'rgba(85,199,161,.13)';
    for (let y = vf.y + 14; y < vf.y + vf.h; y += 24) {
      for (let x = vf.x + 14; x < vf.x + vf.w; x += 24) {
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    ctx.restore();

    // 지나가는 사진 (고스트 트레일 + 본체)
    const card = SM.shoot.card();
    if (card) {
      const st = SM.shoot.state;
      for (let i = 3; i >= 1; i--) {
        const t = Math.max(0, st.t - i * 0.022);
        const e = t - 0.42 * Math.sin(2 * Math.PI * t) / (2 * Math.PI);
        const p = { x: card.sx + (card.ex - card.sx) * e, y: card.sy + (card.ey - card.sy) * e };
        SM.shoot.drawCard(ctx, Object.assign({}, card, p), 0.08 * (4 - i));
      }
      if (!st.waiting || st.waiting < 0.18) SM.shoot.drawCard(ctx, card, 1);
    }

    // 바깥 어둡게
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    (function hole(x, y, w, h, r) {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    })(vf.x, vf.y, vf.w, vf.h, 22);
    ctx.fillStyle = 'rgba(16,52,45,.13)';
    ctx.fill('evenodd');
    ctx.restore();

    // 중앙 조준선
    ctx.save();
    ctx.globalAlpha = 0.20;
    ctx.strokeStyle = '#1D6F57';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(vf.x + vf.w / 2, vf.y + 26); ctx.lineTo(vf.x + vf.w / 2, vf.y + vf.h - 26);
    ctx.moveTo(vf.x + 26, vf.y + vf.h / 2); ctx.lineTo(vf.x + vf.w - 26, vf.y + vf.h / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(vf.x + vf.w / 2, vf.y + vf.h / 2, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#1D6F57'; ctx.fill();
    ctx.restore();

    // 테두리
    ctx.save();
    SM.frame.roundRect(ctx, vf.x - 5, vf.y - 5, vf.w + 10, vf.h + 10, 27);
    ctx.strokeStyle = 'rgba(29,111,87,.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowColor = 'rgba(255,255,255,.9)';
    ctx.shadowBlur = 24;
    SM.frame.roundRect(ctx, vf.x, vf.y, vf.w, vf.h, 22);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.restore();

    // 코너 브래킷 (사진이 중앙에 가까울수록 조여짐)
    let off = 0;
    if (card) {
      off = Math.min(1, Math.max(
        Math.abs(card.x - (vf.x + vf.w / 2)) / (vf.w / 2),
        Math.abs(card.y - (vf.y + vf.h / 2)) / (vf.h / 2)
      ));
    }
    const inset = off < 0.18 ? 10 : off < 0.45 ? 20 : 30;
    const len = 24;
    ctx.save();
    ctx.strokeStyle = off < 0.18 ? '#2FB58E' : 'rgba(255,255,255,.92)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const corners = [
      [vf.x + inset, vf.y + inset, 1, 1], [vf.x + vf.w - inset, vf.y + inset, -1, 1],
      [vf.x + inset, vf.y + vf.h - inset, 1, -1], [vf.x + vf.w - inset, vf.y + vf.h - inset, -1, -1]
    ];
    corners.forEach(([x, y, sx, sy]) => {
      ctx.beginPath(); ctx.moveTo(x + len * sx, y); ctx.lineTo(x, y); ctx.lineTo(x, y + len * sy); ctx.stroke();
    });
    ctx.restore();

    // 컷 번호 (프레임 안 좌상단)
    const now = SM.state.cuts.filter(Boolean).length;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    SM.frame.roundRect(ctx, vf.x + 14, vf.y + 14, 62, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#1D6F57';
    ctx.font = '700 14px NanumRound';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.min(now + 1, 4)} / 4 컷`, vf.x + 45, vf.y + 32);
    ctx.restore();

    // 하단 안내
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.font = '700 12.5px NanumRound';
    ctx.textAlign = 'center';
    ctx.fillText('프레임 안에 사진이 들어오면 STOP!', W / 2, vf.y + vf.h + 30);
    ctx.restore();

    // 넓은 화면: 옆에 지금까지 찍은 네컷 미리보기
    const space = W - (vf.x + vf.w);
    if (space > 228) {
      const L = layout();
      const s2 = Math.min(190 / L.w, (vf.h * 0.9) / L.h);
      const mx = vf.x + vf.w + (space - L.w * s2) / 2;
      const my = vf.y + (vf.h - L.h * s2) / 2;
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#0E3029';
      SM.frame.roundRect(ctx, mx + 6, my + 10, L.w * s2, L.h * s2, 18);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(s2, s2);
      SM.frame.drawFrame(ctx, L, theme(), SM.state.cuts.map(c => c && c.canvas), {});
      ctx.restore();
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.font = '700 11px NanumRound';
      ctx.textAlign = 'center';
      ctx.fillText('지금까지 찍은 컷', mx + L.w * s2 / 2, my - 14);
      ctx.restore();
    }
  }

  /* ─────────── 컷 스트립 ─────────── */
  function renderStrip() {
    const strip = $('cutsStrip');
    strip.innerHTML = SM.state.cuts.map((c, i) => c
      ? `<button class="cut-thumb" data-cut="${i}" title="${i + 1}번 컷 다시 찍기"><img src="${c.url}" alt="${i + 1}번 컷"><b>${i + 1}</b></button>`
      : `<div class="cut-thumb empty" data-label="${i + 1}"></div>`).join('');
  }

  /* ─────────── 모드 전환 ─────────── */
  function setMode(mode) {
    SM.state.mode = mode;
    document.body.dataset.mode = mode;
    $('shootHud').hidden = mode !== 'shoot';
    $('stopBtn').hidden = mode !== 'shoot';
    $('startShootBtn').hidden = mode !== 'setup';
    $('restartBtn').hidden = !(mode === 'deco' || (mode === 'setup' && SM.state.cuts.some(Boolean)));
    $('doneSheet').hidden = true;
    $('rating').className = 'rating';
    $('intro').classList.toggle('hide', true);
    const hints = {
      setup: ['STEP 1 · 프레임 고르기', '모양과 색을 고르면 바로 촬영할 수 있어요'],
      shoot: ['STEP 2 · 타이밍 촬영', '사진이 프레임 안에 들어온 순간 STOP!'],
      deco: ['STEP 3 · 꾸미기', '스티커와 글씨로 나만의 네컷을 완성해요'],
      done: ['STEP 3 · 인화 완료', '네 컷이 완성됐어요! 이제 꾸며 볼까요?']
    };
    const h = hints[mode] || hints.setup;
    $('stageStep').textContent = h[0];
    $('stageHint').textContent = h[1];
    document.querySelectorAll('.step').forEach(b => {
      const g = b.dataset.goto;
      b.classList.toggle('is-on', g === mode);
      const order = ['setup', 'shoot', 'deco'];
      const mi = mode === 'done' ? 2 : order.indexOf(mode);
      b.classList.toggle('done', order.indexOf(g) < mi);
    });
    ensureSize();
    dirty = true;
    updatePanel();
    updateMobileBar();
  }

  function startShoot() {
    if (hasCompleteCuts()) {
      if (!confirm('네 컷을 모두 새로 찍을까요? 지금 꾸민 내용은 사라져요.')) return;
      SM.state.cuts = [null, null, null, null];
      SM.deco.reset();
      renderStrip();
    }
    SM.audio.unlock();
    setMode('shoot');
    SM.shoot.start(null);
    $('stageHint').textContent = '프레임 안에 사진이 들어온 순간 STOP!';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* 촬영 직후 처리 — 화면을 벗어나 멈춰 있으면 resume 때 이어서 한다 */
  function afterShotDone(index) {
    if (SM.state.returnTo === 'deco') {
      SM.state.returnTo = null;
      setMode('deco');
      toast('컷을 다시 찍었어요');
      return;
    }
    if (hasCompleteCuts()) {
      SM.audio.done();
      SM.state.mode = 'done';
      $('shootHud').hidden = true;
      $('stopBtn').hidden = true;
      $('doneSheet').hidden = false;
      $('stageStep').textContent = 'STEP 3 · 인화 완료';
      $('stageHint').textContent = '네 컷 완성! 이제 꾸며 볼까요?';
      ensureSize();
      dirty = true;
      updateMobileBar();
    } else {
      // 다음 빈 칸
      const next = SM.state.cuts.findIndex(c => !c);
      setTimeout(() => {
        if (SM.state.paused) { SM.state.pendingNext = next; return; }
        SM.shoot.start(next); dirty = true;
      }, 250);
    }
  }

  function onShotDone(index) {
    renderStrip();
    setTimeout(() => {
      if (SM.state.paused) { SM.state.pendingAfterShot = index; return; }
      afterShotDone(index);
    }, 620);
  }

  function gotoDeco() {
    if (!hasCompleteCuts()) return toast('먼저 네 컷을 찍어 주세요');
    setMode('deco');
    selectTab('deco');
    toast('아래에서 스티커·글씨를 고르면 위 네컷에 바로 적용돼요', 2600);
  }

  /* ─────────── 중간 이탈 · 재진입 ───────────
     게임 화면(사이트의 다른 메뉴·홈·뒤로가기)을 벗어나면 하던 판의 타이머를 멈춰 두고,
     다시 들어오면 「이어서 하기 / 처음부터 다시 시작」을 고르게 한다. */
  const pauseReasons = new Set();
  let viewActive = true;

  function shotCount() { return SM.state.cuts.filter(c => c && c.canvas).length; }

  function hasProgress() {
    if (SM.shoot.active) return true;          // 촬영 중
    if (shotCount() > 0) return true;          // 한 컷이라도 찍음
    if (SM.deco.objects.length > 0) return true; // 꾸미기 진행
    return false;
  }

  function setPaused(reason, on) {
    if (on) pauseReasons.add(reason);
    else pauseReasons.delete(reason);
    const was = SM.state.paused;
    SM.state.paused = pauseReasons.size > 0;
    if (was && !SM.state.paused) flushPending();
  }

  function flushPending() {
    if (SM.state.pendingAfterShot != null) {
      const i = SM.state.pendingAfterShot;
      SM.state.pendingAfterShot = null;
      afterShotDone(i);
      return;
    }
    if (SM.state.pendingNext != null) {
      const i = SM.state.pendingNext;
      SM.state.pendingNext = null;
      SM.shoot.start(i);
      dirty = true;
    }
  }

  function hideResumeChoice() {
    const ov = $('resumeOverlay');
    if (ov) ov.hidden = true;
  }

  function showResumeChoice() {
    const ov = $('resumeOverlay');
    if (!ov) return;
    const shots = shotCount();
    const objs = SM.deco.objects.length;
    const stats = [];
    stats.push(`<span>찍은 컷<b>${shots} / 4</b></span>`);
    stats.push(`<span>꾸미기<b>${objs ? objs + '개' : '—'}</b></span>`);
    $('resumeStats').innerHTML = stats.join('');
    const desc = $('resumeDesc');
    if (SM.state.mode === 'deco') desc.innerHTML = '나가 있는 동안 <b>꾸미던 네컷</b>이 그대로 멈춰 있었어요.<br>이어서 하거나, 처음부터 새로 시작할 수 있어요.';
    else if (SM.shoot.active) desc.innerHTML = '나가 있는 동안 <b>촬영이 멈춰</b> 있었어요.<br>이어서 하거나, 처음부터 새로 시작할 수 있어요.';
    else desc.innerHTML = '하던 네컷이 <b>그대로 남아</b> 있어요.<br>이어서 하거나, 처음부터 새로 시작할 수 있어요.';
    ov.hidden = false;
  }

  /* 완전 초기화 — 프레임 선택 화면부터 새로 */
  function restartFresh() {
    hideResumeChoice();
    pauseReasons.clear();
    SM.state.paused = false;
    SM.state.pendingAfterShot = null;
    SM.state.pendingNext = null;
    SM.state.returnTo = null;
    SM.shoot.cancel();
    SM.state.cuts = [null, null, null, null];
    SM.deco.reset();
    renderStrip();
    setMode('setup');
    selectTab('frame');
    dirty = true;
  }

  function gameLeave() {
    viewActive = false;
    hideResumeChoice();
    setPaused('view', true);
  }

  function gameEnter() {
    viewActive = true;
    setPaused('view', false);
    if (!document.hidden) setPaused('hidden', false);
    if (hasProgress()) {
      setPaused('choice', true);
      showResumeChoice();
    } else {
      setPaused('choice', false);
      hideResumeChoice();
    }
  }

  /* ─────────── 패널 ─────────── */
  function selectTab(name) {
    SM.state.tab = name;
    document.querySelectorAll('.ptab').forEach(b => b.classList.toggle('is-on', b.dataset.tab === name));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('is-on', p.dataset.pane === name));
    const cta = document.querySelector('.panel-cta');
    if (cta) cta.style.display = name === 'frame' ? '' : 'none';
    if (name === 'boast') SM.app.renderMiniPosts();
    if (name === 'deco') syncDecoTools();
  }

  function updatePanel() {
    const cta = $('ctaBtn');
    if (SM.state.mode === 'setup') { cta.textContent = '촬영 시작'; cta.disabled = false; }
    else if (SM.state.mode === 'shoot') { cta.textContent = '촬영 중…'; cta.disabled = true; }
    else { cta.textContent = 'PNG로 저장'; cta.disabled = false; }
  }

  function buildShapeCards() {
    document.querySelectorAll('.shape-card').forEach(b => {
      b.classList.toggle('is-on', b.dataset.shape === SM.state.shape);
    });
  }

  function applyShape(shape) {
    if (shape === SM.state.shape) return;
    if (SM.state.cuts.some(Boolean)) {
      if (!confirm('프레임 모양을 바꾸면 지금까지 찍은 컷이 초기화돼요. 계속할까요?')) return;
      SM.state.cuts = [null, null, null, null];
      SM.deco.reset();
      renderStrip();
    }
    SM.state.shape = shape;
    SM.state.layout = SM.layoutOf(shape);
    SM.state.aspect = SM.state.layout.slotAspect;
    SM.LS.set('shape', shape);
    buildShapeCards();
    setMode(SM.state.mode === 'shoot' ? 'setup' : SM.state.mode);
    updatePoolNote();
    dirty = true;
    SM.audio.tap();
  }

  function buildSwatches() {
    const wrap = $('swatchGrid');
    wrap.innerHTML = SM.THEMES.filter(t => !t.hidden || SM.state.unlocked).map(t => `
      <button class="swatch ${t.id === SM.state.theme ? 'is-on' : ''}" data-theme="${t.id}" aria-label="${t.name}" title="${t.name}">
        <span style="background:${t.swatch || t.bg}"></span><em>${t.name}</em>
      </button>`).join('');
  }

  function applyTheme(id) {
    SM.state.theme = id;
    SM.LS.set('theme', id);
    buildSwatches();
    dirty = true;
    SM.audio.tap();
  }

  function buildStickers() {
    const grid = $('stickerGrid');
    grid.innerHTML = '';
    SM.STICKERS.forEach(st => {
      const b = document.createElement('button');
      b.className = 'sticker-tile';
      b.title = st.name;
      b.dataset.sticker = st.id;
      const c = document.createElement('canvas');
      c.width = 120; c.height = 120;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 120, 120);
      try { SM.frame.drawSticker(ctx, st.id, 60, 60, 72, 0, st.color); } catch (e) {}
      b.appendChild(c);
      grid.appendChild(b);
    });
  }

  function buildTextControls() {
    const sel = $('fontSelect');
    sel.innerHTML = SM.FONTS.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
    const row = $('textColorRow');
    row.innerHTML = SM.TEXT_COLORS.map((c, i) => `<button class="color-dot ${i === 0 ? 'is-on' : ''}" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('');
  }

  function syncDecoTools() {
    const o = SM.deco.selected();
    const tools = $('objTools');
    if (!o) { tools.hidden = true; return; }
    const wasHidden = tools.hidden;
    tools.hidden = false;
    if (wasHidden && window.innerWidth < 980) {
      setTimeout(() => { try { tools.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }, 60);
    }
    $('objName').textContent = o.kind === 'text' ? '글씨 · ' + (o.text || '').slice(0, 12) : (SM.STICKERS.find(s => s.id === o.sid) || {}).name || '스티커';
    if (o.kind === 'text') {
      $('textInput').value = o.text || '';
      $('sizeRange').value = Math.round(o.size);
      $('sizeVal').textContent = Math.round(o.size);
      const opt = [...$('fontSelect').options].find(op => op.value === o.font);
      if (opt) $('fontSelect').value = o.font;
      document.querySelectorAll('#textColorRow .color-dot').forEach(d => d.classList.toggle('is-on', d.dataset.color === o.color));
    }
  }

  /* ─────────── 모바일 바 ─────────── */
  function updateMobileBar() {
    const bar = $('mobileBar');
    if (!bar) return;
    const m = SM.state.mode;
    if ((m === 'shoot' || m === 'done') && hasCompleteCuts()) {
      bar.innerHTML = `<button class="mb-ghost" id="mbRetry">다시 찍기</button>
        <button class="mb-primary" id="mbDeco">꾸미기 시작</button>`;
      $('mbRetry').addEventListener('click', () => {
        SM.state.cuts = [null, null, null, null];
        SM.deco.reset();
        renderStrip();
        startShoot();
      });
      $('mbDeco').addEventListener('click', gotoDeco);
      return;
    }
    if (m === 'shoot') {
      bar.innerHTML = `<button class="mb-ghost" id="mbQuit">그만두기</button>
        <div class="mb-shoot"><button class="mb-stop" id="mbStop">STOP!<small>찰칵</small></button></div>
        <div class="mb-count" id="mbCount">${Math.min(SM.state.cuts.filter(Boolean).length + 1, 4)} / 4</div>`;
      $('mbStop').addEventListener('click', () => SM.shoot.stop());
      $('mbQuit').addEventListener('click', () => {
        SM.shoot.cancel();
        setMode(SM.state.cuts.some(Boolean) ? 'deco' : 'setup');
      });
    } else if (m === 'deco') {
      bar.innerHTML = `<button class="mb-ghost" id="mbBoast">자랑존</button>
        <button class="mb-primary" id="mbSave">PNG로 저장</button>`;
      $('mbSave').addEventListener('click', savePNG);
      $('mbBoast').addEventListener('click', () => { $('openBoastBtn').click(); });
    } else {
      bar.innerHTML = `<button class="mb-ghost" id="mbGallery">자랑존</button>
        <button class="mb-primary" id="mbStart">촬영 시작</button>`;
      $('mbStart').addEventListener('click', startShoot);
      $('mbGallery').addEventListener('click', () => SM.boast.openGallery());
    }
  }

  /* ─────────── 저장 ─────────── */
  async function savePNG() {
    if (!hasCompleteCuts()) return toast('네 컷을 먼저 완성해 주세요');
    try {
      const blob = await SM.deco.exportBlob(2);
      const d = new Date();
      const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
      SM.util.download(blob, `SEUNGMIN_LIFE4CUT_0922_${stamp}.png`);
      toast('PNG로 저장했어요! 사진첩에서 확인해 보세요');
      SM.audio.done();
    } catch (e) {
      console.error(e);
      toast('저장에 실패했어요. 다시 시도해 주세요');
    }
  }

  /* ─────────── 사진 풀 (그리드용 / 스트립용 따로) ─────────── */
  async function reloadAdminPhotos() {
    const loadPool = async (key) => {
      const photos = await SM.Store.photos(key);
      const imgs = [];
      for (const p of photos) {
        try {
          const img = await SM.util.blobToImage(p.blob);
          img._name = p.name;
          imgs.push({ img, name: p.name, id: p.id });
        } catch (e) { console.warn('photo load fail', e); }
      }
      return imgs;
    };
    const lists = await Promise.all([loadPool('grid'), loadPool('strip')]);
    SM.assets.adminPhotos = { grid: lists[0], strip: lists[1] };
    updatePoolNote();
  }

  function updatePoolNote() {
    const note = $('poolNote');
    if (!note) return;
    const pools = SM.assets.adminPhotos || {};
    const counts = { grid: (pools.grid || []).length, strip: (pools.strip || []).length };
    const sample = SM.state.useSamples !== false ? 8 : 0;
    const key = SM.poolOfShape(SM.state.shape);
    const other = key === 'grid' ? 'strip' : 'grid';
    const label = key === 'grid' ? '2×2 그리드' : '1×4 스트립';
    const mine = counts[key];
    if (!mine) {
      note.innerHTML = `🐶 지금은 <b>샘플 사진 8장</b>으로 ${label}을 찍어요${SM.state.useSamples !== false ? '' : ' (이 칸이 비어 있어서 샘플로 대신해요)'}. 관리자(⚙️ 3311)의 <b>${label} 사진</b> 칸에 승민 사진을 올리면 그 사진으로 찍혀요.`;
    } else {
      note.innerHTML = `🐶 지금 <b>${label}</b> 촬영 사진 <b>${mine + sample}장</b> — ${label} 칸 ${mine}장${sample ? ' + 샘플 8장' : ''}${SM.state.useSamples !== false ? '' : ' (샘플 제외)'} · 다른 칸 ${other === 'grid' ? '2×2 그리드' : '1×4 스트립'} ${counts[other]}장`;
    }
  }

  /* ─────────── 암호 확인 ─────────── */
  function askPassword(msg, check, onOk) {
    const modal = $('pwModal');
    $('pwMsg').textContent = msg;
    $('pwInput').value = '';
    layers.open('pwModal');
    $('pwSubmit').onclick = () => {
      const pw = $('pwInput').value.trim();
      const ok = check(pw);
      if (ok === false) return;
      layers.close('pwModal');
      onOk && onOk();
    };
  }

  /* ─────────── 초기화 ─────────── */
  async function loadAssets() {
    const jobs = SM.SAMPLES.map(s => SM.util.loadImage(s.src).then(img => { img._name = s.name; return img; }).catch(() => null));
    const imgs = await Promise.all(jobs);
    SM.assets.samples = imgs.filter(Boolean);
    const stickerIds = ['puppym', 'puppycheer', 'puppysleep'];
    await Promise.all(stickerIds.map(id => {
      const st = SM.STICKERS.find(s => s.id === id);
      return SM.util.loadImage(st.src).then(img => { SM.assets.stickers[id] = img; }).catch(() => {});
    }));
  }

  async function boot() {
    // fonts
    try {
      await Promise.all([
        document.fonts.load('700 20px NanumRound'),
        document.fonts.load('700 20px Gmarket'),
        document.fonts.load('700 20px Maple'),
        document.fonts.load('700 20px Caveat')
      ]);
      await document.fonts.ready;
    } catch (e) {}

    SM.state.useSamples = SM.LS.get('useSamples', true) !== false;
    SM.state.shape = SM.SHAPES[SM.LS.get('shape', 'grid')] ? SM.LS.get('shape', 'grid') : 'grid';
    SM.state.theme = SM.LS.get('theme', 'mint');
    SM.state.layout = SM.layoutOf(SM.state.shape);
    SM.state.aspect = SM.state.layout.slotAspect;

    await loadAssets();
    await reloadAdminPhotos();
    buildSwatches();
    buildShapeCards();
    buildStickers();
    buildTextControls();
    renderStrip();
    updatePoolNote();

    await SM.boast.refresh();

    // 첫 화면은 인트로 커튼
    $('shootHud').hidden = true;
    $('stopBtn').hidden = true;
    $('startShootBtn').hidden = false;
    ensureSize();
    dirty = true;
    updateMobileBar();

    requestAnimationFrame(loop);
    window.addEventListener('resize', () => { ensureSize(); dirty = true; });
    if (window.ResizeObserver) new ResizeObserver(() => { ensureSize(); dirty = true; }).observe($('stageWrap'));
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    if (SM.state.mode === 'shoot' && !SM.state.paused) {
      SM.shoot.update(dt, SM.state.vf);
      dirty = true;
    }
    if (dirty) { draw(); dirty = false; }
    requestAnimationFrame(loop);
  }

  /* ─────────── 이벤트 ─────────── */
  function on(id, ev, fn) {
    const n = $(id);
    if (n) n.addEventListener(ev, fn);
    return n;
  }

  function wire() {
    // 인트로
    $('introStart').addEventListener('click', () => {
      $('intro').classList.add('hide');
      SM.audio.unlock();
      SM.audio.tap();
      setTimeout(() => { $('intro').style.display = 'none'; }, 700);
      ensureSize(); dirty = true;
    });

    // 탭
    document.querySelectorAll('.ptab').forEach(b => b.addEventListener('click', () => { selectTab(b.dataset.tab); SM.audio.tap(); }));
    document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
      const g = b.dataset.goto;
      if (g === 'shoot') { if (SM.state.mode === 'deco' && hasCompleteCuts()) { /* 재촬영 */ } startShoot(); }
      else if (g === 'deco') gotoDeco();
      else setMode('setup');
    }));

    // 프레임
    document.querySelectorAll('.shape-card').forEach(b => b.addEventListener('click', () => applyShape(b.dataset.shape)));
    document.addEventListener('click', e => {
      const sw = e.target.closest('[data-theme]');
      if (sw) applyTheme(sw.dataset.theme);
    });

    $('ctaBtn').addEventListener('click', () => {
      if (SM.state.mode === 'setup') startShoot();
      else if (SM.state.mode === 'deco') savePNG();
    });
    $('startShootBtn').addEventListener('click', startShoot);
    $('stopBtn').addEventListener('click', () => SM.shoot.stop());
    $('toDecoBtn').addEventListener('click', gotoDeco);
    $('retryBtn').addEventListener('click', () => {
      SM.state.cuts = [null, null, null, null];
      SM.deco.reset();
      renderStrip();
      startShoot();
    });
    $('restartBtn').addEventListener('click', () => {
      if (!confirm('처음부터 다시 찍을까요? 지금까지 찍은 컷과 꾸미기가 사라져요.')) return;
      SM.state.cuts = [null, null, null, null];
      SM.deco.reset();
      renderStrip();
      setMode('setup');
      selectTab('frame');
    });
    $('brandBtn').addEventListener('click', () => { if (SM.state.mode !== 'shoot') setMode(SM.state.mode === 'deco' ? 'deco' : 'setup'); });
    $('brandBtn').addEventListener('dblclick', () => { /* 이스터에그 자리 */ });

    // 사운드
    const sound = $('soundBtn');
    const syncSound = () => { $('soundIcon').textContent = SM.audio.muted ? '🔇' : '🔊'; };
    syncSound();
    sound.addEventListener('click', () => { const m = SM.audio.toggle(); syncSound(); toast(m ? '소리를 껐어요' : '소리를 켰어요'); });

    // 꾸미기
    document.querySelectorAll('#decoSeg .seg-btn').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('#decoSeg .seg-btn').forEach(x => x.classList.toggle('is-on', x === b));
      document.querySelectorAll('.deco-pane').forEach(p => p.classList.toggle('is-on', p.dataset.deco === b.dataset.seg));
    }));

    document.addEventListener('click', e => {
      const tile = e.target.closest('[data-sticker]');
      if (tile) {
        if (!hasCompleteCuts()) return toast('네 컷을 먼저 완성해 주세요');
        SM.deco.addSticker(tile.dataset.sticker);
        SM.audio.tap();
      }
    });

    const textInput = $('textInput');
    textInput.addEventListener('input', () => {
      const o = SM.deco.selected();
      if (o && o.kind === 'text') { o.text = textInput.value; dirty = true; }
    });
    $('sizeRange').addEventListener('input', e => {
      $('sizeVal').textContent = e.target.value;
      const o = SM.deco.selected();
      if (o && o.kind === 'text') { o.size = Number(e.target.value); dirty = true; }
    });
    $('fontSelect').addEventListener('change', e => {
      const o = SM.deco.selected();
      if (o && o.kind === 'text') { o.font = e.target.value; dirty = true; }
    });
    document.addEventListener('click', e => {
      const d = e.target.closest('#textColorRow .color-dot');
      if (!d) return;
      document.querySelectorAll('#textColorRow .color-dot').forEach(x => x.classList.toggle('is-on', x === d));
      const o = SM.deco.selected();
      if (o && o.kind === 'text') { o.color = d.dataset.color; dirty = true; }
    });

    $('addTextBtn').addEventListener('click', () => {
      if (!hasCompleteCuts()) return toast('네 컷을 먼저 완성해 주세요');
      const t = textInput.value;
      if (!t.trim()) return toast('넣을 글씨를 적어 주세요');
      const chosenColor = document.querySelector('#textColorRow .color-dot.is-on')?.dataset.color || '#FFFFFF';
      const chosenFont = $('fontSelect').value;
      const chosenSize = Number($('sizeRange').value);
      const o = SM.deco.addText(t, { color: chosenColor, font: chosenFont, size: chosenSize });
      if (o) {
        dirty = true;
        textInput.value = '';
        syncDecoTools();
        toast('글씨를 넣었어요. 사진 위에서 끌어 옮겨 보세요');
      }
    });

    $('objTools').addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (b) { SM.deco.action(b.dataset.act); syncDecoTools(); }
    });
    $('deselectBtn').addEventListener('click', () => { SM.deco.select(null); syncDecoTools(); });
    $('undoBtn').addEventListener('click', () => { if (SM.deco.undo()) { dirty = true; syncDecoTools(); } });
    $('redoBtn').addEventListener('click', () => { if (SM.deco.redo()) { dirty = true; syncDecoTools(); } });
    on('saveBtn', 'click', savePNG);

    // 캔버스 포인터 (꾸미기)
    const canvas = $('stageCanvas');
    canvas.addEventListener('pointerdown', e => {
      if (SM.state.mode !== 'deco') return;
      canvas.setPointerCapture?.(e.pointerId);
      SM.deco.pointerDown(e); dirty = true;
    });
    canvas.addEventListener('pointermove', e => {
      if (SM.state.mode !== 'deco') return;
      SM.deco.pointerMove(e); dirty = true;
    });
    canvas.addEventListener('pointerup', e => {
      if (SM.state.mode !== 'deco') return;
      SM.deco.pointerUp(e); dirty = true; syncDecoTools();
    });
    canvas.addEventListener('pointercancel', e => {
      if (SM.state.mode !== 'deco') return;
      SM.deco.pointerUp(e); dirty = true;
    });

    // 컷 다시 찍기
    $('cutsStrip').addEventListener('click', e => {
      const b = e.target.closest('[data-cut]');
      if (!b) return;
      if (SM.state.mode !== 'deco') return;
      const i = Number(b.dataset.cut);
      if (!confirm(`${i + 1}번 컷을 다시 찍을까요?`)) return;
      SM.state.returnTo = 'deco';
      SM.shoot.start(i);
      setMode('shoot');
    });

    // 자랑존
    $('boastBtn').addEventListener('click', () => SM.boast.openGallery());
    $('openGalleryBtn').addEventListener('click', () => SM.boast.openGallery());
    $('panelBoastUpload').addEventListener('click', () => SM.boast.openUpload());
    $('openBoastBtn').addEventListener('click', () => {
      if (!hasCompleteCuts()) return toast('네 컷을 먼저 완성해 주세요');
      selectTab('boast');
      SM.boast.openUpload();
    });
    $('galleryUploadBtn').addEventListener('click', () => { SM.boast.closeGallery({ silent: true }); SM.boast.openUpload(); });
    $('uploadSubmit').addEventListener('click', () => SM.boast.submitUpload());

    $('galleryGrid').addEventListener('click', e => {
      const card = e.target.closest('.post-card');
      if (!card) return;
      const id = card.dataset.id;
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'like') SM.boast.toggleLike(id);
      else if (act === 'download') SM.boast.downloadPost(id);
      else if (act === 'report') SM.boast.report(id);
      else if (act === 'del') SM.boast.askDelete(id);
      else if (act === 'zoom') SM.boast.openLightbox(id);
    });
    $('miniPosts').addEventListener('click', e => {
      const b = e.target.closest('.mini-post');
      if (b) SM.boast.openLightbox(b.dataset.id);
    });

    $('lbHeart').addEventListener('click', () => {
      const id = $('lightbox').dataset.id;
      if (id) { SM.boast.toggleLike(id); }
    });
    $('lbDownload').addEventListener('click', () => {
      const id = $('lightbox').dataset.id;
      if (id) SM.boast.downloadPost(id);
    });
    $('lightbox').addEventListener('click', e => {
      if (e.target.id === 'lightbox' || e.target.classList.contains('lb-close')) SM.layers.close('lightbox');
    });
    document.querySelectorAll('.lb-close').forEach(b => b.addEventListener('click', () => { SM.layers.close('lightbox'); }));

    $('reportList').addEventListener('click', e => {
      const b = e.target.closest('[data-reason]');
      if (b) SM.boast.submitReport(b.dataset.reason);
    });

    // 닫기 공통
    document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => {
      const root = b.closest('.sheet, .modal, .lightbox');
      if (root) SM.layers.close(root.id);
    }));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        SM.layers.closeTop();
      }
      if (e.code === 'Space' && SM.state.mode === 'shoot') { e.preventDefault(); SM.shoot.stop(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && SM.state.mode === 'deco') {
        e.preventDefault();
        if (e.shiftKey) SM.deco.redo(); else SM.deco.undo();
        dirty = true;
      }
    });

    // 관리자
    $('adminBtn').addEventListener('click', () => SM.admin.open());
    $('adminPwBtn').addEventListener('click', () => SM.admin.unlock());
    $('adminPw').addEventListener('keydown', e => { if (e.key === 'Enter') SM.admin.unlock(); });
    ['grid', 'strip'].forEach(pool => {
      const cap = pool === 'strip' ? 'Strip' : 'Grid';
      const file = $('adminFile' + cap);
      if (file) file.addEventListener('change', e => { SM.admin.upload(e.target.files, pool); e.target.value = ''; });
      const dz = $('dropZone' + cap);
      if (dz) {
        dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
        dz.addEventListener('dragleave', () => dz.classList.remove('over'));
        dz.addEventListener('drop', e => {
          e.preventDefault();
          dz.classList.remove('over');
          if (e.dataTransfer.files.length) SM.admin.upload(e.dataTransfer.files, pool);
        });
      }
      const wrap = $('adminPhotos' + cap);
      if (wrap) wrap.addEventListener('click', e => {
        const b = e.target.closest('[data-del]');
        if (b) SM.admin.delPhoto(b.dataset.del, pool);
      });
      const clear = $('clearPool' + cap);
      if (clear) clear.addEventListener('click', () => SM.admin.clearPool(pool));
    });
    document.querySelectorAll('.admin-seg .seg-btn').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.admin-seg .seg-btn').forEach(x => x.classList.toggle('is-on', x === b));
      document.querySelectorAll('.apane').forEach(p => p.classList.toggle('is-on', p.dataset.apane === b.dataset.atab));
    }));
    $('adminPosts').addEventListener('click', e => {
      const b = e.target.closest('[data-delpost]');
      if (b) SM.admin.delPost(b.dataset.delpost);
    });
    $('useSamples').addEventListener('change', e => SM.admin.setUseSamples(e.target.checked));
    $('resetPosts').addEventListener('click', () => SM.admin.resetPosts());
    $('resetAll').addEventListener('click', () => SM.admin.resetAll());
    $('howtoBtn').addEventListener('click', () => { SM.layers.open('howtoModal'); });

    // 중간 이탈 후 재진입 선택
    $('resumeContinue').addEventListener('click', () => {
      hideResumeChoice();
      setPaused('choice', false);
      SM.audio.tap();
      toast(SM.shoot.active ? '이어서 찍어 볼까요!' : '하던 네컷으로 돌아왔어요');
      ensureSize(); dirty = true;
    });
    $('resumeRestart').addEventListener('click', () => {
      SM.audio.tap();
      restartFresh();
      toast('처음부터 다시 시작해요!');
    });

    // 브라우저/앱을 잠깐 벗어나도 타이밍이 흘러가지 않게
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) setPaused('hidden', true);
      else if (viewActive) setPaused('hidden', false);
    });

    // 사이트(부모 창)가 게임 화면에 들어오고 나가는 것을 알려 준다
    window.addEventListener('message', (e) => {
      const d = e.data || {};
      if (d.skzGame === 'leave') gameLeave();
      else if (d.skzGame === 'enter') gameEnter();
      else if (d.skzGame === 'state') {
        if (d.active) gameEnter(); else gameLeave();
      }
    });
    try { if (window.parent && window.parent !== window) window.parent.postMessage({ skzGame: 'hello' }, '*'); } catch (e) {}

    // 이스터에그: 로고 5번 → 퍼핌 버터 프레임
    let taps = 0, tapTimer = null;
    $('brandBtn').addEventListener('click', () => {
      taps++;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { taps = 0; }, 1200);
      if (taps >= 5) {
        taps = 0;
        SM.state.unlocked = true;
        SM.LS.set('unlocked', true);
        buildSwatches();
        toast('🐾 숨겨진 프레임 컬러 "퍼핌 버터"를 찾았어요!', 3000);
        SM.audio.done();
      }
    });
    if (SM.LS.get('unlocked', false)) SM.state.unlocked = true;
    buildSwatches();
  }

  /* ─────────── 공개 API ─────────── */
  SM.app = {
    toast,
    rating,
    flash,
    renderStrip,
    onShotDone,
    hasCompleteCuts,
    reloadAdminPhotos,
    updatePoolNote,
    askPassword,
    renderMiniPosts,
    selectTab,
    gotoDeco,
    savePNG,
    syncDecoTools,
    onEnter: gameEnter,
    onLeave: gameLeave,
    hasProgress,
    isPaused: () => SM.state.paused,
    restartFresh
  };
  SM.layers = layers;

  SM.decoChanged = () => {
    dirty = true;
    if (SM.state.tab === 'deco') SM.app.syncDecoTools();
    ensureSize();
  };

  function renderMiniPosts() {
    const wrap = $('miniPosts');
    const list = SM.boast.latest(3);
    if (!list.length) { wrap.innerHTML = '<p class="pane-note">아직 게시물이 없어요. 첫 네컷의 주인공이 되어 보세요!</p>'; return; }
    wrap.innerHTML = list.map(p => {
      const src = p.src || (p.blob ? URL.createObjectURL(p.blob) : '');
      return `<button class="mini-post" data-id="${p.id}">
        <img src="${src}" alt="">
        <span class="mp-body"><b>${p.nick}</b><span>${p.comment || ''}</span></span>
        <em>❤ ${p.likes || 0}</em>
      </button>`;
    }).join('');
  }

  // 모바일 바 컨테이너
  document.addEventListener('DOMContentLoaded', () => {
    initHistory();
    window.SKBGM && window.SKBGM.init({
      toast: (msg) => toast(msg, 2400),
      host: false
    });
    const bar = document.createElement('div');
    bar.className = 'mobile-bar';
    bar.id = 'mobileBar';
    document.getElementById('app').appendChild(bar);
    updateMobileBar();
    wire();
    boot().catch(err => {
      console.error(err);
      toast('앱을 불러오는 중 문제가 생겼어요');
    });
  });
})();
