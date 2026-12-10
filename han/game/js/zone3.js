/* 구역 3 — 시크릿 템플 : 벽화 이야기 순서 퍼즐(1~4번 슬롯) + 숨은 스위치 + 고대 문 */
(function () {
  'use strict';
  const HD = window.HD;
  const U = HD.util;
  const ui = HD.ui;
  const el = U.el;
  const $ = (id) => document.getElementById(id);

  /* 정답 순서 — 석판 수수께끼를 읽어야만 알 수 있는, 직관적이지 않은 순서 */
  const ORDER = ['water', 'moon', 'sun', 'tree'];
  /* 화면에 놓이는 벽화 카드 순서는 정답과 다르게 섞어 둡니다 */
  const CARD_ORDER = ['tree', 'sun', 'moon', 'water'];
  const NAME = { sun: '해', tree: '생명의 나무', water: '맑은 물', moon: '고요한 달' };
  const SHORT = { sun: '해', tree: '나무', water: '물', moon: '달' };
  /* 석판 수수께끼 — ORDER 와 1:1로 대응하지만 이름을 직접 말하지 않아요.
     그림 속 단서(별 4개 · 불꽃 8갈래 · 열매 3개)를 세면 풀립니다. */
  const RIDDLE = [
    '① 소리 없이 굽이치며 대지를 적시는 맑은 흐름이 깨어나고',
    '② 그 위로 고요한 어둠 속에 네 개의 별을 품은 은빛 조각이 떠오른다',
    '③ 밤이 걷히면 여덟 갈래 불꽃 같은 황금빛 눈이 하늘을 비추고',
    '④ 마지막으로 그 빛을 머금은 세 개의 황금 열매가 초록 가지 끝에 맺힌다',
  ];

  const LAYOUT = {
    tall: { statues: { jiniret: [150, 1180], puppym: [850, 1180] } },
    wide: { statues: { jiniret: [180, 700], puppym: [1320, 700] } },
  };

  /* ---------- 벽화 그림 ---------- */
  function symBody(id) {
    if (id === 'sun') {
      return `<circle cx="50" cy="50" r="21" fill="url(#mbGold)" stroke="#B9873F" stroke-width="2"/>
        <circle cx="50" cy="50" r="13" fill="none" stroke="#FFF3D2" stroke-width="2" opacity=".85"/>
        <circle cx="50" cy="50" r="5" fill="#FFF6E2"/>
        <g stroke="#D9A24A" stroke-width="4" stroke-linecap="round">
          <path d="M50 16 L50 8"/><path d="M50 84 L50 92"/><path d="M16 50 L8 50"/><path d="M84 50 L92 50"/>
          <path d="M26 26 L20 20"/><path d="M74 74 L80 80"/><path d="M74 26 L80 20"/><path d="M26 74 L20 80"/>
        </g>
        <g fill="#E9B45E" opacity=".9">
          <circle cx="24" cy="24" r="2.4"/><circle cx="76" cy="24" r="2.4"/><circle cx="24" cy="76" r="2.4"/><circle cx="76" cy="76" r="2.4"/>
        </g>`;
    }
    if (id === 'tree') {
      return `
        <path d="M50 92 L50 56" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/>
        <path d="M50 74 L36 62 M50 68 L64 58" stroke="#8A5A3B" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M50 92 q-12 4 -20 0 M50 92 q12 4 20 0" stroke="#8A5A3B" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="36" r="19" fill="#2E7D63"/>
        <circle cx="34" cy="45" r="13" fill="#3FA07F"/>
        <circle cx="66" cy="45" r="13" fill="#57B893"/>
        <circle cx="42" cy="26" r="10" fill="#6FD3AE" opacity=".85"/>
        <g fill="#F6C87A"><circle cx="38" cy="40" r="2.6"/><circle cx="60" cy="32" r="2.4"/><circle cx="64" cy="50" r="2.2"/></g>`;
    }
    if (id === 'water') {
      return `
        <g stroke="#5FC4B4" stroke-width="5" fill="none" stroke-linecap="round">
          <path d="M12 34 q10 9 20 0 q10 -9 20 0 q10 9 20 0 q8 -7 16 0"/>
          <path d="M12 52 q10 9 20 0 q10 -9 20 0 q10 9 20 0 q8 -7 16 0"/>
          <path d="M12 70 q10 9 20 0 q10 -9 20 0 q10 9 20 0 q8 -7 16 0"/>
        </g>
        <g fill="#9BE3D6" opacity=".95"><circle cx="30" cy="22" r="3"/><circle cx="70" cy="24" r="2.2"/></g>
        <path d="M50 18 q6 9 0 13 q-6 -4 0 -13Z" fill="#BFF0E6"/>`;
    }
    /* moon — 단서: 달 옆에 별 4개 */
    return `
      <circle cx="50" cy="52" r="30" fill="#2B3B4E"/>
      <path d="M58 30 A24 24 0 1 0 58 74 A20 20 0 1 1 58 30Z" fill="url(#mbMoon)" stroke="#C9A985" stroke-width="1.8"/>
      <g fill="#F6C87A">
        <path d="M74 24 l2.6 6 6 2.6 -6 2.6 -2.6 6 -2.6 -6 -6 -2.6 6 -2.6Z"/>
        <path d="M30 26 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2Z"/>
        <path d="M74 66 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2Z"/>
        <path d="M34 70 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6Z"/>
      </g>
      <g fill="#9FB6CE" opacity=".55"><ellipse cx="26" cy="48" rx="9" ry="3.4"/><ellipse cx="70" cy="84" rx="7" ry="2.8"/></g>`;
  }

  function sym(id) {
    return `<svg class="mp-sym" viewBox="0 0 100 100" aria-hidden="true">${symBody(id)}</svg>`;
  }

  function symIn(id, scale) {
    return `<g transform="translate(-50 -50) scale(${scale})">${symBody(id)}</g>`;
  }

  function muralArt(id) {
    return `<svg class="mb-art" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="0" y="0" width="120" height="120" fill="url(#mbStone)"/>
      <g fill="none" stroke="#B08A5C" opacity=".45">
        <rect x="6" y="6" width="108" height="108" rx="5" stroke-width="1.6"/>
        <rect x="10" y="10" width="100" height="100" rx="3" stroke-width="1" stroke-dasharray="3 6" opacity=".7"/>
      </g>
      <g stroke="#C9AE8C" stroke-width="1" opacity=".4" fill="none">
        <path d="M14 100 q22 -9 40 2 q18 9 34 -3"/>
        <path d="M20 22 q10 7 5 17"/>
        <path d="M98 88 q-8 6 -3 14"/>
        <path d="M16 62 q7 3 6 11"/>
      </g>
      <g opacity=".45" fill="#FFF8EC">
        <circle cx="18" cy="30" r="1.5"/><circle cx="102" cy="34" r="1.2"/><circle cx="30" cy="96" r="1.1"/>
        <circle cx="96" cy="70" r="1.3"/><circle cx="60" cy="14" r="1.2"/>
      </g>
      <g class="mb-art-stone" transform="translate(60 58)">
        <circle r="48" fill="#FCF4E7" opacity=".72"/>
        <circle r="48" fill="none" stroke="#C9AE8C" stroke-width="1.4" opacity=".9"/>
        <circle r="43" fill="none" stroke="#D8BE99" stroke-width="1" stroke-dasharray="2 5" opacity=".85"/>
        <circle r="48" fill="none" stroke="#FFFDF6" stroke-width="1" opacity=".5"/>
        ${symIn(id, 0.92)}
      </g>
      <g fill="#A9855C" opacity=".5">
        <circle cx="48" cy="112" r="1.6"/><circle cx="56" cy="112" r="1.6"/><circle cx="64" cy="112" r="1.6"/><circle cx="72" cy="112" r="1.6"/>
      </g>
      <rect x="0" y="0" width="120" height="120" fill="url(#mbVig)" opacity=".6"/>
    </svg>`;
  }

  function defsSVG() {
    return `<svg class="mb-defs" width="0" height="0" aria-hidden="true"><defs>
      <linearGradient id="mbStone" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stop-color="#F4E7D2"/><stop offset="0.55" stop-color="#E7D3B6"/><stop offset="1" stop-color="#D8C0A0"/>
      </linearGradient>
      <linearGradient id="mbGold" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stop-color="#FFE9AF"/><stop offset="0.5" stop-color="#F0BE63"/><stop offset="1" stop-color="#C78F3C"/>
      </linearGradient>
      <linearGradient id="mbMoon" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFF8E8"/><stop offset="1" stop-color="#E4D3B8"/>
      </linearGradient>
      <linearGradient id="mbTablet" x1="0" y1="0" x2="0.5" y2="1">
        <stop offset="0" stop-color="#EFE0C8"/><stop offset="0.6" stop-color="#DCC5A4"/><stop offset="1" stop-color="#CBB08D"/>
      </linearGradient>
      <radialGradient id="mbVig" cx="0.5" cy="0.45" r="0.72">
        <stop offset="0.6" stop-color="#8A6A45" stop-opacity="0"/><stop offset="1" stop-color="#7A5A38" stop-opacity="0.3"/>
      </radialGradient>
    </defs></svg>`;
  }

  /* ---------- 보드 ---------- */
  function boardHTML(z) {
    return `${defsSVG()}
      <div class="mb-top">
        <div class="mb-steps">
          <span class="mb-step on" data-step="1">1</span>
          <i></i>
          <span class="mb-step" data-step="2">2</span>
          <i></i>
          <span class="mb-step" data-step="3">3</span>
        </div>
        <button class="mb-read" id="mbRead" type="button">🔍 석판 크게 읽기</button>
      </div>

      <button class="mb-stele" id="mbStele" type="button" aria-label="고대 석판 — 벽화 수수께끼 읽기">
        <span class="mb-stele-cap">고대 석판 · 벽화가 말하는 수수께끼</span>
        <p class="mb-stele-text">${RIDDLE.join('<br />')}</p>
        <span class="mb-stele-order">
          <i class="mb-stele-q">1 · ?</i><i class="mb-stele-q">2 · ?</i><i class="mb-stele-q">3 · ?</i><i class="mb-stele-q">4 · ?</i>
        </span>
        <span class="mb-stele-foot">수수께끼를 풀어 벽화 4장을 1~4번 자리에 놓아요</span>
      </button>

      <div class="mb-slots" id="mbSlots" aria-label="벽화 순서 자리"></div>
      <div class="mb-cards" id="mbCards" aria-label="벽화 조각"></div>

      <div class="mb-foot">
        <button class="mb-switch" id="mbSwitch" type="button" aria-pressed="false">
          <span class="mb-sw-ico">◈</span>
          <span class="mb-sw-txt"><b>숨은 스위치</b><small>왼쪽 기둥 아래 · 이끼 낀 곳</small></span>
          <span class="mb-sw-state">잠김</span>
        </button>
        <div class="mb-help">
          <button type="button" class="mb-help-btn" data-who="ggomul">꼬물 힌트</button>
          <button type="button" class="mb-help-btn" data-who="richard">리차드 힌트</button>
        </div>
      </div>`;
  }

  function slotsHTML(z) {
    return ORDER.map((_, i) => {
      const id = z.seq[i];
      return `<button class="mb-slot${id ? ' filled' : ''}" type="button" data-slot="${i}" aria-label="${i + 1}번 자리 ${id ? SHORT[id] : '비어 있음'}">
        <span class="mb-num">${i + 1}번</span>
        <span class="mb-hole">${id ? sym(id) : '<span class="mb-q">?</span>'}</span>
      </button>`;
    }).join('');
  }

  function cardsHTML(z) {
    return CARD_ORDER.map((id) => {
      const used = z.seq.includes(id);
      return `<button class="mb-card${used ? ' used' : ''}" type="button" data-mural="${id}" aria-label="${NAME[id]} 벽화${used ? ' — 다시 누르면 빼기' : ' 놓기'}">
        ${muralArt(id)}
        <span class="mb-card-name">${NAME[id]}</span>
        <span class="mb-card-tag">${used ? '빼기' : '누르면 다음 자리로'}</span>
      </button>`;
    }).join('');
  }

  function build(root, st) {
    const coords = ui.coords(root);
    coords.innerHTML = '';
    const z = st.z3;
    if (!Array.isArray(z.seq)) z.seq = [];
    if (z.seq.length === 4 && z.seq.every((k, i) => k === ORDER[i])) z.seqOk = true;

    root.insertAdjacentHTML(
      'beforeend',
      `<div class="zone-banner"><h2>SECRET TEMPLE</h2><p>석판의 수수께끼를 풀어 벽화를 놓고, 숨은 스위치로 고대 문을 열어요</p></div>`
    );

    const board = el('div', { class: 'mural-board' + (z.opened ? ' solved' : ''), id: 'muralBoard' });
    board.innerHTML = boardHTML(z);
    root.appendChild(board);
    bindBoard(root);

    renderBoard(root, true);

    if (z.opened) {
      openDoorVisual(root, false);
      revealLights(root, false);
    }
    updateQuest();

    if (!z.greeted) {
      z.greeted = true;
      HD.data.save();
      HD.data.meetReptile('ggomul');
      ui.notice({
        kicker: 'ZONE 03 · SECRET TEMPLE',
        who: 'ggomul',
        title: '시크릿 템플 안내',
        lines: [
          { who: 'ggomul', text: '여긴 옛날 꿈을 지키던 사원이야. 석판에 새겨진 수수께끼를 읽고 1~4번 자리에 벽화를 놓아 봐.' },
          { who: 'ggomul', text: '석판이 순서를 바로 말해 주진 않아. 그림 속 단서를 세어 보면 길이 보일 거야.' },
          '순서를 맞추면 왼쪽 기둥 아래 숨은 스위치가 깨어날 거야. 그걸 누르면 문이 열려!',
        ],
      });
    }
  }

  function bindBoard(root) {
    const board = $('muralBoard');
    if (!board) return;
    const read = $('mbRead');
    if (read) read.addEventListener('click', showStele);
    const stele = $('mbStele');
    if (stele) stele.addEventListener('click', showStele);

    board.addEventListener('click', (e) => {
      const card = e.target.closest('[data-mural]');
      if (card) { place(card.dataset.mural, root); return; }
      const slot = e.target.closest('[data-slot]');
      if (slot) { removeAt(+slot.dataset.slot, root); return; }
      const help = e.target.closest('.mb-help-btn');
      if (help) {
        HD.data.meetReptile(help.dataset.who);
        HD.app.askHint();
      }
    });

    const sw = $('mbSwitch');
    if (sw) sw.addEventListener('click', () => pressSwitch(root));
  }

  function renderBoard(root, first) {
    const z = HD.data.state.z3;
    const slots = $('mbSlots');
    if (slots) {
      const prev = slots.dataset.sig || '';
      const sig = z.seq.join(',');
      slots.innerHTML = slotsHTML(z);
      slots.dataset.sig = sig;
      if (!first && sig !== prev && z.seq.length) {
        const last = slots.querySelectorAll('.mb-slot')[z.seq.length - 1];
        if (last) {
          last.classList.add('pop');
          const r = last.getBoundingClientRect();
          const st = ui.stage.getBoundingClientRect();
          HD.ui.burst(r.left - st.left + r.width / 2, r.top - st.top + r.height / 2, 8);
        }
      }
    }
    const cards = $('mbCards');
    if (cards) cards.innerHTML = cardsHTML(z);

    const board = $('muralBoard');
    if (board) {
      board.classList.toggle('order-ok', !!z.seqOk);
      board.classList.toggle('opened', !!z.opened);
      board.classList.toggle('solved', !!z.opened);
      board.querySelectorAll('.mb-step').forEach((n) => {
        const i = +n.dataset.step;
        n.classList.toggle('on', !!((i === 1 && !z.seqOk) || (i === 2 && z.seqOk && !z.opened) || (i === 3 && z.opened)));
        n.classList.toggle('done', !!((i === 1 && z.seqOk) || (i === 2 && z.opened) || (i === 3 && z.cleared)));
      });
    }
    const sw = $('mbSwitch');
    if (sw) {
      sw.disabled = !z.seqOk || !!z.plate;
      sw.classList.toggle('awake', !!z.seqOk && !z.plate);
      sw.classList.toggle('on', !!z.plate);
      sw.setAttribute('aria-pressed', String(!!z.plate));
      const st = sw.querySelector('.mb-sw-state');
      if (st) st.textContent = z.plate ? '켜짐' : z.seqOk ? '눌러요!' : '잠김';
      const txt = sw.querySelector('.mb-sw-txt small');
      if (txt) txt.textContent = z.plate ? '이끼 낀 스위치가 켜졌어요' : z.seqOk ? '지금 눌러요 — 순서를 맞췄어요!' : '벽화 순서를 먼저 맞춰요';
    }
    updateQuest();
  }

  /* ---------- 조작 ---------- */
  function place(id, root) {
    const z = HD.data.state.z3;
    if (z.opened) return;
    const i = z.seq.indexOf(id);
    if (i >= 0) {
      z.seq.splice(i, 1);
      z.seqOk = false;
      HD.data.save();
      HD.audio.play('tap');
      renderBoard(root);
      return;
    }
    if (z.seq.length >= 4) {
      ui.toast('자리가 다 찼어요 · 놓은 벽화를 눌러 빼세요');
      return;
    }
    z.seq.push(id);
    z.seqOk = false;
    HD.data.save();
    HD.audio.play('stone');
    renderBoard(root);
    if (z.seq.length === 4) setTimeout(() => check(root), 260);
  }

  function removeAt(i, root) {
    const z = HD.data.state.z3;
    if (z.opened || !z.seq[i]) return;
    z.seq.splice(i, 1);
    z.seqOk = false;
    HD.data.save();
    HD.audio.play('tap');
    renderBoard(root);
  }

  function check(root) {
    const z = HD.data.state.z3;
    if (z.opened || z.seq.length < 4) return;
    const board = $('muralBoard');
    const right = z.seq.every((k, i) => k === ORDER[i]);
    if (right) {
      z.seqOk = true;
      HD.data.save();
      HD.audio.play('unlock');
      ui.toast('벽화의 이야기 순서를 맞췄어요!');
      if (board) board.classList.add('order-ok');
      renderBoard(root);
      maybeOpen(root);
      const st = ui.stage.getBoundingClientRect();
      HD.ui.burst(st.width / 2, st.height * 0.42, 26);
      setTimeout(() => {
        ui.clearDialogue();
        ui.say([
          { who: 'ggomul', text: '정확해! 물 → 달 → 해 → 나무. 석판의 수수께끼 그대로야.' },
          { who: 'richard', text: '이제 왼쪽 기둥 아래 숨은 스위치가 빛날 거야. 눌러 봐!' },
        ]);
      }, 220);
      return;
    }
    HD.audio.play('wrong');
    ui.toast('이야기 순서와 달라요 — 석판을 다시 봐요');
    if (board) {
      board.classList.add('wrong');
      board.querySelectorAll('.mb-slot').forEach((n) => n.classList.add('shake'));
    }
    setTimeout(() => {
      z.seq = [];
      z.seqOk = false;
      HD.data.save();
      if (board) board.classList.remove('wrong');
      renderBoard(root);
    }, 950);
    ui.say([{ who: 'ggomul', text: '순서가 달라. 석판의 수수께끼를 다시 읽어 봐 — 그림 속 단서를 세어 보면 알 수 있어.' }]);
  }

  function pressSwitch(root) {
    const z = HD.data.state.z3;
    if (z.plate) { ui.toast('이미 켠 스위치예요'); return; }
    if (!z.seqOk) { ui.toast('먼저 벽화 순서를 맞춰야 해요'); return; }
    z.plate = true;
    HD.data.save();
    HD.audio.play('unlock');
    renderBoard(root);
    ui.say([
      { who: 'richard', text: '찾았다! 이끼에 가려진 숨은 스위치였어.' },
      { who: 'ggomul', text: '문의 힘이 깨어났어! 고대 문이 열려.' },
    ]);
    maybeOpen(root);
  }

  function maybeOpen(root) {
    const st = HD.data.state;
    const z = st.z3;
    if (z.opened) return;
    if (z.seqOk && z.plate) {
      z.opened = true;
      HD.data.save();
      setTimeout(() => {
        HD.audio.play('door');
        openDoorVisual(root, true);
        HD.data.addClue('c3');
        HD.app.finishZone('z3');
        revealLights(root, true);
        renderBoard(root);
      }, 360);
    }
  }

  function openDoorVisual(root, animate) {
    const coords = ui.coords(root);
    if (!root.querySelector('.door-flash')) {
      const doorPos = HD.app.mode() === 'wide' ? [1120, 470] : [500, 700];
      const flash = el('div', { class: 'door-flash on', style: `left:${doorPos[0]}px;top:${doorPos[1]}px;width:520px;height:520px;transform:translate(-50%,-50%)` });
      coords.appendChild(flash);
    }
    document.querySelectorAll('.door-sockets circle').forEach((c) => c.setAttribute('fill', '#FFE7C4'));
    if (animate) {
      ui.burst(ui.stage.clientWidth / 2, ui.stage.clientHeight / 2, 26);
      ui.confetti(30);
    }
  }

  function revealLights(root, animate) {
    const st = HD.data.state;
    const L = LAYOUT[HD.app.mode()];
    ['jiniret', 'puppym'].forEach((key) => {
      if (st.items.includes(key)) return;
      if (root.querySelector(`[data-pickup="${key}"]`)) return;
      const it = HD.data.items.find((d) => d.key === key);
      const b = el('button', { class: 'pickup statue-pick' + (animate ? ' appear' : ''), type: 'button', 'data-pickup': key, 'aria-label': it.name + ' 줍기', style: `left:${L.statues[key][0]}px;top:${L.statues[key][1]}px` });
      b.innerHTML = `<img src="${it.img}" alt="" />`;
      b.addEventListener('click', () => {
        HD.data.addItem(key);
        HD.audio.play('found');
        b.remove();
        ui.toast(it.name + ' 획득!');
        ui.say([{ who: 'richard', text: key === 'jiniret' ? '지니렛이 문틈에서 나왔어! 이제 빛 여섯 개째야.' : '퍼핌까지! 사원의 빛을 모두 모았어.' }]);
        checkClear();
      });
      ui.coords(root).appendChild(b);
    });
    if (animate) {
      ui.say([{ who: 'ggomul', text: '문이 열렸어! 안에서 빛 두 개가 흘러나와. 수호상 옆에 내려앉았어!' }]);
    }
  }

  function checkClear() {
    const st = HD.data.state;
    if (!st.z3.opened) return;
    if (!st.items.includes('jiniret') || !st.items.includes('puppym')) return;
    if (st.z3.cleared) return;
    st.z3.cleared = true;
    HD.data.save();
    HD.data.addJournal('달빛 벽화의 별', '벽화는 물 → 달 → 해 → 나무. 석판의 수수께끼(네 개의 별·여덟 갈래 불꽃·세 개의 열매)를 풀어 순서를 맞추고, 제단 아래 숨은 스위치를 눌러 고대 문을 열었다. 지니렛과 퍼핌이 합류했다.');
    setTimeout(() => {
      if (ui.current !== 'z3') return;
      ui.zoneClear({
        kicker: 'ZONE 03 CLEAR',
        title: '고대 문이 열렸어요',
        text: '석판의 수수께끼를 풀어 벽화를 놓고, 숨은 스위치로 문을 열었어요.<br />단서 <b>4</b>와 빛 <b>지니렛 · 퍼핌</b>을 손에 넣었어요!',
        items: ['jiniret', 'puppym'],
        clue: '달빛 벽화의 별 (4)',
        nextLabel: '4R · 드림 트레저로 이동',
        secondaryLabel: '정글 지도 보기',
        onNext: () => HD.app.enterZone('z4'),
        onSecondary: () => HD.app.showMap(),
        onClose: () => HD.app.showMap(),
      });
    }, 600);
  }

  /* ---------- 석판 읽기 ---------- */
  function steleSheetHTML() {
    return `<h2>고대 석판</h2><p class="sheet-kicker">THE MURAL RIDDLE</p>
      <div class="stele-sheet">
        <p class="stele-sheet-quote">벽화가 말하는 수수께끼 네 줄</p>
        <ul class="stele-riddle">
          ${RIDDLE.map((t) => `<li>${t}</li>`).join('')}
        </ul>
        <div class="stele-sheet-order">
          <figure><span class="stele-q">1<br />?</span><figcaption>첫째 그림</figcaption></figure>
          <span>→</span>
          <figure><span class="stele-q">2<br />?</span><figcaption>둘째 그림</figcaption></figure>
          <span>→</span>
          <figure><span class="stele-q">3<br />?</span><figcaption>셋째 그림</figcaption></figure>
          <span>→</span>
          <figure><span class="stele-q">4<br />?</span><figcaption>넷째 그림</figcaption></figure>
        </div>
        <p class="stele-sheet-note">① 벽화마다 그림 속 단서가 하나씩 숨겨 두었어요.<br />② 수수께끼 줄과 그림 속 단서를 짝지어 1~4번 자리에 놓아요.<br />③ 순서를 맞추면 왼쪽 기둥 아래 숨은 스위치가 빛나요. 눌러요.</p>
        <p class="stele-sheet-star">은빛 조각 옆의 별 개수 · 하늘을 비추는 불꽃 갈래 · 초록 가지 끝 열매 개수를 세어 보세요.</p>
      </div>
      <div class="sheet-actions"><button class="btn btn-primary" id="steleClose">석판 외웠어요</button></div>`;
  }

  function showStele() {
    HD.audio.play('unlock');
    ui.sheet(steleSheetHTML(), {
      onOpen: () => {
        const b = $('steleClose');
        if (b) b.onclick = () => ui.closeSheet();
      },
    });
  }

  function updateQuest() {
    const z = HD.data.state.z3;
    HD.ui.setHud({ show: true, zone: 'SECRET TEMPLE', back: true });
    let t = '① 석판의 수수께끼를 풀어 벽화를 1~4번 자리에 놓아요';
    let c = `${z.seq.length} / 4`;
    if (z.seqOk && !z.plate) { t = '② 왼쪽 기둥 아래 숨은 스위치를 눌러요'; c = '2 / 3'; }
    else if (z.seqOk) { c = '2 / 3'; }
    if (z.opened && !z.cleared) { t = '③ 문에서 흘러나온 빛 두 개를 주워요'; c = '3 / 3'; }
    if (z.cleared) { t = '사원의 빛을 모두 모았어요!'; c = 'CLEAR'; }
    HD.app.quest(t, c);
  }

  function hint(st) {
    const z = st.z3;
    if (z.opened) return ['문이 열렸어! 수호상 옆에 내려앉은 빛을 눌러서 주워 봐.'];
    const lines = [];
    if (!z.seqOk) {
      lines.push(`석판의 수수께끼 네 줄과 벽화 그림 속 단서를 하나씩 짝지어 봐. 지금은 ${z.seq.length}번째 자리까지 놓았어.`);
      lines.push('단서는 그림 안의 개수야 — 은빛 조각 옆 별 몇 개, 하늘을 비추는 불꽃 몇 갈래, 초록 가지 끝 열매 몇 개. 잘못 놓았으면 그 벽화를 다시 누르면 빠져.');
    } else if (!z.plate) {
      lines.push('순서를 맞췄어! 왼쪽 기둥 아래, 이끼 낀 숨은 스위치를 눌러 봐.');
      lines.push('아래쪽 「숨은 스위치」 칸도 눌러도 돼. 이제 열려 있어!');
    }
    return lines;
  }

  HD.zones = HD.zones || {};
  HD.zones.z3 = { build, hint, showStele };
})();
