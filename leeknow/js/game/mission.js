/* 리노의 고양이 카페 1025 — 돌발미션 미니게임
   영업 도중 확 끼어드는 짧은 터치 미니게임 3종
   1) 츄르 뜯기   2) 낚싯대 방울 쳐서 달래기   3) 엎질러진 사료 치우기
   성공하면 게임 쪽에서 만족도·보너스 점수를 준다 (game.js). */
window.Mission = (function () {
  const $ = (id) => document.getElementById(id);

  const DEFS = {
    churu: {
      title: '츄르가 안 뜯려요!',
      desc: '츄르 봉지를 콕콕 눌러서 뜯어 주세요',
      tip: '6번 콕! → 만족도 +8 · 보너스 +60',
      limit: 8.0, need: 6
    },
    lure: {
      title: '고양이가 심심해요!',
      desc: '흔들리는 방울을 톡톡 쳐서 달래 주세요',
      tip: '방울 3번 → 만족도 +8 · 보너스 +60',
      limit: 8.0, need: 3
    },
    feed: {
      title: '사료가 엎질러졌어요!',
      desc: '바닥에 흩어진 사료를 하나씩 눌러 치워 주세요',
      tip: '사료 8개 → 만족도 +8 · 보너스 +60',
      limit: 9.0, need: 8
    }
  };
  const ORDER = ['churu', 'lure', 'feed'];

  let box = null, card = null, stage = null, titleEl = null, descEl = null, timeEl = null, barEl = null, tipEl = null;
  let active = false, kind = '', need = 0, hits = 0, done = false, deadline = 0, timer = 0, onDone = null, limit = 0;
  let lureTimer = 0, lastOrder = '', pausedAt = 0, lurePlace = null;

  function cache() {
    if (box) return true;
    box = $('missionBox');
    if (!box) return false;
    card = box.querySelector('.g-mission-card');
    stage = $('missionStage');
    titleEl = $('missionTitle');
    descEl = $('missionDesc');
    timeEl = $('missionTime');
    barEl = $('missionBar');
    tipEl = $('missionTip');
    return true;
  }

  /* ── 타이머 ─────────────────────────────────────────── */
  function tick() {
    if (!active || done) return;
    const left = Math.max(0, (deadline - performance.now()) / 1000);
    if (timeEl) timeEl.textContent = left.toFixed(1);
    if (barEl) barEl.style.width = Math.max(0, Math.min(100, left / limit * 100)) + '%';
    if (left <= 0) finish(false);
  }

  /* ── 미니게임 그리기 ────────────────────────────────── */
  function build(kindName, def) {
    stage.innerHTML = '';
    stage.classList.remove('is-locked');
    hits = 0;
    if (kindName === 'churu') {
      stage.innerHTML = `
        <button type="button" class="ms-churu" data-testid="mission-churu" aria-label="츄르 봉지 뜯기">
          <span class="ms-churu-cap"></span>
          <span class="ms-churu-tube"><i></i><i></i><i></i></span>
          <span class="ms-churu-tap" aria-hidden="true">콕!</span>
        </button>
        <p class="ms-help">점선 위쪽을 <b>콕콕</b> 눌러 뜯어요</p>`;
      const btn = stage.querySelector('.ms-churu');
      btn.addEventListener('click', () => {
        if (!active || done) return;
        hits += 1;
        btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
        if (hits >= need) { finish(true); return; }
        updateProgressBar();
        try { SFX && SFX.tick && SFX.tick(); } catch (e) {}
      });
    } else if (kindName === 'lure') {
      stage.innerHTML = `
        <div class="ms-cat" aria-hidden="true">😾</div>
        <svg class="ms-rod" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line class="ms-rod-line" x1="97" y1="3" x2="50" y2="50" />
          <circle class="ms-rod-tip" cx="97" cy="3" r="1.6" />
        </svg>
        <button type="button" class="ms-lure" data-testid="mission-lure" aria-label="흔들리는 방울 치기"><span></span></button>
        <p class="ms-help">흔들리는 <b>방울</b>을 3번 톡톡!</p>`;
      const lure = stage.querySelector('.ms-lure');
      const rodLine = stage.querySelector('.ms-rod-line');
      const place = () => {
        const x = 16 + Math.random() * 66;
        const y = 14 + Math.random() * 50;
        lure.style.left = x + '%';
        lure.style.top = y + '%';
        lure.style.transform = 'translate(-50%,-50%) scale(' + (1 - hits * 0.08) + ')';
        if (rodLine) { rodLine.setAttribute('x2', String(x)); rodLine.setAttribute('y2', String(y)); }
      };
      place();
      lurePlace = place;
      lureTimer = setInterval(() => { if (active && !done) place(); }, 620);
      lure.addEventListener('click', (e) => {
        e.preventDefault();
        if (!active || done) return;
        hits += 1;
        lure.classList.remove('hit'); void lure.offsetWidth; lure.classList.add('hit');
        if (hits >= need) { finish(true); return; }
        place();
        updateProgressBar();
        try { SFX && SFX.tick && SFX.tick(); } catch (err) {}
      });
    } else {
      const spots = [[16, 24], [34, 58], [56, 18], [74, 54], [24, 74], [48, 10], [66, 76], [87, 32]];
      stage.innerHTML = spots.map((p, i) => `<button type="button" class="ms-kibble" data-testid="mission-kibble" data-i="${i}"
            style="left:${p[0]}%;top:${p[1]}%" aria-label="사료 ${i + 1} 치우기"><span></span></button>`).join('');
      stage.querySelectorAll('.ms-kibble').forEach((b) => {
        b.addEventListener('click', () => {
          if (!active || done || b.classList.contains('gone')) return;
          hits += 1;
          b.classList.add('gone');
          b.disabled = true;
          try { SFX && SFX.tick && SFX.tick(); } catch (e) {}
          if (hits >= need) { finish(true); return; }
          updateProgressBar();
        });
      });
    }
  }

  function updateProgressBar() {
    if (barEl && !done) {
      /* 진행도는 남은 시간 위에 겹쳐 보여 주지 않고, 히트 수를 시간 바 아래 캡션으로 전달 */
      if (tipEl) tipEl.textContent = `${hits} / ${need} · 성공하면 만족도 +8 · 보너스 +60`;
    }
  }

  /* ── 시작 / 종료 ────────────────────────────────────── */
  function start(kindName, cb) {
    if (!cache() || active) return false;
    if (ORDER.indexOf(kindName) < 0) kindName = ORDER[0];
    const def = DEFS[kindName];
    active = true; done = false; pausedAt = 0; lurePlace = null;
    kind = kindName; need = def.need; limit = def.limit; hits = 0;
    onDone = cb || null;
    lastOrder = kindName;
    titleEl.textContent = def.title;
    descEl.textContent = def.desc;
    tipEl.textContent = `0 / ${need} · 성공하면 만족도 +8 · 보너스 +60`;
    timeEl.textContent = def.limit.toFixed(1);
    barEl.style.width = '100%';
    box.hidden = false;
    box.classList.remove('is-out');
    void box.offsetWidth;
    box.classList.add('is-on');
    build(kindName, def);
    deadline = performance.now() + def.limit * 1000;
    clearInterval(timer);
    timer = setInterval(tick, 80);
    tick();
    return true;
  }

  function finish(ok) {
    if (!active || done) return;
    done = true;
    clearInterval(timer);
    clearInterval(lureTimer);
    if (stage) stage.classList.add('is-locked');
    if (tipEl) tipEl.textContent = ok ? '성공! 만족도 +8 · 보너스 +60' : '아쉬워요… 다음 돌발미션에서 만회해요';
    const r = document.createElement('div');
    r.className = 'ms-result ' + (ok ? 'ok' : 'no');
    r.setAttribute('data-testid', 'mission-result');
    r.innerHTML = `<b>${ok ? '✅ 클리어!' : '⏰ 실패…'}</b><span>${ok ? '만족도 +8 · 보너스 +60' : '만족도 -4 · 콤보 리셋'}</span>`;
    card.appendChild(r);
    try { ok ? (SFX && SFX.bell && SFX.bell()) : (SFX && SFX.sigh && SFX.sigh()); } catch (e) {}
    const cb = onDone;
    const k = kind;
    setTimeout(() => {
      hide();
      if (cb) cb(ok, k);
    }, 950);
  }

  function hide() {
    clearInterval(timer);
    clearInterval(lureTimer);
    if (!box) return;
    const r = card.querySelector('.ms-result');
    if (r) r.remove();
    box.classList.remove('is-on');
    box.classList.add('is-out');
    setTimeout(() => {
      if (!active) return;
      box.hidden = true;
      box.classList.remove('is-out');
      if (stage) stage.innerHTML = '';
      active = false; done = false; onDone = null; kind = '';
    }, 220);
  }

  /* 화면을 떠날 때: 보상 없이 조용히 닫기 */
  function abort() {
    if (!active) return;
    clearInterval(timer);
    clearInterval(lureTimer);
    active = false; done = false; onDone = null; kind = ''; pausedAt = 0; lurePlace = null;
    if (stage) { stage.innerHTML = ''; stage.classList.remove('is-locked'); }
    if (card) { const r = card.querySelector('.ms-result'); if (r) r.remove(); }
    if (box) { box.hidden = true; box.classList.remove('is-on', 'is-out'); }
  }

  /* 설정·수첩 모달을 여는 동안 미션 타이머도 멈춘다 */
  function pause() {
    if (!active || done || pausedAt) return;
    pausedAt = performance.now();
    clearInterval(timer);
    clearInterval(lureTimer);
  }
  function resume() {
    if (!active || done || !pausedAt) return;
    const gap = performance.now() - pausedAt;
    deadline += gap;
    pausedAt = 0;
    timer = setInterval(tick, 80);
    if (kind === 'lure' && lurePlace) lureTimer = setInterval(() => { if (active && !done) lurePlace(); }, 620);
    tick();
  }

  function state() {
    const now = pausedAt || performance.now();
    const left = active ? Math.max(0, (deadline - now) / 1000) : 0;
    return { active, kind, hits, need, left: +left.toFixed(1), done, paused: !!pausedAt, last: lastOrder };
  }

  /* 테스트/관리용: 특정 미션을 바로 열기 */
  function force(kindName, cb) {
    if (active) hide();
    active = false;
    return start(kindName, cb);
  }

  function nextKind() {
    /* 최근 것과 다른 종류로 */
    const pool = ORDER.filter((k) => k !== lastOrder);
    return pool[Math.floor(Math.random() * pool.length)] || ORDER[0];
  }

  return { start, force, abort, pause, resume, state, nextKind, kinds: ORDER, DEFS };
})();
