/* 앱 — 상태 · 화면 흐름 · 지도 · 도구 */
(function () {
  'use strict';
  const HD = (window.HD = window.HD || {});
  const U = HD.util;
  const ui = HD.ui;
  const $ = (id) => document.getElementById(id);

  const SAVE_KEY = 'han-jungle-v2';

  /* 여덟 개의 빛 = 스키주 8마리 (응원봉은 '도구') */
  const ITEMS = [
    { key: 'bbokari', name: '뽁아리', place: '미스터리 포레스트', img: 'assets/skzoo/bbokari.png' },
    { key: 'leebit', name: '리빗', place: '로스트 리버', img: 'assets/skzoo/leebit.png' },
    { key: 'dwaekki', name: '돼끼', place: '로스트 리버', img: 'assets/skzoo/dwaekki.png' },
    { key: 'jiniret', name: '지니렛', place: '시크릿 템플', img: 'assets/skzoo/jiniret.png' },
    { key: 'puppym', name: '퍼핌', place: '시크릿 템플', img: 'assets/skzoo/puppym.png' },
    { key: 'foxiny', name: '폭시니', place: '드림 트레저', img: 'assets/skzoo/foxiny.png' },
    { key: 'wolfchan', name: '울프찬', place: '드림 트레저', img: 'assets/skzoo/wolfchan.png' },
    { key: 'hanquokka', name: '한쿼카', place: '드림 트레저', img: 'assets/skzoo/hanquokka.png' },
  ];

  const TOOL = { key: 'lightstick', name: '나침봉', img: null };

  const CLUES = [
    { id: 'c1', title: '숲의 나뭇잎 문장', place: '미스터리 포레스트 · 숨은 물건 5개', desc: '나뭇잎 두 장에 0과 9가 새겨져 있었어요', digits: ['0', '9'] },
    { id: 'c2', title: '물빛 열쇠의 표식', place: '로스트 리버 · 뗏목 항해', desc: '열쇠 머리에 작은 1이 새겨져 있어요', digits: ['1'] },
    { id: 'c3', title: '달빛 벽화의 별', place: '시크릿 템플 · 벽화와 고대 문', desc: '달 옆에 별이 4개 그려져 있어요', digits: ['4'] },
  ];

  const REPTILES = [
    { id: 'richard', name: '리차드', tag: '정글 길잡이 도마뱀' },
    { id: 'momshil', name: '몽실', tag: '수줍은 물뱀' },
    { id: 'ggomul', name: '꼬물', tag: '벽화 지킴이 도마뱀' },
    { id: 'munui', name: '무늬', tag: '꿈의 카멜레온' },
  ];

  const ZONES = [
    { id: 'z1', num: 'ZONE 01', name: 'MYSTERY FOREST', ko: '미스터리 포레스트', sub: '손전등으로 숨은 물건 5개 찾기' },
    { id: 'z2', num: 'ZONE 02', name: 'LOST RIVER', ko: '로스트 리버', sub: '단서를 보고 뗏목 물길 고르기' },
    { id: 'z3', num: 'ZONE 03', name: 'SECRET TEMPLE', ko: '시크릿 템플', sub: '석판 수수께끼 + 숨은 스위치' },
    { id: 'z4', num: 'ZONE 04', name: 'DREAM TREASURE', ko: '드림 트레저', sub: '단서로 암호를 풀고 여덟 소켓에 빛을 끼우기' },
  ];

  const fresh = () => ({
    v: 2,
    started: false,
    tool: false,
    items: [],
    clues: [],
    reptiles: [],
    journal: [],
    zones: { z1: false, z2: false, z3: false, z4: false },
    z1: { found: [], greeted: false },
    z2: { fork: 0, wrong: 0, bank: false, snakeDone: false, key: false, cleared: false, greeted: false },
    z3: { seq: [], plate: false, opened: false, wrong: 0, greeted: false },
    z4: { code: false, placed: [], han: false, greeted: false },
    startedAt: null,
    endedAt: null,
    crystal: false,
    lastScreen: null,
  });

  const data = (HD.data = {
    items: ITEMS,
    tool: TOOL,
    clues: CLUES,
    reptiles: REPTILES,
    zones: ZONES,
    state: fresh(),
    save() { U.store(SAVE_KEY, this.state); },
    load() {
      const s = U.store(SAVE_KEY);
      this.state = s && s.v === 2 ? Object.assign(fresh(), s) : fresh();
      return this.state;
    },
    reset() { this.state = fresh(); this.save(); },
    clueDigits() {
      let d = '';
      CLUES.forEach((c) => { if (this.state.clues.includes(c.id)) d += c.digits.join(''); });
      return d;
    },
    codeDisplay() {
      const dig = this.clueDigits();
      return [0, 1, 2, 3].map((i) => dig[i] || '·').join('');
    },
    addItem(key) {
      const s = this.state;
      if (!s.items.includes(key)) {
        s.items.push(key);
        this.save();
        ui.renderBag();
        ui.flashItem(key);
        return true;
      }
      return false;
    },
    addClue(id) {
      const s = this.state;
      if (!s.clues.includes(id)) {
        s.clues.push(id);
        this.save();
        ui.renderClues();
        return true;
      }
      return false;
    },
    meetReptile(id) {
      const s = this.state;
      if (!s.reptiles.includes(id)) {
        s.reptiles.push(id);
        this.save();
        ui.renderLizards();
        return true;
      }
      return false;
    },
    addJournal(title, text) {
      const s = this.state;
      s.journal = s.journal || [];
      if (s.journal.some((j) => j.title === title)) return;
      s.journal.push({ title, text, at: Date.now() });
      this.save();
      ui.renderJournal();
    },
    giveTool() {
      if (this.state.tool) return;
      this.state.tool = true;
      this.save();
      ui.renderBag();
    },
    doneCount() { return Object.values(this.state.zones).filter(Boolean).length; },
  });

  const app = (HD.app = {});
  let mode = 'tall';

  /* ---------- 헬퍼 ---------- */
  function nodePositions(wide) {
    if (wide) {
      return { z1: { x: 260, y: 760, r: 96 }, z2: { x: 600, y: 500, r: 92 }, z3: { x: 960, y: 780, r: 92 }, z4: { x: 1290, y: 470, r: 102 } };
    }
    return { z1: { x: 290, y: 1276, r: 96 }, z2: { x: 706, y: 1016, r: 92 }, z3: { x: 330, y: 736, r: 92 }, z4: { x: 560, y: 424, r: 100 } };
  }

  function setSide(zoneName, questText) {
    if ($('sideZone')) $('sideZone').textContent = zoneName;
    if ($('sideQuest')) $('sideQuest').textContent = questText;
    if ($('hudZoneName')) $('hudZoneName').textContent = zoneName;
    const crumbs = $('playCrumbs');
    if (crumbs) crumbs.innerHTML = `<span>JUNGLE</span>${zoneName && zoneName !== 'JUNGLE MAP' ? `<span class="on">${zoneName}</span>` : ''}`;
  }

  function quest(text, count) {
    const bar = $('questBar');
    if (!bar) return;
    if (!text) { bar.hidden = true; return; }
    bar.hidden = false;
    $('questText').textContent = text;
    $('questCount').textContent = count || '';
  }
  app.quest = quest;

  /* ---------- 타이틀 ---------- */
  app.showTitle = function () {
    ui.setScene('title');
    ui.showScreen('title');
    ui.setHud({ show: false });
    ui.clearAnchors();
    ui.setZoom(false);
    quest(null);
    setSide('JUNGLE MAP', '정글 지도에서 네 구역을 차례로 열어보세요.');
    const st = data.state;
    const has = app.hasProgress();
    $('btnContinue').hidden = !has;
    $('btnStartLabel').textContent = has ? '처음부터 시작' : '모험 시작하기';
    ui.idle('여덟 개의 빛이 정글에 흩어져 있어. 나침봉을 들고 나를 따라와!');
  };

  /* ---------- 인트로 ---------- */
  const INTRO = [
    {
      kicker: 'PROLOGUE 01',
      title: '한이의 꿈',
      text: '생일 전날 밤, 한이는 낯선 정글의 꿈을 꿨어요.\n달콤한 복숭아빛 하늘 아래, 나뭇잎이 사각사각 노래했죠.',
      art: `<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="46" fill="#FFF1E4"/><circle cx="60" cy="46" r="30" fill="#FFE1CE"/><path d="M60 22c4 14 8 18 22 20-14 3-18 7-22 21-4-14-8-18-22-21 14-2 18-6 22-20Z" fill="#E0652F" opacity=".8"/><path d="M20 80c14-10 30-4 40 4 12 8 26 6 40-4" stroke="#3FA07F" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`,
    },
    {
      kicker: 'PROLOGUE 02',
      title: '여덟 개의 빛',
      text: '꿈속 정글에는 여덟 개의 빛이 흩어져 있었어요.\n스키주 친구들은 인형이 되어 숲과 강, 사원 어딘가에 숨어 있었죠.',
      art: `<img src="assets/skzoo/hanquokka.png" alt="" />`,
    },
    {
      kicker: 'PROLOGUE 03',
      title: '리차드의 나침봉',
      text: '“쉿, 나는 이 정글의 길잡이 도마뱀 리차드야.\n이 나침봉을 줄게. 여덟 개의 빛을 다 모으면, 꿈의 보물이 열릴 거야!”',
      art: `<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="46" fill="#DFF7EC"/><g transform="translate(60 58) scale(0.7)">${HD.art.lizard(0, 0, 1, -6, '#57B893')}</g></svg>`,
    },
    {
      kicker: 'PROLOGUE 04',
      title: '나침봉을 켜고',
      text: '나침봉의 하얀 돔 안에서 빨간 바늘이 천천히 돌았어요.\n손전등을 켜고, 돋보기와 단서 수첩을 챙겨 첫 구역으로 향해요!',
      art: `<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="46" fill="#FFF1E4"/><g transform="translate(60 46) scale(0.52)">${HD.art.lightstick(0, 0, 1, -8)}</g></svg>`,
    },
  ];

  let introIndex = 0;
  app.showIntro = function () {
    ui.setScene('title');
    ui.showScreen('intro');
    ui.setHud({ show: false });
    introIndex = 0;
    renderIntro();
  };

  function renderIntro() {
    const p = INTRO[introIndex];
    $('introKicker').textContent = p.kicker;
    $('introTitle').textContent = p.title;
    $('introText').innerHTML = p.text.replace(/\n/g, '<br />');
    $('introArt').innerHTML = p.art;
    $('introDots').innerHTML = INTRO.map((_, i) => `<i class="${i === introIndex ? 'on' : ''}"></i>`).join('');
    $('btnIntroNext').textContent = introIndex === INTRO.length - 1 ? '정글로 들어가기' : '다음';
  }

  $('btnIntroNext').addEventListener('click', () => {
    HD.audio.play('tap');
    if (introIndex < INTRO.length - 1) {
      introIndex++;
      renderIntro();
    } else {
      data.giveTool();
      data.meetReptile('richard');
      data.addJournal('나침봉을 받았다', '정글 길잡이 리차드에게 스트레이 키즈 공식 응원봉, 나침봉을 받았다. 하얀 돔 안의 빨간 바늘이 여덟 개의 빛을 가리킨다.');
      app.showMap();
      setTimeout(() => {
        ui.notice({
          screen: 'map',
          kicker: 'JUNGLE MAP · START',
          title: '정글 탐험 안내',
          lines: [
            '지도가 보이지? 네 구역에 빛이 둘씩 숨어 있어.',
            '손전등(🔦)으로 숨은 걸 비추고, 돋보기(🔍)로 흔적을 확대하고, 수첩(📓)에 단서를 모아 봐.',
            '막히면 언제든 나를 눌러. 내가 아는 만큼은 알려 줄게!',
          ],
        });
      }, 420);
    }
  });
  $('btnIntroSkip').addEventListener('click', () => {
    HD.audio.play('tap');
    data.giveTool();
    data.meetReptile('richard');
    app.showMap();
  });

  /* ---------- 지도 ---------- */
  app.showMap = function () {
    ui.setScene('map');
    ui.showScreen('map');
    ui.setHud({ show: true, zone: 'JUNGLE MAP', back: false, noTitle: true });
    ui.setZoom(false);
    quest(null);
    ui.clearAnchors();
    const got = data.state.items.length;
    setSide('JUNGLE MAP', `여덟 개의 빛 중 ${got}개를 모았어요.`);
    data.state.lastScreen = 'map';
    data.save();
    renderMap();
    ui.renderAll();
    ui.idle('지도에서 다음 구역을 골라. 동쪽 강가부터 사원, 그리고 보물의 방까지!');
  };

  function renderMap() {
    const wide = mode === 'wide';
    const box = $('mapNodes');
    box.innerHTML = '';
    box.classList.add('coords');
    if (!ui.coordsEls.includes(box)) ui.coordsEls.push(box);
    const pos = nodePositions(wide);
    ui.worldItems = ui.worldItems.filter((it) => it.el.parentElement !== box);
    ZONES.forEach((z, i) => {
      const p = pos[z.id];
      const done = data.state.zones[z.id];
      const prev = i === 0 ? true : data.state.zones[ZONES[i - 1].id];
      const unlocked = prev || done;
      const node = U.el('button', {
        class: 'map-node ' + (unlocked ? 'unlocked' : 'locked') + (done ? ' done' : ''),
        type: 'button',
        'data-zone': z.id,
        'aria-label': `${z.ko} ${unlocked ? (done ? '완료, 다시 탐험' : '탐험하기') : '잠김'}`,
        style: `width:${p.r * 2 + 12}px;height:${p.r * 2 + 12}px`,
      });
      node.appendChild(U.el('span', { class: 'node-ring', style: `width:${p.r * 2 + 10}px;height:${p.r * 2 + 10}px` }));
      const lock = U.el('span', { class: 'node-lock', style: `width:${Math.round(p.r * 0.56)}px;height:${Math.round(p.r * 0.56)}px` });
      lock.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`;
      node.appendChild(lock);
      if (done) {
        const lights = data.state.items.filter((k) => HD.data.items.find((it) => it.key === k && it.place === z.ko)).length;
        const stamp = U.el('span', { class: 'node-stamp', html: `✓<small>${lights}빛</small>` });
        node.appendChild(stamp);
      }
      node.addEventListener('click', () => {
        if (!unlocked) {
          HD.audio.play('wrong');
          ui.toast('이전 구역을 먼저 클리어해 주세요');
          return;
        }
        HD.audio.play('tap');
        app.enterZone(z.id);
      });
      node.style.left = p.x + 'px';
      node.style.top = p.y + 'px';
      box.appendChild(node);
      ui.updateCoords();
    });
  }

  /* ---------- 구역 ---------- */
  app.enterZone = function (id) {
    const z = ZONES.find((x) => x.id === id);
    const screen = ui.screens[id];
    data.state.lastScreen = id;
    data.save();
    screen.innerHTML = '';
    ui.showScreen(id);
    ui.setHud({ show: true, zone: z.name, back: true });
    ui.clearAnchors();
    /* 라운드가 바뀌면 이전 라운드 대화를 즉시 비우고 새 라운드 대사부터 보여 준다 */
    ui.clearDialogue();
    ui.hideHint();
    ui.setZoom(false);
    ui.setTorch(false);
    ui.setScene({ z1: 'forest', z2: 'river', z3: 'temple', z4: 'treasure' }[id]);
    setSide(z.name, `${z.ko} — ${z.sub}`);
    const mod = HD.zones[id];
    ui.idle(`${z.ko} — ${z.sub}. 막히면 나를 눌러.`);
    mod.build(screen, data.state);
    ui.renderAll();
    ui.updateCoords();
    window.__zone = id;
  };

  app.leaveZone = function () {
    HD.audio.play('woosh');
    app.showMap();
  };

  app.finishZone = function (id) {
    data.state.zones[id] = true;
    data.save();
    ui.renderAll();
  };

  /* ---------- 힌트 ---------- */
  app.askHint = function () {
    data.meetReptile('richard');
    const cur = ui.current;
    const mod = HD.zones[cur];
    if (mod && mod.hint) {
      const lines = mod.hint(data.state);
      if (lines && lines.length) {
        HD.audio.play('hover');
        ui.say(lines.map((t) => ({ who: 'richard', text: t })));
        return;
      }
    }
    if (cur === 'map') {
      ui.say([{ who: 'richard', text: '지도에서 빛나는 구역을 눌러. 아직 잠긴 곳은 앞 구역을 먼저 끝내야 해!' }]);
      return;
    }
    ui.say([{ who: 'richard', text: '음, 여긴 내가 아는 곳이 아니야. 지도로 돌아가 볼까?' }]);
  };

  /* ---------- 돋보기 ---------- */
  app.openMagnifier = function () {
    const cur = ui.current;
    const st = data.state;
    if (cur === 'title' || cur === 'intro' || cur === 'ending') {
      ui.toast('돋보기는 정글 탐험 중에 쓸 수 있어요');
      return;
    }
    if (cur === 'z1') {
      const got = st.z1.found.length;
      ui.sheet(
        `<h2>🔍 돋보기 · 숲의 흔적</h2><p class="sheet-kicker">MAGNIFY THE FOREST</p>
        <div class="magni-art"><svg viewBox="0 0 320 200" aria-hidden="true">
          <rect width="320" height="200" rx="18" fill="#DFF7EC"/>
          <g transform="translate(70 120) rotate(-14)">
            <path d="M-46 -18 C-30 -44 -8 -52 8 -44 C26 -36 32 -14 22 4 C12 22 -12 28 -30 18 C-42 10 -50 -2 -46 -18Z" fill="#57B893"/>
            <path d="M-40 -20 C-24 -38 4 -46 18 -32" stroke="#A8E6CF" stroke-width="5" fill="none" stroke-linecap="round"/>
            <text x="-8" y="2" font-family="Georgia,serif" font-size="30" fill="#123A31" text-anchor="middle">0</text>
          </g>
          <g transform="translate(212 84) rotate(18)">
            <path d="M-44 -16 C-28 -42 -6 -50 10 -42 C28 -34 34 -12 24 6 C14 24 -10 30 -28 20 C-40 12 -48 0 -44 -16Z" fill="#3FA07F"/>
            <text x="0" y="4" font-family="Georgia,serif" font-size="30" fill="#FFF6EE" text-anchor="middle">9</text>
          </g>
          <circle cx="160" cy="100" r="86" fill="none" stroke="#E0652F" stroke-width="6" opacity=".5"/>
          <path d="M222 156 L268 190" stroke="#B9805A" stroke-width="14" stroke-linecap="round"/>
        </svg></div>
        <p>나뭇잎 두 장에 새겨진 숫자는 <b>0</b>과 <b>9</b>. 숲의 나뭇잎 문장이에요.</p>
        <p>아직 못 찾은 물건이 <b>${5 - got}개</b> 있어요. 손전등을 켜면 숨은 물건이 더 밝게 빛나요.</p>`,
        { onOpen: () => HD.audio.play('unlock') }
      );
      return;
    }
    if (cur === 'z2') {
      ui.sheet(
        `<h2>🔍 돋보기 · 강의 노래 석판</h2><p class="sheet-kicker">THE RIVER SONG</p>
        <div class="tablet"><b>물길을 고르는 노래</b>
          <p>① 첫 물길은 <em>잠든 물결</em> — 자는 물결이 하나뿐인 길<br/>
          ② 둘째는 <em>반딧불 세 개</em>가 앉은 길<br/>
          ③ 셋째는 <em>눈을 감은 뱀</em>이 지키는 길<br/>
          ④ 마지막은 <em>지는 해</em>를 등진 길</p></div>
        <p>갈림길마다 세 개의 문이 나타나요. 석판의 노래와 같은 그림의 문을 골라요.</p>`,
        { onOpen: () => HD.audio.play('unlock') }
      );
      return;
    }
    if (cur === 'z3') {
      if (HD.zones.z3 && HD.zones.z3.showStele) { HD.zones.z3.showStele(); return; }
    }
    ui.sheet(
      `<h2>🔍 돋보기 · 보물상자</h2><p class="sheet-kicker">THE DREAM LOCK</p>
      <p>모은 단서가 가리키는 숫자를, 단서를 얻은 순서대로 이어 붙이면 네 자리 암호가 돼요.</p>
      <div class="clue-code"><span>${st.clues.length ? '· · · ·' : '? ? ? ?'}</span><small>${st.clues.length === 3 ? '단서 3 / 3' : `단서 ${st.clues.length} / 3`}</small></div>
      <p>아직 감이 안 온다면, 한이에게 가장 반짝이는 날을 떠올려 봐요. 화면 어딘가에 그 숫자가 이미 적혀 있을지도 몰라요.</p>`,
      { onOpen: () => HD.audio.play('unlock') }
    );
  };

  /* ---------- 수첩 ---------- */
  app.openNotebook = function () {
    ui.renderAll();
    ui.sheet(
      `<h2>📓 단서 수첩</h2><p class="sheet-kicker">CLUE NOTEBOOK</p>
      <div class="note-tabs">
        <a href="#note-clue">단서 ${data.state.clues.length}/3</a>
        <a href="#note-journal">일지 ${(data.state.journal || []).length}</a>
        <a href="#note-liz">파충류 ${data.state.reptiles.length}/4</a>
        <a href="#note-bag">빛 ${data.state.items.length}/8</a>
      </div>
      <h3 class="note-h3" id="note-clue">단서 · 보물상자 암호</h3>
      <div id="noteClues"></div>
      <h3 class="note-h3" id="note-journal">탐험 일지</h3>
      <div class="journal" id="noteJournal"></div>
      <h3 class="note-h3" id="note-liz">파충류 친구 수첩</h3>
      <div class="liz-list" id="noteLiz"></div>
      <h3 class="note-h3" id="note-bag">모은 빛</h3>
      <div class="bag-grid bag-grid-pc" id="bagSheetGrid2"></div>`,
      {
        onOpen(node) {
          ui.renderAll();
          const g = node.querySelector('#bagSheetGrid2');
          if (g) g.innerHTML = $('bagSheetGrid') ? $('bagSheetGrid').innerHTML : '';
          node.querySelectorAll('a[href^="#note-"]').forEach((a) => {
            a.addEventListener('click', (e) => {
              e.preventDefault();
              const t = node.querySelector(a.getAttribute('href'));
              if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' });
            });
          });
        },
      }
    );
  };

  /* ---------- 엔딩 ---------- */
  const ENDING_HTML = () => `
    <div class="ending-copy">
      <p class="ending-kicker">DREAM CRYSTAL · CLEAR</p>
      <h2 class="ending-title">HAPPY<br />HAN DAY</h2>
      <span class="ending-date">09.14</span>
      <p class="ending-msg">
        한이의 꿈속 정글을 끝까지 걸었어요.<br />
        여덟 개의 빛이 모여 <b>DREAM CRYSTAL</b>이 되었어요.<br />
        오늘 하루도 한이에게 반짝이는 꿈이 가득하길.
      </p>
      <div class="ending-stats">
        <div class="stat"><b>8 / 8</b><span>LIGHTS</span></div>
        <div class="stat"><b>3 / 3</b><span>CLUES</span></div>
        <div class="stat"><b id="stTime">-</b><span>TIME</span></div>
        <div class="stat"><b id="stLiz">0 / 4</b><span>REPTILES</span></div>
      </div>
      <div class="ending-actions">
        <button class="btn btn-primary" id="btnCard" type="button">인증 카드 저장 (PNG)</button>
        <button class="mini-link" id="btnReplayMap" type="button">정글 지도 다시 보기</button>
        <button class="mini-link" id="btnRestart" type="button">처음부터 다시 하기</button>
      </div>
      <p class="ending-credit">made by hyunjinvoice</p>
    </div>`;

  app.showEnding = function () {
    const st = data.state;
    ui.dialogueQueue = [];
    ui.dialogueBusy = false;
    st.crystal = true;
    if (!st.endedAt) {
      st.endedAt = Date.now();
      data.save();
    }
    ui.setScene('ending');
    const screen = ui.screens.ending;
    screen.innerHTML = ENDING_HTML();
    ui.showScreen('ending');
    ui.setHud({ show: false, back: false });
    ui.clearAnchors();
    quest(null);
    setSide('DREAM CRYSTAL', '여덟 개의 빛이 모두 모였어요.');
    const t = (st.endedAt || Date.now()) - (st.startedAt || Date.now());
    $('stTime').textContent = Math.max(1, Math.round(t / 60000)) + '분';
    $('stLiz').textContent = `${st.reptiles.length} / 4`;
    $('btnCard').addEventListener('click', async () => {
      HD.audio.play('unlock');
      await HD.card.download();
      ui.toast('인증 카드를 저장했어요!');
    });
    $('btnReplayMap').addEventListener('click', () => {
      HD.audio.play('tap');
      app.showMap();
    });
    $('btnRestart').addEventListener('click', () => app.confirmRestart());
    HD.audio.play('fanfare');
    setTimeout(() => ui.confetti(90), 400);
    ui.idle('여덟 개의 빛이 모두 모였어! 한이의 꿈이 반짝이고 있어.');
  };

  /* ---------- 중간 이탈 · 재진입 ----------
     게임 화면을 떠나면 판을 버리지 않고 일시정지해 둔다.
     다시 들어오면 「이어서 하기 / 처음부터 다시 시작」을 고르게 한다. */
  let suspended = false;
  let paused = false;

  app.isPaused = () => paused;

  app.hasProgress = function () {
    const s = data.state;
    if (!s.started || s.crystal) return false;
    return !!(s.items.length || s.clues.length || data.doneCount() || s.z4.code || (s.z4.placed || []).length || s.lastScreen);
  };

  /* 부모 사이트가 게임 화면을 떼어낼 때 */
  app.onLeave = function () {
    if (!app.hasProgress()) {
      if (window.Bgm) Bgm.pause();
      return;
    }
    suspended = true;
    paused = true;
    if (window.Bgm) Bgm.pause();
  };

  /* 부모 사이트가 게임 화면을 다시 보여 줄 때 */
  app.onEnter = function () {
    if (app.hasProgress()) {
      app.promptResume();
    } else {
      suspended = false;
      paused = false;
      if (window.Bgm) Bgm.resume();
    }
  };

  app.promptResume = function () {
    const g = $('resumeGate');
    if (!g || !g.hidden) return;
    paused = true;
    if (window.Bgm) Bgm.pause();
    const st = data.state;
    const zone = ZONES.find((z) => z.id === st.lastScreen);
    $('resumeStats').innerHTML = `
      <div><b>${st.items.length} / 8</b><span>LIGHTS</span></div>
      <div><b>${st.clues.length} / 3</b><span>CLUES</span></div>
      <div><b>${zone ? zone.num : 'JUNGLE MAP'}</b><span>NOW</span></div>`;
    g.hidden = false;
  };

  app.resumeRun = function () {
    const g = $('resumeGate');
    if (g) g.hidden = true;
    suspended = false;
    paused = false;
    HD.audio.play('tap');
    const st = data.state;
    const cur = ui.current;
    if (cur === 'title' || cur === 'intro') {
      if (['z1', 'z2', 'z3', 'z4'].includes(st.lastScreen)) app.enterZone(st.lastScreen);
      else app.showMap();
    } else {
      ui.updateCoords();
    }
    if (window.Bgm) Bgm.resume();
  };

  /* 처음부터 다시 — 진행 상황을 모두 지우고 타이틀부터 */
  app.restartRun = function () {
    const g = $('resumeGate');
    if (g) g.hidden = true;
    suspended = false;
    paused = false;
    ui.closeSheet({ silent: true });
    ui.flushDialogue();
    data.reset();
    ui.renderAll();
    app.showTitle();
    if (window.Bgm) Bgm.resume();
  };

  app.confirmRestart = function () {
    ui.sheet(
      `<h2>처음부터 다시?</h2><p class="sheet-kicker">RESET ADVENTURE</p>
      <p>모은 빛과 단서, 소켓이 모두 사라져요. 정말 처음부터 시작할까요?</p>
      <div class="sheet-actions"><button class="btn btn-ghost" id="noReset">취소</button><button class="btn btn-primary" id="yesReset">처음부터</button></div>`,
      {
        onOpen() {
          $('noReset').onclick = () => ui.closeSheet();
          $('yesReset').onclick = () => {
            ui.closeSheet();
            app.restartRun();
          };
        },
      }
    );
  };

  /* ---------- 도움말 ---------- */
  app.showHelp = function () {
    ui.sheet(
      `<h2>탐험 안내서</h2><p class="sheet-kicker">HOW TO PLAY</p>
      <p>이 게임은 <b>클릭·터치만으로</b> 진행해요. 화면 위 도구를 챙기고, 정글 그림을 눌러 숨은 것을 찾고, 퍼즐을 풀면 빛이 하나씩 돌아와요.</p>
      <ul>
        <li><b>🔦 손전등</b> — 나침봉의 빛. 숲의 숨은 물건이 밝게 드러나요.</li>
        <li><b>🔍 돋보기</b> — 벽화·석판·흔적을 확대해서 힌트를 확인해요.</li>
        <li><b>📓 수첩</b> — 단서·일지·파충류 친구·모은 빛을 한눈에 봐요.</li>
        <li><b>대화창</b> — 아래쪽에 따로 붙어 있어서 정글을 가리지 않아요. 접었다 펼 수 있고, 리차드를 누르면 힌트를 줘요.</li>
        <li><b>🎵 BGM</b> — 한 「Hold my hand」. 오른쪽 위 🎵 버튼으로 켜고 꺼요. (소리가 안 나면 🎵 버튼을 한 번 더 눌러 주세요)</li>
        <li><b>🦎 리차드 안내</b> — 화면 위쪽 리차드 얼굴 버튼을 누르면 지금 구역의 설명을 다시 크게 볼 수 있어요.</li>
      </ul>
      <p><b>구역 1 · 미스터리 포레스트</b> — 숨겨진 물건 5개를 찾아요.<br />
      <b>구역 2 · 로스트 리버</b> — 강의 노래 석판을 읽고, 뗏목으로 위험한 물길을 골라 건너요.<br />
      <b>구역 3 · 시크릿 템플</b> — 석판 수수께끼를 풀어 벽화를 놓고, 숨은 스위치를 눌러 문을 열어요.<br />
      <b>구역 4 · 드림 트레저</b> — 단서로 네 자리 암호를 풀고, 여덟 개의 빛을 소켓에 끼워요.</p>
      <div class="sheet-actions" style="flex-wrap:wrap">
        <button class="btn btn-ghost" id="helpRestart" type="button">처음부터 다시 시작</button>
        <button class="btn btn-primary" id="helpClose" type="button">알겠어요</button>
      </div>`,
      { onOpen: () => {
        $('helpClose').onclick = () => ui.closeSheet();
        $('helpRestart').onclick = () => app.confirmRestart();
      } }
    );
  };

  /* ---------- 모드 ---------- */
  function currentMode() {
    return window.matchMedia('(min-width: 1024px)').matches ? 'wide' : 'tall';
  }

  function applyMode(force) {
    const m = currentMode();
    if (!force && m === mode) {
      ui.updateCoords();
      return;
    }
    mode = m;
    ui.setMode(m);
    const cur = ui.current;
    if (!cur) return;
    if (cur === 'map') {
      ui.setScene('map');
      renderMap();
    } else if (['z1', 'z2', 'z3', 'z4'].includes(cur)) {
      app.enterZone(cur);
    } else if (cur === 'ending') {
      app.showEnding();
    } else if (cur === 'title' || cur === 'intro') {
      ui.setScene('title');
    }
  }

  /* ---------- 소리 ---------- */
  function syncSoundUI() {
    const muted = HD.audio.isMuted();
    document.querySelectorAll('.hud, .side').forEach((n) => n.classList.toggle('muted', muted));
    const b = $('btnSound');
    if (b) b.setAttribute('aria-pressed', String(!muted));
  }
  function toggleSound() {
    HD.audio.unlock();
    const m = HD.audio.setMuted(!HD.audio.isMuted());
    syncSoundUI();
    ui.toast(m ? '효과음을 껐어요 (BGM은 🎵 버튼)' : '효과음을 켰어요', 1600);
  }

  /* ---------- 부트 ---------- */
  function boot() {
    ui.init();
    data.load();
    mode = currentMode();
    ui.setMode(mode);
    document.body.insertAdjacentHTML('afterbegin', HD.art.defs());

    const leaves = $('deskLeaves');
    if (leaves) {
      leaves.innerHTML = `
        <svg viewBox="0 0 400 500" style="left:-60px;bottom:-40px;width:420px">${HD.art.plant(200, 480, 3.2, 11, { colors: HD.art.GREENS_DARK, n: 8, spread: 70 })}</svg>
        <svg viewBox="0 0 400 500" style="right:-80px;top:-40px;width:380px">${HD.art.plant(200, 480, 3.0, 15, { colors: ['#2E7D63', '#3FA07F', '#57B893'], n: 8, spread: 70 })}</svg>`;
    }

    ui.renderAll();
    app.showTitle();
    /* 진행 중인 모험이 남아 있으면 바로 「이어서 / 처음부터」를 고르게 한다 */
    if (app.hasProgress()) app.promptResume();

    $('resumeContinue').addEventListener('click', () => app.resumeRun());
    $('resumeRestart').addEventListener('click', () => { HD.audio.play('tap'); app.restartRun(); });

    $('btnStart').addEventListener('click', () => {
      HD.audio.unlock();
      if (window.Bgm) Bgm.start();
      if (data.state.items.length || data.doneCount()) {
        data.reset();
        ui.renderAll();
      }
      data.state.started = true;
      data.state.startedAt = Date.now();
      data.save();
      app.showIntro();
    });

    $('btnContinue').addEventListener('click', () => {
      HD.audio.unlock();
      if (window.Bgm) Bgm.start();
      app.showMap();
    });

    $('btnBack').addEventListener('click', () => app.leaveZone());
    $('btnSound').addEventListener('click', toggleSound);
    $('sideSound').addEventListener('click', toggleSound);
    $('btnHelp').addEventListener('click', app.showHelp);
    $('sideHelp').addEventListener('click', app.showHelp);
    $('sideMap').addEventListener('click', () => {
      if (['title', 'intro'].includes(ui.current)) return;
      app.showMap();
    });
    $('sideClueMore').addEventListener('click', app.openNotebook);

    document.querySelectorAll('[data-tool="torch"]').forEach((b) => b.addEventListener('click', () => {
      if (!data.state.tool) { ui.toast('나침봉을 먼저 얻어야 해요'); return; }
      HD.audio.play('tap');
      ui.setTorch(!ui.torch);
      ui.toast(ui.torch ? '손전등을 켰어요 — 숨은 것이 빛나요' : '손전등을 껐어요', 1500);
    }));
    document.querySelectorAll('[data-tool="zoom"]').forEach((b) => b.addEventListener('click', () => {
      HD.audio.play('tap');
      if (ui.zoom) { ui.setZoom(false); return; }
      if (['z1', 'z2', 'z3', 'z4'].includes(ui.current)) app.openMagnifier();
      else ui.toast('돋보기는 구역 안에서 써요');
    }));
    document.querySelectorAll('[data-tool="note"]').forEach((b) => b.addEventListener('click', () => { HD.audio.play('tap'); app.openNotebook(); }));
    document.querySelectorAll('[data-tool="bag"]').forEach((b) => b.addEventListener('click', () => {
      HD.audio.play('tap');
      ui.renderAll();
      ui.sheet(
        `<h2>🎒 스키주 가방</h2><p class="sheet-kicker">LIGHTS ${data.state.items.length} / 8</p>
        <p class="bag-note">여덟 개의 빛을 모아요. 응원봉(나침봉)은 도구라서 빛에 세지 않아요.</p>
        <div class="tool-mini wide">${ui.lightstickSVG({ rot: -8 })}<span>나침봉 · ${data.state.tool ? '소지 중' : '아직'}</span></div>
        <div class="bag-grid bag-grid-pc" id="bagSheetGrid"></div>
        <p class="sheet-kicker" style="margin-top:18px">CLUE ${data.state.clues.length} / 3</p>
        <div id="bagClues" class="clue-mini"></div>`,
        {
          onOpen() {
            ui.renderBag();
            $('bagClues').innerHTML = $('sideClues').innerHTML;
          },
        }
      );
    }));

    $('btnCredit').addEventListener('click', () => {
      ui.sheet(
        `<h2>만든 사람</h2><p class="sheet-kicker">CREDITS</p>
        <p><b>HAN'S DREAM ADVENTURE : JUNGLE</b><br />한(지성) 2000.09.14 생일 기념 팬메이드 웹게임</p>
        <p style="margin-top:10px">기획 · 제작 · 일러스트<br /><b>@현진이목소리감별사 · IG hyunjinvoice</b></p>
        <p style="margin-top:10px">스키주 캐릭터는 팬메이드 게임을 위해 사용했어요. 응원봉 나침봉은 공식 디자인을 참고해 그렸어요.</p>
        <p style="margin-top:10px">BGM · 한 「Hold my hand」<br /><a href="https://www.youtube.com/watch?v=DzBB7izZnZk" target="_blank" rel="noopener" style="color:#B94A1D;text-decoration:underline">YouTube · Stray Kids [SKZ-PLAYER]</a> <span style="color:#8a5a3b">— 🎵 버튼으로 켜고 끌 수 있어요</span></p>`
      );
    });

    ui.idleHandler = () => app.askHint();

    syncSoundUI();
    ui.setTorch(false);

    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => applyMode(false);
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else mq.addListener(onMq);
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => applyMode(false), 160);
    });

    const layoutBadge = () => {
      const b = document.querySelector('ship-page-badge');
      if (!b) return;
      const r = b.getBoundingClientRect();
      const h = Math.max(56, Math.round(window.innerHeight - r.top));
      document.documentElement.style.setProperty('--badge-h', h + 'px');
      document.body.classList.add('has-badge');
    };
    layoutBadge();
    setTimeout(layoutBadge, 400);
    setTimeout(layoutBadge, 1200);

    const once = () => { HD.audio.unlock(); window.removeEventListener('pointerdown', once); };
    window.addEventListener('pointerdown', once);

    window.__han = { app, data, ui };
  }

  app.boot = boot;
  app.mode = () => mode;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
