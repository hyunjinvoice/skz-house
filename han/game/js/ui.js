/* UI — 화면 · 좌표계 · 하단 대화창 · 도구(손전등/돋보기/수첩) · 가방 */
(function () {
  'use strict';
  const HD = (window.HD = window.HD || {});
  const U = HD.util;
  const el = U.el;
  const $ = (id) => document.getElementById(id);

  const ui = {
    stage: null,          // 플레이 영역 (대화창을 뺀 무대)
    sceneLayer: null,
    screens: {},
    mode: 'tall',
    vb: { w: 1000, h: 1750 },
    coordsEls: [],
    worldItems: [],
    dialogueQueue: [],
    dialogueBusy: false,
    current: 'title',
    torch: false,
    zoom: false,
    idleHandler: null,
    toastTimer: null,
    hintTimer: null,
  };

  ui.VB = { tall: { w: 1000, h: 1750 }, wide: { w: 1500, h: 1000 } };

  /* ---------- 좌표계 ---------- */
  ui.setMode = function (mode) {
    ui.mode = mode;
    ui.vb = ui.VB[mode];
    document.body.classList.toggle('is-pc', mode === 'wide');
    document.body.classList.toggle('is-mobile', mode !== 'wide');
    ui.updateCoords();
  };

  function stageRect() {
    return ui.stage.getBoundingClientRect();
  }

  ui.updateCoords = function () {
    if (!ui.stage) return;
    const r = stageRect();
    const vb = ui.vb;
    const scale = Math.max(r.width / vb.w, r.height / vb.h) || 1;
    const ox = (r.width - vb.w * scale) / 2;
    const oy = (r.height - vb.h * scale) / 2;
    ui._tf = { scale, ox, oy };
    ui.coordsEls.forEach((c) => {
      if (!c.isConnected) return;
      c.style.width = vb.w + 'px';
      c.style.height = vb.h + 'px';
      c.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
    });
    ui.worldItems.forEach((it) => {
      if (!it.el.isConnected) return;
      const p = ui.project(it.x, it.y);
      it.el.style.left = p.x + 'px';
      it.el.style.top = p.y + 'px';
    });
  };

  ui.project = function (x, y) {
    const tf = ui._tf || { scale: 1, ox: 0, oy: 0 };
    return { x: tf.ox + x * tf.scale, y: tf.oy + y * tf.scale, scale: tf.scale };
  };

  ui.anchor = function (elm, x, y, parent) {
    elm.classList.add('world-ui');
    elm.style.left = '0px';
    elm.style.top = '0px';
    (parent || ui.stage).appendChild(elm);
    ui.worldItems.push({ el: elm, x, y });
    const p = ui.project(x, y);
    elm.style.left = p.x + 'px';
    elm.style.top = p.y + 'px';
    return elm;
  };

  ui.clearAnchors = function () {
    ui.worldItems.forEach((it) => it.el.remove());
    ui.worldItems = [];
  };

  ui.coords = function (screenEl) {
    let c = screenEl.querySelector(':scope > .coords');
    if (!c) {
      c = el('div', { class: 'coords' });
      screenEl.appendChild(c);
      ui.coordsEls.push(c);
      ui.updateCoords();
    }
    return c;
  };

  /* ---------- 장면 ---------- */
  ui.setScene = function (name) {
    const wide = ui.mode === 'wide';
    ui.sceneLayer.innerHTML = HD.art.scene(name, wide);
  };

  /* ---------- 화면 전환 ---------- */
  ui.showScreen = function (name) {
    Object.keys(ui.screens).forEach((k) => {
      ui.screens[k].classList.toggle('active', k === name);
      ui.screens[k].setAttribute('aria-hidden', k === name ? 'false' : 'true');
    });
    ui.current = name;
    document.body.dataset.screen = name;
    ui.updateCoords();
  };

  ui.setHud = function (opts) {
    const hud = $('hud');
    if (!hud) return;
    const show = !!opts.show;
    hud.hidden = !show;
    if (!show) return;
    if (opts.zone) $('hudZoneName').textContent = opts.zone;
    hud.classList.toggle('no-title', !!opts.noTitle);
    $('btnBack').hidden = !opts.back;
    $('btnSound').setAttribute('aria-pressed', String(!HD.audio.isMuted()));
  };

  /* ---------- 토스트 / 힌트 ---------- */
  ui.toast = function (msg, ms) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    t.style.animation = 'none';
    void t.offsetWidth;
    t.style.animation = '';
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => { t.hidden = true; }, ms || 2200);
  };

  ui.hint = function (msg, ms) {
    const h = $('hintBubble');
    h.innerHTML = msg;
    h.hidden = false;
    clearTimeout(ui.hintTimer);
    if (ms !== 0) ui.hintTimer = setTimeout(() => { h.hidden = true; }, ms || 5600);
  };
  ui.hideHint = function () {
    $('hintBubble').hidden = true;
    clearTimeout(ui.hintTimer);
  };

  /* ---------- 대화 (하단 도킹) ---------- */
  const PORTRAITS = {
    richard: { name: '리차드', color: '#8FE0BE', tag: '정글 길잡이 도마뱀' },
    momshil: { name: '몽실', color: '#A8E6CF', tag: '수줍은 물뱀' },
    ggomul: { name: '꼬물', color: '#57B893', tag: '벽화 지킴이 도마뱀' },
    munui: { name: '무늬', color: '#FFB99A', tag: '꿈의 카멜레온' },
    han: { name: '한', color: '#FFE1CE', tag: '' },
    narr: { name: '', color: '#FFE1CE', tag: '' },
    guide: { name: '안내', color: '#FFD9C4', tag: '' },
  };

  ui.portraitSVG = function (kind) {
    const p = PORTRAITS[kind] || PORTRAITS.narr;
    const c = p.color;
    if (kind === 'han') {
      return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#FFE1CE"/><image href="assets/skzoo/hanquokka.png" x="7" y="7" width="86" height="86" preserveAspectRatio="xMidYMid meet"/></svg>`;
    }
    if (kind === 'narr' || kind === 'guide') {
      return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#FFE1CE"/><path d="M50 22 C55 42 60 47 78 50 C60 53 55 58 50 78 C45 58 40 53 22 50 C40 47 45 42 50 22Z" fill="#E0652F"/></svg>`;
    }
    if (kind === 'momshil') {
      return `<svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="50" fill="#DFF7EC"/>
        <path d="M14 66 C30 44 56 72 74 52 C82 44 86 48 88 52" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <ellipse cx="72" cy="52" rx="16" ry="13" fill="${c}"/>
        <circle cx="76" cy="48" r="2.6" fill="#3A2A22"/><circle cx="66" cy="49" r="2.2" fill="#3A2A22"/>
        <path d="M82 58 q6 2 8 -3" stroke="#E0652F" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill="#DFF7EC"/>
      <path d="M28 44 C28 30 40 20 52 20 C66 20 76 30 76 44 C76 58 66 70 52 70 C38 70 28 58 28 44Z" fill="${c}"/>
      <path d="M76 62 C88 58 94 64 92 72 C90 80 78 80 74 74" fill="${c}"/>
      <circle cx="44" cy="40" r="4.2" fill="#3A2A22"/><circle cx="62" cy="40" r="4.2" fill="#3A2A22"/>
      <path d="M46 54 q6 6 14 0" stroke="#3A2A22" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M40 26 q6 -12 16 -6 q-8 2 -12 8" fill="#57B893"/>
      <circle cx="34" cy="52" r="4" fill="#FFB99A" opacity=".75"/><circle cx="72" cy="52" r="4" fill="#FFB99A" opacity=".75"/>
    </svg>`;
  };

  ui.dockSet = function (kind, text, name) {
    const info = PORTRAITS[kind] || PORTRAITS.guide;
    $('dlgPortrait').innerHTML = ui.portraitSVG(kind);
    $('dlgName').textContent = name || info.name || '정글 안내';
    $('dlgText').textContent = text;
    $('dlgDock').classList.remove('idle');
    $('dlgDock').classList.add('talking');
    const dock = $('dlgDock');
    dock.style.animation = 'none';
    void dock.offsetWidth;
    dock.style.animation = '';
  };

  ui.say = function (lines, opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      const arr = (Array.isArray(lines) ? lines : [lines]).map((l) => (typeof l === 'string' ? { who: opts.who || 'richard', text: l } : l));
      ui.dialogueQueue.push({ lines: arr, resolve, opts });
      if (!ui.dialogueBusy) ui._nextDialogue();
    });
  };

  ui._nextDialogue = function () {
    if (!ui.dialogueQueue.length) {
      ui.dialogueBusy = false;
      $('dlgDock').classList.remove('talking');
      $('dlgNext').hidden = true;
      $('dlgCount').textContent = '';
      ui.showIdle();
      return;
    }
    ui.dialogueBusy = true;
    const job = ui.dialogueQueue[0];
    let i = 0;
    const showLine = () => {
      const line = job.lines[i];
      ui.dockSet(line.who, line.text, line.name);
      $('dlgNext').hidden = false;
      $('dlgCount').textContent = job.lines.length > 1 ? `${i + 1} / ${job.lines.length}` : '';
      $('dlgNext').textContent = i === job.lines.length - 1 ? '✓' : '›';
      $('dlgNext').setAttribute('aria-label', i === job.lines.length - 1 ? '대화 닫기' : '다음 대사');
      HD.audio.play('hover');
    };
    const advance = () => {
      i++;
      if (i < job.lines.length) showLine();
      else {
        $('dlgDock').onclick = null;
        $('dlgNext').onclick = null;
        ui.dialogueQueue.shift();
        if (job.opts && job.opts.onEnd) job.opts.onEnd();
        job.resolve();
        ui._nextDialogue();
      }
    };
    $('dlgDock').onclick = advance;
    $('dlgNext').onclick = (e) => { e.stopPropagation(); advance(); };
    showLine();
  };

  ui.afterDialogue = function () {
    if (!ui.dialogueBusy && !ui.dialogueQueue.length) return Promise.resolve();
    return new Promise((res) => {
      const chk = () => {
        if (!ui.dialogueBusy && ui.dialogueQueue.length === 0) res();
        else setTimeout(chk, 160);
      };
      chk();
    });
  };

  /* 대화가 없을 때: 리차드의 기본 안내로 돌아감 (누르면 힌트) */
  ui.idleText = '길을 잃으면 나를 눌러. 내가 아는 만큼은 알려 줄게.';
  ui.idle = function (text) {
    ui.idleText = text || '길을 잃으면 나를 눌러. 내가 아는 만큼은 알려 줄게.';
    ui.showIdle();
  };

  ui.showIdle = function () {
    if (ui.dialogueBusy || ui.dialogueQueue.length) return;
    $('dlgDock').classList.add('idle');
    $('dlgDock').classList.remove('talking');
    $('dlgPortrait').innerHTML = ui.portraitSVG('richard');
    $('dlgName').textContent = '리차드';
    $('dlgText').textContent = ui.idleText;
    $('dlgNext').hidden = true;
    $('dlgCount').textContent = '';
    $('dlgToggle').textContent = $('dlgDock').classList.contains('collapsed') ? '대화 펼치기' : '대화 접기';
  };

  ui.bindDock = function () {
    $('dlgToggle').addEventListener('click', (e) => {
      e.stopPropagation();
      const dock = $('dlgDock');
      const collapsed = dock.classList.toggle('collapsed');
      $('dlgToggle').textContent = collapsed ? '대화 펼치기' : '대화 접기';
      HD.audio.play('tap');
      ui.updateCoords();
    });
    $('dlgDock').addEventListener('click', () => {
      if (ui.dialogueBusy) return;
      if (ui.idleHandler) ui.idleHandler();
    });
  };

  /* ---------- 파티클 ---------- */
  ui.burst = function (x, y, n) {
    const layer = $('burstLayer');
    if (!layer) return;
    for (let i = 0; i < (n || 14); i++) {
      const s = el('div', { class: 'spark-fly' });
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      const a = Math.random() * Math.PI * 2;
      const d = 30 + Math.random() * 80;
      s.style.setProperty('--sx', Math.cos(a) * d + 'px');
      s.style.setProperty('--sy', Math.sin(a) * d + 'px');
      layer.appendChild(s);
      setTimeout(() => s.remove(), 880);
    }
  };

  ui.confetti = function (n, origin) {
    const layer = $('burstLayer');
    if (!layer) return;
    const w = ui.stage.clientWidth;
    const h = ui.stage.clientHeight;
    const cols = ['#FF8A5B', '#FFA76D', '#FFD9C4', '#F6C87A', '#6FD3AE', '#FFF6EE', '#E0652F'];
    for (let i = 0; i < (n || 40); i++) {
      const c = el('div', { class: 'confetti' });
      const x = origin ? origin.x : Math.random() * w;
      const y = origin ? origin.y : -20 - Math.random() * 60;
      c.style.left = x + 'px';
      c.style.top = y + 'px';
      c.style.background = cols[Math.floor(Math.random() * cols.length)];
      c.style.setProperty('--dx', (Math.random() - 0.5) * 220 + 'px');
      c.style.setProperty('--dy', h * (0.5 + Math.random() * 0.6) + 'px');
      c.style.setProperty('--rot', Math.random() * 900 - 450 + 'deg');
      c.style.setProperty('--dur', 1.8 + Math.random() * 1.6 + 's');
      c.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
      layer.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  };

  ui.fireflies = function (n) {
    const box = $('fireflies');
    if (!box) return;
    box.innerHTML = '';
    for (let i = 0; i < (n || 12); i++) {
      const f = el('div', { class: 'ffly' });
      f.style.left = Math.random() * 100 + '%';
      f.style.top = 15 + Math.random() * 75 + '%';
      f.style.setProperty('--d', 6 + Math.random() * 7 + 's');
      f.style.animationDelay = Math.random() * 4 + 's';
      box.appendChild(f);
    }
  };

  /* ---------- 시트 ---------- */
  ui._sheetOpts = null;
  ui.sheet = function (html, opts) {
    opts = opts || {};
    ui._sheetOpts = opts;
    $('sheetBody').innerHTML = html;
    $('overlay').hidden = false;
    $('sheetBody').scrollTop = 0;
    if (opts.onOpen) opts.onOpen($('sheetBody'));
    return $('sheetBody');
  };
  ui.closeSheet = function (o) {
    const opts = ui._sheetOpts || {};
    ui._sheetOpts = null;
    $('overlay').hidden = true;
    if (o && o.silent) return;
    if (typeof opts.onClose === 'function') {
      try { opts.onClose(); } catch (e) { console.warn('sheet onClose', e); }
    }
  };

  /* 대화를 즉시 비움 — 진행이 대화 클릭에 막히지 않게 */
  ui.clearDialogue = function () { return ui.flushDialogue(); };
  ui.flushDialogue = function () {
    ui.dialogueQueue = [];
    ui.dialogueBusy = false;
    const dock = $('dlgDock');
    if (dock) dock.onclick = null;
    if ($('dlgNext')) { $('dlgNext').onclick = null; $('dlgNext').hidden = true; }
    if ($('dlgCount')) $('dlgCount').textContent = '';
    if (dock) dock.classList.remove('talking');
    ui.showIdle();
  };

  /* ---------- 도구 ---------- */
  ui.setTorch = function (on) {
    ui.torch = !!on;
    ui.stage.classList.toggle('torch-on', ui.torch);
    document.querySelectorAll('[data-tool="torch"]').forEach((b) => b.setAttribute('aria-pressed', String(ui.torch)));
    const t = $('toolTorch');
    if (t) t.textContent = ui.torch ? '🔦 손전등 끄기' : '🔦 손전등 켜기';
  };

  ui.setZoom = function (on) {
    ui.zoom = !!on;
    ui.stage.classList.toggle('magnify', ui.zoom);
    document.querySelectorAll('[data-tool="zoom"]').forEach((b) => b.setAttribute('aria-pressed', String(ui.zoom)));
  };

  ui.lightstickSVG = function (opts) {
    opts = opts || {};
    return `<svg class="stick-art" viewBox="-100 -190 200 420" aria-hidden="true"><g transform="translate(0 -6) scale(0.82)">${HD.art.lightstick(0, 0, 1, opts.rot || 0)}</g></svg>`;
  };

  /* ---------- 가방 ---------- */
  ui.itemArt = function (it) {
    if (it.key === 'lightstick') return ui.lightstickSVG({ rot: -8 });
    return `<img src="${it.img}" alt="${it.name}" loading="lazy" />`;
  };

  ui.renderBag = function () {
    const data = HD.data;
    const st = data.state;
    const mk = (container, compact) => {
      if (!container) return;
      container.innerHTML = '';
      data.items.forEach((it) => {
        const has = st.items.includes(it.key);
        const cell = el('div', { class: 'bag-cell' + (has ? ' on' : ''), 'data-item': it.key, title: has ? it.name : '아직 만나지 못한 빛' });
        const thumb = el('div', { class: 'thumb' });
        if (has) thumb.innerHTML = ui.itemArt(it);
        else thumb.innerHTML = `<span class="lock-dot">✦</span>`;
        cell.appendChild(thumb);
        cell.appendChild(el('span', { class: 'nm', text: has ? it.name : '???' }));
        container.appendChild(cell);
      });
    };
    mk($('sideBag'));
    mk($('bagSheetGrid'));
    const got = st.items.length;
    const cnt = `${got} / 8`;
    if ($('sideBagCount')) $('sideBagCount').textContent = cnt;
    if ($('hudBagCount')) $('hudBagCount').textContent = got;
    if ($('bagSheetCount')) $('bagSheetCount').textContent = cnt;
    const tool = $('sideTool');
    if (tool) tool.innerHTML = `<div class="tool-mini${st.tool ? ' on' : ''}">${ui.lightstickSVG({ rot: -10 })}<span>나침봉${st.tool ? '' : ' · 아직'}</span></div>`;
    ui.renderTools();
  };

  ui.renderTools = function () {
    const st = HD.data.state;
    ui.setTorch(ui.torch && st.tool);
    document.querySelectorAll('[data-tool="torch"]').forEach((b) => { b.disabled = !st.tool; });
    const t = $('toolTorch');
    if (t) t.textContent = ui.torch ? '🔦 손전등 끄기' : '🔦 손전등 켜기';
    const z = $('toolZoom');
    if (z) z.textContent = ui.zoom ? '🔍 돋보기 원래대로' : '🔍 돋보기';
  };

  ui.flashItem = function (key) {
    document.querySelectorAll(`.bag-cell[data-item="${key}"]`).forEach((c) => {
      c.classList.remove('just');
      void c.offsetWidth;
      c.classList.add('just');
    });
  };

  /* ---------- 단서 ---------- */
  ui.renderClues = function () {
    const data = HD.data;
    const st = data.state;
    const rows = (compact) =>
      data.clues
        .map((c) => {
          const has = st.clues.includes(c.id);
          return `<div class="clue-row ${has ? '' : 'locked'}">
            <b>${has ? c.digits.join('') : '?'}</b>
            <span><strong>${has ? c.title : '아직 찾지 못한 단서'}</strong>${has ? c.desc : c.place}</span>
          </div>`;
        })
        .join('') +
      `<div class="clue-code"><span>${[0, 1, 2, 3].map((i) => (i < data.clueDigits().length ? '●' : '·')).join(' ')}</span><small>${st.clues.length === 3 ? '단서를 얻은 순서대로' : `${st.clues.length}/3 단서`}</small></div>`;
    if ($('sideClues')) $('sideClues').innerHTML = rows(false);
    if ($('noteClues')) $('noteClues').innerHTML = rows(true);
    if ($('sideClueCount')) $('sideClueCount').textContent = `${st.clues.length} / 3`;
  };

  /* ---------- 파충류 수첩 ---------- */
  ui.renderLizards = function () {
    const data = HD.data;
    const st = data.state;
    const rows = data.reptiles
      .map((r) => {
        const met = st.reptiles.includes(r.id);
        return `<div class="liz-row ${met ? '' : 'locked'}" data-liz="${r.id}">
          ${ui.portraitSVG(r.id)}
          <span><b>${met ? r.name : '???'}</b>${met ? r.tag : '아직 만나지 못한 친구'}</span>
        </div>`;
      })
      .join('');
    if ($('sideLiz')) $('sideLiz').innerHTML = rows;
    if ($('noteLiz')) $('noteLiz').innerHTML = rows;
    if ($('sideLizCount')) $('sideLizCount').textContent = `${st.reptiles.length} / 4`;
  };

  /* ---------- 일지 ---------- */
  ui.renderJournal = function () {
    const st = HD.data.state;
    const list = st.journal || [];
    const box = $('noteJournal');
    if (!box) return;
    box.innerHTML = list.length
      ? list
          .slice()
          .reverse()
          .map((j) => `<div class="journal-row"><b>${j.title}</b><p>${j.text}</p></div>`)
          .join('')
      : '<p class="journal-empty">아직 기록이 없어요. 정글을 걸으며 하나씩 쌓여요.</p>';
  };

  ui.renderAll = function () {
    ui.renderBag();
    ui.renderClues();
    ui.renderLizards();
    ui.renderJournal();
  };

  /* ---------- 구역 클리어 시트 ---------- */
  ui.zoneClear = function (opts) {
    opts = opts || {};
    const items = (opts.items || [])
      .map((k) => {
        const it = HD.data.items.find((x) => x.key === k);
        if (!it) return '';
        return `<div class="clear-item"><img src="${it.img}" alt="${it.name}" /><span>${it.name}</span></div>`;
      })
      .join('');
    const html = `
      <div class="clear-hero">
        <p class="sheet-kicker">${opts.kicker || 'ZONE CLEAR'}</p>
        <h2>${opts.title}</h2>
        <p>${opts.text || ''}</p>
        ${opts.note ? `<p class="clear-note">${opts.note}</p>` : ''}
        <div class="clear-items">${items}</div>
        ${opts.clue ? `<div class="clear-badge">단서 획득 · ${opts.clue}</div>` : ''}
        <div class="sheet-actions" style="width:100%">
          <button class="btn btn-primary" id="clearNext">${opts.nextLabel || '정글 지도로'}</button>
          ${opts.secondaryLabel ? `<button class="btn btn-ghost" id="clearSecondary" type="button">${opts.secondaryLabel}</button>` : ''}
        </div>
      </div>`;
    ui.sheet(html, {
      onOpen() {
        HD.audio.play('fanfare');
        setTimeout(() => ui.confetti(46), 200);
        const b = document.getElementById('clearNext');
        if (b) b.onclick = () => {
          ui.closeSheet({ silent: true });
          HD.audio.play('tap');
          if (opts.onNext) opts.onNext();
        };
        const s = document.getElementById('clearSecondary');
        if (s) s.onclick = () => {
          ui.closeSheet({ silent: true });
          HD.audio.play('tap');
          if (opts.onSecondary) opts.onSecondary();
        };
      },
      onClose: opts.onClose || null,
    });
  };

  /* ---------- 리차드 공지 (구역 설명을 한 번에 크게) ---------- */
  /* 여러 번 눌러 넘기는 하단 대화 대신, 화면 가운데 큰 카드로 한 번에 읽고 닫습니다.
     매 구역·지도마다 마지막 공지를 기억해 두었다가 HUD 의 리차드 얼굴 버튼으로 다시 볼 수 있어요. */
  ui.noticeMemory = {};
  ui.notice = function (p) {
    p = p || {};
    const key = p.screen || ui.current;
    ui.noticeMemory[key] = p;
    const gate = $('noticeGate');
    if (!gate) return;
    const who = p.who || 'richard';
    const info = PORTRAITS[who] || PORTRAITS.richard;
    $('noticeFace').innerHTML = ui.portraitSVG(who);
    $('noticeKicker').textContent = p.kicker || 'RICHARD’S GUIDE';
    $('noticeTitle').textContent = p.title || '안내';
    const lines = (p.lines || []).map((l) => {
      const line = typeof l === 'string' ? { who: p.who || 'richard', text: l } : l;
      const nm = (PORTRAITS[line.who] || info).name;
      return `<p class="notice-p">${nm && line.who !== who ? `<b class="notice-who">${nm}</b>` : ''}${line.text}</p>`;
    }).join('');
    $('noticeBody').innerHTML = lines || `<p class="notice-p">${p.text || ''}</p>`;
    gate.hidden = false;
    document.body.classList.add('notice-open');
    HD.audio.play('unlock');
    setTimeout(() => { const b = $('noticeOk'); if (b) b.focus({ preventScroll: true }); }, 60);
  };

  ui.closeNotice = function () {
    const gate = $('noticeGate');
    if (!gate || gate.hidden) return;
    gate.hidden = true;
    document.body.classList.remove('notice-open');
    HD.audio.play('tap');
  };

  ui.isNoticeOpen = function () {
    const gate = $('noticeGate');
    return !!(gate && !gate.hidden);
  };

  ui.reopenNotice = function () {
    const cur = ui.current;
    const p = ui.noticeMemory[cur] || ui.noticeMemory.map;
    if (p) { ui.notice(p); return; }
    ui.notice({
      title: '리차드의 안내',
      lines: [
        '길을 잃으면 언제든 나를 눌러. 내가 아는 만큼은 알려 줄게.',
        '지도에서는 빛나는 구역을, 구역 안에서는 도구와 단서를 차례로 확인해 봐.',
      ],
    });
  };

  ui.bindNotice = function () {
    const gate = $('noticeGate');
    if (!gate) return;
    const ok = $('noticeOk');
    if (ok) ok.addEventListener('click', () => ui.closeNotice());
    gate.addEventListener('click', (e) => { if (e.target === gate) ui.closeNotice(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && ui.isNoticeOpen()) ui.closeNotice();
    });
    const guide = $('btnGuide');
    if (guide) {
      guide.innerHTML = ui.portraitSVG('richard');
      guide.addEventListener('click', () => { HD.audio.play('tap'); ui.reopenNotice(); });
    }
  };

  ui.init = function () {
    ui.stage = $('stageScene');
    ui.sceneLayer = $('sceneLayer');
    document.querySelectorAll('.screen').forEach((s) => { ui.screens[s.dataset.screen] = s; });
    ui.fireflies(14);
    ui.bindDock();
    ui.bindNotice();
    window.addEventListener('resize', () => ui.updateCoords());
    window.addEventListener('orientationchange', () => setTimeout(ui.updateCoords, 260));
    $('sheetClose').addEventListener('click', ui.closeSheet);
    $('overlay').addEventListener('click', (e) => { if (e.target === $('overlay')) ui.closeSheet(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') ui.closeSheet(); });

    /* 시트 안의 닫기 버튼은 어떤 시트에서든 반드시 닫히도록 위임 처리 */
    $('sheetBody').addEventListener('click', (e) => {
      const b = e.target.closest('#signClose, #tabClose, #helpClose, [data-sheet-close]');
      if (!b) return;
      e.preventDefault();
      HD.audio.play('tap');
      ui.closeSheet();
    });
  };

  HD.ui = ui;
})();
