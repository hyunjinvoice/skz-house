/* 리노의 고양이 카페 1025 — 메인 게임 로직 (동시 손님 · 웨이브 · 콤보 · 확대 패닝) */
window.Game = (function () {
  const D = window.DATA, W = D.WORLD.w, H = D.WORLD.h;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + ((c - 0xAC00) % 28 !== 0 ? a : b); };
  const KINDS = D.KINDS;

  const QUEUE_X = 112, QUEUE_Y = [];
  for (let i = 0; i < 5; i++) QUEUE_Y.push(722 - i * 62);
  const RINO_HOME = { x: 440, y: 1014 };   /* 카운터 앞 가운데 (아래) */

  const S = {
    phase: 'title', duration: 180, timeLeft: 180,
    sat: 100, score: 0, combo: 0, bestCombo: 0, lastAction: -9,
    seats: [], guests: [], queue: [], nextId: 1,
    served: 0, missed: 0, servedGuests: 0, seatOk: 0, seatBad: 0, serveOk: 0, serveBad: 0,
    met: {}, wave: 1, waveT: 0, peak: false, nextSpawn: 1.6,
    rino: { x: RINO_HOME.x, y: RINO_HOME.y, tx: RINO_HOME.x, ty: RINO_HOME.y, walk: 0 },
    runId: 0,
    toy: null, particles: [], floats: [], banner: null, t: 0, paused: false,
    cards: [], dateText: '', focusGuest: null, hintSeats: [], hintUntil: 0,
    startedAt: 0, endedAt: 0, focus: null,
    missionT: 7, missions: { spawned: 0, cleared: 0, failed: 0 }
  };

  let cv, ctx, dpr = 1, cam = { s: 1, ox: 0, oy: 0, user: false }, fit = 1, cw = 0, ch = 0;
  let raf = 0, lastTs = 0, running = false, trayBuilt = false;
  const pointers = new Map();
  let dragMoved = 0, pinch = null;
  let leftPaused = false;      /* 🏠·뒤로가기·다른 메뉴로 나가면서 잠시 멈춰 둔 판 */

  /* ---------------- 셋업 ---------------- */
  function init() {
    cv = $('scene'); if (!cv) return;
    ctx = cv.getContext('2d');
    D.SEATS.forEach((s) => S.seats.push({ ...s, guest: null }));
    buildTray();
    bindUI();
    resize();
    if (window.ResizeObserver) new ResizeObserver(() => resize()).observe($('stageWrap'));
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 220));
    running = true; lastTs = performance.now(); raf = requestAnimationFrame(loop);
    drawTitleArt();
    renderPanels();
    syncSoundUI();
  }

  /* 화면을 떠날 때 애니메이션 루프를 멈추고, 돌아오면 다시 켠다 */
  function stopLoop() {
    running = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  function resumeLoop() {
    if (!cv || running) return;
    running = true; lastTs = performance.now(); raf = requestAnimationFrame(loop);
  }

  function defaultScale() {
    /* 모바일·PC 모두 카페 자리 10개가 한 화면에 다 들어오는 배율로 시작 (슬라이드 없음) */
    const c = cv ? cv.parentElement.getBoundingClientRect() : { width: 390, height: 540 };
    const f = Math.min(c.width / W, c.height / H);
    return f > 0 ? f : 0.5;
  }

  function resize() {
    if (!cv) return;
    const wrap = cv.parentElement;
    const r = wrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = r.width; ch = r.height;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    const nf = Math.min(cw / W, ch / H);
    const wasFit = Math.abs(fit - cam.s) < 0.001;
    fit = nf;
    if (!cam.user || wasFit) cam.s = defaultScale();
    clampCam(false);
  }

  function clampCam(center) {
    if (center) { cam.ox = (cw - W * cam.s) / 2; cam.oy = (ch - H * cam.s) / 2; }
    const vw = cw / cam.s, vh = ch / cam.s;
    if (vw >= W) cam.ox = (cw - W * cam.s) / 2; else cam.ox = clamp(cam.ox, cw - W * cam.s, 0);
    if (vh >= H) cam.oy = (ch - H * cam.s) / 2; else cam.oy = clamp(cam.oy, ch - H * cam.s, 0);
  }

  function zoomAt(mult, px, py) {
    const ns = clamp(cam.s * mult, fit * 0.999, fit * 5);
    if (Math.abs(ns - cam.s) < 0.0001) return;
    const cx = px == null ? cw / 2 : px, cy = py == null ? ch / 2 : py;
    const wx = (cx - cam.ox) / cam.s, wy = (cy - cam.oy) / cam.s;
    cam.s = ns; cam.user = true;
    cam.ox = cx - wx * cam.s; cam.oy = cy - wy * cam.s;
    clampCam(false);
  }

  function toWorld(clientX, clientY) {
    const r = cv.getBoundingClientRect();
    const px = (clientX - r.left) * (cw / r.width), py = (clientY - r.top) * (ch / r.height);
    return { x: (px - cam.ox) / cam.s, y: (py - cam.oy) / cam.s };
  }

  /* ---------------- 트레이 ---------------- */
  function buildTray() {
    if (trayBuilt) return; trayBuilt = true;
    const row = $('serveRow'); row.innerHTML = '';
    D.FOODS.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'g-serve-btn'; b.dataset.food = f.id;
      b.setAttribute('aria-label', f.name); b.dataset.testid = 'serve-' + f.id;
      const c = document.createElement('canvas'); c.width = 108; c.height = 108;
      Art.icon(c.getContext('2d'), f.icon, 54, 54, 92);
      const lab = document.createElement('span'); lab.textContent = f.name;
      b.appendChild(c); b.appendChild(lab);
      b.addEventListener('click', () => serve(f.id));
      row.appendChild(b);
    });
  }

  /* ---------------- 시작 / 종료 ---------------- */
  function start(duration) {
    /* 다시 시작: 진행 중이던 돌발미션·결과 화면을 먼저 정리하고 새 판을 연다 */
    S.runId++;
    leftPaused = false;
    hideResume();
    resumeLoop();
    if (window.Mission && Mission.state().active) Mission.abort();
    document.body.classList.remove('mission-open');
    document.body.classList.remove('is-result');
    pointers.clear(); pinch = null; dragMoved = 0;
    clearTimeout(showWaveBanner._t); clearTimeout(showCombo._t); clearTimeout(toast._t);
    S.phase = 'playing'; S.duration = duration || S.duration || 180; S.timeLeft = S.duration;
    S.sat = 100; S.score = 0; S.combo = 0; S.bestCombo = 0; S.lastAction = -9;
    S.guests = []; S.queue = []; S.nextId = 1; S.served = 0; S.missed = 0; S.servedGuests = 0;
    S.seatOk = S.seatBad = S.serveOk = S.serveBad = 0; S.met = {};
    S.wave = 1; S.waveT = 0; S.peak = false; S.nextSpawn = 0.9; S.toys = [];
    S.toy = null; S.particles = []; S.floats = []; S.banner = null; S.paused = false;
    S.cards = []; S.focusGuest = null; S.hintSeats = []; S.hintUntil = 0;
    S.missionT = 7; S.missions = { spawned: 0, cleared: 0, failed: 0 };
    S.rino = { x: RINO_HOME.x, y: RINO_HOME.y, tx: RINO_HOME.x, ty: RINO_HOME.y, walk: 0 };
    S.focus = null; S.hudT = 0; S.particles = []; S.floats = [];
    S.startedAt = performance.now();
    S.seats.forEach((s) => { s.guest = null; });
    S.t = 0; S.paused = false; lastTs = performance.now();
    $('titleScreen').hidden = true; $('resultScreen').hidden = true; $('gameScreen').hidden = false;
    $('resultScreen').scrollTop = 0;
    if ($('panHint')) $('panHint').hidden = true;
    $('gameScreen').classList.add('live');
    cam.user = false; resize(); cam.s = defaultScale();
    cam.ox = (cw - W * cam.s) / 2; cam.oy = (ch - H * cam.s) / 2; clampCam(false);
    updateHUD(); updateOrderBar(); renderPanels(); showWaveBanner();
    SFX.unlock(); SFX.start();
    if (window.BGM) BGM.start();
    const run = S.runId;
    spawn(); setTimeout(() => { if (S.phase === 'playing' && !S.paused && S.runId === run) spawn(); }, 420);
    toast('오늘도 좋은 영업 되세요! 리노입니다 🐱');
  }

  async function endGame() {
    if (S.phase !== 'playing') return;
    const run = ++S.runId;
    S.phase = 'closing'; S.paused = true; leftPaused = false;
    if (window.Mission && Mission.state().active) { Mission.abort(); document.body.classList.remove('mission-open'); }
    $('gameScreen').classList.remove('live');
    const now = new Date();
    S.dateText = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    const stats = computeStats();
    try { S.cards = await Cards.renderAll(stats); } catch (e) { console.error(e); S.cards = []; }
    if (run !== S.runId || S.phase !== 'closing') return;   /* 결과를 만드는 사이 다시 시작을 눌렀다 */
    buildResult(stats);
    S.phase = 'result';
    $('gameScreen').hidden = true; $('resultScreen').hidden = false;
    $('resultScreen').scrollTop = 0;
    document.body.classList.add('is-result');
    if (window.BGM) BGM.duck(0.5);
    SFX.bell();
    setTimeout(() => { try { $('resultScreen').scrollIntoView({ block: 'start' }); } catch (e) {} }, 40);
  }

  /* 위쪽 🔁 버튼·결과 화면의 다시 영업하기가 같이 쓰는 재시작 */
  function restart() {
    const dur = S.duration || 180;
    start(dur);
    toast('새 영업을 시작해요! 준비됐나요? 🐱', 'good');
  }

  function computeStats() {
    const pct = (a, b) => (a + b) ? Math.round(a / (a + b) * 100) : 100;
    const sat = Math.round(S.sat);
    const metCount = Object.keys(S.met).length;
    let grade = D.GRADE.find((g) => sat >= g.min) || D.GRADE[D.GRADE.length - 1];
    if (metCount < 2 || S.served < 2) grade = D.GRADE[D.GRADE.length - 1];
    const stars = clamp(Math.round(sat / 10) / 2, 0.5, 5);
    const keep = S.servedGuests ? Math.round((S.servedGuests - S.missed) / S.servedGuests * 100) : 100;
    return {
      sat, stars, grade, met: S.met, metCount, visits: metCount, served: S.served,
      score: S.score, bestCombo: S.bestCombo, missed: S.missed,
      subs: { seat: pct(S.seatOk, S.seatBad), food: pct(S.serveOk, S.serveBad), keep: clamp(keep, 0, 100), combo: clamp(Math.round(S.bestCombo / 20 * 100), 0, 100) },
      dateText: S.dateText,
      comment: grade.id === 'legend' ? '고양이들이 스스로 자리를 찾아오는, 완벽한 하루였어요.'
        : grade.id === 'master' ? '손놀림이 물 흐르듯 빨랐어요. 고양이들이 아주 만족했어요.'
        : grade.id === 'skilled' ? '차분하고 다정한 영업이었어요. 고양이들이 편안해 보여요.'
        : '오늘은 조금 정신없었지만, 내일은 더 잘할 수 있어요.'
    };
  }

  function buildResult(stats) {
    $('resultTitle').textContent = '오늘의 영업이 끝났어요!';
    $('resultSummary').textContent = `${stats.metCount}마리 만남 · 서빙 ${stats.served}잔 · 최고 콤보 ${stats.bestCombo} · 만족도 ${stats.sat}% · 점수 ${stats.score}`;
    $('gradePill').innerHTML = `오늘의 등급 · <b>${stats.grade.name}</b>`;
    const grid = $('cardGrid'); grid.innerHTML = '';
    S.cards.forEach((card, i) => {
      const fig = document.createElement('figure'); fig.className = 'g-card';
      const thumb = document.createElement('div'); thumb.className = 'g-card-thumb';
      const img = document.createElement('img'); img.src = card.dataUrl; img.alt = card.label;
      thumb.appendChild(img);
      thumb.addEventListener('click', () => openCard(i));
      const cap = document.createElement('figcaption'); cap.className = 'g-card-cap';
      const lb = document.createElement('b'); lb.textContent = `${i + 1}. ${card.label}`;
      const btn = document.createElement('button'); btn.className = 'g-card-save'; btn.type = 'button';
      btn.textContent = '⬇ PNG 저장'; btn.dataset.testid = `save-${i + 1}`;
      btn.addEventListener('click', (e) => { e.stopPropagation(); saveCard(i); });
      cap.appendChild(lb); cap.appendChild(btn);
      fig.appendChild(thumb); fig.appendChild(cap);
      grid.appendChild(fig);
    });
  }

  function openCard(i) {
    const card = S.cards[i]; if (!card) return;
    $('cardBig').src = card.dataUrl;
    gameModal('open', 'cardModal');
    $('cardSaveOne').onclick = () => saveCard(i);
  }

  /* 게임 모달 — 브라우저 뒤로가기로도 닫히게 LK.App 의 history 도우미를 쓴다 */
  function gameModal(action, id) {
    const A = window.LK && LK.App;
    if (action === 'open') {
      if (S.phase === 'playing' && (id === 'gameMenuModal' || id === 'infoModal')) {
        S.paused = true;
        if (window.Mission && Mission.state().active) Mission.pause();
      }
      if (A && A.openModal) A.openModal(id); else $(id).hidden = false;
    } else {
      if (A && A.closeModal) A.closeModal(id); else $(id).hidden = true;
      resumeAfterModal();
    }
  }

  function resumeAfterModal() {
    if (S.phase !== 'playing') return;
    /* 게임 화면이 아닐 때(허브 등에서 브라우저 뒤로가기로 모달이 닫힌 경우)에는 영업을 흘려보내지 않는다 */
    if ($('view-game') && $('view-game').hidden) return;
    if (leftPaused) return;      /* 이어서 하기 / 처음부터 다시 시작을 고르기 전에는 멈춰 둔다 */
    if (!($('gameMenuModal').hidden && $('infoModal').hidden)) return;
    /* 돌발미션이 아직 열려 있으면 미션 타이머만 다시 흐르게 */
    if (window.Mission && Mission.state().active) { Mission.resume(); return; }
    S.paused = false; lastTs = performance.now();
  }

  function saveCard(i) {
    const card = S.cards[i]; if (!card) return;
    const a = document.createElement('a');
    a.href = card.dataUrl;
    a.download = `리노의고양이카페_${i + 1}_${card.key}.png`;
    document.body.appendChild(a); a.click(); a.remove();
    SFX.click();
    toast('카드 이미지를 저장했어요!');
  }

  function saveAll() { S.cards.forEach((c, i) => setTimeout(() => saveCard(i), i * 420)); }

  /* ---------------- 손님 ---------------- */
  function newGuest() {
    const type = pick(D.CAT_TYPES);
    const orders = [pick(type.fav)];
    if (Math.random() < 0.34) {
      const others = D.FOODS.map((f) => f.id).filter((id) => id !== orders[0]);
      orders.push(pick(others));
    }
    return {
      id: S.nextId++, type, kind: type.seat, orders, orderIdx: 0,
      state: 'queue', seat: null, x: QUEUE_X, y: QUEUE_Y[Math.min(S.queue.length, 4)],
      qx: QUEUE_X, qy: QUEUE_Y[Math.min(S.queue.length, 4)],
      bob: Math.random() * 6, seatedAt: 0, patience: 0, maxPatience: 1, orderT: 0,
      heart: 0, mood: 'idle', walkT: 0, walkDur: 1
    };
  }

  function spawn() {
    if (S.queue.length >= 5) return;
    const g = newGuest();
    g.qy = QUEUE_Y[S.queue.length];
    g.y = g.qy;
    S.queue.push(g); S.guests.push(g);
    SFX.meow();
    updateHUD();
  }

  function seatGuest(seat) {
    const g = S.queue[0];
    if (seat.guest) { toast('그 자리에는 이미 고양이가 있어요'); return; }
    if (!g) { toast('지금 줄 선 손님이 없어요'); return; }
    if (g.kind !== seat.kind) {
      S.sat = clamp(S.sat - 4, 0, 100); S.seatBad++; S.combo = 0;
      S.hintSeats = S.seats.filter((s) => !s.guest && s.kind === g.kind).map((s) => s.id);
      S.hintUntil = S.t + 2.6;
      toast(`${josa(g.type.name, '은', '는')} ${josa(KINDS[g.kind].name, '을', '를')} 원해요!`, 'bad');
      SFX.wrong(); updateHUD();
      renderPanels();
      return;
    }
    S.queue.shift(); S.seatOk++;
    seat.guest = g; g.seat = seat; g.state = 'walking'; g.walkT = 0;
    g.walkDur = clamp(dist({ x: g.x, y: g.y }, seat) / 420, 0.35, 1.2);
    g.fromX = g.x; g.fromY = g.y;
    const target = rinoStand(seat);
    S.rino.tx = target.x; S.rino.ty = target.y;
    focusOn(seat.x, seat.y - 60);
    S.hintSeats = []; S.combo++; S.lastAction = S.t;
    SFX.click();
    updateHUD();
  }

  function rinoStand(seat) {
    return { x: seat.x + (seat.x > 760 ? -86 : 86), y: seat.y + 14 };
  }

  function completeSeating(g) {
    g.state = 'seated'; g.x = g.seat.x; g.y = g.seat.y;
    g.seatedAt = S.t;
    g.maxPatience = (S.peak ? 9 : 13) + Math.random() * 3;
    g.patience = g.maxPatience;
    g.orderT = S.t;
    S.met[g.type.id] = (S.met[g.type.id] || 0) + 1;
    S.servedGuests++;
    SFX.purr(); addHearts(g.x, g.y - 120, 5);
    renderPanels();
  }

  function serve(foodId) {
    if (S.phase !== 'playing' || S.paused) return;
    const cands = S.guests.filter((g) => g.state === 'seated' && g.orders[g.orderIdx] === foodId);
    if (!cands.length) {
      S.serveBad++; S.sat = clamp(S.sat - 2, 0, 100); S.combo = 0;
      toast('이 간식을 기다리는 고양이가 없어요', 'bad'); SFX.wrong(); updateHUD();
      return;
    }
    cands.sort((a, b) => a.seatedAt - b.seatedAt);
    const g = cands[0];
    const fast = (S.t - g.orderT) < 3.6;
    S.served++; S.serveOk++;
    S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo); S.lastAction = S.t;
    const gain = 10 + Math.min(S.combo, 12) * 2 + (fast ? 6 : 0) + (S.peak ? 4 : 0);
    S.score += gain; S.sat = clamp(S.sat + 1.5, 0, 100);
    addFloat(g.x, g.y - 150, `+${gain}`, fast ? '#7A4FA8' : '#6E5A8A');
    addHearts(g.x, g.y - 110, fast ? 7 : 4);
    S.focusGuest = g;
    focusOn(g.x, g.y - 90);
    g.orderIdx++; g.orderT = S.t;
    if (g.orderIdx < g.orders.length) {
      g.patience = Math.min(g.maxPatience, g.patience + 2.5);
      SFX.bobber();
      toast(`한 잔 더! ${g.type.name} ${pick(D.HAPPY_LINES)}`, 'good');
    } else {
      g.state = 'eating'; g.eatT = 0.85; g.mood = 'happy';
      SFX.bell();
      if (S.combo > 1 && S.combo % 5 === 0) {
        showCombo(S.combo);
        S.score += 15;
      }
    }
    updateHUD(); updateOrderBar(); renderPanels();
  }

  function guestLeave(g, sad) {
    if (g.seat) { g.seat.guest = null; }
    g.state = 'leaving'; g.leaveT = 0;
    g.lx = g.x; g.ly = g.y; g.tx = 96; g.ty = 470;
    if (sad) {
      S.missed++; S.sat = clamp(S.sat - 7, 0, 100); S.combo = 0;
      SFX.sigh(); addFloat(g.x, g.y - 140, '돌아갔어요…', '#B2537E');
      toast(`${josa(g.type.name, '이', '가')} 기다리다 돌아갔어요…`, 'bad');
      updateHUD();
    }
  }

  /* ---------------- 돌발 미션 (굴러간 장난감) ---------------- */
  function pickToySpot() {
    /* 자리 소품·토스트·줌 버튼과 겹치지 않는 빈 바닥을 고른다 */
    for (let i = 0; i < 40; i++) {
      const y = Math.random() < 0.55 ? 404 + Math.random() * 60 : 880 + Math.random() * 90;
      const x = 170 + Math.random() * 500;
      if (S.seats.some((st) => Math.hypot(st.x - x, st.y - y) < 104)) continue;
      if (Math.hypot(S.rino.x - x, S.rino.y - y) < 96) continue;
      return { x: Math.round(x), y: Math.round(y) };
    }
    return { x: 320 + Math.round(Math.random() * 340), y: 432 };
  }

  function spawnToy() {
    if (S.toy) return;
    const p = pickToySpot();
    S.toy = { x: p.x, y: p.y, until: S.t + 8 };
    toast('장난감이 굴러갔어요! 코랄색 공을 눌러 주세요 🧶');
    SFX.sparkle();
  }

  /* ---------------- 돌발미션 미니게임 (츄르·낚싯대·사료) ---------------- */
  function triggerMission(kindName) {
    if (!window.Mission || S.phase !== 'playing') return false;
    const kind = kindName || (S.missions.spawned === 0 ? 'churu' : Mission.nextKind());
    const opened = Mission.start(kind, (cleared, k) => onMissionDone(cleared, k));
    if (!opened) return false;
    S.missions.spawned++;
    S.paused = true;                 /* 미니게임에 집중하는 동안 영업 잠깐 정지 */
    hidePanHint();
    try { SFX.sparkle(); } catch (e) {}
    toast('⚡ 돌발미션! 손님이 기다려요', 'good');
    document.body.classList.add('mission-open');
    return true;
  }

  function onMissionDone(cleared, kind) {
    document.body.classList.remove('mission-open');
    if (S.phase === 'playing') { S.paused = false; lastTs = performance.now(); }
    if (cleared) {
      S.missions.cleared++;
      S.sat = clamp(S.sat + 8, 0, 100);
      S.score += 60;
      S.combo += 1; S.bestCombo = Math.max(S.bestCombo, S.combo); S.lastAction = S.t;
      addFloat(S.rino.x, S.rino.y - 200, '돌발미션 성공! +60', '#C2410C');
      addHearts(S.rino.x, S.rino.y - 150, 10);
      try { SFX.bell(); } catch (e) {}
      toast('돌발미션 클리어! 만족도 +8 · 보너스 +60 🎉', 'good');
    } else {
      S.missions.failed++;
      S.sat = clamp(S.sat - 4, 0, 100);
      S.combo = 0;
      try { SFX.sigh(); } catch (e) {}
      toast('돌발미션 실패… 만족도 -4', 'bad');
    }
    S.missionT = 20 + Math.random() * 8;
    updateHUD(); renderPanels();
  }

  /* ---------------- 웨이브 ---------------- */
  function waveOf(t) { return 1 + Math.floor(t / 20); }
  function peakOf(wave) { return wave % 3 === 0; }

  function showWaveBanner() {
    const el = $('waveBanner'); if (!el) return;
    el.innerHTML = S.peak
      ? `<b>⚡ 피크타임!</b><span>WAVE ${S.wave} · 손님이 확 몰려와요 · 회전율 UP</span>`
      : `<b>🌊 WAVE ${S.wave}</b><span>${S.wave === 1 ? '고양이 손님이 오기 시작해요' : '손님이 점점 더 많이 몰려와요'}</span>`;
    el.hidden = false;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(showWaveBanner._t);
    showWaveBanner._t = setTimeout(() => { el.hidden = true; }, S.peak ? 2200 : 1700);
  }

  /* ---------------- 업데이트 ---------------- */
  function loop(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
    if (S.phase === 'playing' && !S.paused) update(dt);
    else if (S.phase === 'title') S.t += dt * 0.6;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    S.t += dt;
    S.timeLeft = Math.max(0, S.timeLeft - dt);
    if (S.timeLeft <= 0) { updateHUD(); endGame(); return; }

    /* 웨이브 */
    const w = waveOf(S.duration - S.timeLeft);
    if (w !== S.wave) {
      S.wave = w; S.peak = peakOf(w); showWaveBanner(); renderPanels();
      /* 웨이브마다 손님이 한꺼번에 몰려와요 */
      const burst = S.peak ? 3 : 2, run = S.runId;
      for (let k = 0; k < burst; k++) setTimeout(() => { if (S.phase === 'playing' && !S.paused && S.runId === run) spawn(); }, k * 260);
    }
    S.peak = peakOf(S.wave);

    /* 스폰 */
    S.nextSpawn -= dt;
    if (S.nextSpawn <= 0) {
      const p = 1 - S.timeLeft / S.duration;
      let base = 2.6 - 1.4 * p;
      if (S.peak) base *= 0.5;
      spawn();
      if ((S.peak || S.wave >= 3) && Math.random() < 0.35) spawn();   /* 몰려오는 웨이브 */
      S.nextSpawn = Math.max(0.55, base * (0.85 + Math.random() * 0.3));
    }

    /* 리노 이동 */
    const rd = dist(S.rino, { x: S.rino.tx, y: S.rino.ty });
    if (rd > 4) {
      const sp = 460 * dt;
      S.rino.x += (S.rino.tx - S.rino.x) / rd * sp;
      S.rino.y += (S.rino.ty - S.rino.y) / rd * sp;
      S.rino.walk += dt * 2.4;
    } else { S.rino.x = S.rino.tx; S.rino.y = S.rino.ty; S.rino.walk = 0; }

    /* 손님 */
    for (let i = S.guests.length - 1; i >= 0; i--) {
      const g = S.guests[i];
      if (g.state === 'queue') {
        const idx = S.queue.indexOf(g);
        if (idx >= 0) {
          const ty = QUEUE_Y[Math.min(idx, 4)];
          const tx = QUEUE_X + Math.min(idx, 3) * 10;
          g.y += (ty - g.y) * Math.min(1, dt * 6);
          g.x += (tx - g.x) * Math.min(1, dt * 6);
        }
        g.queueT = (g.queueT || 0) + dt;
        if (g.queueT > 20) { // 줄에서 너무 오래 기다림
          const qi = S.queue.indexOf(g);
          if (qi >= 0) S.queue.splice(qi, 1);
          leaveFromQueue(g);
        }
      } else if (g.state === 'walking') {
        g.walkT += dt;
        const p = Math.min(1, g.walkT / g.walkDur);
        g.x = Art.lerp(g.fromX, g.seat.x, Art.ease(p));
        g.y = Art.lerp(g.fromY, g.seat.y, Art.ease(p));
        if (p >= 1) completeSeating(g);
      } else if (g.state === 'seated') {
        g.patience -= dt;
        if (g.patience <= 0) { guestLeave(g, true); }
      } else if (g.state === 'eating') {
        g.eatT -= dt;
        if (g.eatT <= 0) guestLeave(g, false);
      } else if (g.state === 'leaving') {
        g.leaveT += dt;
        const d = Math.hypot(g.x - g.tx, g.y - g.ty);
        if (d > 6) {
          const sp = 420 * dt;
          g.x += (g.tx - g.x) / d * sp;
          g.y += (g.ty - g.y) / d * sp;
        }
        if (g.leaveT > 1.4) { S.guests.splice(i, 1); }
      }
    }

    autoPan(dt);

    /* 콤보 유지 시간 */
    if (S.combo > 0 && S.t - S.lastAction > 3.4) { S.combo = 0; updateHUD(); }

    /* 돌발 미션 — 굴러간 장난감 (보너스) */
    if (!S.toy && S.timeLeft > 12 && Math.random() < dt * 0.05) spawnToy();
    if (S.toy && S.t > S.toy.until) { S.toy = null; }

    /* 돌발미션 미니게임 — 7초 뒤 첫 등장, 이후 20~28초 간격 */
    if (window.Mission && !Mission.state().active && S.timeLeft > 14) {
      S.missionT -= dt;
      if (S.missionT <= 0) triggerMission();
    }

    /* 힌트 시간 만료 */
    if (S.hintUntil && S.t > S.hintUntil) { S.hintSeats = []; S.hintUntil = 0; }

    /* 파티클 */
    S.particles.forEach((p) => { p.life -= dt; p.y -= p.vy * dt; p.x += p.vx * dt; });
    S.particles = S.particles.filter((p) => p.life > 0);
    S.floats.forEach((f) => { f.life -= dt; f.y -= 34 * dt; });
    S.floats = S.floats.filter((f) => f.life > 0);

    /* HUD 주기 갱신 */
    S.hudT = (S.hudT || 0) + dt;
    if (S.hudT > 0.1) { S.hudT = 0; updateHUD(); }
  }

  function focusOn(x, y) { S.focus = { x, y, until: S.t + 1.3 }; }

  function autoPan(dt) {
    const f = S.focus;
    if (!f || S.t > f.until || cam.s <= fit * 1.02) return;
    const vw = cw / cam.s, vh = ch / cam.s;
    const mx = Math.min(vw * 0.22, 150), my = Math.min(vh * 0.22, 130);
    let ox = cam.ox, oy = cam.oy;
    const sx = cam.ox + f.x * cam.s, sy = cam.oy + f.y * cam.s;
    if (sx < mx) ox += (mx - sx);
    else if (sx > cw - mx) ox -= (sx - (cw - mx));
    if (sy < my) oy += (my - sy);
    else if (sy > ch - my) oy -= (sy - (ch - my));
    const k = Math.min(1, dt * 7);
    cam.user = true;
    cam.ox += (ox - cam.ox) * k;
    cam.oy += (oy - cam.oy) * k;
    clampCam(false);
  }

  function leaveFromQueue(g) {
    g.state = 'leaving'; g.leaveT = 0; g.tx = 60; g.ty = 470;
    S.missed++; S.sat = clamp(S.sat - 3, 0, 100); S.combo = 0;
    toast(`${josa(g.type.name, '이', '가')} 줄이 길어서 돌아갔어요`, 'bad');
    updateHUD();
  }

  function addHearts(x, y, n) {
    for (let i = 0; i < n; i++) S.particles.push({
      x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 28,
      vx: (Math.random() - 0.5) * 40, vy: 50 + Math.random() * 40,
      life: 0.9 + Math.random() * 0.5, col: ['#F08CB6', '#C8A2E8', '#F7C9E0', '#FBE7B2'][i % 4],
      size: 10 + Math.random() * 10
    });
  }
  function addFloat(x, y, text, col) {
    S.floats.push({ x, y, text, col: col || '#7A4FA8', life: 1.1 });
  }

  /* ---------------- 그리기 ---------------- */
  function draw() {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    // 화면 밖 여백 채우기
    const x0 = -cam.ox / cam.s, y0 = -cam.oy / cam.s;
    const x1 = (cw - cam.ox) / cam.s, y1 = (ch - cam.oy) / cam.s;
    Art.roomShell(ctx, x0, y0, x1, y1, S.t);

    ctx.save();
    ctx.translate(cam.ox, cam.oy); ctx.scale(cam.s, cam.s);
    ctx.beginPath(); ctx.rect(-40, -40, W + 80, H + 120); ctx.clip();
    Art.roomBack(ctx, W, H, S.t);

    const items = [];
    S.seats.forEach((seat) => {
      items.push({ y: seat.y, draw: () => Art.seatBase(ctx, seat, KINDS[seat.kind], S.t, isHint(seat)) });
    });
    S.guests.forEach((g) => {
      if (g.state === 'queue' && S.queue.indexOf(g) >= 3) return;   /* 줄이 길면 앞 3마리만 */
      items.push({ y: g.y, draw: () => drawGuest(g) });
    });
    if (S.toy) items.push({ y: S.toy.y, draw: () => drawToy() });
    items.push({ y: S.rino.y, draw: () => Art.drawRino(ctx, S.rino.x, S.rino.y, 1.3, S.t, { walk: S.rino.walk > 0.1 ? S.rino.walk : 0 }) });
    items.sort((a, b) => a.y - b.y).forEach((it) => it.draw());
    Art.roomFront(ctx, S.t);

    // 말풍선 (모두 위)
    S.guests.forEach((g) => {
      if (g.state === 'queue') {
        const qi = S.queue.indexOf(g);
        if (qi >= 3) return;
        if (qi <= 0) {
          Art.bubble(ctx, g.x, g.y - 150, [KINDS[g.kind].icon], { t: S.t, hot: true, label: g.type.name });
        } else if (qi === 1) {
          ctx.save(); ctx.globalAlpha = 0.92;
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#DCC5F4'; ctx.lineWidth = 2.5;
          Art.rr(ctx, g.x + 26, g.y - 152, 44, 44, 14); ctx.fill(); ctx.stroke();
          Art.icon(ctx, KINDS[g.kind].icon, g.x + 48, g.y - 130, 30);
          ctx.restore();
        }
      } else if (g.state === 'seated') {
        const food = D.FOODS.find((f) => f.id === g.orders[g.orderIdx]);
        const icons = [food ? food.icon : 'tuna'];
        const p = g.patience / g.maxPatience;
        Art.bubble(ctx, g.x, g.y - 158, icons, { t: S.t, patience: p, bad: p < 0.28, label: g.type.name, hot: g === S.focusGuest });
      }
    });

    // 파티클
    S.particles.forEach((p) => {
      ctx.save(); ctx.globalAlpha = clamp(p.life, 0, 1); ctx.fillStyle = p.col;
      Art.heartPath(ctx, p.x, p.y, p.size); ctx.fill(); ctx.restore();
    });
    S.floats.forEach((f) => {
      ctx.save(); ctx.globalAlpha = clamp(f.life, 0, 1); ctx.fillStyle = f.col;
      ctx.font = '900 30px NanumRound'; ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y); ctx.restore();
    });
    ctx.restore();

    if (S.paused && S.phase === 'playing') {
      ctx.fillStyle = 'rgba(63,44,87,.22)'; ctx.fillRect(0, 0, cw, ch);
    }
  }

  function isHint(seat) {
    if (!seat.guest && S.queue.length) {
      const g = S.queue[0];
      if (g.kind === seat.kind) return true;
    }
    return false;
  }

  function drawGuest(g) {
    let s = g.seat ? 0.95 + (g.seat.row || 0) * 0.14 : 1.35;   /* 뒷줄은 작게, 앞줄은 크게 → 깊이감 */
    if (g.state === 'queue') {
      const qi = S.queue.indexOf(g);
      s = qi > 0 ? Math.max(1.1, 1.45 - qi * 0.09) : 1.45;
    }
    if (g.state === 'queue' || g.state === 'walking') {
      Art.drawCat(ctx, g.type, g.x, g.y, s, S.t + g.bob, { still: true, shadow: true });
    } else {
      Art.drawCat(ctx, g.type, g.x, g.y, s, S.t + g.bob, { mood: g.mood === 'happy' ? 'happy' : 'idle' });
    }
  }

  function drawToy() {
    if (!S.toy) return;
    Art.drawFloorToy(ctx, S.toy.x, S.toy.y, S.t);
    // 남은 시간 링 (코랄색 — 라일락 배경에서도 확 띄게)
    const left = clamp((S.toy.until - S.t) / 8, 0, 1);
    ctx.save(); ctx.globalAlpha = 0.92; ctx.strokeStyle = '#E0482F'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(S.toy.x, S.toy.y, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
    // 위에서 콕 찍어 주는 화살표
    const bob = Math.sin(S.t * 6) * 4;
    const ay = S.toy.y - 62 + bob;
    ctx.fillStyle = '#FF6B4A'; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(S.toy.x - 14, ay - 18); ctx.lineTo(S.toy.x + 14, ay - 18); ctx.lineTo(S.toy.x, ay + 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // 라벨
    ctx.font = '900 26px NanumRound'; ctx.textAlign = 'center';
    const label = '여기! 눌러요';
    const lw = ctx.measureText(label).width + 26;
    ctx.fillStyle = 'rgba(255,255,255,.94)'; Art.rr(ctx, S.toy.x - lw / 2, ay - 56, lw, 38, 19); ctx.fill();
    ctx.strokeStyle = '#FF6B4A'; ctx.lineWidth = 3; Art.rr(ctx, S.toy.x - lw / 2, ay - 56, lw, 38, 19); ctx.stroke();
    ctx.fillStyle = '#C2410C'; ctx.fillText(label, S.toy.x, ay - 29);
    ctx.restore();
  }

  function drawTitleArt() {
    const c = $('titleArt'); if (!c) return;
    const g2 = c.getContext('2d');
    const paint = () => Art.titleArt(g2, c.width, c.height, performance.now() / 1000);
    paint();
    setInterval(() => { if (!$('titleScreen').hidden) paint(); }, 140);
  }

  /* ---------------- HUD ---------------- */
  function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }

  function updateHUD() {
    if (!$('timeText')) return;
    $('timeText').textContent = fmt(Math.ceil(S.timeLeft));
    $('timerBox').classList.toggle('warn', S.timeLeft <= 20);
    $('satText').textContent = Math.round(S.sat);
    $('satBar').style.width = S.sat + '%';
    $('satBar').classList.toggle('low', S.sat < 40);
    $('scoreText').textContent = S.score;
    $('comboText').textContent = S.combo;
    $('comboChip').classList.toggle('on', S.combo >= 2);
    $('comboChip').classList.toggle('peak', S.peak);
    $('servedText').textContent = S.served;
    $('waveText').textContent = (S.peak ? '⚡ PEAK · ' : '') + 'WAVE ' + S.wave;
    $('waveBox').classList.toggle('peak', S.peak);
    const sw = $('sideWave'); if (sw) sw.textContent = S.wave;
    const iw = $('infoWave'); if (iw) iw.textContent = S.wave;
  }

  function updateOrderBar() {
    const bar = $('orderBar'); if (!bar) return;
    if (S.queue.length) {
      const g = S.queue[0];
      bar.innerHTML = `<b>${josa(g.type.name, '이', '가')}</b> <b>${KINDS[g.kind].short}</b> 자리를 기다려요 · 줄 ${S.queue.length}명`;
    } else if (S.guests.some((g) => g.state === 'seated')) {
      bar.innerHTML = `앉은 고양이의 <b>간식 아이콘</b>을 보고 트레이를 눌러요 · 콤보 <b>${S.combo}</b>`;
    } else {
      bar.innerHTML = `손님을 자리로 안내하고, 원하는 간식을 눌러 서빙하세요`;
    }
  }

  function showCombo(n) {
    const el = $('comboPop'); if (!el) return;
    el.textContent = `COMBO ×${n}!`;
    el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(showCombo._t);
    showCombo._t = setTimeout(() => { el.hidden = true; }, 900);
  }

  function toast(msg, tone) {
    const el = $('toast'); if (!el) return;
    el.textContent = msg; el.hidden = false;
    el.classList.toggle('bad', tone === 'bad');
    el.classList.toggle('good', tone !== 'bad');
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 1900);
  }

  const CAT_EMOJI = { quiet: '😺', fish: '😸', play: '😼', attention: '😽', lazy: '😴' };

  function renderPanels() {
    const met = (id) => S.met[id] || 0;
    const waveHtml = `
      <div class="g-row"><span>지금 웨이브</span><b>${S.wave}${S.peak ? ' · ⚡피크' : ''}</b></div>
      <div class="g-row"><span>남은 시간</span><b>${fmt(Math.ceil(S.timeLeft))}</b></div>
      <div class="g-row"><span>줄 선 손님</span><b>${S.queue.length}명</b></div>
      <div class="g-row"><span>서빙</span><b>${S.served}잔</b></div>
      <div class="g-now">${S.peak ? '⚡ 피크타임! 손님이 몰려와요' : S.queue.length ? `${S.queue[0].type.name} → ${KINDS[S.queue[0].kind].short} 자리` : '다음 손님 준비 중'}</div>`;
    const bookHtml = D.CAT_TYPES.map((c) => `
      <div class="g-cat ${met(c.id) ? 'met' : ''}">
        <span class="g-emoji">${CAT_EMOJI[c.id] || '🐱'}</span>
        <span class="g-name">${c.name}</span>
        <span class="g-count">${met(c.id) ? met(c.id) + '회' : '—'}</span>
      </div>`).join('');
    const guideHtml = D.CAT_TYPES.map((c) => {
      const k = KINDS[c.seat];
      const f = D.FOODS.find((x) => x.id === c.fav[0]);
      const f2 = D.FOODS.find((x) => x.id === c.fav[1]);
      return `<div class="g-guide"><b>${c.name}</b><span>${k.short} 자리</span><span>${f.name}${f2 ? '·' + f2.name : ''}</span></div>`;
    }).join('');
    ['sideWaveBody', 'infoWaveBody'].forEach((id) => { const el = $(id); if (el) el.innerHTML = waveHtml; });
    ['sideBook', 'infoBook'].forEach((id) => { const el = $(id); if (el) el.innerHTML = bookHtml; });
    ['sideGuide', 'infoGuide'].forEach((id) => { const el = $(id); if (el) el.innerHTML = guideHtml; });
    const n = Object.keys(S.met).length;
    const cnt = $('sideBookCount'); if (cnt) cnt.textContent = `${n} / 5`;
    updateOrderBar();
  }

  /* ---------------- 입력 ---------------- */
  function bindUI() {
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('wheel', (e) => {
      if (S.phase !== 'playing') return;
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      zoomAt(e.deltaY > 0 ? 0.9 : 1.1, (e.clientX - r.left) * (cw / r.width), (e.clientY - r.top) * (ch / r.height));
    }, { passive: false });

    $('startNormal').addEventListener('click', () => { SFX.unlock(); if (window.BGM) BGM.start(); start(180); });
    $('startQuick').addEventListener('click', () => { SFX.unlock(); if (window.BGM) BGM.start(); start(60); });
    $('againBtn').addEventListener('click', restart);
    const rb = $('restartBtn'); if (rb) rb.addEventListener('click', restart);
    const grb = $('gameRestartBtn'); if (grb) grb.addEventListener('click', () => { gameModal('close', 'gameMenuModal'); restart(); });
    $('saveAllBtn').addEventListener('click', saveAll);
    $('titleHelp').addEventListener('click', () => gameModal('open', 'gameMenuModal'));
    $('menuBtn').addEventListener('click', () => gameModal('open', 'gameMenuModal'));
    $('infoBtn').addEventListener('click', () => { gameModal('open', 'infoModal'); renderPanels(); });
    document.querySelectorAll('[data-close="info"]').forEach((b) => b.addEventListener('click', () => gameModal('close', 'infoModal')));
    document.querySelectorAll('[data-close="gameMenu"]').forEach((b) => b.addEventListener('click', () => gameModal('close', 'gameMenuModal')));
    document.querySelectorAll('[data-close="card"]').forEach((b) => b.addEventListener('click', () => gameModal('close', 'cardModal')));
    const rc = $('resumeContinue'); if (rc) rc.addEventListener('click', resumeContinue);
    const rr = $('resumeRestart'); if (rr) rr.addEventListener('click', () => { hideResume(); leftPaused = false; restart(); });
    $('closeEarlyBtn').addEventListener('click', () => {
      gameModal('close', 'gameMenuModal');
      if (S.phase === 'playing') { S.paused = false; endGame(); }
    });
    /* 뒤로가기·바깥 클릭 등 다른 경로로 닫혀도 영업이 다시 흐르게 */
    document.addEventListener('lk:modal-closed', (e) => {
      const id = e.detail && e.detail.id;
      if (id === 'gameMenuModal' || id === 'infoModal') resumeAfterModal();
    });
    document.querySelectorAll('#durSeg button').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('#durSeg button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      S.nextDuration = +b.dataset.dur;
    }));
    document.querySelectorAll('.g-zoom [data-zoom]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.zoom;
      if (k === 'fit') { cam.user = false; cam.s = fit; clampCam(true); }
      else zoomAt(k === 'in' ? 1.3 : 0.77, null, null);
    }));
    // BGM / SFX
    const bgmToggle = () => { if (window.BGM) { const on = BGM.toggle(); syncSoundUI(); if (on) BGM.start(); } };
    ['bgmBtn', 'bgmBtn2', 'gmBgm'].forEach((id) => { const el = $(id); if (el) el.addEventListener('click', bgmToggle); });
    const sfxToggle = () => { SFX.toggle(); syncSoundUI(); };
    ['sfxBtn', 'sfxBtn2', 'gmSfx'].forEach((id) => { const el = $(id); if (el) el.addEventListener('click', sfxToggle); });
    if (window.BGM) BGM.onChange(syncSoundUI);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      ['cardModal', 'infoModal', 'gameMenuModal'].forEach((id) => {
        const el = $(id);
        if (el && !el.hidden) gameModal('close', id);
      });
    });
  }

  function syncSoundUI() {
    const bgmOn = window.BGM ? BGM.isOn() : true;
    const sfxOn = SFX.enabled;
    const set = (id, on, onTxt, offTxt) => {
      const el = $(id); if (!el) return;
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (onTxt) el.textContent = on ? onTxt : offTxt;
    };
    set('bgmBtn', bgmOn, '🎵 BGM 켜짐', '🔇 BGM 꺼짐');
    set('bgmBtn2', bgmOn, '🎵', '🔇');
    set('gmBgm', bgmOn, '🎵 켜짐', '🔇 꺼짐');
    set('sfxBtn', sfxOn, '🔊 효과음 켜짐', '🔇 효과음 꺼짐');
    set('sfxBtn2', sfxOn, '🔊', '🔇');
    set('gmSfx', sfxOn, '🔊 켜짐', '🔇 꺼짐');
  }

  function onDown(e) {
    if (S.phase !== 'playing') return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s };
      dragMoved = 99;
    } else {
      dragMoved = 0;
    }
  }

  function onMove(e) {
    if (S.phase !== 'playing') return;
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = cv.getBoundingClientRect();
      const cx = ((a.x + b.x) / 2 - r.left) * (cw / r.width), cy = ((a.y + b.y) / 2 - r.top) * (ch / r.height);
      const target = clamp(pinch.s * (d / pinch.d), fit * 0.999, fit * 5);
      zoomAt(target / cam.s, cx, cy);
      return;
    }
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (dragMoved > 8) {
      const r = cv.getBoundingClientRect();
      cam.ox += dx * (cw / r.width);
      cam.oy += dy * (ch / r.height);
      cam.user = true;
      clampCam(false);
      hidePanHint();
    }
  }

  function onUp(e) {
    const had = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (!had || S.phase !== 'playing') return;
    if (dragMoved <= 10) tap(toWorld(e.clientX, e.clientY));
    dragMoved = 0;
  }

  function hidePanHint() {
    const el = $('panHint'); if (el && !el.hidden) el.hidden = true;
    try { localStorage.setItem('lk1025.panned', '1'); } catch (err) {}
  }

  function tap(p) {
    if (S.paused) return;
    /* 1) 굴러간 장난감 */
    if (S.toy && dist(p, S.toy) < 80) {
      S.score += 8; S.sat = clamp(S.sat + 1.5, 0, 100);
      addFloat(S.toy.x, S.toy.y - 60, '+8', '#7A4FA8');
      addHearts(S.toy.x, S.toy.y - 40, 5);
      SFX.sparkle(); toast('장난감을 주웠어요! 고양이가 좋아해요 🧶', 'good');
      S.toy = null; updateHUD();
      return;
    }
    /* 2) 앉은 고양이 선택 */
    const seated = S.guests.find((g) => g.state === 'seated' && Math.abs(p.x - g.x) < 78 && p.y > g.y - 190 && p.y < g.y + 40);
    if (seated) {
      S.focusGuest = seated;
      focusOn(seated.x, seated.y - 90);
      const f = D.FOODS.find((x) => x.id === seated.orders[seated.orderIdx]);
      [].forEach.call(document.querySelectorAll('.g-serve-btn'), (b) => b.classList.toggle('want', b.dataset.food === (f ? f.id : '')));
      toast(`${seated.type.name} → ${f ? f.name : ''}`, 'good');
      SFX.tick();
      setTimeout(() => { [].forEach.call(document.querySelectorAll('.g-serve-btn'), (b) => b.classList.remove('want')); }, 1600);
      return;
    }
    /* 3) 자리 선택 */
    const free = S.seats.filter((s) => !s.guest && dist(p, { x: s.x, y: s.y + 6 }) < 74);
    if (free.length) {
      free.sort((a, b) => dist(p, a) - dist(p, b));
      seatGuest(free[0]);
      return;
    }
    /* 4) 줄 선 손님 선택 → 자리 힌트 */
    const queued = S.guests.find((g) => g.state === 'queue' && dist(p, g) < 78);
    if (queued) {
      S.hintSeats = S.seats.filter((s) => !s.guest && s.kind === queued.kind).map((s) => s.id);
      S.hintUntil = S.t + 2.6;
      toast(`${josa(queued.type.name, '은', '는')} ${josa(KINDS[queued.kind].name, '을', '를')} 원해요`, 'good');
      SFX.tick();
      return;
    }
  }

  /* ---------------- 이어서 하기 / 처음부터 다시 시작 ---------------- */
  function showResume() {
    const box = $('resumeBox'); if (!box) return;
    S.paused = true;
    const seated = S.guests.filter((g) => g.state === 'seated').length;
    const st = $('resumeStats');
    if (st) st.innerHTML = `
      <div class="g-row"><span>남은 시간</span><b>${fmt(Math.ceil(S.timeLeft))}</b></div>
      <div class="g-row"><span>점수 · 만족도</span><b>${S.score} · ${Math.round(S.sat)}%</b></div>
      <div class="g-row"><span>웨이브</span><b>${S.wave}${S.peak ? ' · ⚡피크' : ''}</b></div>
      <div class="g-row"><span>서빙 · 콤보</span><b>${S.served}잔 · ${S.combo}</b></div>
      <div class="g-row"><span>고양이 손님</span><b>줄 ${S.queue.length}명 · 앉은 ${seated}마리</b></div>`;
    box.hidden = false;
    box.classList.remove('is-out'); void box.offsetWidth; box.classList.add('is-on');
    updateHUD(); renderPanels();
    try { draw(); } catch (e) {}
    setTimeout(() => { const b = $('resumeContinue'); if (b) b.focus({ preventScroll: true }); }, 80);
  }

  function hideResume() {
    const box = $('resumeBox'); if (!box || box.hidden) return;
    box.hidden = true; box.classList.remove('is-on', 'is-out');
  }

  function resumeContinue() {
    hideResume();
    leftPaused = false;
    if (S.phase !== 'playing') return;
    S.paused = false; lastTs = performance.now();
    resumeLoop();
    updateHUD(); updateOrderBar(); renderPanels();
    toast('멈췄던 영업을 이어서 할게요! 🐱', 'good');
  }

  /* 게임 화면을 벗어날 때(🏠·뒤로가기·다른 메뉴) — 판은 그대로 두고 잠시 멈춘다.
     돌아오면 ‘이어서 하기 / 처음부터 다시 시작’을 고를 수 있다. */
  function leave() {
    if (S.phase === 'playing') {
      S.paused = true;
      leftPaused = true;
      S.missionT = Math.max(S.missionT, 8);
      if (window.Mission && Mission.state().active) Mission.abort();
    }
    document.body.classList.remove('mission-open');
    pointers.clear(); pinch = null; dragMoved = 0;
    hideResume();
    stopLoop();
  }

  /* ---------------- 외부 인터페이스 ---------------- */
  function enter() {
    resumeLoop();
    if (S.phase === 'title') {
      $('titleScreen').hidden = false; $('gameScreen').hidden = true; $('resultScreen').hidden = true;
    } else if (S.phase === 'result' || S.phase === 'closing') {
      /* 결과 화면은 그대로 두고 돌아온다 (카드 저장을 이어서 할 수 있게) */
      $('titleScreen').hidden = true; $('gameScreen').hidden = true; $('resultScreen').hidden = false;
    } else {
      /* 진행 중이던 판 — 멈춰 둔 화면 그대로 보여 주고 선택지를 띄운다 */
      $('titleScreen').hidden = true; $('resultScreen').hidden = true; $('gameScreen').hidden = false;
      $('gameScreen').classList.add('live');
      if (leftPaused) showResume();
    }
    setTimeout(() => { resize(); }, 60);
    setTimeout(() => { resize(); }, 260);
  }

  const api = {
    init, enter, leave, start, endGame, saveCard, saveAll, resize, resumeContinue,
    get state() {
      return {
        phase: S.phase, timeLeft: S.timeLeft, sat: Math.round(S.sat), score: S.score,
        combo: S.combo, bestCombo: S.bestCombo, served: S.served, missed: S.missed,
        met: { ...S.met }, queue: S.queue.length, wave: S.wave, peak: S.peak,
        guests: S.guests.map((g) => ({ id: g.id, type: g.type.id, kind: g.kind, state: g.state, seat: g.seat ? g.seat.id : null, order: g.orders[g.orderIdx], x: Math.round(g.x), y: Math.round(g.y) })),
        seats: S.seats.map((s) => ({ id: s.id, kind: s.kind, guest: s.guest ? s.guest.id : null })),
        cam: { s: cam.s, ox: cam.ox, oy: cam.oy, fit },
        paused: S.paused, missions: { ...S.missions }, missionT: Math.round(S.missionT * 10) / 10,
        leftPaused, resumeOpen: !!($('resumeBox') && !$('resumeBox').hidden)
      };
    },
    seatPoint: (id) => { const s = S.seats.find((x) => x.id === id); return s ? { x: s.x, y: s.y + 6 } : null; },
    toClient: (x, y) => {
      const r = cv.getBoundingClientRect();
      return { x: r.left + (cam.ox + x * cam.s) / cw * r.width, y: r.top + (cam.oy + y * cam.s) / ch * r.height };
    },
    tapWorld: (x, y) => tap({ x, y }),
    serve: (id) => serve(id),
    seat: (id) => { const s = S.seats.find((x) => x.id === id); if (s) seatGuest(s); },
    spawn: () => spawn(),
    setPeak: (v) => { S.peak = !!v; },
    forceWave: (n) => { S.wave = n; S.peak = peakOf(n); showWaveBanner(); renderPanels(); },
    cam: (s, ox, oy) => { cam.user = true; cam.s = s; cam.ox = ox; cam.oy = oy; clampCam(false); },
    cardInfo: () => S.cards.map((c) => ({ key: c.key, label: c.label, len: c.dataUrl.length })),
    mission: () => (window.Mission ? Mission.state() : null),
    missionStart: (kind) => triggerMission(kind),
    missionStats: () => ({ ...S.missions, nextIn: Math.round(S.missionT * 10) / 10 }),
    missionAbort: () => {
      if (window.Mission && Mission.state().active) { Mission.abort(); document.body.classList.remove('mission-open'); }
      if (S.phase === 'playing') { S.paused = false; lastTs = performance.now(); S.missionT = 14 + Math.random() * 6; }
      return true;
    },
    toy: () => (S.toy ? { x: Math.round(S.toy.x), y: Math.round(S.toy.y), left: Math.round((S.toy.until - S.t) * 10) / 10 } : null),
    spawnToy: () => { spawnToy(); return true; },
    lastStats: null
  };
  window.CAFE = api;
  /* 앱 셸(app.js)이 화면을 옮길 때 게임에 알려 줄 수 있도록 별칭도 등록 */
  window.LK = window.LK || {};
  window.LK.Game = api;

  document.addEventListener('DOMContentLoaded', init);
  return api;
})();
