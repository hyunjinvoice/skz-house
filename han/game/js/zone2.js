/* 구역 2 — 로스트 리버 : 석판의 노래를 읽고 뗏목으로 물길을 고르는 퍼즐 */
(function () {
  'use strict';
  const HD = window.HD;
  const U = HD.util;
  const ui = HD.ui;
  const el = U.el;
  const $ = (id) => document.getElementById(id);

  const LAYOUT = {
    tall: {
      way: [[500, 1560], [470, 1420], [540, 1280], [470, 1140], [540, 1000], [500, 880]],
      gateY: 175,
      gateDX: 255,
      gateSize: [250, 205],
      tablet: [215, 880],
      tabletSize: [330, 400],
      richard: [820, 1500],
      momshil: [800, 1150],
      pickups: { leebit: [370, 795], dwaekki: [630, 795], key: [500, 730] },
    },
    wide: {
      way: [[700, 930], [640, 800], [760, 690], [660, 580], [760, 480], [700, 400]],
      gateY: 120,
      gateDX: 260,
      gateSize: [240, 150],
      tablet: [230, 560],
      tabletSize: [330, 400],
      richard: [1220, 920],
      momshil: [1150, 620],
      pickups: { leebit: [560, 500], dwaekki: [840, 500], key: [700, 560] },
    },
  };

  const FORKS = [
    {
      verse: '① 첫 물길은 <em>잠든 물결</em>',
      opts: [
        { k: 'whirl', icon: '🌀', label: '소용돌이' },
        { k: 'sleep', icon: '💤', label: '잠든 물결' },
        { k: 'snake', icon: '🐍', label: '뱀굴' },
      ],
      answer: 'sleep',
    },
    {
      verse: '② 둘째는 <em>반딧불 세 개</em>가 앉은 길',
      opts: [
        { k: 'f1', icon: '✦', label: '등불 하나' },
        { k: 'f3', icon: '✦✦✦', label: '등불 셋' },
        { k: 'f5', icon: '✦✦✦✦✦', label: '등불 다섯' },
      ],
      answer: 'f3',
    },
    {
      verse: '③ 셋째는 <em>눈을 감은 뱀</em>이 지키는 길',
      opts: [
        { k: 'snake-open', icon: '🐍', label: '눈 뜬 뱀' },
        { k: 'snake-closed', icon: '😴', label: '눈 감은 뱀' },
        { k: 'spider', icon: '🕸️', label: '거미줄' },
      ],
      answer: 'snake-closed',
    },
    {
      verse: '④ 마지막은 <em>해가 지는 쪽</em>',
      opts: [
        { k: 'sunrise', icon: '🌅', label: '해 뜨는 문' },
        { k: 'sunset', icon: '🌇', label: '노을 문' },
        { k: 'moon', icon: '🌙', label: '달 문' },
      ],
      answer: 'sunset',
    },
  ];

  let snakeTimer = null;
  let snakeLane = 0;

  function build(root, st) {
    if (snakeTimer) { clearInterval(snakeTimer); snakeTimer = null; }
    const L = LAYOUT[HD.app.mode()];
    const coords = ui.coords(root);
    coords.innerHTML = '';
    const z = st.z2;

    root.insertAdjacentHTML(
      'beforeend',
      `<div class="zone-banner"><h2>LOST RIVER</h2><p>강의 노래 석판을 읽고, 뗏목으로 안전한 물길을 골라 건너세요</p></div>`
    );

    // 석판 · 친구들
    const tab = el('button', {
      class: 'runestone',
      type: 'button',
      'aria-label': '강의 노래 석판 — 눌러서 물길의 노래 읽기',
      style: `left:${L.tablet[0]}px;top:${L.tablet[1]}px;width:${L.tabletSize[0]}px;height:${L.tabletSize[1]}px`,
    });
    tab.innerHTML = runestoneSVG();
    tab.addEventListener('click', () => {
      HD.audio.play('unlock');
      showTablet();
    });
    coords.appendChild(tab);

    // 강가 반딧불
    const flies = el('div', { class: 'river-flies', 'aria-hidden': 'true' });
    for (let i = 0; i < 16; i++) {
      const f = el('i', { class: 'rfly' });
      f.style.left = (4 + Math.random() * 92) + '%';
      f.style.top = (34 + Math.random() * 52) + '%';
      f.style.setProperty('--d', (5 + Math.random() * 6).toFixed(2) + 's');
      f.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
      f.style.setProperty('--dx', (Math.random() * 40 - 20).toFixed(0) + 'px');
      f.style.setProperty('--dy', (-30 - Math.random() * 40).toFixed(0) + 'px');
      flies.appendChild(f);
    }
    root.insertBefore(flies, coords);

    const rich = el('button', { class: 'zone-hint-btn', type: 'button', 'aria-label': '리차드에게 힌트 묻기', style: `left:${L.richard[0]}px;top:${L.richard[1]}px` });
    rich.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ui.portraitSVG('richard').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span>리차드</span>`;
    rich.addEventListener('click', () => { HD.data.meetReptile('richard'); HD.app.askHint(); });
    coords.appendChild(rich);

    const mom = el('button', { class: 'hotspot ghost', type: 'button', 'aria-label': '물뱀 몽실에게 말 걸기', style: `left:${L.momshil[0]}px;top:${L.momshil[1]}px;width:100px;height:100px` });
    mom.addEventListener('click', () => {
      HD.data.meetReptile('momshil');
      HD.audio.play('pop');
      ui.say([
        { who: 'momshil', text: '쉬이… 물길마다 성격이 달라. 노래를 잘 읽어.' },
        { who: 'momshil', text: '나는 눈을 감고 자는 걸 좋아해. 그런 물길이 제일 편해… 쉬이…' },
      ]);
    });
    coords.appendChild(mom);

    // 뗏목
    const raft = el('div', { class: 'raft', id: 'raft', 'aria-hidden': 'true' });
    raft.innerHTML = `<svg viewBox="0 0 120 80" aria-hidden="true">
      <ellipse cx="60" cy="70" rx="54" ry="10" fill="#0D2A23" opacity=".22"/>
      <rect x="8" y="40" width="104" height="18" rx="9" fill="#B9805A" stroke="#8A5A3B" stroke-width="3"/>
      <path d="M22 40 L22 58 M40 40 L40 58 M60 40 L60 58 M80 40 L80 58 M98 40 L98 58" stroke="#8A5A3B" stroke-width="3"/>
      <path d="M100 18 L100 44" stroke="#8A5A3B" stroke-width="5" stroke-linecap="round"/>
      <path d="M100 18 L68 24 L100 32 Z" fill="#FFE1CE" stroke="#E0652F" stroke-width="2.5"/>
      <path d="M30 34 q14 -6 28 0 q-14 6 -28 0Z" fill="#F3E2CE" stroke="#C9976F" stroke-width="1.6"/>
    </svg>`;
    positionRaft(raft, L, z);
    coords.appendChild(raft);

    updateQuest();
    renderStage(root);

    if (!z.greeted) {
      z.greeted = true;
      HD.data.save();
      HD.data.meetReptile('richard');
      ui.notice({
        kicker: 'ZONE 02 · LOST RIVER',
        title: '로스트 리버 안내',
        lines: [
          '로스트 리버야. 예전엔 돌다리로 건넜는데, 지금은 물살이 너무 세.',
          '뗏목을 타고 갈림길마다 물길을 골라야 해. 강의 노래 석판이 정답을 알려 줄 거야!',
          { who: 'momshil', text: '쉬이… 마지막엔 눈을 뜬 뱀이 지나다녀. 뱀이 없는 물길을 골라…' },
        ],
      });
    }
  }

  function positionRaft(raft, L, z, animate) {
    const i = Math.max(0, Math.min(5, z.snakeDone ? 5 : z.fork));
    const w = L.way[i];
    raft.style.left = w[0] + 'px';
    raft.style.top = w[1] + 'px';
    raft.classList.toggle('arrived', z.snakeDone);
    if (animate && raft.parentElement) {
      const rp = el('span', { class: 'raft-ripple', 'aria-hidden': 'true', style: `left:${w[0]}px;top:${w[1] + 34}px` });
      raft.parentElement.appendChild(rp);
      setTimeout(() => rp.remove(), 1100);
    }
  }

  function renderStage(root) {
    const L = LAYOUT[HD.app.mode()];
    const z = HD.data.state.z2;
    const coords = ui.coords(root);
    const raft = root.querySelector('#raft');

    root.querySelectorAll('.gate, .lane, .pickup, .trail-stone').forEach((n) => n.remove());
    if (snakeTimer) { clearInterval(snakeTimer); snakeTimer = null; }

    // 지나온 징검돌 — 건넌 물길마다 불이 켜진다
    for (let i = 0; i < Math.min(z.fork, 4); i++) {
      const p = L.way[i];
      const s = el('span', { class: 'trail-stone', 'aria-hidden': 'true', style: `left:${p[0]}px;top:${p[1] + 56}px` });
      s.innerHTML = `<b>${i + 1}</b>`;
      coords.appendChild(s);
    }

    if (!z.snakeDone && z.fork < 4) {
      const f = FORKS[z.fork];
      const base = L.way[z.fork];
      f.opts.forEach((o, i) => {
        const dx = (i - 1) * L.gateDX;
        const g = el('button', {
          class: 'gate' + (z.wrong >= 2 && o.k === f.answer ? ' correct' : ''),
          type: 'button',
          'data-gate': o.k,
          'aria-label': o.label + ' 물길',
          style: `left:${base[0] + dx - L.gateSize[0] / 2}px;top:${base[1] - L.gateY - L.gateSize[1]}px;width:${L.gateSize[0]}px;height:${L.gateSize[1]}px;animation-delay:${i * 70}ms`,
        });
        g.innerHTML = `<span class="gate-ico">${o.icon}</span><span class="gate-label">${o.label}</span>`;
        g.addEventListener('click', () => { HD.audio.play('hover'); pickGate(o, f, root); });
        coords.appendChild(g);
      });
    } else if (!z.snakeDone && z.fork >= 4) {
      // 마지막 물길 — 뱀 피하기
      const base = L.way[4];
      for (let i = 0; i < 3; i++) {
        const dx = (i - 1) * L.gateDX;
        const lane = el('button', {
          class: 'gate lane' + (i === snakeLane ? ' blocked' : ' free'),
          type: 'button',
          'data-lane': String(i),
          'aria-label': `물길 ${i + 1}${i === snakeLane ? ' 뱀 있음' : ' 비어 있음'}`,
          style: `left:${base[0] + dx - L.gateSize[0] / 2}px;top:${base[1] - L.gateY - L.gateSize[1]}px;width:${L.gateSize[0]}px;height:${L.gateSize[1]}px`,
        });
        lane.innerHTML = `<span class="gate-ico">${i === snakeLane ? '🐍' : '🌊'}</span><span class="gate-label">${i === snakeLane ? '뱀이 지나가요' : '빈 물길'}</span>`;
        lane.addEventListener('click', () => tryLane(i, root));
        coords.appendChild(lane);
      }
      snakeTimer = setInterval(() => {
        if (HD.app && HD.app.isPaused && HD.app.isPaused()) return;
        snakeLane = (snakeLane + 1) % 3;
        root.querySelectorAll('.lane').forEach((n) => {
          const i = +n.dataset.lane;
          n.classList.toggle('blocked', i === snakeLane);
          n.classList.toggle('free', i !== snakeLane);
          n.querySelector('.gate-ico').textContent = i === snakeLane ? '🐍' : '🌊';
          n.querySelector('.gate-label').textContent = i === snakeLane ? '뱀이 지나가요' : '빈 물길';
          n.setAttribute('aria-label', `물길 ${i + 1}${i === snakeLane ? ' 뱀 있음' : ' 비어 있음'}`);
        });
      }, 2600);
    }

    if (z.snakeDone) {
      Object.keys(L.pickups).forEach((k) => {
        if (k === 'key' ? z.key : HD.data.state.items.includes(k)) return;
        const [x, y] = L.pickups[k];
        const it = k === 'key' ? null : HD.data.items.find((d) => d.key === k);
        const b = el('button', { class: 'pickup appear', type: 'button', 'data-pickup': k, 'aria-label': (it ? it.name : '물빛 열쇠') + ' 줍기', style: `left:${x}px;top:${y}px` });
        b.innerHTML = it ? `<img src="${it.img}" alt="" />` : `<span class="key-ico"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="28" cy="50" r="16" fill="none" stroke="#F6C87A" stroke-width="9"/><circle cx="28" cy="50" r="5" fill="#FFF6EE"/><path d="M44 50 L84 50 L84 66 M70 50 L70 62" stroke="#F6C87A" stroke-width="9" stroke-linecap="round" fill="none"/><text x="28" y="34" text-anchor="middle" font-size="13" font-family="Georgia,serif" fill="#B94A1D">1</text></svg></span>`;
        b.addEventListener('click', () => takePickup(k, b));
        coords.appendChild(b);
      });
    }

    if (raft) positionRaft(raft, L, z, true);
  }

  function pickGate(o, f, root) {
    const z = HD.data.state.z2;
    if (z.snakeDone || z.fork >= 4) return;
    if (o.k === f.answer) {
      HD.audio.play('step');
      z.fork += 1;
      z.wrong = 0;
      HD.data.save();
      ui.toast(`정답! ${z.fork}번째 물길을 지났어요`);
      root.querySelectorAll('.gate').forEach((n) => n.classList.add(n.dataset.gate === o.k ? 'win' : 'lose'));
      const br = root.querySelector(`.gate[data-gate="${o.k}"]`) || null;
      if (br) {
        const rect = ui.stage.getBoundingClientRect();
        const gr = br.getBoundingClientRect();
        HD.ui.burst(gr.left - rect.left + gr.width / 2, gr.top - rect.top + gr.height / 2, 12);
      }
      const L = LAYOUT[HD.app.mode()];
      const raft = root.querySelector('#raft');
      if (raft) positionRaft(raft, L, z, true);
      updateQuest();
      if (z.fork === 4) {
        ui.say([
          { who: 'richard', text: '거의 다 왔어! 마지막은 눈을 뜬 뱀이 지나다니는 물길이야.' },
          { who: 'momshil', text: '쉬이… 뱀이 없는 곳을 잘 보고 골라. 뱀은 쉬지 않고 움직여…' },
        ]);
      } else {
        ui.say([{ who: 'richard', text: '좋아! 노래의 ' + '②③④⑤'[z.fork - 1] + '번째 구절이랑 딱 맞았어. 다음 갈림길이야.' }]);
      }
      setTimeout(() => renderStage(root), 720);
    } else {
      HD.audio.play('splash');
      z.wrong = (z.wrong || 0) + 1;
      HD.data.save();
      root.querySelectorAll('.gate').forEach((n) => {
        if (n.dataset.gate === o.k) {
          n.classList.add('shake', 'wet');
          setTimeout(() => n.classList.remove('shake'), 460);
          const rect = ui.stage.getBoundingClientRect();
          const gr = n.getBoundingClientRect();
          HD.ui.burst(gr.left - rect.left + gr.width / 2, gr.top - rect.top + gr.height / 2, 10);
        }
      });
      ui.toast('휩쓸렸어요! 석판의 노래를 다시 봐요');
      if (z.wrong >= 2) {
        ui.say([{ who: 'richard', text: '노래를 다시 읽어 봐. 이 갈림길의 답은 ' + FORKS[z.fork].opts.find((x) => x.k === FORKS[z.fork].answer).label + ' 이야!' }]);
      } else {
        ui.say([{ who: 'richard', text: '앗, 물살이 세! 다른 물길을 골라 봐. 석판을 눌러서 노래를 확인해도 돼.' }]);
      }
      updateQuest();
      setTimeout(() => renderStage(root), 420);
    }
  }

  function tryLane(i, root) {
    const z = HD.data.state.z2;
    if (z.snakeDone) return;
    if (i === snakeLane) {
      HD.audio.play('splash');
      z.wrong = (z.wrong || 0) + 1;
      HD.data.save();
      ui.toast('뱀에게 들켰어요! 다시 골라요 (뱀이 지나가면 바로!)');
      ui.say([{ who: 'momshil', text: '쉬이! 뱀이 지나갔어. 뱀이 없는 물길을 골라…' }]);
      return;
    }
    HD.audio.play('found');
    if (snakeTimer) { clearInterval(snakeTimer); snakeTimer = null; }
    z.snakeDone = true;
    HD.data.save();
    ui.toast('강을 건넜어요!');
    const L = LAYOUT[HD.app.mode()];
    const raft = root.querySelector('#raft');
    if (raft) positionRaft(raft, L, z, true);
    updateQuest();
    setTimeout(() => {
      renderStage(root);
      ui.say([
        { who: 'richard', text: '건넜다! 저기 바위 위에 리빗이랑 돼끼가 앉아 있어.' },
        { who: 'momshil', text: '물속에도 뭔가 반짝여… 열쇠 같은데? 조심해서 건져 봐.' },
      ]);
    }, 420);
  }

  function takePickup(k, btn) {
    const st = HD.data.state;
    if (k === 'key') {
      if (st.z2.key) return;
      st.z2.key = true;
      HD.data.save();
      HD.data.addClue('c2');
      updateQuest();
      HD.audio.play('found');
      btn.remove();
      ui.toast('물빛 열쇠를 건졌어요! 단서 1 획득');
      checkClear();
      return;
    }
    const it = HD.data.items.find((d) => d.key === k);
    HD.data.addItem(k);
    updateQuest();
    HD.audio.play('found');
    const rect = HD.ui.stage.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    HD.ui.burst(br.left - rect.left + br.width / 2, br.top - rect.top + br.height / 2, 14);
    btn.remove();
    ui.toast(it.name + ' 획득!');
    ui.say([{ who: 'richard', text: k === 'leebit' ? '리빗이야! 강 건너편에서 기다렸구나.' : '돼끼까지! 이제 빛 네 개째야.' }]);
    checkClear();
  }

  function checkClear() {
    const st = HD.data.state;
    if (!st.z2.key) return;
    if (!st.items.includes('leebit') || !st.items.includes('dwaekki')) return;
    if (st.z2.cleared) return;
    st.z2.cleared = true;
    HD.data.save();
    HD.app.finishZone('z2');
    HD.data.addJournal('물빛 열쇠의 표식', '뗏목으로 네 갈림길과 뱀 물길을 지났다. 물속에서 건진 열쇠에 1이 새겨져 있었다. 리빗과 돼끼가 합류했다.');
    setTimeout(async () => {
      await Promise.race([ui.afterDialogue(), U.wait(6000)]);
      if (ui.current !== 'z2') return;      /* 다른 라운드로 넘어갔으면 시트를 띄우지 않는다 */
      ui.zoneClear({
        kicker: 'ZONE 02 CLEAR',
        title: '강을 무사히 건넜어요',
        text: '강의 노래를 따라 위험한 물길을 피했어요.<br />단서 <b>1</b>과 빛 <b>리빗 · 돼끼</b>를 손에 넣었어요!',
        items: ['leebit', 'dwaekki'],
        clue: '물빛 열쇠의 표식 (1)',
        nextLabel: '3R · 시크릿 템플로 이동',
        secondaryLabel: '정글 지도 보기',
        onNext: () => HD.app.enterZone('z3'),
        onSecondary: () => HD.app.showMap(),
        onClose: () => HD.app.showMap(),
      });
    }, 500);
  }

  function showTablet() {
    HD.audio.play('hover');
    ui.sheet(
      `<h2>강의 노래 석판</h2><p class="sheet-kicker">THE RIVER SONG</p>
      <div class="tablet">
        <b>물길을 고르는 노래</b>
        <p>① 첫 물길은 <em>잠든 물결</em> — 자는 물결이 하나뿐인 길<br/>
        ② 둘째는 <em>반딧불 세 개</em>가 앉은 길<br/>
        ③ 셋째는 <em>눈을 감은 뱀</em>이 지키는 길<br/>
        ④ 마지막은 <em>해가 지는 쪽</em> — 노을빛 문</p>
        <p class="tablet-foot">마지막 물길에는 뱀이 쉬지 않고 지나다닌다. 뱀이 없는 곳을 골라라.</p>
      </div>
      <p style="font-size:11.5px;color:#7a5c42">지금은 <b>${HD.data.state.z2.fork + 1}번째 갈림길</b>이에요. 노래의 ${'①②③④⑤'[Math.min(4, HD.data.state.z2.fork)]}번 구절을 봐요.</p>
      <div class="sheet-actions"><button class="btn btn-primary" id="tabClose">노래 외웠어요</button></div>`,
      { onOpen: () => ($('tabClose').onclick = () => ui.closeSheet()) }
    );
  }

  /* 강의 노래 석판 — 크게 보이는 고대 석판 */
  function runestoneSVG() {
    return `<span class="rs-glow" aria-hidden="true"></span>
    <svg class="rs-svg" viewBox="0 0 330 400" aria-hidden="true">
      <defs>
        <linearGradient id="rsStone" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stop-color="#F4E7D0"/><stop offset="0.55" stop-color="#E2CDAC"/><stop offset="1" stop-color="#C7A981"/>
        </linearGradient>
        <linearGradient id="rsGold" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stop-color="#FFEBB4"/><stop offset="0.5" stop-color="#EFBB5F"/><stop offset="1" stop-color="#BE8531"/>
        </linearGradient>
        <filter id="rsSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
      </defs>
      <ellipse cx="165" cy="382" rx="106" ry="13" fill="#0D2A23" opacity=".22"/>
      <ellipse cx="165" cy="200" rx="126" ry="152" fill="#FFE8B0" opacity=".38" filter="url(#rsSoft)"/>
      <path d="M40 372 L40 92 Q40 40 92 40 L238 40 Q290 40 290 92 L290 372 Q290 384 278 384 L52 384 Q40 384 40 372Z"
        fill="url(#rsStone)" stroke="#8A6A45" stroke-width="5"/>
      <path d="M53 364 L53 96 Q53 53 96 53 L234 53 Q277 53 277 96 L277 364 Q277 372 269 372 L61 372 Q53 372 53 364Z"
        fill="none" stroke="url(#rsGold)" stroke-width="4"/>
      <g stroke="#A9855C" stroke-width="1" opacity=".35"><path d="M74 120 L74 340"/><path d="M256 120 L256 340"/></g>

      <g transform="translate(165 108)">
        <circle r="28" fill="url(#rsGold)" stroke="#A9855C" stroke-width="2"/>
        <circle r="17" fill="none" stroke="#FFF3D2" stroke-width="2" opacity=".9"/>
        <circle r="6" fill="#FFF7E4"/>
        <g stroke="#C08A3C" stroke-width="4.5" stroke-linecap="round">
          <path d="M0 -42 L0 -34"/><path d="M0 34 L0 42"/><path d="M-42 0 L-34 0"/><path d="M34 0 L42 0"/>
          <path d="M-30 -30 L-24 -24"/><path d="M30 30 L24 24"/><path d="M30 -30 L24 -24"/><path d="M-30 30 L-24 24"/>
        </g>
      </g>

      <g stroke="#A9855C" stroke-width="3.4" stroke-linecap="round" fill="none" opacity=".9">
        <path d="M92 170 L238 170"/><path d="M92 189 L206 189"/><path d="M92 208 L232 208"/>
      </g>
      <g stroke="#FBF2E2" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".75">
        <path d="M92 173 L238 173"/><path d="M92 192 L206 192"/><path d="M92 211 L232 211"/>
      </g>

      <g stroke="#6FC3B4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".95">
        <path d="M92 244 q16 12 32 0 t32 0 t32 0 t32 0"/>
        <path d="M92 268 q16 12 32 0 t32 0 t32 0 t32 0"/>
      </g>
      <g fill="#9BE3D6" opacity=".9"><circle cx="120" cy="292" r="5"/><circle cx="200" cy="296" r="3.6"/></g>

      <path d="M132 340 A24 24 0 1 0 132 378 A19 19 0 1 1 132 340Z" fill="#EAD7C6" stroke="#A9855C" stroke-width="2.6"/>
      <g fill="#C08A3C"><path d="M214 350 l2.4 5.4 5.4 2.4 -5.4 2.4 -2.4 5.4 -2.4 -5.4 -5.4 -2.4 5.4 -2.4Z"/></g>
      <g fill="#8A5A3B"><circle cx="196" cy="366" r="5"/><path d="M201 366 L201 342" stroke="#8A5A3B" stroke-width="3.6" fill="none" stroke-linecap="round"/></g>

      <path d="M53 348 q26 -14 54 0 q30 14 58 -2 q26 -10 56 6 L277 366 L53 366Z" fill="#6FD3AE" opacity=".42"/>
    </svg>
    <span class="rs-label">강의 노래 석판</span>
    <span class="rs-cta">👆 눌러서 읽기</span>
    <span class="rs-spark s1" aria-hidden="true">✦</span>
    <span class="rs-spark s2" aria-hidden="true">✦</span>`;
  }

  function updateQuest() {
    const z = HD.data.state.z2;
    HD.ui.setHud({ show: true, zone: 'LOST RIVER', back: true });
    let t = '석판의 노래대로 물길을 골라 뗏목을 몰아요';
    let c = `${z.fork} / 4`;
    if (z.fork >= 4 && !z.snakeDone) { t = '마지막 물길 — 뱀이 없는 곳을 골라요'; c = '4 / 4'; }
    if (z.snakeDone && !z.cleared) { t = '건너편 바위와 물속에서 빛과 열쇠를 찾아요'; c = `${st2()}/3`; }
    if (z.cleared) { t = '강을 건넜어요!'; c = 'CLEAR'; }
    HD.app.quest(t, c);
    function st2() {
      let n = 0;
      if (HD.data.state.items.includes('leebit')) n++;
      if (HD.data.state.items.includes('dwaekki')) n++;
      if (z.key) n++;
      return n;
    }
  }

  function hint(st) {
    const z = st.z2;
    if (z.cleared) return ['강은 다 건넜어! 다음은 사원이야. 꼬물이가 기다리고 있을걸?'];
    if (!z.snakeDone && z.fork < 4) {
      const f = FORKS[z.fork];
      const ans = f.opts.find((o) => o.k === f.answer);
      return [`${z.fork + 1}번째 갈림길이야. 석판의 노래 ${'①②③④'[z.fork]}번 구절을 봐.`, `${z.wrong >= 1 ? '답은 「' + ans.label + '」 물길이야!' : '노래와 같은 그림의 문을 고르면 돼. 석판을 눌러 확인해 봐!'}`];
    }
    if (!z.snakeDone) return ['뱀이 지나가는 물길은 피해야 해. 뱀이 없는 곳이 나타나면 바로 눌러!'];
    return ['바위 위에 리빗과 돼끼가 있어. 물속의 열쇠도 건져야 단서를 얻어.'];
  }

  HD.zones = HD.zones || {};
  HD.zones.z2 = { build, hint };
})();
