/* ==========================================================================
   PICK! 0320 · 앱 (화면 연결 · 게임 진행 · 방명록)
   관리자 모달은 js/admin.js (window.PickAdmin) 가 담당합니다.
   ========================================================================== */
(function () {
  const CFG = window.PICK_CONFIG;
  const STORE = window.PickStore;
  const VIEWS = window.PickViews;
  const AUDIO = window.PickAudio;
  const RANKS = CFG.RANKS;

  const el = (id) => document.getElementById(id);
  let game = null;
  let state = null;
  let pendingPrize = null;
  let pollTimer = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const E = (window.PickViews && window.PickViews.esc) || esc;

  /* ── 토스트 ───────────────────────────────────────────── */
  function toast(msg, kind) {
    const wrap = el('toastWrap');
    if (!wrap) return;
    const node = document.createElement('div');
    node.className = 'toast' + (kind ? ' ' + kind : '');
    node.textContent = msg;
    wrap.appendChild(node);
    setTimeout(() => {
      node.classList.add('out');
      setTimeout(() => node.remove(), 320);
    }, 2600);
  }

  /* ── D-day ────────────────────────────────────────────── */
  function setDday() {
    const now = new Date();
    const y = now.getFullYear();
    let target = new Date(y, CFG.BIRTHDAY.month - 1, CFG.BIRTHDAY.day, 0, 0, 0);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (target < today) target = new Date(y + 1, CFG.BIRTHDAY.month - 1, CFG.BIRTHDAY.day);
    const days = Math.round((target - today) / 86400000);
    const badge = el('dday');
    badge.textContent = days === 0 ? '오늘은 현진의 생일! 🎂' : 'D-' + days;
    if (days === 0) badge.classList.add('badge-today');
  }

  /* ── 상태 렌더 ────────────────────────────────────────── */
  function render(next) {
    state = next;
    if (!state) return;
    const me = state.me || { tokens: 0, todayCount: 0, limit: CFG.DAILY_LIMIT };

    // 토큰
    const tokenEls = [el('tokenCount'), el('menuToken'), el('menuTokenNum')];
    const prev = Number(tokenEls[0].dataset.prev || 0);
    tokenEls.forEach((t) => { if (t) t.textContent = me.tokens; });
    const hubToken = el('hubToken');
    if (hubToken) hubToken.textContent = me.tokens;
    if (me.tokens > prev) {
      el('tokenCount').classList.remove('bump');
      void el('tokenCount').offsetWidth;
      el('tokenCount').classList.add('bump');
    }
    tokenEls[0].dataset.prev = me.tokens;

    // 인형 재고 (2026-12-03 · 단일 상품 100개 / 당첨 20 · 참여상 80)
    const total = STORE.stockTotal(state.stock);
    el('stockTotal').textContent = total;
    const rows = { 1: '.r1', 0: '.r0' };
    Object.keys(rows).forEach((rank) => {
      const row = document.querySelector('#stockList ' + rows[rank]);
      if (!row) return;
      const left = state.stock[rank] || 0;
      const init = (state.initial && state.initial[rank]) || CFG.INITIAL_STOCK[rank];
      row.querySelector('.stock-num').textContent = left + ' / ' + init;
      row.querySelector('.bar i').style.width = (init ? (left / init) * 100 : 0) + '%';
      row.classList.toggle('is-empty', left === 0);
    });
    if (game) game.setStock(state.stock);

    renderWinners(state);
    renderMyWins();

    // 오늘 남은 횟수 (축하메세지 화면 안에 있어요)
    if (el('gbLimit')) el('gbLimit').innerHTML = '오늘 남은 작성 횟수 <b>' + Math.max(0, me.limit - me.todayCount) + '</b>번';
    if (el('gbCount')) el('gbCount').textContent = (state.entries || []).length;

    // 힌트
    const hint = el('gameHint');
    if (me.tokens > 0) {
      hint.textContent = '토큰 ' + me.tokens + '개! 집게를 움직여 인형을 뽑아보세요';
    } else if (me.todayCount >= me.limit) {
      hint.textContent = '오늘은 여기까지! 내일 또 뽑아요 🩷';
    } else {
      hint.textContent = '축하메세지에 남기면 토큰 1개!';
    }

    // 축하 메시지 보기
    if (VIEWS) VIEWS.renderWall(state);
  }

  function renderWinners(s) {
    const list = el('winnerList');
    const wins = (s.wins || []).filter((w) => Number(w.rank) >= 1);
    const empty = el('winnersEmpty');
    if (!wins.length) {
      list.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    list.innerHTML = wins.slice(0, 30).map((w) => {
      const meta = RANKS[Number(w.rank)] || RANKS[0];
      return `<li>
        <span class="w-rank" style="background:${meta.soft};color:${meta.deep}">${meta.label}</span>
        <span>${E(w.name || '익명의 스테이')}</span>
        <span class="w-code">${E(w.code.replace(/[^-]*$/, '••••'))}</span>
      </li>`;
    }).join('');
  }

  function renderMyWins() {
    const list = el('myList');
    const card = el('myCard');
    const wins = STORE.myWins();
    if (!wins.length) { card.hidden = true; return; }
    card.hidden = false;
    list.innerHTML = wins.slice(0, 6).map((w) => {
      const meta = RANKS[w.rank] || RANKS[0];
      const value = Number(w.rank) === 0 ? '🎀 참여상 폴라로이드' : E(w.code);
      return `<li><span class="my-rank" style="color:${meta.deep}">${meta.emoji} ${meta.label}</span><span>${value}</span><span class="my-code">${E(VIEWS.timeLabel(w.at))}</span></li>`;
    }).join('');
  }

  /* ── 방명록 제출 ──────────────────────────────────────── */
  function bindGuestbook() {
    const form = el('gbForm');
    const name = el('gbName');
    const msg = el('gbMsg');
    const btn = el('gbSubmit');

    /* 무료 한국어 글꼴 선택 (요구 5-4) */
    const fontSel = el('gbFont');
    if (fontSel) {
      fontSel.innerHTML = ((CFG.FONTS || []).map((f) => '<option value="' + E(f.id) + '">' + E(f.label) + '</option>')).join('');
      const savedFont = localStorage.getItem('pick0320.font');
      if (savedFont) fontSel.value = savedFont;
      const applyFont = () => { msg.style.fontFamily = (VIEWS && VIEWS.fontCss) ? VIEWS.fontCss(fontSel.value) : 'inherit'; };
      fontSel.addEventListener('change', applyFont);
      applyFont();
    }

    name.addEventListener('input', () => { el('nameLen').textContent = name.value.length; });
    msg.addEventListener('input', () => { el('msgLen').textContent = msg.value.length; });

    const saved = localStorage.getItem('pick0320.nickname');
    if (saved) name.value = saved;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const m = msg.value.trim();
      if (!m) { toast('현진에게 남길 메시지를 적어 주세요 🩷', 'warn'); msg.focus(); return; }
      btn.disabled = true;
      const old = btn.innerHTML;
      btn.innerHTML = '<span>토큰 넣는 중…</span>';
      try {
        const font = el('gbFont') ? el('gbFont').value : '';
        const res = await STORE.submitEntry(name.value.trim(), m, font);
        if (res.ok) {
          localStorage.setItem('pick0320.nickname', name.value.trim());
          if (font) localStorage.setItem('pick0320.font', font);
          msg.value = '';
          el('msgLen').textContent = '0';
          AUDIO.token();
          toast('메시지 등록 완료! 토큰 1개를 받았어요 🎟️', 'good');
        } else if (res.error === 'daily_limit') {
          toast('오늘은 이미 ' + (res.limit || CFG.DAILY_LIMIT) + '번 남겼어요. 내일 다시 만나요!', 'warn');
        } else if (res.error === 'empty_message') {
          toast('메시지를 적어 주세요', 'warn');
        } else if (res.error === 'too_long') {
          toast('메시지가 너무 길어요 (140자까지)', 'warn');
        } else {
          toast('등록에 실패했어요. 잠시 후 다시 시도해 주세요.', 'warn');
        }
      } catch (err) {
        console.error(err);
        toast('연결이 불안정해요. 다시 시도해 주세요.', 'warn');
      } finally {
        btn.disabled = false;
        btn.innerHTML = old;
      }
    });
  }

  /* ── 잡힐까? (안 뽑히는 재미) ─────────────────────────── */
  function gripSlips(grip) {
    const G = CFG.GRAB || {};
    let p;
    if (!grip) p = G.SLIP_EDGE != null ? G.SLIP_EDGE : 0.88;
    else if (grip.quality === 'solid') p = G.SLIP_SOLID != null ? G.SLIP_SOLID : 0.08;
    else if (grip.quality === 'loose') p = G.SLIP_LOOSE != null ? G.SLIP_LOOSE : 0.55;
    else p = G.SLIP_EDGE != null ? G.SLIP_EDGE : 0.88;
    if (grip && (grip.lying || Math.abs(grip.rot || 0) > 0.75)) p += (G.SLIP_LYING || 0.15);
    return Math.random() < Math.min(0.98, p);
  }

  /* ── 게임 ─────────────────────────────────────────────── */
  function bindGame() {
    const canvas = el('game');
    game = new PickGame(canvas, {
      onDropStart: () => {
        AUDIO.drop();
        setDropEnabled(false);
      },
      onClose: () => AUDIO.blip(320, 0.08, 0.05, 'square'),
      onMove: () => AUDIO.move(),
      onGrab: async (info) => {
        AUDIO.grab();
        const doll = info && info.doll;
        const grip = info && info.grip;
        if (!doll) { game.slipDoll(); return; }
        // 위치가 어긋났거나 누워 있는 인형이면 스르륵 미끄러짐 (토큰/재고 차감 없음)
        if (gripSlips(grip)) { game.slipDoll(); return; }
        try {
          const res = await STORE.draw(doll.capsuleRank);
          pendingPrize = res;
          if (res.ok) {
            game.setGrabResult(res);
          } else {
            game.abortGrab(res.error);
          }
        } catch (err) {
          console.error(err);
          pendingPrize = { ok: false, error: 'network' };
          game.abortGrab('network');
        }
      },
      onEmpty: () => {
        AUDIO.miss();
      },
      onSlip: () => {
        AUDIO.miss();
      },
      onLanded: () => {},
      onResult: (data) => {
        setDropEnabled(true);
        const res = data && data.result;
        if (res && res.ok) {
          AUDIO.win(Number(res.rank));
          showResult(res);
        } else if (res && res.error === 'slip') {
          showMiss('slip');
        } else if (res && res.error === 'empty') {
          showMiss('empty');
        } else if (res && res.error === 'no_token') {
          toast('토큰이 없어요. 방명록을 남기면 토큰 1개!', 'warn');
        } else if (res && res.error === 'sold_out') {
          toast('오늘 인형이 모두 나갔어요. 관리자가 채워 넣을 거예요 🧸', 'warn');
        } else if (res && res.error === 'network') {
          toast('연결이 잠깐 끊겼어요. 다시 시도해 주세요.', 'warn');
        }
        pendingPrize = null;
        setDropEnabled(true);
      }
    });

    const left = el('btnLeft');
    const right = el('btnRight');
    const hold = (btn, dir) => {
      const on = (e) => { e.preventDefault(); btn.classList.add('pressed'); game.setKey(dir, true); };
      const off = () => { btn.classList.remove('pressed'); game.setKey(dir, false); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('pointercancel', off);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    };
    hold(left, 'left');
    hold(right, 'right');
    window.__pickGame = game;

    el('btnDrop').addEventListener('click', drop);
  }

  function setDropEnabled(on) {
    const btn = el('btnDrop');
    if (!btn) return;
    btn.disabled = !on;
  }

  function drop() {
    if (!game) return;
    if (game.isBusy()) return;
    const me = state && state.me ? state.me : { tokens: 0 };
    if (me.tokens < 1) {
      AUDIO.error();
      toast('토큰이 없어요! 축하메세지(방명록)에 남기면 토큰 1개를 받아요 🎟️', 'warn');
      goGuestbook();
      return;
    }
    if (STORE.stockTotal(state.stock) <= 0) {
      toast('오늘 인형이 모두 나갔어요! 관리자가 채워 넣을 때까지 기다려 주세요 🧸', 'warn');
      return;
    }
    if (game.startDrop()) setDropEnabled(false);
  }

  /* 토큰 받기 = 축하메세지(방명록) 화면으로 (인형뽑기 안에 따로 쓰지 않아요) */
  function goGuestbook() {
    if (!VIEWS || !VIEWS.show) return;
    VIEWS.show('wall');
    setTimeout(() => {
      const card = el('guestbookCard');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const msg = el('gbMsg');
      if (msg) msg.focus({ preventScroll: true });
      if (card && card.animate) {
        card.animate(
          [{ boxShadow: '0 0 0 0 rgba(255,93,146,.45)' }, { boxShadow: '0 0 0 12px rgba(255,93,146,0)' }],
          { duration: 900, iterations: 2 }
        );
      }
    }, 220);
  }

  function bindKeys() {
    const isTyping = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') return;
      if (isTyping(document.activeElement)) return;
      if (!el('resultModal').hidden || !el('lightbox').hidden || !el('adminModal').hidden) return;
      if (VIEWS.current() !== 'play') return;
      if (e.key === 'ArrowLeft') { game.setKey('left', true); e.preventDefault(); }
      if (e.key === 'ArrowRight') { game.setKey('right', true); e.preventDefault(); }
      if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); drop(); }
    });
    document.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft') game.setKey('left', false);
      if (e.key === 'ArrowRight') game.setKey('right', false);
    });
  }

  /* ── 결과 모달 ────────────────────────────────────────── */
  function showResult(res) {
    const rank = Number(res.rank);
    const meta = RANKS[rank] || RANKS[0];
    const box = el('resultBox');
    box.className = 'modal-box result-box rank-' + rank;
    el('resultEmoji').textContent = rank >= 1 ? meta.emoji : '📸';
    el('resultEmoji').style.animation = 'none';
    void el('resultEmoji').offsetWidth;
    el('resultEmoji').style.animation = '';
    el('resultRank').textContent = rank >= 1 ? '🎁 상품 당첨!' : '참여상 🎀';
    el('resultTitle').textContent = rank >= 1
      ? '지니렛 인형 상품 당첨!'
      : '현진 싸인 폴라로이드 당첨!';
    el('resultDesc').textContent = rank >= 1
      ? '집게를 잘 맞춰서 ' + meta.prize + ' 상품을 뽑았어요! 아래 당첨 코드를 꼭 저장해 주세요.'
      : '참여상으로 현진의 싸인 폴라로이드가 나왔어요! 12종 중 같은 사진은 겹치지 않게 나오고, 모은 폴라로이드는 내 도감에 차곡차곡 쌓여요.';

    /* 참여상 → 현진 싸인 폴라로이드 12종 (도감 수집 그대로) */
    hideDropMedia();
    const pola = rank === 0 ? STORE.nextPolaroid() : null;
    const polaBox = el('polaBox');
    if (rank === 0 && pola) {
      const img = el('polaImg');
      img.src = pola.src;
      img.dataset.file = pola.file;
      img.alt = '현진 싸인 폴라로이드 ' + pola.no + '번';
      if (polaBox) polaBox.hidden = false;
      const note = el('polaNote');
      if (note) {
        const NP = CFG.POLAROIDS || {};
        note.innerHTML = pola.index >= (pola.total || 12)
          ? (NP.NOTE_RESET || '폴라로이드 12종을 모두 모았어요! 이제 처음부터 다시 나와요 🩷')
          : String(NP.NOTE || '폴라로이드 12종 중 <b>{n}</b>번째예요').replace('{n}', pola.index);
      }
      el('codeBox').style.display = 'none';
      el('resultDm').style.display = 'none';
      paintPolaCount();
    } else {
      if (polaBox) polaBox.hidden = true;
      el('polaImg').removeAttribute('src');
      el('codeBox').style.display = '';
      el('resultDm').style.display = '';
      el('codeValue').textContent = res.code;
      el('resultDm').innerHTML = '당첨 코드를 캡처해서 <b>' + CFG.DM_HANDLE + '</b> DM으로 보내주세요!';
    }

    const stock = state ? state.stock : null;
    el('resultStock').textContent = stock
      ? '남은 인형 ' + STORE.stockTotal(stock) + '개 · 상품 당첨 ' + (stock[1] || 0) + ' · 참여상 ' + (stock[0] || 0)
      : '';
    const cu = el('resultCu');
    if (cu) cu.hidden = rank < 1;

    el('resultModal').hidden = false;
    document.body.style.overflow = 'hidden';
    confetti(rank === 0 ? 'mini' : 'big');
  }

  /* ── 드롭 미디어 (미끄럼 · 놓침 때 랜덤 1개 · 관리자 등록 최대 10개) ── */
  let dropToken = 0;
  async function showDropMedia(reason) {
    const box = el('rvBox');
    if (!box) return;
    const token = ++dropToken;
    const video = el('rvVideo');
    const image = el('rvImage');
    const saveBtn = el('rvImageSave');
    const empty = el('rvEmpty');
    const note = el('rvNote');
    const snd = el('rvSound');
    const rec = (window.PickDropMedia) ? await window.PickDropMedia.pickRandom() : null;
    if (token !== dropToken) return;
    if (!rec) {
      /* 등록된 드롭 미디어가 없으면 기존처럼 깔끔한 실패 안내만 */
      hideDropMedia();
      return;
    }
    box.hidden = false;
    const kind = window.PickDropMedia.kindOf(rec);
    const url = window.PickDropMedia.urlOf(rec);
    if (empty) empty.hidden = true;
    if (kind === 'image') {
      if (video) {
        try { video.pause(); } catch (e) { /* 무시 */ }
        video.removeAttribute('src');
        video.hidden = true;
      }
      if (snd) snd.hidden = true;
      if (image) {
        image.src = url;
        image.hidden = false;
        image.dataset.name = window.PickDropMedia.saveName(rec, 0);
      }
      if (saveBtn) saveBtn.hidden = false;
      if (note) note.innerHTML = '🖼️ 드롭 미디어 이미지가 나왔어요! 마음에 들면 저장해 두세요 🩷';
    } else {
      if (image) { image.hidden = true; image.removeAttribute('src'); }
      if (saveBtn) saveBtn.hidden = true;
      if (video) {
        video.hidden = false;
        video.src = url;
        video.muted = false;
        video.volume = 1.0;
        try { video.currentTime = 0; } catch (e) { /* 메타데이터 전 */ }
        try {
          await video.play();
          if (snd) snd.hidden = true;
        } catch (e) {
          /* 브라우저가 소리 자동 재생을 막은 경우 — 보조 버튼을 보여 줘요 */
          if (snd) snd.hidden = false;
        }
      }
      if (note) note.innerHTML = '🎬 드롭 미디어 영상이에요! 소리도 함께 들어 보세요 🔊';
    }
    box.dataset.reason = reason || '';
  }

  function hideDropMedia() {
    dropToken++;
    const video = el('rvVideo');
    const image = el('rvImage');
    const box = el('rvBox');
    if (video) {
      try { video.pause(); } catch (e) { /* 무시 */ }
      video.removeAttribute('src');
      try { video.load(); } catch (e) { /* 무시 */ }
      video.hidden = true;
    }
    if (image) { image.removeAttribute('src'); image.hidden = true; }
    if (box) box.hidden = true;
    const snd = el('rvSound');
    if (snd) snd.hidden = true;
    const saveBtn = el('rvImageSave');
    if (saveBtn) saveBtn.hidden = true;
    const empty = el('rvEmpty');
    if (empty) empty.hidden = true;
  }

  function bindDropMedia() {
    const snd = el('rvSound');
    if (snd) snd.addEventListener('click', async () => {
      const video = el('rvVideo');
      if (!video) return;
      video.muted = false;
      video.volume = 1.0;
      try { await video.play(); snd.hidden = true; } catch (e) { toast('영상을 한 번 눌러 재생해 주세요', 'warn'); }
    });
    const saveBtn = el('rvImageSave');
    if (saveBtn) saveBtn.addEventListener('click', async () => {
      const image = el('rvImage');
      const src = image && (image.currentSrc || image.src);
      if (!src) return;
      try {
        await VIEWS.downloadImage(src, image.dataset.name || 'PICK0320-드롭-이미지.jpg');
        toast('드롭 이미지를 저장했어요 ⤓', 'good');
      } catch (e) {
        toast('저장이 안 되면 이미지를 길게 눌러 저장해 주세요', 'warn');
      }
    });
  }

  /* 실패(미끄러짐 / 허공) 안내 — 토큰·재고는 그대로 */
  function showMiss(kind) {
    const slip = kind === 'slip';
    const box = el('resultBox');
    box.className = 'modal-box result-box rank-miss';
    el('resultEmoji').textContent = slip ? '🫧' : '🕸️';
    el('resultEmoji').style.animation = 'none';
    void el('resultEmoji').offsetWidth;
    el('resultEmoji').style.animation = '';
    el('resultRank').textContent = slip ? 'DROP FAIL' : 'MISS';
    el('resultTitle').textContent = slip ? '드롭 실패! 앗, 미끄러졌어요!' : '허공을 집었어요!';
    el('resultDesc').textContent = slip
      ? '아쉽지만 다시 도전! 토큰은 그대로예요 🎟️'
      : '집게가 텅 빈 채 올라왔어요. 위치를 잘 보고 다시 도전해요!';
    el('codeBox').style.display = 'none';
    el('resultDm').style.display = '';
    el('resultDm').innerHTML = '실패해도 <b>토큰과 재고는 차감되지 않아요</b>. 마음 편히 다시 도전해요 🩷';
    el('resultStock').textContent = '';
    const polaBox = el('polaBox');
    if (polaBox) polaBox.hidden = true;
    const cuMiss = el('resultCu');
    if (cuMiss) cuMiss.hidden = true;
    el('confetti').innerHTML = '';
    el('resultModal').hidden = false;
    document.body.style.overflow = 'hidden';
    showDropMedia(kind);
  }

  /* 콘페티 — big: 1·2·3등(핑크·화이트·골드) / mini: 참여상(산뜻하게) */
  function confetti(kind) {
    const box = el('confetti');
    if (!box) return;
    const mini = kind === 'mini';
    box.innerHTML = '';
    box.classList.toggle('mini', mini);
    const colors = mini
      ? ['#ffa8c9', '#ffd9e8', '#ffffff', '#ffe6b8']
      : ['#ff5c9d', '#ffd35c', '#ffffff', '#f7c948', '#ffa8c9', '#ffe9a8'];
    const count = mini ? 16 : 46;
    const h = box.offsetHeight || 560;
    box.style.setProperty('--fall', Math.round(h + 70) + 'px');
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * (mini ? 0.9 : 0.45)).toFixed(2) + 's';
      p.style.animationDuration = (mini ? 2.1 + Math.random() * 1.1 : 1.5 + Math.random() * 1.1).toFixed(2) + 's';
      p.style.width = (mini ? 4 + Math.random() * 4 : 5 + Math.random() * 7).toFixed(1) + 'px';
      p.style.height = (mini ? 6 + Math.random() * 5 : 8 + Math.random() * 8).toFixed(1) + 'px';
      p.style.opacity = mini ? '0.9' : '1';
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
    }
  }

  /* ── 참여상 폴라로이드 즉시 저장 — fetch/blob → 안 되면 a[download] */
  /* 저장 PNG 하단에 '관리자 제작 팬메이드 · 비공식' 표기를 넣어 내려받아요 (요구 2) */
  function polaroidWithCredit(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        try {
          const pad = 132;
          const cv = document.createElement('canvas');
          cv.width = im.naturalWidth || 1080;
          cv.height = (im.naturalHeight || 1344) + pad;
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#fffdfa';
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(im, 0, 0, cv.width, im.naturalHeight || 1344);
          const y = (im.naturalHeight || 1344);
          ctx.fillStyle = '#ffe6f0';
          ctx.fillRect(0, y, cv.width, pad);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#d63f7c';
          ctx.font = '700 40px "Noto Sans KR", sans-serif';
          ctx.fillText((CFG.POLA_CREDIT || '관리자 제작 팬메이드 · 비공식'), cv.width / 2, y + pad * 0.4);
          ctx.fillStyle = '#b98ea0';
          ctx.font = '400 26px "Noto Sans KR", sans-serif';
          ctx.fillText('PICK! 0320 · ' + (CFG.DM_HANDLE || '@hyunjinvoice'), cv.width / 2, y + pad * 0.72);
          resolve(cv);
        } catch (e) { resolve(null); }
      };
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  async function savePolaroid() {
    const img = el('polaImg');
    const btn = el('polaSave');
    const src = img && (img.currentSrc || img.src);
    if (!src) return;
    const name = (img.dataset.file || 'hyunjin-polaroid.png');
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>저장하는 중…</span>'; }
    try {
      const cv = await polaroidWithCredit(src);
      if (cv) {
        const done = await new Promise((resolve) => {
          cv.toBlob((blob) => {
            if (!blob) { resolve(false); return; }
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 8000);
            resolve(true);
          }, 'image/png');
        });
        if (done) { toast('폴라로이드를 저장했어요! (팬메이드 표기 포함) 🖼️', 'good'); return; }
      }
      if (VIEWS && VIEWS.downloadImage) await VIEWS.downloadImage(src, name);
      toast('폴라로이드를 저장했어요! 🖼️', 'good');
    } catch (e) {
      console.error(e);
      toast('저장이 안 되면 이미지를 길게 눌러 저장해 주세요', 'warn');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  /* ── 폴라로이드 도감 & 인증카드 ──────────────────────── */
  function polaTotal() { return Number((CFG.POLAROIDS || {}).COUNT) || 12; }
  function polaSrc(no) {
    const P = CFG.POLAROIDS || {};
    return (P.DIR || 'assets/img/') + (P.PREFIX || 'pola-') + String(no).padStart(2, '0') + '.png';
  }
  function polaDl(no) {
    const P = CFG.POLAROIDS || {};
    return (P.DOWNLOAD_PREFIX || 'hyunjin-polaroid-') + String(no).padStart(2, '0') + '.png';
  }
  function polaGot() {
    return (STORE && STORE.collectedPolaroids) ? STORE.collectedPolaroids().slice() : [];
  }
  function paintPolaCount() {
    const text = polaGot().length + '/' + polaTotal();
    ['polaBookCnt', 'polaBookCnt2'].forEach((id) => {
      const node = el(id);
      if (node) node.textContent = text;
    });
  }

  function paintPolaBook() {
    const grid = el('pbGrid');
    if (!grid) return;
    const got = new Set(polaGot());
    const total = polaTotal();
    const cells = [];
    for (let no = 1; no <= total; no++) {
      if (got.has(no)) {
        cells.push('<button class="pb-cell is-got" type="button" data-no="' + no + '" aria-label="폴라로이드 ' + no + ' 크게 보기">' +
          '<img src="' + polaSrc(no) + '" alt="" loading="lazy" decoding="async" />' +
          '<span class="pb-mark">팬메이드·비공식</span></button>');
      } else {
        cells.push('<button class="pb-cell is-locked" type="button" disabled aria-label="아직 못 뽑은 폴라로이드"><span>?</span></button>');
      }
    }
    grid.innerHTML = cells.join('');
    grid.querySelectorAll('.pb-cell.is-got').forEach((btn) => {
      btn.addEventListener('click', () => {
        const no = Number(btn.dataset.no);
        if (VIEWS && VIEWS.openLightbox) {
          VIEWS.openLightbox([{ src: polaSrc(no), dl: polaDl(no) }], 0, { plain: true });
        }
      });
    });
    el('pbCount').textContent = got.size;
    el('pbTotal').textContent = total;
    paintPolaCount();
  }

  function openPolaBook() {
    paintPolaBook();
    el('polaBookModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closePolaBook() {
    el('polaBookModal').hidden = true;
    const lb = el('lightbox');
    if (lb && !lb.hidden) return;
    if (el('resultModal').hidden && el('adminModal').hidden) document.body.style.overflow = '';
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, rr); return; }
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function heartPath(ctx, cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.34);
    ctx.bezierCurveTo(cx + s * 1.02, cy - s * 0.56, cx + s * 0.44, cy - s * 1.04, cx, cy - s * 0.42);
    ctx.bezierCurveTo(cx - s * 0.44, cy - s * 1.04, cx - s * 1.02, cy - s * 0.56, cx, cy + s * 0.34);
    ctx.closePath();
  }
  function loadImage(src) {
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }

  /* 1080×1350 인증카드 — 기존 pola-*.png 와 캔버스 드로잉만으로 생성 */
  async function buildCollectionCard() {
    const got = polaGot();
    const total = polaTotal();
    const set = new Set(got);
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) { /* 무시 */ } }

    const W = 1080, H = 1350;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const font = (size) => '700 ' + size + 'px GmarketSans, "Noto Sans KR", sans-serif';

    const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
    bg.addColorStop(0, '#fff6fb');
    bg.addColorStop(0.52, '#fffdf9');
    bg.addColorStop(1, '#ffeef7');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255, 176, 205, .32)';
    for (let y = 44; y < H; y += 44) {
      for (let x = 44; x < W; x += 44) {
        ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = '#ffcfe1';
    ctx.lineWidth = 7;
    ctx.setLineDash([20, 15]);
    roundRect(ctx, 32, 32, W - 64, H - 64, 46);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#d63f7c';
    ctx.font = font(82);
    ctx.fillText('PICK! 0320', W / 2, 150);
    ctx.fillStyle = '#8b6474';
    ctx.font = font(34);
    ctx.fillText('현진 인형 뽑기방', W / 2, 204);

    const badge = 'COLLECTED ' + got.length + ' / ' + total;
    ctx.font = font(29);
    const bw = ctx.measureText(badge).width + 78;
    ctx.fillStyle = '#ffe0ee';
    roundRect(ctx, W / 2 - bw / 2, 234, bw, 60, 30);
    ctx.fill();
    ctx.fillStyle = '#d63f7c';
    ctx.fillText(badge, W / 2, 275);

    const cols = 4;
    const rows = Math.ceil(total / cols);
    const sideX = 110, gapX = 20, gapY = 24, gridTop = 344;
    const cw = (W - sideX * 2 - gapX * (cols - 1)) / cols;
    const ch = cw * 1344 / 1080;
    const imgs = await Promise.all(Array.from({ length: total }, (_, i) => (set.has(i + 1) ? loadImage(polaSrc(i + 1)) : Promise.resolve(null))));

    for (let i = 0; i < total; i++) {
      const no = i + 1;
      const r = Math.floor(i / cols), c = i % cols;
      const x = sideX + c * (cw + gapX);
      const y = gridTop + r * (ch + gapY);
      const rot = (((no * 7) % 9) - 4) * 0.0038;
      ctx.save();
      ctx.translate(x + cw / 2, y + ch / 2);
      ctx.rotate(rot);
      ctx.translate(-cw / 2, -ch / 2);
      ctx.shadowColor = 'rgba(150, 80, 110, .24)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 9;
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, 0, 0, cw, ch, 12);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      const im = imgs[i];
      if (im) {
        ctx.save();
        roundRect(ctx, 8, 8, cw - 16, ch - 16, 7);
        ctx.clip();
        const s = Math.max((cw - 16) / im.width, (ch - 16) / im.height);
        const dw = im.width * s, dh = im.height * s;
        ctx.drawImage(im, 8 + (cw - 16 - dw) / 2, 8 + (ch - 16 - dh) / 2, dw, dh);
        ctx.restore();
      } else {
        ctx.fillStyle = '#ffe4ef';
        roundRect(ctx, 9, 9, cw - 18, ch - 18, 7);
        ctx.fill();
        ctx.strokeStyle = '#ffc2d9';
        ctx.lineWidth = 3;
        ctx.setLineDash([9, 8]);
        roundRect(ctx, 17, 17, cw - 34, ch - 34, 7);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffaecb';
        ctx.font = font(Math.round(cw * 0.46));
        ctx.fillText('?', cw / 2, ch / 2 + cw * 0.15);
      }
      ctx.restore();
    }

    const footY = 1196;
    ctx.fillStyle = '#ff7fae';
    heartPath(ctx, W / 2 - 214, footY - 11, 14); ctx.fill();
    heartPath(ctx, W / 2 + 214, footY - 11, 14); ctx.fill();
    ctx.fillStyle = '#d63f7c';
    ctx.font = font(33);
    ctx.fillText('현진아 생일 축하해', W / 2, footY);
    ctx.fillStyle = '#b98ea0';
    ctx.font = font(21);
    ctx.fillText(got.length >= total ? '폴라로이드 12종 컴플리트!' : (total - got.length) + '장 더 모으면 컴플리트', W / 2, footY + 42);
    ctx.fillStyle = 'rgba(255, 143, 180, .55)';
    ctx.font = font(15);
    ctx.fillText("STAY's PICK! 0320", W / 2, footY + 76);
    ctx.fillStyle = 'rgba(185, 142, 160, .9)';
    ctx.font = font(19);
    ctx.fillText(CFG.POLA_CREDIT || '관리자 제작 팬메이드 · 비공식', W / 2, footY + 108);

    return cv;
  }

  async function saveCollectionCard() {
    const btn = el('pbSaveCard');
    const got = polaGot();
    if (!got.length) {
      toast('아직 모은 폴라로이드가 없어요. 참여상을 뽑아 보세요!', 'warn');
      return;
    }
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '<span>카드 만드는 중…</span>'; }
    try {
      const cv = await buildCollectionCard();
      await new Promise((resolve, reject) => {
        cv.toBlob((blob) => {
          if (!blob) { reject(new Error('toBlob failed')); return; }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'pick0320-collection.png';
          a.rel = 'noopener';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 8000);
          resolve();
        }, 'image/png');
      });
      toast('인증카드를 저장했어요! 📸', 'good');
    } catch (err) {
      console.error(err);
      toast('카드를 만들지 못했어요. 잠시 후 다시 시도해 주세요.', 'warn');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  function bindPolaBook() {
    const b1 = el('btnPolaBook');
    const b2 = el('btnPolaBook2');
    if (b1) b1.addEventListener('click', openPolaBook);
    if (b2) b2.addEventListener('click', openPolaBook);
    document.querySelectorAll('[data-close="polabook"]').forEach((n) => n.addEventListener('click', closePolaBook));
    const save = el('pbSaveCard');
    if (save) save.addEventListener('click', saveCollectionCard);
    // capture 단계에서 먼저 확인 → 라이트박스가 열려 있으면 도감은 닫지 않아요.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!el('lightbox').hidden) return;
      if (e.key === 'Escape' && !el('polaBookModal').hidden) closePolaBook();
    }, true);
    paintPolaCount();
  }

  function closeResult() {
    hideDropMedia();
    el('resultModal').hidden = true;
    document.body.style.overflow = '';
    el('confetti').innerHTML = '';
  }

  function bindModalClose() {
    document.querySelectorAll('[data-close="result"]').forEach((n) => n.addEventListener('click', closeResult));
    /* X 버튼을 놓쳐도 어디를 눌렀든 [data-close="result"]면 닫히게 한 번 더 받아 둔다 */
    document.addEventListener('click', (e) => {
      const t = e.target.closest && e.target.closest('[data-close="result"]');
      if (t && !el('resultModal').hidden) closeResult();
    });
    const saveBtn = el('polaSave');
    if (saveBtn) saveBtn.addEventListener('click', savePolaroid);
    el('copyBtn').addEventListener('click', async () => {
      const code = el('codeValue').textContent;
      try {
        await navigator.clipboard.writeText(code);
        el('copyBtn').textContent = '복사 완료!';
        el('copyBtn').classList.add('copied');
      } catch (e) {
        const r = document.createRange();
        r.selectNodeContents(el('codeValue'));
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        toast('코드를 길게 눌러 복사해 주세요', 'warn');
      }
      setTimeout(() => {
        el('copyBtn').textContent = '코드 복사';
        el('copyBtn').classList.remove('copied');
      }, 1800);
    });
    el('btnPlayAgain').addEventListener('click', () => {
      closeResult();
    });
  }

  /* ── 소리 ─────────────────────────────────────────────── */
  function bindSound() {
    const btn = el('soundBtn');
    const paint = () => {
      btn.textContent = AUDIO.enabled ? '🔔' : '🔕';
      btn.classList.toggle('off', !AUDIO.enabled);
    };
    paint();
    btn.addEventListener('click', () => {
      AUDIO.toggle();
      paint();
      toast(AUDIO.enabled ? '소리를 켰어요 🔔' : '소리를 껐어요 🔕');
    });
  }

  /* ── 새로고침 ─────────────────────────────────────────── */
  function startPolling() {
    clearInterval(pollTimer);
    pollTimer = setInterval(async () => {
      if (document.hidden) return;
      try { await STORE.refresh(); } catch (e) { /* 조용히 무시 */ }
    }, CFG.POLL_INTERVAL_MS || 8000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) STORE.refresh().catch(() => {});
    });
  }

  /* ── 생일카페 초대장 (첫 접속 입장 화면) ──────────────── */
  const INVITE_KEY = 'pick0320.invited.v1';
  /* 들어온 주소에 찍힌 화면(?view=… 또는 #해시) — 있으면 초대장을 닫아도 그 화면을 그대로 둡니다.
     (VIEWS.init()이 해시를 기본 화면으로 바꾸기 전에 읽어 둬요.) */
  const ENTRY_DEEP = (function () {
    let q = '';
    try { q = String(new URLSearchParams(location.search).get('view') || '').trim(); } catch (e) { q = ''; }
    return q || (location.hash || '').replace('#', '');
  })();
  let inviteTimer = null;
  let inviteToHub = false;   // 초대장 닫으면 격자 메뉴 허브로
  let inviteResizeBound = false;

  function enterChime() {
    if (!AUDIO || !AUDIO.enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => AUDIO.tone(f, 0.3, 0.045, 'triangle', i * 0.085));
  }

  /* 대화가 화면보다 길면 .inv-chat 에 is-scroll 을 붙여 아래쪽 페이드를 보여 준다 */
  function markInviteScroll() {
    const m = el('inviteModal');
    const th = m && m.querySelector('.inv-thread');
    const chat = m && m.querySelector('.inv-chat');
    if (!th || !chat) return;
    chat.classList.toggle('is-scroll', !m.hidden && th.scrollHeight > th.clientHeight + 2);
  }

  function openInvite() {
    const m = el('inviteModal');
    if (!m) return;
    clearTimeout(inviteTimer);
    m.classList.remove('is-out');
    m.hidden = false;
    document.body.classList.add('invite-open');
    document.body.style.overflow = 'hidden';
    const btn = el('inviteEnter');
    const card = m.querySelector('.invite-card');
    if (card) setTimeout(() => { try { card.focus({ preventScroll: true }); } catch (e) {} }, 140);
    else if (btn) setTimeout(() => { try { btn.focus({ preventScroll: true }); } catch (e) {} }, 140);
    setTimeout(markInviteScroll, 120);
    setTimeout(markInviteScroll, 600);
    if (!inviteResizeBound) { inviteResizeBound = true; window.addEventListener('resize', markInviteScroll); }
  }

  function closeInvite() {
    const m = el('inviteModal');
    if (!m || m.hidden) return;
    try { sessionStorage.setItem(INVITE_KEY, '1'); } catch (e) { /* 사생활 보호 모드 등 */ }
    m.classList.add('is-out');
    document.body.classList.remove('invite-open');
    document.body.style.overflow = '';
    enterChime();
    clearTimeout(inviteTimer);
    inviteTimer = setTimeout(() => {
      m.hidden = true;
      m.classList.remove('is-out');
    }, 420);
    /* 첫 입장: 초대장을 닫으면 전체 메뉴(격자 허브)가 열린다 */
    if (inviteToHub) {
      inviteToHub = false;
      if (VIEWS) VIEWS.show('menu');
    }
  }

  function bindInvite() {
    const m = el('inviteModal');
    if (!m) return;
    document.querySelectorAll('[data-close="invite"]').forEach((n) => n.addEventListener('click', closeInvite));
    const enter = el('inviteEnter');
    if (enter) enter.addEventListener('click', closeInvite);
    const banner = el('cafeBanner');
    if (banner) banner.addEventListener('click', openInvite);
    const thread = m.querySelector('.inv-thread');
    if (thread) thread.addEventListener('scroll', () => {
      const atEnd = thread.scrollTop + thread.clientHeight >= thread.scrollHeight - 4;
      const chat = m.querySelector('.inv-chat');
      if (chat) chat.classList.toggle('is-scroll', !atEnd && thread.scrollHeight > thread.clientHeight + 2);
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !m.hidden) closeInvite();
    });

    let seen = false;
    try { seen = sessionStorage.getItem(INVITE_KEY) === '1'; } catch (e) { seen = false; }
    /* 🎮 미니게임방에서 사진 퍼즐로 바로 들어온 경우엔 초대장을 띄우지 않아요
       (이미 하우스에서 놀다 온 참이라 퍼즐을 바로 보여 줍니다). */
    let fromMini = false;
    try { fromMini = new URLSearchParams(location.search).get('from') === 'mini'; } catch (e) { fromMini = false; }
    if (!seen && !fromMini) {
      /* 들어온 주소가 그냥 방 주소면 초대장을 닫을 때 전체 메뉴(격자 허브)로 —
         다른 7개 방과 같은 첫 화면입니다. #share·?view=puzzle 처럼 화면이 찍힌 주소는 그 화면 그대로. */
      inviteToHub = (!ENTRY_DEEP || ENTRY_DEEP === 'menu' || ENTRY_DEEP === 'admin');
      openInvite();
    }
  }

  /* ── 시작 ─────────────────────────────────────────────── */
  async function boot() {
    setDday();
    el('dmHandle1').textContent = CFG.DM_HANDLE;
    el('resultDm').innerHTML = '당첨 코드를 캡처해서 <b>' + CFG.DM_HANDLE + '</b> DM으로 보내주세요!';

    VIEWS.init();
    if (window.PickReports) window.PickReports.init();
    if (window.PickPuzzle) window.PickPuzzle.init();
    if (window.PickCard) window.PickCard.init();
    bindGuestbook();
    if (window.PickDeviceToken) window.PickDeviceToken.init();
    bindDropMedia();
    bindGame();
    bindKeys();
    bindModalClose();
    bindSound();
    bindPolaBook();
    bindInvite();

    try {
      await STORE.init();
    } catch (err) {
      console.error(err);
      toast('데이터를 불러오지 못했어요. 새로고침해 주세요.', 'warn');
    }

    // 관리자 편집 내용(메뉴 글씨 · 게시글) 불러오기 + 업로드 이미지(IndexedDB) 준비
    try {
      await window.PickCMS.load(STORE.mode);
      if (window.PickMedia && window.PickMedia.hydrate) await window.PickMedia.hydrate(window.PickCMS.data);
    } catch (err) {
      console.warn('[PICK] 콘텐츠 로드 실패:', err);
    }
    VIEWS.refreshContent();

    STORE.subscribe((s) => {
      render(s);
      setDropEnabled(!game.isBusy());
    });

    const note = el('modeNote');
    if (STORE.mode === 'supabase') {
      note.textContent = '🩷 실시간 공유 중 · 스테이들과 같은 기계를 쓰고 있어요';
    } else if (STORE.notice) {
      note.textContent = '⚠️ ' + STORE.notice;
    } else {
      note.textContent = '🖥️ 데모 모드 · 이 브라우저에만 저장돼요';
    }

    if (window.PickAdmin) window.PickAdmin.init();

    startPolling();
    el('btnWinners').addEventListener('click', () => {
      const box = el('winnersBox');
      box.hidden = !box.hidden;
      el('btnWinners').textContent = box.hidden ? '당첨 현황 보기' : '당첨 현황 접기';
    });
  }

  window.PickApp = { toast, drop, closeResult, refresh: () => STORE.refresh() };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
