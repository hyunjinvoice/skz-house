/* 구역 1 — 미스터리 포레스트 : 손전등으로 숨은 물건 5개 찾기 */
(function () {
  'use strict';
  const HD = window.HD;
  const U = HD.util;
  const ui = HD.ui;
  const el = U.el;
  const $ = (id) => document.getElementById(id);

  const POS = {
    tall: {
      key: [268, 700],
      compass: [716, 1146],
      gem: [318, 1078],
      lantern: [760, 760],
      star: [486, 1272],
      richard: [196, 1214],
      snake: [838, 986],
      sign: [150, 900],
    },
    wide: {
      key: [560, 330],
      compass: [1136, 764],
      gem: [426, 706],
      lantern: [1246, 370],
      star: [900, 862],
      richard: [980, 800],
      snake: [1330, 700],
      sign: [660, 600],
    },
  };

  const META = {
    key: { name: '나뭇잎 사이 열쇠', hint: '나뭇잎이 겹친 위쪽, 노란빛이 살짝 새어 나와요.' },
    compass: { name: '바위 뒤 나침반', hint: '바위 두 개가 나란히 있는 곳, 그 뒤를 살펴봐요.' },
    gem: { name: '꽃 사이 보석', hint: '분홍 꽃이 모여 있는 자리, 초록빛 보석이 숨어 있어요.' },
    lantern: { name: '덩굴 사이 등불', hint: '오른쪽 덩굴에 작은 등불이 매달려 있어요.' },
    star: { name: '연못 속 별', hint: '연못 물빛 아래에서 별이 반짝이고 있어요.' },
  };

  const ORDER = ['key', 'gem', 'lantern', 'compass', 'star'];

  function hideArt(root, id) {
    const node = root.querySelector(`[data-art="${id}"]`);
    if (node) {
      node.style.transition = 'opacity .35s ease';
      node.style.opacity = '0';
    }
  }

  function build(root, st) {
    const mode = HD.app.mode();
    const p = POS[mode];
    const coords = ui.coords(root);
    coords.innerHTML = '';
    const found = st.z1.found || [];

    root.insertAdjacentHTML(
      'beforeend',
      `<div class="zone-banner"><h2>MYSTERY FOREST</h2><p>손전등으로 숲을 비추며 숨은 물건 다섯 개를 찾아보세요</p></div>`
    );

    ORDER.forEach((id, i) => {
      const [x, y] = p[id];
      const b = el('button', {
        class: 'hotspot' + (found.includes(id) ? ' found' : ''),
        type: 'button',
        'data-hide': id,
        'aria-label': found.includes(id) ? META[id].name + ' 찾음' : '숨은 물건 찾기',
        style: `left:${x}px;top:${y}px;--delay:${(i * 0.5).toFixed(1)}s`,
      });
      b.innerHTML = `<span class="spark" style="left:${30 + i * 6}%;top:${28 + i * 5}%"></span>`;
      b.addEventListener('click', (ev) => onFind(id, ev, root));
      coords.appendChild(b);
      if (found.includes(id)) hideArt(root, id);
    });

    // 숲의 안내판 — 다섯 물건 힌트를 글로도 보여 줌
    const sign = el('button', { class: 'signpost', type: 'button', 'aria-label': '숲의 안내판 읽기', style: `left:${p.sign[0]}px;top:${p.sign[1]}px` });
    sign.innerHTML = `<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M46 44 L46 104" stroke="#8A5A3B" stroke-width="9" stroke-linecap="round"/><rect x="8" y="10" width="84" height="44" rx="8" fill="#D9A276" stroke="#8A5A3B" stroke-width="4"/><path d="M18 26 L78 26 M18 40 L62 40" stroke="#FFF3E0" stroke-width="4" stroke-linecap="round"/></svg><span>안내판</span>`;
    sign.addEventListener('click', () => showSign());
    coords.appendChild(sign);

    // 리차드
    const rich = el('button', { class: 'zone-hint-btn', type: 'button', 'aria-label': '도마뱀 리차드에게 힌트 묻기', style: `left:${p.richard[0]}px;top:${p.richard[1]}px` });
    rich.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ui.portraitSVG('richard').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span>리차드</span>`;
    rich.addEventListener('click', () => { HD.data.meetReptile('richard'); HD.app.askHint(); });
    coords.appendChild(rich);

    // 지나가는 뱀 (이스터에그)
    const sn = el('button', { class: 'hotspot ghost', type: 'button', 'aria-label': '지나가는 뱀에게 말 걸기', style: `left:${p.snake[0]}px;top:${p.snake[1]}px;width:96px;height:96px` });
    sn.addEventListener('click', () => {
      HD.audio.play('pop');
      HD.data.meetReptile('momshil');
      ui.say([
        { who: 'narr', text: '쉬이이… 잎사귀 뒤에서 작은 뱀이 지나갔어요. 인사도 없이요.' },
        { who: 'richard', text: '쟤는 원래 수줍어서 그래. 내 친구 몽실인데, 강에서 만날 거야.' },
      ]);
    });
    coords.appendChild(sn);

    updateQuest();
    if (!st.z1.greeted) {
      st.z1.greeted = true;
      HD.data.save();
      HD.data.meetReptile('richard');
      ui.notice({
        kicker: 'ZONE 01 · MYSTERY FOREST',
        title: '미스터리 포레스트 안내',
        lines: [
          '여기가 미스터리 포레스트야. 빛 두 개 중 하나는 이 숲에 숨어 있어.',
          '🔦 손전등을 켜 봐. 숨은 물건이 반짝일 거야. 안내판에 다섯 개의 흔적도 적어 뒀어!',
        ],
      });
    }

    /* 다섯 개를 이미 다 찾은 상태로 다시 들어와도 반드시 클리어로 이어진다 */
    if (found.length >= 5) setTimeout(() => complete(root), 600);
  }

  function showSign() {
    HD.audio.play('hover');
    ui.sheet(
      `<h2>숲의 안내판</h2><p class="sheet-kicker">FOREST NOTICE</p>
      <p>“이 숲에 다섯 가지가 숨었다. 손전등을 들고 천천히 둘러보아라.”</p>
      <ul class="sign-list">
        <li>🌿 <b>나뭇잎 사이 열쇠</b> — 잎이 겹친 위쪽, 노란빛</li>
        <li>🪨 <b>바위 뒤 나침반</b> — 나란한 바위 두 개 뒤</li>
        <li>🌸 <b>꽃 사이 보석</b> — 분홍 꽃이 모인 자리</li>
        <li>🏮 <b>덩굴 사이 등불</b> — 오른쪽 덩굴에 매달린 빛</li>
        <li>⭐ <b>연못 속 별</b> — 연못 물빛 아래</li>
      </ul>
      <p class="sign-tip">다 찾으면 나뭇잎에 새겨진 두 숫자가 단서가 돼요.</p>
      <div class="sheet-actions"><button class="btn btn-primary" id="signClose">알겠어요</button></div>`,
      { onOpen: () => ($('signClose').onclick = () => ui.closeSheet()) }
    );
  }

  function updateQuest() {
    const n = (HD.data.state.z1.found || []).length;
    HD.ui.setHud({ show: true, zone: 'MYSTERY FOREST', back: true });
    HD.app.quest(n >= 5 ? '숲의 지도가 완성됐어요!' : '손전등으로 숲에 숨은 물건을 찾아보세요', `${n} / 5`);
  }

  function onFind(id, ev, root) {
    const st = HD.data.state;
    if (st.z1.found.includes(id)) return;
    const rect = HD.ui.stage.getBoundingClientRect();
    const btn = ev.currentTarget;
    const br = btn.getBoundingClientRect();
    HD.audio.play('found');
    st.z1.found.push(id);
    HD.data.save();
    btn.classList.add('found');
    HD.ui.burst(br.left - rect.left + br.width / 2, br.top - rect.top + br.height / 2, 16);
    hideArt(root, id);
    HD.ui.toast(`${META[id].name} 발견!`);
    updateQuest();

    const n = st.z1.found.length;
    const lines = {
      key: '앗, 나뭇잎 사이에서 반짝이는 열쇠를 찾았어!',
      gem: '꽃잎에 가려진 보석이야. 꿈빛처럼 맑네!',
      lantern: '덩굴에 매달린 등불을 켜 두면 길이 환해질 거야.',
      compass: '나침반이 북쪽을 가리키고 있어. 정글 지도가 조금씩 그려져!',
      star: '연못 속에서 별 하나를 건졌어. 이건 지도 조각이야!',
    };
    if (n < 5) HD.ui.say([{ who: 'richard', text: lines[id] }]);
    if (n >= 5) complete(root);
  }

  /* 다섯 개를 다 찾으면 → 단서·빛 지급 → 클리어 시트 → 2R 이동까지 한 번에.
     대화 클릭을 기다리지 않으므로 어떤 경우에도 진행이 멈추지 않는다. */
  let completing = false;
  function complete(root) {
    if (completing) return;
    completing = true;
    HD.data.addItem('bbokari');
    HD.data.addClue('c1');
    HD.data.addJournal('숲의 나뭇잎 문장', '숲에서 다섯 가지를 찾았다. 나뭇잎에 0과 9가 새겨져 있었다. 숲의 첫 번째 빛, 뽁아리가 내려왔다.');
    HD.app.finishZone('z1');
    updateQuest();
    setTimeout(function () {
      completing = false;
      if (HD.ui.current !== 'z1') return;   /* 다른 라운드로 넘어갔으면 시트를 띄우지 않는다 */
      showClearSheet();
    }, 480);
  }

  function showClearSheet() {
    HD.ui.flushDialogue();
    HD.ui.zoneClear({
      kicker: 'ZONE 01 CLEAR',
      title: '숲의 지도가 완성됐어요',
      text: '숨은 물건 다섯 개를 모두 찾았어요.<br />단서 <b>0 · 9</b>와 첫 번째 빛 <b>뽁아리</b>를 손에 넣었어요!',
      note: '따스한 빛줄기 사이로 뽁아리 인형이 천천히 내려왔어요.',
      items: ['bbokari'],
      clue: '숲의 나뭇잎 문장 (0 · 9)',
      nextLabel: '2R · 로스트 리버로 이동',
      secondaryLabel: '정글 지도 보기',
      onNext: function () { HD.app.enterZone('z2'); },
      onSecondary: function () { HD.app.showMap(); },
      onClose: function () { HD.app.showMap(); },
    });
  }

  function hint(st) {
    const left = ORDER.filter((id) => !st.z1.found.includes(id));
    if (!left.length) return ['여긴 다 찾았어! 다음은 강에서 만나자. 몽실이가 기다리고 있을걸?'];
    return [`아직 ${left.length}개 남았어. ${META[left[0]].hint}`, '손전등(🔦)을 켜면 숨은 물건이 더 환하게 빛나. 안내판도 읽어 봐!'];
  }

  HD.zones = HD.zones || {};
  HD.zones.z1 = { build, hint };
})();
