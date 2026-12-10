/* 구역 4 — 드림 트레저 : 암호 0914 + 여덟 개의 소켓 + DREAM CRYSTAL */
(function () {
  'use strict';
  const HD = window.HD;
  const U = HD.util;
  const ui = HD.ui;
  const el = U.el;

  const LAYOUT = {
    tall: { chest: [500, 1210], foxiny: [610, 1090], lock: [500, 1250], hanquokka: [500, 800], munui: [286, 1040], richard: [150, 1560] },
    wide: { chest: [760, 800], foxiny: [884, 700], lock: [760, 812], hanquokka: [760, 470], munui: [470, 620], richard: [240, 900] },
  };

  const CODE = '0914';

  function build(root, st) {
    const L = LAYOUT[HD.app.mode()];
    const coords = ui.coords(root);
    coords.innerHTML = '';
    const z = st.z4;

    root.insertAdjacentHTML(
      'beforeend',
      `<div class="zone-banner"><h2>DREAM TREASURE</h2><p>단서로 암호를 풀고, 여덟 개의 빛을 소켓에 끼워요</p></div>`
    );

    // 폭시니 (상자 위에서 자고 있음)
    if (!st.items.includes('foxiny')) {
      const f = el('button', { class: 'pickup foxiny-btn', type: 'button', 'data-pickup': 'foxiny', 'aria-label': '폭시니 인형 깨우기', style: `left:${L.foxiny[0]}px;top:${L.foxiny[1]}px` });
      f.innerHTML = `<img src="assets/skzoo/foxiny.png" alt="" /><span class="zzz">z z</span>`;
      f.addEventListener('click', () => {
        HD.data.addItem('foxiny');
        HD.audio.play('pop');
        f.remove();
        ui.toast('폭시니 인형을 깨웠어요!');
        ui.say([
          { who: 'richard', text: '폭시니가 상자 위에서 자고 있었네! 이제 일곱 번째 빛이야.' },
          { who: 'richard', text: '상자 암호는 수첩 속 숫자들이야. 어느 구역에서 먼저 만났는지 떠올려 봐.' },
        ]);
        updateQuest();
      });
      coords.appendChild(f);
    }

    // 자물쇠
    if (!z.code) {
      const lock = el('button', { class: 'zone-hint-btn chest-lock', type: 'button', 'aria-label': '보물상자 암호 입력하기', style: `left:${L.lock[0]}px;top:${L.lock[1]}px` });
      lock.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="24" y="46" width="52" height="34" rx="8" fill="none" stroke="#FFE1CE" stroke-width="7"/><path d="M36 46V36a14 14 0 0 1 28 0v10" fill="none" stroke="#FFE1CE" stroke-width="7"/><circle cx="50" cy="62" r="5" fill="#FFE1CE"/></svg><span>암호 입력</span>`;
      lock.addEventListener('click', () => openLock());
      coords.appendChild(lock);
    } else {
      openChestVisual(root, false);
      addSocketButton(coords);
    }

    // 무늬
    const munui = el('button', { class: 'hotspot ghost', type: 'button', 'aria-label': '카멜레온 무늬에게 말 걸기', style: `left:${L.munui[0]}px;top:${L.munui[1]}px;width:110px;height:110px` });
    munui.addEventListener('click', talkMunui);
    coords.appendChild(munui);

    // 리차드
    const rich = el('button', { class: 'zone-hint-btn', type: 'button', 'aria-label': '리차드에게 힌트 묻기', style: `left:${L.richard[0]}px;top:${L.richard[1]}px` });
    rich.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ui.portraitSVG('richard').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span>리차드</span>`;
    rich.addEventListener('click', () => { HD.data.meetReptile('richard'); HD.app.askHint(); });
    coords.appendChild(rich);

    // 상자 위 울프찬 (암호를 풀면 등장)
    if (z.code && !st.items.includes('wolfchan')) {
      spawnWolfchan(root);
    }
    // 마지막 소켓용 한쿼카
    if (z.placed.length >= 7 && !st.items.includes('hanquokka')) {
      spawnHanquokka(root);
    }
    if (z.code) openChestVisual(root, false);
    updateQuest();

    if (!z.greeted) {
      z.greeted = true;
      HD.data.save();
      HD.data.meetReptile('munui');
      ui.notice({
        kicker: 'ZONE 04 · DREAM TREASURE',
        who: 'munui',
        title: '드림 트레저 안내',
        lines: [
          { who: 'munui', text: '드디어 왔구나. 나는 이 꿈의 색을 지키는 카멜레온, 무늬야.' },
          { who: 'munui', text: '상자에는 네 자리 암호가 걸려 있어. 네가 모은 단서가 그대로 암호가 돼.' },
          '서두르지 마. 수첩을 펼쳐서 어느 구역에서 어떤 숫자를 만났는지 떠올려 보자.',
        ],
      });
    }
  }

  function openChestVisual(root, animate) {
    const chest = document.querySelector('.screen.active .chest') || document.querySelector('.chest');
    if (chest) chest.classList.add('open');
    if (animate) {
      const L = LAYOUT[HD.app.mode()];
      const p = ui.project(L.chest[0], L.chest[1]);
      ui.burst(p.x, p.y, 34);
      ui.confetti(44);
    }
  }

  /* ---------- 암호 입력 ---------- */
  function openLock() {
    const st = HD.data.state;
    let input = '';
    let tries = 0;

    const render = () => {
      const display = [0, 1, 2, 3].map((i) => `<span class="${input[i] ? 'filled' : ''}">${input[i] || ''}</span>`).join('');
      const body = `
        <h2>보물상자 암호</h2>
        <p class="sheet-kicker">DREAM LOCK · 4 DIGITS</p>
        <div class="lock-code">${display}</div>
        <div class="keypad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join('')}
          <button type="button" class="k-del" data-k="del">지움</button>
          <button type="button" data-k="0">0</button>
          <button type="button" class="k-ok" data-k="ok">열기</button>
        </div>
        <p class="lock-hint" id="lockHint">${st.clues.length === 3 ? '단서를 모은 순서대로 이어 붙여 보세요.' : '단서가 부족하면 지도로 돌아가 이전 구역을 확인해요.'}</p>
        <div class="sheet-actions"><button class="btn btn-ghost" id="showClue">단서 보기</button></div>`;
      ui.sheet(body, {
        onOpen(node) {
          node.querySelectorAll('[data-k]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const k = btn.dataset.k;
              HD.audio.play('tap');
              if (k === 'del') input = input.slice(0, -1);
              else if (k === 'ok') {
                if (input.length < 4) { ui.toast('네 자리를 모두 채워 주세요'); return; }
                if (input === CODE) return success();
                wrong(input);
                return;
              } else if (input.length < 4) input += k;
              const disp = node.querySelector('.lock-code');
              if (disp) disp.innerHTML = [0, 1, 2, 3].map((i) => `<span class="${input[i] ? 'filled' : ''}">${input[i] || ''}</span>`).join('');
            });
          });
          node.querySelector('#showClue').onclick = () => { ui.closeSheet(); HD.app.openNotebook(); };
        },
      });
    };

    const wrong = (val) => {
      tries++;
      HD.audio.play('wrong');
      const panel = document.querySelector('.lock-code');
      if (panel) panel.classList.add('wrong');
      setTimeout(() => panel && panel.classList.remove('wrong'), 450);
      const hint = document.querySelector('#lockHint');
      if (hint) {
        hint.innerHTML = tries >= 2 ? '힌트 · 화면 어딘가에 반짝이는 네 숫자가 있어. 한이에게 가장 특별한 날을 떠올려 봐.' : `‘${val}’은 아니에요. 모은 단서를 순서대로 확인해 보세요.`;
      }
      input = '';
      const disp = document.querySelector('.lock-code');
      if (disp) disp.innerHTML = [0, 1, 2, 3].map(() => `<span></span>`).join('');
    };

    const success = () => {
      const st2 = HD.data.state;
      if (st2.z4.code) return;
      st2.z4.code = true;
      HD.data.save();
      ui.closeSheet();
      HD.audio.play('unlock');
      const root = ui.screens.z4;
      const lock = root.querySelector('.chest-lock');
      if (lock) lock.remove();
      openChestVisual(root, true);
      ui.toast('보물상자가 열렸어요! 여덟 개의 소켓이 반짝여요', 3000);
      spawnWolfchan(root);
      addSocketButton(ui.coords(root));
      updateQuest();
      /* 상자가 열리면 곧바로 소켓 판이 보이도록 자동으로 띄운다 */
      setTimeout(() => {
        if (ui.current === 'z4') openSockets();
      }, 780);
    };

    render();
  }

  function spawnWolfchan(root) {
    const L = LAYOUT[HD.app.mode()];
    if (root.querySelector('[data-pickup="wolfchan"]')) return;
    const it = HD.data.items.find((d) => d.key === 'wolfchan');
    const b = el('button', { class: 'pickup appear', type: 'button', 'data-pickup': 'wolfchan', 'aria-label': '울프찬 인형 줍기', style: `left:${L.chest[0] - 40}px;top:${L.chest[1] - 190}px` });
    b.innerHTML = `<img src="${it.img}" alt="" />`;
    b.addEventListener('click', () => {
      HD.data.addItem('wolfchan');
      HD.audio.play('found');
      b.remove();
      ui.toast('울프찬 획득!');
      updateQuest();
      setTimeout(openSockets, 380);
    });
    ui.coords(root).appendChild(b);
    HD.audio.play('sparkle');
  }

  function spawnHanquokka(root) {
    const L = LAYOUT[HD.app.mode()];
    if (root.querySelector('[data-pickup="hanquokka"]')) return;
    const b = el('button', { class: 'pickup hanquokka-btn appear', type: 'button', 'data-pickup': 'hanquokka', 'aria-label': '한쿼카 인형 만나기', style: `left:${L.hanquokka[0]}px;top:${L.hanquokka[1]}px` });
    b.innerHTML = `<img src="assets/skzoo/hanquokka.png" alt="" />`;
    b.addEventListener('click', () => {
      HD.data.addItem('hanquokka');
      HD.audio.play('fanfare');
      b.remove();
      const p = ui.project(L.hanquokka[0], L.hanquokka[1]);
      ui.burst(p.x, p.y, 30);
      ui.confetti(60);
      HD.data.state.z4.han = true;
      HD.data.save();
      ui.toast('한쿼카가 마지막 소켓에 앉았어요!', 3200);
      updateQuest();
      setTimeout(openSockets, 700);
    });
    ui.coords(root).appendChild(b);
    HD.audio.play('sparkle');
    ui.toast('나무 위에서 무언가 톡 떨어졌어요', 3200);
    ui.say([
      { who: 'narr', text: '마지막 소켓이 비어 있었어요. 그때, 나무 위에서 작은 쿼카가 톡 떨어졌어요.' },
      { who: 'han', text: '“기다렸어! 마지막 한 조각은 바로 나야. 나는 한이의 꿈을 지키는 한쿼카거든.”' },
      { who: 'richard', text: '한쿼카까지… 이제 진짜 여덟 개가 다 모였어!' },
    ]);
  }

  /* ---------- 소켓 ---------- */
  /* 열린 보물상자 아래에 남는 「소켓 열기」 버튼 */
  function addSocketButton(coords) {
    if (!coords || coords.querySelector('.socket-open')) return;
    const L = LAYOUT[HD.app.mode()];
    const placed = (HD.data.state.z4.placed || []).length;
    const b = el('button', { class: 'socket-open', type: 'button', 'aria-label': '보물상자 소켓 열기', style: `left:${L.chest[0]}px;top:${L.chest[1] + 125}px` });
    b.innerHTML = `<span class="so-dots">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<i class="${i < placed ? 'on' : ''}"></i>`).join('')}</span><span class="so-label">소켓 열기 ${placed} / 8</span>`;
    b.addEventListener('click', () => { HD.audio.play('tap'); openSockets(); });
    coords.appendChild(b);
  }

  function syncSocketButton() {
    const b = document.querySelector('.screen.active .socket-open') || document.querySelector('.socket-open');
    if (!b) return;
    const placed = (HD.data.state.z4.placed || []).length;
    b.querySelectorAll('.so-dots i').forEach((d, i) => d.classList.toggle('on', i < placed));
    const label = b.querySelector('.so-label');
    if (label) label.textContent = `소켓 열기 ${placed} / 8`;
  }

  function openSockets() {
    const st = HD.data.state;
    const z = st.z4;
    const keys = HD.data.items.map((x) => x.key);
    let placed = (z.placed || []).slice();

    const thumb = (key) => {
      const it = HD.data.items.find((x) => x.key === key);
      return `<img src="${it.img}" alt="" />`;
    };

    const render = () => {
      const sockets = keys
        .map((k, i) => {
          const filled = placed.includes(k);
          const it = HD.data.items.find((x) => x.key === k);
          return `<button class="socket-cell ${filled ? 'filled' : ''}" type="button" data-socket="${k}" aria-label="${filled ? it.name + ' 끼움' : '소켓 ' + (i + 1)}">
            ${filled ? thumb(k) : `<span class="socket-q">${i + 1}</span>`}
          </button>`;
        })
        .join('');
      const tray = keys
        .filter((k) => st.items.includes(k))
        .map((k) => {
          const used = placed.includes(k);
          const it = HD.data.items.find((x) => x.key === k);
          return `<button class="tray-cell ${used ? 'used' : ''}" type="button" data-tray="${k}" aria-label="${it.name}">
            ${thumb(k)}<span>${it.name}</span>
          </button>`;
        })
        .join('');
      const done = placed.length >= 8;
      ui.sheet(
        `<h2>보물상자 소켓</h2><p class="sheet-kicker">DREAM SOCKETS · 8 LIGHTS</p>
        <p class="socket-lead">뚜껑이 열린 상자 안에서 <b>여덟 개의 소켓</b>이 반짝이고 있어요.<br />모은 빛을 자기 자리에 하나씩 끼워 주세요.</p>
        <p>빛을 끼울 때마다 소켓이 채워져요. <b>${placed.length} / 8</b></p>
        <div class="socket-grid">${sockets}</div>
        <p class="sheet-kicker" style="margin-top:14px">MY LIGHTS</p>
        <div class="socket-tray">${tray}</div>
        <div class="sheet-actions">
          <button class="btn btn-ghost" id="fillAll">한 번에 끼우기</button>
          ${done ? `<button class="btn btn-primary" id="finishCrystal">DREAM CRYSTAL ✦</button>` : ''}
        </div>
        ${done ? '' : '<p class="socket-note">마지막 한 조각은 어디에 있을까요? 소켓을 다 채우면 알 수 있어요.</p>'}`,
        {
          onOpen(node) {
            node.querySelectorAll('[data-tray]').forEach((btn) => btn.addEventListener('click', () => place(btn.dataset.tray)));
            node.querySelectorAll('[data-socket]').forEach((btn) => {
              const k = btn.dataset.socket;
              if (!placed.includes(k)) btn.addEventListener('click', () => place(k));
            });
            const fa = node.querySelector('#fillAll');
            if (fa) fa.addEventListener('click', () => {
              keys.forEach((k) => { if (st.items.includes(k) && !placed.includes(k)) placed.push(k); });
              z.placed = placed.slice();
              HD.data.save();
              HD.audio.play('unlock');
              render();
              syncSocketButton();
              updateQuest();
              if (placed.length >= 7) setTimeout(hanStep, 500);
            });
            const fin = node.querySelector('#finishCrystal');
            if (fin) fin.addEventListener('click', crystal);
          },
        }
      );
    };

    const place = (k) => {
      if (placed.includes(k)) return;
      if (!st.items.includes(k)) return;
      placed.push(k);
      z.placed = placed.slice();
      HD.data.save();
      HD.audio.play('pop');
      render();
      syncSocketButton();
      updateQuest();
      if (placed.length >= 7) setTimeout(hanStep, 420);
    };

    const hanStep = () => {
      if (placed.length < 7) return;
      if (st.items.includes('hanquokka')) return;   /* 이미 마지막 빛을 얻었으면 소켓 시트를 그대로 둔다 */
      ui.closeSheet();
      spawnHanquokka(ui.screens.z4);
    };

    const crystal = () => {
      ui.closeSheet();
      HD.ui.hideHint();
      if (!st.z4.cleared) {
        st.z4.cleared = true;
        HD.data.state.zones.z4 = true;
        HD.data.save();
        HD.data.addJournal('여덟 개의 빛', '보물상자 암호를 풀고 여덟 개의 빛을 모두 소켓에 끼웠다. 꿈의 결정 DREAM CRYSTAL이 깨어났다.');
      }
      HD.app.showEnding();
    };

    render();
  }

  function talkMunui() {
    const st = HD.data.state;
    HD.data.meetReptile('munui');
    if (st.z4.code) {
      ui.say([{ who: 'munui', text: '소켓에 친구들을 끼워 봐. 그러면 꿈의 결정이 네 앞에 나타날 거야.' }]);
      return;
    }
    ui.say([
      { who: 'munui', text: '내 색은 네가 기대하는 대로 변해. 지금은 복숭아빛이야.' },
      { who: 'munui', text: '암호는 네가 모은 단서 그대로야. 내 색이 계절마다 바뀌듯, 숫자도 네가 걸어온 순서를 따라가.' },
    ]);
  }

  function updateQuest() {
    const st = HD.data.state;
    const z = st.z4;
    HD.ui.setHud({ show: true, zone: 'DREAM TREASURE', back: true });
    let t = '단서를 모아 보물상자 암호를 풀어요';
    let c = `${st.items.length} / 8`;
    if (z.code && !st.items.includes('wolfchan')) { t = '상자에서 나온 빛을 주워요'; }
    else if (z.code) { t = '여덟 개의 빛을 소켓에 끼워 DREAM CRYSTAL을 깨워요'; c = `${z.placed.length} / 8`; }
    if (st.crystal) { t = '꿈의 결정이 깨어났어요!'; c = 'CLEAR'; }
    HD.app.quest(t, c);
  }

  function hint(st) {
    const z = st.z4;
    const lines = [];
    if (!st.items.includes('foxiny')) lines.push('상자 위에서 자고 있는 폭시니를 먼저 깨워 봐.');
    if (!z.code) {
      lines.push('암호는 네 자리야. 수첩에 모은 단서가 가리키는 숫자를, 단서를 얻은 순서대로 이어 붙여 봐.');
      if (st.clues.length < 3) lines.push('아직 단서가 부족해. 지도로 돌아가 이전 구역을 다시 살펴볼까?');
      else lines.push('세 단서가 다 모였네. 숲에서 만난 것부터, 강, 사원 순서로 숫자를 놓아 봐.');
    } else if (!st.items.includes('wolfchan')) {
      lines.push('열린 상자 안을 들여다봐. 빛이 하나 더 있어.');
    } else {
      lines.push('소켓에 빛을 하나씩 끼워 봐. 다 채우면 마지막 한 조각이 나타날 거야.');
    }
    return lines;
  }

  HD.zones = HD.zones || {};
  HD.zones.z4 = { build, hint };
})();
