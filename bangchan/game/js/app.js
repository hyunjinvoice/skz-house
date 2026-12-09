/* =========================================================
   CHAN'S BACKSTAGE MISSION · app.js
   게임 진행 · 방 탐험 · 카메라(확대/이동) · 무대 설치 · 엔딩
   ========================================================= */
(function () {
  'use strict';

  const D = window.DATA, A = window.Art, SD = window.Sound, Cards = window.Cards;
  const YT_ID = 'b4zq-KJLUf0';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const state = {
    phase: 'title',
    view: 'corridor',
    room: null,
    limit: D.LIMITS.normal,
    left: D.LIMITS.normal,
    opened: {},
    collected: {},
    visited: {},
    placed: {},
    bonuses: {},
    hints: {},
    selected: null,
    drops: 0,
    correct: 0,
    wrong: 0,
    cardURL: null,
    result: null,
    seenRoomSay: {}
  };

  const cam = { z: 1, x: 0, y: 0 };
  const el = {};
  let life = 0;                  /* 시작/초기화마다 +1 — 늦게 도착한 결과·카운트다운을 무효로 만든다 */
  let timerId = null, lastT = 0, lastBeepSec = -1;
  let pan = null, toastSeq = 0;
  let bubbleTimer = null, bubbleQueue = [];
  let infoPending = null;

  const isNarrow = () => window.matchMedia('(max-width: 860px)').matches;

  /* 사이트(부모)의 방찬 Eternity BGM 을 게임에서 조작한다 — 같은 오리진이라 직접 부를 수 있다 */
  function parentBgm(cmd) {
    try {
      const p = window.parent;
      if (!p || p === window || !p.IN || !p.IN.BGM) return false;
      const B = p.IN.BGM;
      if (cmd === 'ensure') { if (B.wantsAuto() && !B.isOn()) B.start(); }
      else if (cmd === 'on') B.start();
      else if (cmd === 'pause') B.pause();
      else if (cmd === 'resume') B.resume();
      return true;
    } catch (e) { return false; }
  }

  /* 사이트가 다른 화면으로 이동하면 게임 소리(효과음·결과 영상)를 멈춘다 */
  /* 사이트 ↔ 게임 상태 메시지
     · bc:leave — 게임 화면을 벗어났다. 진행 중인 판은 타이머를 멈추고 그대로 보존한다.
     · bc:enter — 게임 화면으로 돌아왔다. 보존된 판이 있으면 '이어서 / 처음부터' 선택을 띄운다.
     · bc:reset — (게임 바의 ↻ 다시 시작) 진행을 버리고 타이틀로. */
  let pendingReset = false, pendingLeave = false, pendingEnter = false;
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d) return;
    if (d.type === 'bc:reset' || d.type === 'bc:leave' || d.type === 'bc:enter') {
      if (!el.titleScreen) {
        /* 아직 화면을 캐시하기 전 — init 에서 처리 */
        if (d.type === 'bc:reset') pendingReset = true;
        else if (d.type === 'bc:leave') pendingLeave = true;
        else pendingEnter = true;
        return;
      }
      if (d.type === 'bc:reset') resetToTitle();
      else if (d.type === 'bc:leave') leaveGame();
      else enterGame();
      return;
    }
    if (d.type !== 'bc:audio-off' && d.type !== 'bc:audio-on') return;
    if (d.type === 'bc:audio-off') {
      if (el.ytFrame) el.ytFrame.innerHTML = '<div class="g-yt-ph"><img src="assets/wolfchan.png" alt=""></div>';
    } else if (state.phase === 'playing') {
      parentBgm('ensure');
    }
  });
  const collectedCount = () => Object.keys(state.collected).length;
  const placedCount = () => Object.keys(state.placed).length;
  const allCollected = () => collectedCount() >= D.TOTAL;
  const allPlaced = () => placedCount() >= D.TOTAL;
  const ART_W = 1000;
  const artH = () => (state.view === 'corridor' ? 640 : 870);

  /* ================= helpers ================= */
  function mmss(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }

  function toast(msg, kind) {
    const t = document.createElement('div');
    t.className = 'g-toast' + (kind ? ' ' + kind : '');
    t.innerHTML = msg;
    el.toastWrap.appendChild(t);
    while (el.toastWrap.children.length > 3) el.toastWrap.firstElementChild.remove();
    const id = ++toastSeq;
    setTimeout(() => { if (id) t.remove(); }, 2600);
  }

  function say(text, opt) {
    opt = opt || {};
    if (!text) return;
    bubbleQueue.push(text);
    if (!bubbleTimer) drainBubble();
  }

  function drainBubble() {
    if (!bubbleQueue.length) {
      el.bubbleWrap.hidden = true;
      bubbleTimer = null;
      return;
    }
    const text = bubbleQueue.shift();
    el.bubbleText.textContent = text;
    el.bubbleWrap.hidden = false;
    el.bubbleNext.textContent = bubbleQueue.length ? '다음 이야기가 있어요' : '잠시 뒤 사라져요';
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubbleTimer = null;
      el.bubbleWrap.hidden = true;
    }, 4600);
  }

  function hideBubble() {
    bubbleQueue = [];
    clearTimeout(bubbleTimer);
    bubbleTimer = null;
    el.bubbleWrap.hidden = true;
  }

  /* ================= camera / layout ================= */
  function artFit() {
    const vw = el.viewport.clientWidth, vh = el.viewport.clientHeight;
    if (!vw || !vh) return null;
    const ar = ART_W / artH();
    let w = vw, h = w / ar;
    if (h > vh) { h = vh; w = h * ar; }
    return { vw, vh, w, h };
  }

  function defaultZoom() {
    if (!isNarrow()) return state.view === 'corridor' ? 1.02 : 1.22;
    if (state.view === 'stage') return 1.7;
    return state.view === 'corridor' ? 1.45 : 1.82;
  }

  function focusPoint() {
    if (state.view === 'room' && state.room) {
      const r = D.ROOM_BY_ID[state.room];
      if (r && r.focus) return { x: r.focus[0], y: r.focus[1] };
    }
    if (state.view === 'stage') return { x: 500, y: 520 };
    return { x: 500, y: 430 };
  }

  function clampCam(size) {
    const f = artFit();
    if (!f) return;
    const bw = size.w * cam.z, bh = size.h * cam.z;
    cam.x = bw <= f.vw ? (f.vw - bw) / 2 : Math.max(f.vw - bw, Math.min(0, cam.x));
    cam.y = bh <= f.vh ? (f.vh - bh) / 2 : Math.max(f.vh - bh, Math.min(0, cam.y));
  }

  function applyCam() { el.stageBox.style.transform = `translate3d(${cam.x}px,${cam.y}px,0)`; }

  function layoutScene(reset) {
    const f = artFit();
    if (!f) return;
    if (reset || !cam.z) {
      cam.z = defaultZoom();
      const bw = f.w * cam.z, bh = f.h * cam.z;
      const fp = focusPoint();
      cam.x = f.vw / 2 - (fp.x / ART_W) * bw;
      cam.y = f.vh / 2 - (fp.y / artH()) * bh;
    }
    const bw = f.w * cam.z, bh = f.h * cam.z;
    el.stageBox.style.width = Math.round(bw) + 'px';
    el.stageBox.style.height = Math.round(bh) + 'px';
    clampCam(f);
    applyCam();
  }

  function zoomBy(factor) {
    const f = artFit();
    if (!f) return;
    const oldZ = cam.z || 1;
    const relX = (f.vw / 2 - cam.x) / oldZ;
    const relY = (f.vh / 2 - cam.y) / oldZ;
    cam.z = Math.max(0.85, Math.min(3.4, oldZ * factor));
    const bw = f.w * cam.z, bh = f.h * cam.z;
    el.stageBox.style.width = Math.round(bw) + 'px';
    el.stageBox.style.height = Math.round(bh) + 'px';
    cam.x = f.vw / 2 - relX * cam.z;
    cam.y = f.vh / 2 - relY * cam.z;
    clampCam(f);
    applyCam();
  }

  function zoomFit() {
    cam.z = 0;
    layoutScene(true);
  }

  function focusOnHot(id) {
    const b = el.hotLayer.querySelector('[data-hot="' + id + '"]');
    if (!b) return false;
    const l = parseFloat(b.style.left), t = parseFloat(b.style.top);
    const w = parseFloat(b.style.width), h = parseFloat(b.style.height);
    const f = artFit(); if (!f) return false;
    cam.x = f.vw / 2 - ((l + w / 2) / 100) * f.w * cam.z;
    cam.y = f.vh / 2 - ((t + h / 2) / 100) * f.h * cam.z;
    clampCam(f); applyCam();
    return true;
  }

  /* ================= corridor ================= */
  function renderCorridor() {
    state.view = 'corridor';
    state.room = null;
    state.selected = null;
    const res = A.corridor('wide', {
      visited: state.visited,
      unlocked: allCollected(),
      progress: collectedCount()
    });
    el.sceneArt.innerHTML = res.svg;
    setBackdrop(res.svg);
    buildHotspots(D.HOTSPOTS.corridor || []);

    res.doors.forEach((d) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'g-door' + (state.visited[d.room.id] ? ' visited' : '');
      b.style.left = d.left + '%';
      b.style.top = d.top + '%';
      b.style.width = d.width + '%';
      b.style.height = d.height + '%';
      b.dataset.room = d.room.id;
      b.setAttribute('aria-label', d.room.name + ' 문 열기');
      b.innerHTML = `<span class="g-plate"><b>${d.room.num} ${d.room.name}</b><i>${state.visited[d.room.id] ? '확인 ✓' : '둘러보기 ›'}</i></span>`;
      b.addEventListener('click', () => enterRoom(d.room.id));
      el.hotLayer.appendChild(b);
    });

    const sb = document.createElement('button');
    sb.type = 'button';
    sb.className = 'g-door stage-door';
    sb.style.left = res.arch.left + '%';
    sb.style.top = res.arch.top + '%';
    sb.style.width = res.arch.width + '%';
    sb.style.height = res.arch.height + '%';
    sb.setAttribute('aria-label', allCollected() ? '공연장으로 이동' : '공연장 잠김');
    sb.innerHTML = `<span class="g-plate"><b>공연장</b><i>${allCollected() ? 'OPEN · 입장하기' : collectedCount() + ' / 8'}</i></span>`;
    sb.addEventListener('click', () => {
      if (allCollected()) goStage();
      else toast(`공연장은 물건 8개를 모두 모아야 열려요 (${collectedCount()}/8)`, 'bad');
    });
    el.hotLayer.appendChild(sb);

    el.locName.textContent = isNarrow() ? '복도 · BACKSTAGE HALL' : 'BACKSTAGE HALL · 복도';
    renderRail();
    updateHud();
    layoutScene(true);
  }

  /* ================= room ================= */
  function enterRoom(roomId, quiet) {
    if (state.phase !== 'playing') return;
    state.view = 'room';
    state.room = roomId;
    state.selected = null;
    state.visited[roomId] = true;
    if (!quiet) SD.sfx('door');
    closePanel(true);
    renderRoom();
    const room = D.ROOM_BY_ID[roomId];
    if (room && !state.seenRoomSay[roomId]) {
      state.seenRoomSay[roomId] = true;
      say(room.say);
    }
  }

  function renderRoom() {
    const room = D.ROOM_BY_ID[state.room];
    if (!room) { renderCorridor(); return; }
    const { svg, hotspots } = A.room(state.room, { opened: state.opened, collected: state.collected });
    el.sceneArt.innerHTML = svg;
    setBackdrop(svg);
    buildHotspots(hotspots);
    el.locName.textContent = isNarrow() ? `${room.num} ${room.name}` : `${room.num} ${room.en} · ${room.name}`;
    renderRail();
    updateHud();
    layoutScene(true);
  }

  function setBackdrop(svg) {
    try {
      el.viewport.style.setProperty('--scene-bg', `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`);
    } catch (e) {}
  }

  function buildHotspots(list) {
    el.hotLayer.innerHTML = '';
    const prio = { note: 1, decoy: 1, bonus: 2, open: 4, item: 5, zoom: 5 };
    list
      .filter((h) => !(h.kind === 'bonus' && state.bonuses[h.id]))
      .filter((h) => !(h.kind === 'open' && state.opened[h.container]))
      .slice()
      .sort((a, b) => (prio[a.kind] || 0) - (prio[b.kind] || 0))
      .forEach((h) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'g-hot' + (h.width > 24 && h.height > 26 ? ' lg' : '');
        b.style.left = h.left + '%';
        b.style.top = h.top + '%';
        b.style.width = h.width + '%';
        b.style.height = h.height + '%';
        const item = h.item ? D.ITEM_BY_ID[h.item] : null;
        const label = item ? item.name + ' 줍기' : (h.label || '살펴보기');
        b.dataset.hot = h.id;
        b.dataset.kind = h.kind;
        if (h.item) b.dataset.item = h.item;
        b.setAttribute('aria-label', label);
        b.innerHTML = `<span class="g-tag">${h.label || ''}</span>`;
        b.addEventListener('click', (ev) => { ev.stopPropagation(); onHotspot(h); });
        el.hotLayer.appendChild(b);
      });
  }

  function onHotspot(h) {
    if (state.phase !== 'playing') return;
    if (h.kind === 'open') {
      if (state.opened[h.container]) return;
      state.opened[h.container] = true;
      SD.sfx('open');
      renderRoom();
      if (h.empty) toast(h.empty);
      else toast(`${h.label} 안쪽을 살펴봤어요 — 뭔가 보여요!`, 'good');
      return;
    }
    if (h.kind === 'item') { collectItem(h.item); return; }
    if (h.kind === 'zoom') { openInfo(h, true); return; }
    if (h.kind === 'decoy') { penalize(h.text || '헛손질!'); return; }
    if (h.kind === 'bonus') {
      if (state.bonuses[h.id]) return;
      state.bonuses[h.id] = true;
      state.left = Math.min(state.limit, state.left + h.bonus);
      SD.sfx('bonus');
      toast(`+${h.bonus}초 · ${h.text}`, 'gold');
      say(h.text);
      renderRoom();
      paintTime();
      return;
    }
    if (h.kind === 'note') { openInfo(h, false); return; }
  }

  function collectItem(itemId) {
    if (!itemId || state.collected[itemId]) return;
    const item = D.ITEM_BY_ID[itemId];
    state.collected[itemId] = true;
    SD.sfx('collect');
    renderRoom();
    updateHud();
    const n = collectedCount();
    toast(`✨ <b>${item.name}</b> 획득! <em>${n}/8</em>`, 'good');
    say(`좋아! ${item.name} 찾았어. ${n === D.TOTAL ? '이제 8개 다 모았어 — 무대로 가자!' : (D.TOTAL - n) + '개 남았어.'}`);
    if (n >= D.TOTAL) {
      setTimeout(() => {
        SD.sfx('unlock');
        toast('모든 물건을 모았어요! 공연장(무대)이 열렸어요 →', 'good');
        renderRail();
        updateHud();
      }, 420);
    }
  }

  function penalize(text) {
    state.wrong += 1;
    state.left = Math.max(0, state.left - D.PENALTY);
    SD.sfx('error');
    el.viewport.classList.remove('g-flash');
    void el.viewport.offsetWidth;
    el.viewport.classList.add('g-flash');
    setTimeout(() => el.viewport.classList.remove('g-flash'), 480);
    toast(`−${D.PENALTY}초 · ${text}`, 'bad');
    paintTime();
    if (state.left <= 0) endGame(false);
  }

  /* ================= info modal ================= */
  function openInfo(h, takeable) {
    infoPending = h;
    const it = h.item ? D.ITEM_BY_ID[h.item] : null;
    el.infoArt.innerHTML = it ? A.icon(it.icon) : A.icon('note');
    el.infoKicker.textContent = it ? 'FOUND · ' + it.en : 'MEMO';
    el.infoTitle.textContent = it ? it.name : (h.label || '살펴보기');
    el.infoText.textContent = it ? `${it.flavor}  (${it.where})` : (h.text || '');
    el.infoTake.hidden = !(takeable && it);
    el.infoModal.hidden = false;
    SD.sfx('click');
  }

  function closeInfo() {
    el.infoModal.hidden = true;
    infoPending = null;
  }

  /* ================= stage ================= */
  function goStage() {
    if (state.phase !== 'playing') return;
    if (!allCollected()) {
      toast(`아직 ${D.TOTAL - collectedCount()}개가 부족해요`, 'bad');
      return;
    }
    state.view = 'stage';
    state.room = null;
    state.selected = null;
    closePanel(true);
    SD.sfx('door');
    renderStage();
    say('무대가 열렸어! 아래 가방 버튼에서 물건을 고르고, 무대의 같은 자리를 탭하면 설치돼.');
  }

  function renderStage() {
    const stageSvg = A.stage({ placed: state.placed });
    el.sceneArt.innerHTML = stageSvg;
    setBackdrop(stageSvg);
    el.hotLayer.innerHTML = '';
    D.SLOTS.forEach((slot) => {
      if (state.placed[slot.id]) return;
      const item = D.ITEM_BY_ID[slot.item];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'g-hot slot';
      b.style.left = (slot.x / 10) + '%';
      b.style.top = (slot.y / 8.7) + '%';
      b.style.width = (slot.w / 10) + '%';
      b.style.height = (slot.h / 8.7) + '%';
      b.dataset.slot = slot.id;
      b.dataset.item = slot.item;
      b.setAttribute('aria-label', `${item.name} 놓을 자리 — ${slot.pos}`);
      b.innerHTML = `<span class="g-tag">${slot.pos}</span>`;
      b.addEventListener('click', () => tryPlace(slot.id));
      el.hotLayer.appendChild(b);
    });
    el.locName.textContent = 'STAGE · 공연장';
    updateSelectChip();
    renderRail();
    updateHud();
    layoutScene(true);
  }

  function tryPlace(slotId) {
    if (state.phase !== 'playing' || state.view !== 'stage') return;
    const slot = D.SLOTS.find((s) => s.id === slotId);
    if (!slot || state.placed[slotId]) return;
    if (!state.selected) {
      toast('먼저 가방에서 물건을 골라 주세요', 'bad');
      openPanel('bag');
      return;
    }
    const item = D.ITEM_BY_ID[state.selected];
    state.drops += 1;
    if (slot.item === state.selected) {
      state.placed[slotId] = true;
      state.correct += 1;
      state.selected = null;
      SD.sfx('place');
      renderStage();
      updateHud();
      toast(`<b>${item.name}</b> · ${slot.pos} 설치 완료!`, 'good');
      if (allPlaced()) setTimeout(() => endGame(true), 620);
    } else {
      const btn = el.hotLayer.querySelector(`.slot[data-slot="${slotId}"]`);
      if (btn) { btn.classList.add('bad'); setTimeout(() => btn.classList.remove('bad'), 460); }
      SD.sfx('error');
      toast(`<b>${item.name}</b>은 여기가 아니에요 — 다른 자리를 찾아보세요`, 'bad');
      updateHud();
    }
  }

  function selectItem(itemId) {
    if (state.placed[itemId]) { toast('이미 설치한 물건이에요'); return; }
    if (!state.collected[itemId]) return;
    if (state.view !== 'stage') {
      if (allCollected()) { goStage(); setTimeout(() => selectItem(itemId), 320); }
      else toast('무대가 열리면 설치할 수 있어요 — 물건 8개를 모아요');
      return;
    }
    state.selected = state.selected === itemId ? null : itemId;
    SD.sfx('click');
    closePanel(true);
    updateSelectChip();
    renderBag();
    if (state.selected) {
      toast('가방에서 골랐어요 · 무대에서 하이라이트된 자리를 탭!');
    }
  }

  function updateSelectChip() {
    const on = !!state.selected;
    el.selectChip.hidden = !on;
    if (on) el.selectName.textContent = D.ITEM_BY_ID[state.selected].name;
  }

  /* ================= HUD / rail / panel ================= */
  function updateHud() {
    const n = collectedCount();
    el.progText.textContent = `${n}/${D.TOTAL}`;
    el.progBar.style.width = (n / D.TOTAL * 100) + '%';
    el.dockMission.textContent = `${n}/${D.TOTAL}`;
    el.dockBag.textContent = String(collectedCount() - placedCount());
    el.tabMission.textContent = `${n}/${D.TOTAL}`;
    el.tabBag.textContent = String(collectedCount() - placedCount());
    el.stageBtn.hidden = !allCollected();
    el.stageBtn.disabled = state.view === 'stage';
    $$('.g-mi', el.missionList).forEach((li) => {
      const id = li.dataset.item;
      li.classList.toggle('done', !!state.collected[id]);
      const st = $('.g-mi-st', li); if (st) st.textContent = state.collected[id] ? '✓' : '?';
      const em = $('.g-mi-tx em', li); if (em) em.textContent = state.collected[id] ? '획득 완료' : '찾는 중';
    });
    renderBag();
  }

  function renderRail() {
    const buttons = [];
    buttons.push(`<button type="button" class="g-rail-btn${state.view === 'corridor' ? ' on' : ''}" data-room="corridor">🧭 <b>복도</b></button>`);
    D.ROOMS.forEach((r) => {
      buttons.push(`<button type="button" class="g-rail-btn${state.room === r.id ? ' on' : ''}" data-room="${r.id}"><b>${r.num}</b> ${r.name}${state.visited[r.id] ? ' <span class="ok">✓</span>' : ''}</button>`);
    });
    buttons.push(`<button type="button" class="g-rail-btn stage${state.view === 'stage' ? ' on' : ''}${allCollected() ? '' : ' locked'}" data-stage="1">🎭 <b>무대</b>${allCollected() ? '' : ' <span>🔒</span>'}</button>`);
    el.roomRail.innerHTML = buttons.join('');
    $$('.g-rail-btn', el.roomRail).forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.stage) {
          if (allCollected()) goStage(); else toast('물건 8개를 모두 모으면 무대가 열려요', 'bad');
          return;
        }
        const id = b.dataset.room;
        if (id === 'corridor') { SD.sfx('click'); closePanel(true); renderCorridor(); }
        else enterRoom(id);
      });
    });
    const on = $('.g-rail-btn.on', el.roomRail);
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  function openPanel(tab) {
    if (state.phase !== 'playing') return;
    if (!el.panel.hidden && el.panel.dataset.tab === tab) { closePanel(); return; }
    el.panel.hidden = false;
    el.panel.dataset.tab = tab;
    el.scrim.hidden = false;
    $$('.g-dock-btn').forEach((b) => b.classList.toggle('on', b.dataset.panel === tab));
    $$('.g-tab', el.panel).forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.g-pane', el.panel).forEach((p) => p.classList.toggle('on', p.dataset.pane === tab));
    if (tab === 'hint') renderHints();
    SD.sfx('click');
  }

  function closePanel(force) {
    if (el.panel.hidden && !force) return;
    el.panel.hidden = true;
    el.scrim.hidden = true;
    $$('.g-dock-btn').forEach((b) => b.classList.remove('on'));
  }

  function setTab(tab) {
    el.panel.dataset.tab = tab;
    $$('.g-tab', el.panel).forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.g-pane', el.panel).forEach((p) => p.classList.toggle('on', p.dataset.pane === tab));
    if (tab === 'hint') renderHints();
  }

  function buildMissionList() {
    el.missionList.innerHTML = D.ITEMS.map((item) => `
      <li class="g-mi" data-item="${item.id}">
        <span class="g-mi-ic">${A.icon(item.icon)}</span>
        <span class="g-mi-tx"><b>${item.name}</b><em>찾는 중</em></span>
        <span class="g-mi-st">?</span>
      </li>`).join('');
  }

  function renderBag() {
    el.bagGrid.innerHTML = D.ITEMS.map((item) => {
      const has = !!state.collected[item.id];
      const placed = !!state.placed[item.id];
      const picked = state.selected === item.id;
      return `<button type="button" class="g-bag-cell${has ? '' : ' empty'}${picked ? ' picked' : ''}${placed ? ' placed' : ''}"
        data-item="${item.id}" ${has ? '' : 'disabled'} aria-label="${item.name}${has ? (placed ? ' 설치 완료' : ' 선택') : ' 아직 없음'}">
        <span class="art">${has ? A.icon(item.icon) : A.icon(item.icon)}</span>
        <span class="nm">${item.name}</span>
      </button>`;
    }).join('');
    $$('.g-bag-cell', el.bagGrid).forEach((b) => {
      if (b.disabled) return;
      b.addEventListener('click', () => selectItem(b.dataset.item));
    });
    el.bagEm.textContent = state.view === 'stage' ? '고른 물건을 무대에 올려요' : '찾은 물건이 여기에 담겨요';
    el.bagTip.textContent = state.view === 'stage'
      ? '물건을 누르면 선택돼요. 무대에서 같은 모양 자리를 탭하면 설치!'
      : '물건을 찾으면 이 가방에 담겨요. 8개를 모으면 무대가 열려요.';
  }

  function renderHints() {
    const ids = Object.keys(state.hints);
    let html = '';
    if (!ids.length) {
      html += `<div class="g-hint-card"><img src="assets/wolfchan.png" alt=""><div>막히면 힌트를 받아 보세요. 어떤 방에 뭐가 있는지 <b>살짝</b> 알려 줄게요. 구경만 하는 방도 있으니까 서두르지 마요.</div></div>`;
    } else {
      ids.forEach((id) => {
        const item = D.ITEM_BY_ID[id];
        const lv = state.hints[id];
        const room = D.ROOM_BY_ID[item.room];
        const body = lv === 1
          ? `<b>${item.name}</b>은(는) <b>${room.name}</b>에 있어요.`
          : `<b>${item.name}</b> — ${item.where}. ${item.how} 쪽을 살펴보세요.`;
        html += `<div class="g-hint-card"><img src="assets/wolfchan.png" alt=""><div>${body}</div></div>`;
      });
    }
    html += `<button class="g-hint-btn" type="button" id="hintBtn">힌트 받기 🔎</button>
      <p class="g-hint-left">${D.TOTAL - collectedCount()}개 남음 · 힌트는 무료예요</p>`;
    el.hintBox.innerHTML = html;
    const hb = $('#hintBtn');
    if (hb) hb.addEventListener('click', nextHint);
  }

  function nextHint() {
    const un = D.ITEMS.filter((i) => !state.collected[i.id]);
    if (!un.length) { toast('모든 물건을 모았어요. 무대로!'); return; }
    const item = un.find((i) => (state.hints[i.id] || 0) < 2) || un[0];
    state.hints[item.id] = Math.min(2, (state.hints[item.id] || 0) + 1);
    SD.sfx('click');
    renderHints();
    say(`힌트: ${D.ROOM_BY_ID[item.room].name} 쪽을 살펴보세요.`);
    toast(`힌트: ${D.ROOM_BY_ID[item.room].name} 쪽`);
  }

  /* ================= timer / flow ================= */
  function startGame(limit) {
    life += 1;
    state.phase = 'playing';
    state.limit = limit;
    state.left = limit;
    state.view = 'corridor';
    state.room = null;
    state.opened = {}; state.collected = {}; state.visited = {}; state.placed = {};
    state.bonuses = {}; state.hints = {}; state.selected = null;
    state.drops = 0; state.correct = 0; state.wrong = 0;
    state.cardURL = null; state.result = null; state.seenRoomSay = {};
    lastBeepSec = -1;
    el.titleScreen.hidden = true;
    el.resultScreen.hidden = true;
    el.playScreen.hidden = false;
    el.pauseModal.hidden = true;
    el.infoModal.hidden = true;
    el.guideModal.hidden = true;
    el.helpModal.hidden = true;
    closePanel(true);
    hideBubble();
    SD.unlock();
    parentBgm('ensure');   /* 배경음악은 사이트의 방찬 Eternity(YouTube) 한 곡 */
    startTimer();
    buildMissionList();
    renderCorridor();
    paintTime();
    updateHud();
    setTimeout(() => say('찬이의 무대가 5시에 시작해! 백스테이지를 둘러보고 장비 8개를 찾아줘. 방은 위쪽 칩이나 복도 문으로 이동하면 돼.'), 250);
    toast('미션 시작! 복도에서 방을 골라 둘러보세요', 'good');
  }

  function startTimer() {
    if (timerId) clearInterval(timerId);
    lastT = performance.now();
    timerId = setInterval(() => {
      const now = performance.now();
      const dt = now - lastT;
      lastT = now;
      if (state.phase !== 'playing') return;
      state.left -= dt / 1000;
      if (state.left <= 0) {
        state.left = 0;
        paintTime();
        endGame(false);
        return;
      }
      paintTime();
    }, 120);
  }

  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

  function paintTime() {
    el.timeText.textContent = mmss(state.left);
    el.clock.classList.toggle('warn', state.left <= 45 && state.left > 15);
    el.clock.classList.toggle('crit', state.left <= 15);
    const sec = Math.ceil(state.left);
    if (state.phase === 'playing' && sec <= 10 && sec !== lastBeepSec && sec > 0) {
      lastBeepSec = sec;
      SD.sfx('tick');
    }
  }

  function pause() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    el.pauseModal.hidden = false;
    closePanel(true);
    parentBgm('pause');
    SD.sfx('click');
  }

  function resume() {
    if (state.phase !== 'paused') return;
    state.phase = 'playing';
    lastT = performance.now();
    el.pauseModal.hidden = true;
    parentBgm('resume');
  }

  function endGame(success) {
    if (state.phase === 'ending') return;
    stopTimer();
    closePanel(true);
    hideBubble();
    el.selectChip.hidden = true;
    const result = buildResult(success);
    state.result = result;
    state.phase = 'ending';

    el.playScreen.hidden = true;
    el.resultScreen.hidden = false;
    el.resultKicker.textContent = success ? 'CURTAIN UP · 1003' : 'TIME UP · 1003';
    el.resultTitle.textContent = success ? '무대 완성! 찬이의 공연이 시작돼요' : '시간이 다 됐어요';
    el.resultSummary.textContent = success
      ? `물건 ${result.collected}개를 모두 모아 무대를 완성했어요. 설치 정확도 ${result.accuracy}% · 남은 시간 ${mmss(result.left)}`
      : `물건 ${result.collected}/8개를 모았어요. 다시 도전해서 무대를 완성해 봐요!`;
    el.gradePill.innerHTML = `오늘의 등급 · <b>${result.grade.short}</b>`;
    el.cardImg.removeAttribute('src');
    el.ytFrame.innerHTML = `<div class="g-yt-ph"><img src="assets/wolfchan.png" alt=""></div>`;
    parentBgm('resume');   /* 결과 영상을 내렸으니 Eternity 를 다시 */
    el.saveNote.textContent = '카드를 길게 눌러 저장해도 돼요.';
    const curtain = el.curtain;
    curtain.classList.remove('open');
    el.countdown.hidden = true;

    if (success) {
      SD.sfx('fanfare');
      el.countdown.hidden = false;
      runCountdown(() => {
        curtain.classList.add('open');
        SD.sfx('curtain');
        setTimeout(() => parentBgm('resume'), 900);
        revealResult(result);
      });
    } else {
      SD.sfx('timeup');
      curtain.classList.add('open');
      setTimeout(() => parentBgm('resume'), 300);
      revealResult(result);
    }
    setTimeout(() => { el.resultScreen.scrollTop = 0; }, 30);
  }

  function runCountdown(done) {
    const span = el.countdown.querySelector('span');
    const nums = ['3', '2', '1'];
    const seq = life;
    let i = 0;
    const tick = () => {
      if (seq !== life) return;       /* 그 사이 게임을 나갔다(초기화) — 멈춘다 */
      if (i >= nums.length) { el.countdown.hidden = true; done(); return; }
      span.textContent = nums[i++];
      span.style.animation = 'none';
      void span.offsetWidth;
      span.style.animation = '';
      SD.sfx('count');
      setTimeout(tick, 700);
    };
    tick();
  }

  async function revealResult(result) {
    const seq = life;
    try {
      const card = await Cards.build(result);
      if (seq !== life) return;        /* 카드를 만드는 동안 게임을 나갔다 */
      state.cardURL = card.dataURL;
      el.cardImg.src = card.dataURL;
    } catch (e) {
      el.saveNote.textContent = '카드 생성에 실패했어요. 화면을 캡처해 주세요.';
    }
  }

  function buildResult(success) {
    const drops = state.drops;
    const accuracy = drops ? Math.round((state.correct / drops) * 100) : 0;
    let grade = D.GRADE.rookie;
    if (success) {
      if (accuracy >= 85) grade = D.GRADE.perfect;
      else if (accuracy >= 60) grade = D.GRADE.pro;
    }
    const got = {};
    D.ITEMS.forEach((i) => { got[i.id] = !!state.collected[i.id]; });
    return {
      success,
      collected: collectedCount(),
      total: D.TOTAL,
      accuracy,
      drops,
      correct: state.correct,
      wrong: state.wrong,
      left: success ? state.left : 0,
      limit: state.limit,
      grade,
      got
    };
  }

  /* ================= sound / youtube / site ================= */
  function toggleSound() {
    const muted = SD.toggleMute();
    [el.soundBtn, $('#titleSound')].forEach((b) => {
      if (!b) return;
      b.setAttribute('aria-pressed', muted ? 'false' : 'true');
      b.textContent = muted ? '🔇' : '🔊';
    });
    if (el.soundBtn) el.soundBtn.setAttribute('aria-label', muted ? '소리 켜기' : '소리 끄기');
    /* 게임의 🔊 는 효과음과 배경음악(Eternity)을 함께 켜고 끈다 */
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'bc:bgm-mute', muted: muted }, '*');
      }
    } catch (e) {}
    if (!muted) SD.sfx('click');
  }

  function playYoutube() {
    const src = `https://www.youtube.com/embed/${YT_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    el.ytFrame.innerHTML = `<iframe src="${src}" title="Bang Chan Eternity" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
    parentBgm('pause');   /* 같은 곡이 두 번 겹치지 않게 배경음악은 잠깐 멈춤 */
  }

  function goSite(screen) {
    const t = screen || 'hub';
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'bc:go', view: t }, '*');
        return;
      }
    } catch (e) {}
    try { location.href = '../index.html#' + t; } catch (e) {}
  }

  function saveCard() {
    if (!state.cardURL) { toast('카드를 준비 중이에요. 잠시만요!', 'bad'); return; }
    const a = document.createElement('a');
    a.href = state.cardURL;
    a.download = "CHAN'S_BACKSTAGE_결과카드.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    el.saveNote.textContent = '저장 완료! 카드를 길게 눌러 저장할 수도 있어요.';
    toast('결과 카드를 저장했어요 🎉', 'good');
  }

  function showTitle() {
    state.phase = 'title';
    stopTimer();
    el.playScreen.hidden = true;
    el.resultScreen.hidden = true;
    el.titleScreen.hidden = false;
    el.pauseModal.hidden = true;
  }

  /* 게임을 처음 상태(타이틀)로 — 진행 상황을 모두 버린다. (↻ 다시 시작 · '처음부터 다시 시작' 선택) */
  function resetToTitle() {
    life += 1;
    stopTimer();
    state.phase = 'title';
    state.view = 'corridor';
    state.room = null;
    state.limit = D.LIMITS.normal;
    state.left = D.LIMITS.normal;
    state.opened = {}; state.collected = {}; state.visited = {}; state.placed = {};
    state.bonuses = {}; state.hints = {}; state.selected = null;
    state.drops = 0; state.correct = 0; state.wrong = 0;
    state.cardURL = null; state.result = null; state.seenRoomSay = {};
    lastBeepSec = -1;
    pan = null;
    cam.z = 0; cam.x = 0; cam.y = 0;
    hideBubble();
    closePanel(true);
    ['pauseModal', 'infoModal', 'guideModal', 'helpModal', 'resumeModal'].forEach((k) => { if (el[k]) el[k].hidden = true; });
    if (el.scrim) el.scrim.hidden = true;
    if (el.selectChip) el.selectChip.hidden = true;
    if (el.countdown) el.countdown.hidden = true;
    if (el.curtain) el.curtain.classList.remove('open');
    if (el.ytFrame) el.ytFrame.innerHTML = '<div class="g-yt-ph"><img src="assets/wolfchan.png" alt=""></div>';
    if (el.cardImg) el.cardImg.removeAttribute('src');
    if (el.saveNote) el.saveNote.textContent = '카드를 길게 눌러 저장해도 돼요.';
    if (el.clock) el.clock.classList.remove('warn', 'crit');
    if (el.hotLayer) el.hotLayer.innerHTML = '';
    if (el.roomRail) el.roomRail.innerHTML = '';
    if (el.toastWrap) el.toastWrap.innerHTML = '';
    el.playScreen.hidden = true;
    el.resultScreen.hidden = true;
    el.titleScreen.hidden = false;
    /* 다음 판을 위해 HUD(시간·진행도·가방)도 처음 상태로 다시 그려 둔다 */
    buildMissionList();
    updateHud();
    paintTime();
    showTitle();
    parentBgm('resume');   /* 일시정지 상태였다면 사이트 Eternity 를 다시 흘려보낸다 */
  }

  /* ── 게임 화면을 떠날 때 / 다시 들어올 때 ──────────────────────────
     사이트는 게임 뷰를 벗어나면 bc:leave, 다시 들어오면 bc:enter 를 보낸다.
     떠나는 순간 진행 중인 판은 타이머를 멈추고 그래도 보존해 두었다가,
     돌아왔을 때 "이어서 하기 / 처음부터 다시 시작" 중에 고르게 한다. */
  function leaveGame() {
    hideBubble();
    closePanel(true);
    ['pauseModal', 'infoModal', 'guideModal', 'helpModal', 'resumeModal'].forEach((k) => { if (el[k]) el[k].hidden = true; });
    if (el.scrim) el.scrim.hidden = true;
    pan = null;
    if (state.phase === 'playing') {
      state.phase = 'paused';
      stopTimer();
    } else if (state.phase === 'ending') {
      /* 이미 끝난 판(결과 화면)은 보존하지 않는다 — 결과 카드도 지우고 타이틀로 */
      resetToTitle();
    }
  }

  function enterGame() {
    if (state.phase === 'playing') {
      /* 이탈 신호를 놓쳤어도 아직 판이 돌고 있다면 여기서 멈춘다 */
      state.phase = 'paused';
      stopTimer();
      showResume();
      return;
    }
    if (state.phase === 'paused') { showResume(); return; }
    if (state.phase === 'ending') { resetToTitle(); }
  }

  function showResume() {
    if (state.phase !== 'paused' || el.resumeModal.hidden === false) return;
    const room = state.view === 'stage' ? '무대' : (state.room && D.ROOM_BY_ID[state.room] ? D.ROOM_BY_ID[state.room].num + ' ' + D.ROOM_BY_ID[state.room].name : '복도');
    el.resumeCollected.textContent = collectedCount() + ' / ' + D.TOTAL;
    el.resumeTime.textContent = mmss(state.left);
    el.resumeRoom.textContent = room;
    el.resumeModal.hidden = false;
    el.pauseModal.hidden = true;
    closePanel(true);
    hideBubble();
    layoutScene(false);      /* 화면이 숨는 사이 크기가 바뀌었을 수 있다 */
    SD.sfx('click');
  }

  function resumeFromLeave() {
    if (state.phase !== 'paused') return;
    el.resumeModal.hidden = true;
    state.phase = 'playing';
    lastBeepSec = -1;
    startTimer();
    paintTime();
    layoutScene(false);
    parentBgm('resume');
    SD.sfx('click');
    say('이어서 할게! ' + mmss(state.left) + ' 남았어.');
  }

  function restartFromLeave() {
    el.resumeModal.hidden = true;
    resetToTitle();   /* 모은 소품·타이머·방 위치 모두 지우고 타이틀(처음)으로 */
    SD.sfx('click');
  }

  /* ================= bind ================= */
  function bind() {
    $('#startNormal').addEventListener('click', () => startGame(D.LIMITS.normal));
    $('#startQuick').addEventListener('click', () => startGame(D.LIMITS.quick));
    $('#titleSound').addEventListener('click', toggleSound);
    $('#titleHelp').addEventListener('click', () => { el.helpModal.hidden = false; });
    $('#helpClose').addEventListener('click', () => { el.helpModal.hidden = true; });
    $('#helpModal').addEventListener('click', (e) => { if (e.target === el.helpModal) el.helpModal.hidden = true; });
    $('#titleHome').addEventListener('click', () => goSite('hub'));
    el.homeBtn.addEventListener('click', () => goSite('hub'));
    el.resultHome.addEventListener('click', () => goSite('hub'));

    el.soundBtn.addEventListener('click', toggleSound);
    el.pauseBtn.addEventListener('click', pause);
    $('#resumeBtn').addEventListener('click', resume);
    $('#restartBtn').addEventListener('click', () => { el.pauseModal.hidden = true; resetToTitle(); });
    $('#pauseHome').addEventListener('click', () => goSite('hub'));
    el.resumeContinue.addEventListener('click', resumeFromLeave);
    el.resumeRestart.addEventListener('click', restartFromLeave);

    el.panelClose.addEventListener('click', () => closePanel());
    el.scrim.addEventListener('click', () => closePanel());
    $$('.g-dock-btn[data-panel]').forEach((b) => b.addEventListener('click', () => openPanel(b.dataset.panel)));
    $$('.g-tab', el.panel).forEach((b) => b.addEventListener('click', () => { setTab(b.dataset.tab); SD.sfx('click'); }));
    el.stageBtn.addEventListener('click', goStage);

    $('#zoomToggle').addEventListener('click', () => {
      if (cam.z <= 1.02) { cam.z = 0; layoutScene(true); }
      else { cam.z = 1; layoutScene(true); }
      $('#zoomToggle').classList.toggle('on', cam.z <= 1.02);
    });

    $('#bubbleClose').addEventListener('click', (e) => { e.stopPropagation(); hideBubble(); });
    el.bubbleWrap.addEventListener('click', () => {
      clearTimeout(bubbleTimer);
      bubbleTimer = null;
      if (bubbleQueue.length) drainBubble();
      else el.bubbleWrap.hidden = true;
    });

    $('#infoClose').addEventListener('click', closeInfo);
    $('#infoTake').addEventListener('click', () => {
      if (infoPending && infoPending.item) {
        const it = infoPending.item;
        closeInfo();
        collectItem(it);
      } else closeInfo();
    });
    el.infoModal.addEventListener('click', (e) => { if (e.target === el.infoModal) closeInfo(); });

    $('#guideClose').addEventListener('click', () => { el.guideModal.hidden = true; });
    el.guideModal.addEventListener('click', (e) => { if (e.target === el.guideModal) el.guideModal.hidden = true; });

    el.saveCard.addEventListener('click', saveCard);
    $('#retryBtn').addEventListener('click', () => { parentBgm('resume'); showTitle(); });
    el.ytPlay.addEventListener('click', () => { playYoutube(); SD.sfx('click'); });
    el.ytFrame.addEventListener('click', () => playYoutube());

    el.selectCancel.addEventListener('click', () => {
      state.selected = null;
      updateSelectChip();
      renderBag();
    });

    /* drag pan */
    el.viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button,a,.g-panel,.g-rail,.g-dock,.g-bubble-wrap,.g-zoombox,.g-select,.g-toast-wrap')) return;
      pan = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: cam.x, oy: cam.y };
      try { el.viewport.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.viewport.addEventListener('pointermove', (e) => {
      if (!pan || pan.id !== e.pointerId) return;
      const dx = e.clientX - pan.sx, dy = e.clientY - pan.sy;
      cam.x = pan.ox + dx;
      cam.y = pan.oy + dy;
      const f = artFit();
      if (f) clampCam(f);
      applyCam();
    });
    const endPan = (e) => { if (pan && pan.id === e.pointerId) pan = null; };
    el.viewport.addEventListener('pointerup', (e) => {
      if (pan && pan.id === e.pointerId && !el.bubbleWrap.hidden) hideBubble();
      endPan(e);
    });
    el.viewport.addEventListener('pointercancel', endPan);

    document.addEventListener('keydown', (e) => {
      if (!el.resumeModal.hidden) return;   /* 이어서/처음부터 선택 중에는 키로 끄지 않는다 */
      if (e.key === 'Escape') {
        if (!el.infoModal.hidden) closeInfo();
        else if (!el.guideModal.hidden) el.guideModal.hidden = true;
        else if (!el.helpModal.hidden) el.helpModal.hidden = true;
        else if (!el.panel.hidden) closePanel();
        else if (state.phase === 'playing') pause();
        else if (state.phase === 'paused') resume();
      }
      if ((e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey) {
        if (state.phase === 'playing') pause();
        else if (state.phase === 'paused') resume();
      }
    });

    let rzT = null;
    window.addEventListener('resize', () => {
      clearTimeout(rzT);
      rzT = setTimeout(() => {
        if (state.phase === 'playing') { layoutScene(false); }
      }, 160);
    });
    window.addEventListener('orientationchange', () => setTimeout(() => layoutScene(false), 300));
  }

  /* ================= init ================= */
  function cache() {
    const ids = ['titleScreen', 'playScreen', 'resultScreen', 'viewport', 'stageBox', 'sceneArt', 'hotLayer',
      'roomRail', 'toastWrap', 'bubbleWrap', 'bubble', 'bubbleText', 'bubbleNext', 'selectChip', 'selectName', 'selectCancel',
      'dock', 'dockMission', 'dockBag', 'stageBtn', 'panel', 'panelClose', 'panelBody', 'missionList', 'bagGrid', 'bagEm', 'bagTip',
      'hintBox', 'tabMission', 'tabBag', 'progText', 'progBar', 'clock', 'timeText', 'locName', 'scrim',
      'pauseModal', 'infoModal', 'infoKicker', 'infoTitle', 'infoText', 'infoArt', 'infoTake', 'infoClose',
      'guideModal', 'slotList', 'helpModal', 'resultKicker', 'resultTitle', 'resultSummary', 'gradePill',
      'cardImg', 'saveCard', 'saveNote', 'retryBtn', 'resultHome', 'ytFrame', 'ytPlay', 'curtain', 'countdown',
      'soundBtn', 'homeBtn', 'pauseBtn', 'titleArt',
      'resumeModal', 'resumeCollected', 'resumeTime', 'resumeRoom', 'resumeContinue', 'resumeRestart'];
    ids.forEach((id) => { el[id] = document.getElementById(id); });
    el.imageIcon = A.icon('note');
  }

  function init() {
    cache();
    buildMissionList();
    bind();
    el.slotList.innerHTML = D.SLOTS.map((s, i) => {
      const it = D.ITEM_BY_ID[s.item];
      return `<li><i>${i + 1}</i><span><b>${it.name}</b> · ${s.pos}</span></li>`;
    }).join('');
    el.soundBtn.textContent = '🔊';
    showTitle();
    if (pendingReset) { pendingReset = false; resetToTitle(); }
    if (pendingLeave) { pendingLeave = false; leaveGame(); }
    if (pendingEnter) { pendingEnter = false; enterGame(); }
    // expose minimal debug hook for QA
    window.__bc = { state, cam, enterRoom, renderCorridor, collectItem, allCollected, focusOn: focusOnHot, fit: () => layoutScene(false), reset: resetToTitle }; 
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
