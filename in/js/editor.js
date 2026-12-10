/* ==========================================================================
   빵집 정인 0208 · 템플릿 에디터 (사진 · 제목/메시지 · 다꾸 스티커)
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const TPL = IN.TPL, ST = IN.Stickers, CFG = IN.CFG;
  const { W, H } = TPL;
  const el = (id) => document.getElementById(id);

  const state = TPL.newState();
  const stickersOf = TPL.T.map(() => []);
  let cur = 0, sel = -1, selSt = -1, mode = null;
  let thumbs = [];
  let judgeTimer = null;

  const ctx = () => el('edCanvas').getContext('2d');

  /* ── 그리기 ──────────────────────────────────────────── */
  function paintSticker(c, s, highlight) {
    c.save();
    c.translate(s.x, s.y);
    c.rotate((s.rot || 0) * Math.PI / 180);
    c.globalAlpha = s.op == null ? 1 : s.op;
    if (ST.isSvg(s.t)) {
      const im = ST.image(s.t);
      if (im) c.drawImage(im, -s.size / 2, -s.size / 2, s.size, s.size);
    } else {
      c.font = `${s.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(s.t, 0, s.size * 0.06);
    }
    c.restore();
    if (highlight) {
      c.save();
      c.translate(s.x, s.y);
      c.rotate((s.rot || 0) * Math.PI / 180);
      c.setLineDash([14, 10]);
      c.lineWidth = 5;
      c.strokeStyle = 'rgba(92,61,36,.65)';
      c.strokeRect(-s.size / 2, -s.size / 2, s.size, s.size);
      c.restore();
    }
  }

  function draw() {
    const c = ctx();
    TPL.render(c, cur, true, state[cur], sel);
    stickersOf[cur].forEach((s, i) => paintSticker(c, s, i === selSt));
    syncControls();
  }

  let queued = false;
  function requestDraw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; draw(); thumb(cur); });
  }

  function thumb(i) {
    if (!thumbs[i]) return;
    const c = thumbs[i].getContext('2d');
    c.setTransform(0.2, 0, 0, 0.2, 0, 0);
    TPL.render(c, i, false, state[i], -1);
    stickersOf[i].forEach((s) => paintSticker(c, s, false));
  }

  function thumbAll() { TPL.T.forEach((_, i) => thumb(i)); }

  /* ── UI 동기화 ───────────────────────────────────────── */
  function syncControls() {
    const st = state[cur];
    const photoSel = mode === 'photo' ? sel : -1;
    const p = photoSel >= 0 ? st.p[photoSel] : null;

    [...el('edStrip').children].forEach((b, i) => b.setAttribute('aria-pressed', i === cur));
    el('edTitle').value = st.title;
    el('edMsg').value = st.msg;

    const photoBox = el('edPhotoTools');
    photoBox.hidden = !(photoSel >= 0);
    if (photoSel >= 0) {
      el('edZoom').disabled = !p;
      el('edZoom').value = p ? p.z : 1;
      el('edSwap').disabled = !p;
      el('edSlotName').textContent = `사진 ${photoSel + 1} / ${TPL.T[cur].slots.length}`;
    }

    const s = selSt >= 0 ? stickersOf[cur][selSt] : null;
    el('edStTools').hidden = !s;
    if (s) {
      el('edStName').textContent = ST.label(s.t);
      el('edStSize').value = s.size;
      el('edStSizeVal').textContent = Math.round(s.size) + 'px';
      el('edStRot').value = s.rot || 0;
      el('edStRotVal').textContent = Math.round(s.rot || 0) + '°';
      el('edStOp').value = Math.round((s.op == null ? 1 : s.op) * 100);
      el('edStOpVal').textContent = Math.round((s.op == null ? 1 : s.op) * 100) + '%';
    }
    el('edStCount').textContent = stickersOf[cur].length;
  }

  /* ── 사진 넣기 ───────────────────────────────────────── */
  async function put(files, start) {
    const i = cur, n = TPL.T[i].slots.length;
    let j = start;
    for (const f of files) {
      if (j >= n) break;
      try {
        state[i].p[j] = { img: await TPL.loadPhoto(f), x: 0, y: 0, z: 1 };
        sel = j; j += 1;
      } catch (e) {
        setStatus('이 사진은 열 수 없어요. JPG나 PNG로 다시 시도해 주세요.');
      }
    }
    syncControls(); requestDraw();
  }

  function setStatus(msg) { const n = el('edStatus'); if (n) n.textContent = msg; }

  /* ── 스티커 패널 ─────────────────────────────────────── */
  function buildStickerPanel() {
    el('edCats').innerHTML = ST.CATS.map((c, i) => `<button type="button" class="ed-cat${i === 0 ? ' is-on' : ''}" data-cat="${i}"><span>${c.icon}</span>${c.cat}</button>`).join('');
    el('edCats').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      [...el('edCats').children].forEach((x) => x.classList.toggle('is-on', x === b));
      renderStickers(+b.dataset.cat);
    });
    renderStickers(0);
  }

  function renderStickers(ci) {
    const items = ST.CATS[ci].items;
    el('edStickers').innerHTML = items.map((t) => {
      const inner = ST.isSvg(t) ? `<img src="${ST.svgSrc(t)}" alt="${ST.label(t)}" loading="lazy" />` : `<span>${t}</span>`;
      return `<button type="button" class="ed-sticker" data-token="${t}" title="${ST.label(t)}">${inner}</button>`;
    }).join('');
  }

  function addSticker(token) {
    const list = stickersOf[cur];
    if (list.length >= CFG.LIMITS.STICKERS) { setStatus(`스티커는 ${CFG.LIMITS.STICKERS}개까지 붙일 수 있어요.`); return; }
    list.push({ t: token, x: 540, y: 760, size: 220, rot: 0, op: 1 });
    selSt = list.length - 1;
    mode = 'sticker';
    requestDraw();
    revealTools('edStTools');
  }

  /* 고정된 미리보기 밑으로 도구가 가려지지 않게 — 모바일에서만 보정 */
  function revealTools(node) {
    const t = typeof node === 'string' ? el(node) : node;
    if (!t || t.hidden) return;
    const stage = document.querySelector('.ed-stage');
    const sticky = stage && window.innerWidth <= 980;
    if (!sticky) { t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    /* 고정된 뒤의 높이 기준 — 아직 상단에 걸리기 전이어도 그만큼 내려서 보여 준다 */
    const safeTop = Math.min(stage.getBoundingClientRect().bottom, stage.offsetHeight) + 10;
    requestAnimationFrame(() => {
      const r = t.getBoundingClientRect();
      if (r.top < safeTop || r.bottom > window.innerHeight - 8) {
        window.scrollBy({ top: r.top - safeTop, behavior: 'smooth' });
      }
    });
  }

  /* 미리보기 크게/작게 · 고정 높이를 CSS 변수로 알려 준다 */
  function bindStage() {
    const stage = document.querySelector('.ed-stage');
    if (!stage) return;
    const btn = el('edSize');
    if (btn) {
      btn.addEventListener('click', () => {
        const big = stage.classList.toggle('is-big');
        btn.setAttribute('aria-pressed', big ? 'true' : 'false');
        btn.setAttribute('aria-label', big ? '미리보기 작게 보기' : '미리보기 크게 보기');
        btn.textContent = big ? '🔎 작게' : '🔍 크게';
        requestDraw();
      });
    }
    const view = el('view-make');
    const sync = () => {
      if (!view) return;
      view.style.setProperty('--ed-sticky', Math.round(stage.getBoundingClientRect().height) + 'px');
    };
    sync();
    if ('ResizeObserver' in window) new ResizeObserver(sync).observe(stage);
    window.addEventListener('resize', sync);
    document.querySelectorAll('[data-ed-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.dataset.edAct;
        if (act === 'photo') el('edMany').click();
        else if (act === 'sticker') revealTools(el('edStickers').closest('.ed-box'));
        else if (act === 'save') el('edSavePng').click();
      });
    });
  }

  /* ── 포인터 (사진 이동 · 스티커 이동 · 핀치) ─────────── */
  const ptr = new Map();
  let moved = 0, downSlot = -1, touchScroll = 0, downClientY = 0;

  function pos(e) {
    const c = el('edCanvas'), r = c.getBoundingClientRect();
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  }

  function stickerHit(pt) {
    const list = stickersOf[cur];
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      const a = -(s.rot || 0) * Math.PI / 180;
      const dx = pt[0] - s.x, dy = pt[1] - s.y;
      const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      if (Math.abs(lx) <= s.size * 0.58 && Math.abs(ly) <= s.size * 0.58) return i;
    }
    return -1;
  }

  function bindCanvas() {
    const c = el('edCanvas');
    /* 손가락으로 빈 곳을 위아래로 밀면 페이지가 그대로 스크롤되고(css touch-action: pan-y),
       스티커·사진을 잡았을 때만 스크롤을 막고 드래그합니다. */
    c.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length !== 1 || !e.cancelable) return;
      const pt = pos(e.touches[0]);
      if (stickerHit(pt) >= 0 || TPL.hit(state[cur], cur, pt) >= 0) e.preventDefault();
    }, { passive: false });
    c.addEventListener('pointerdown', (e) => {
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* 합성 이벤트 등 캡처 불가 시 무시 */ }
      ptr.set(e.pointerId, pos(e));
      downClientY = e.clientY;
      if (ptr.size === 1) {
        moved = 0; touchScroll = 0;
        const pt = pos(e);
        const si = stickerHit(pt);
        if (si >= 0) {
          selSt = si; mode = 'sticker';
          downSlot = -1;
        } else {
          selSt = -1;
          downSlot = sel = TPL.hit(state[cur], cur, pt);
          mode = downSlot >= 0 ? 'photo' : null;
        }
        syncControls(); requestDraw();
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (!ptr.has(e.pointerId)) return;
      const old = ptr.get(e.pointerId), now = pos(e);
      const other = [...ptr].find(([id]) => id !== e.pointerId);
      ptr.set(e.pointerId, now);
      moved += Math.hypot(now[0] - old[0], now[1] - old[1]);

      if (mode === 'sticker' && selSt >= 0 && !other) {
        const s = stickersOf[cur][selSt];
        s.x += now[0] - old[0];
        s.y += now[1] - old[1];
        requestDraw();
        return;
      }
      if (mode === 'photo' && sel >= 0) {
        const p = state[cur].p[sel];
        if (!p) return;
        if (other) {
          const d = (q) => Math.hypot(q[0] - other[1][0], q[1] - other[1][1]);
          p.z = Math.max(1, Math.min(4, p.z * d(now) / (d(old) || 1)));
          el('edZoom').value = p.z;
        } else {
          const s = TPL.T[cur].slots[sel];
          const a = TPL.local(old, s), b = TPL.local(now, s);
          p.x += b[0] - a[0]; p.y += b[1] - a[1];
        }
        requestDraw();
        return;
      }
      /* 빈 곳은 브라우저가 알아서 스크롤합니다 (css touch-action: pan-y) */
    });
    const up = (e) => ptr.delete(e.pointerId);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('click', () => {
      if (touchScroll > 10) { touchScroll = 0; return; }
      if (downSlot >= 0 && moved < 15 && !state[cur].p[downSlot]) el('edOne').click();
    });
  }

  /* ── 저장 · 자랑존 ───────────────────────────────────── */
  function renderTo(canvas) {
    const c = canvas.getContext('2d');
    TPL.render(c, cur, false, state[cur], -1);
    stickersOf[cur].forEach((s) => paintSticker(c, s, false));
  }

  function missing() { return state[cur].p.filter((p) => !p).length; }

  async function savePng() {
    if (missing()) { setStatus(`빈 사진 칸이 ${missing()}개 있어요. 모두 채운 뒤 저장해 주세요.`); return; }
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    renderTo(c);
    const blob = await IN.U.canvasToBlob(c, 'image/png');
    IN.U.download(URL.createObjectURL(blob), `in0208-story-${cur + 1}.png`);
    setStatus('이미지를 저장했어요! 🎉');
  }

  async function openUpload() {
    if (missing()) { setStatus(`빈 사진 칸이 ${missing()}개 있어요. 모두 채운 뒤 올려 주세요.`); return; }
    el('zuNick').value = IN.Store.read(CFG.KEYS.nickname, '') || '';
    el('zuComment').value = state[cur].title || '';
    el('zuPw').value = '';
    el('zuErr').hidden = true;
    IN.App.openModal('zoneUpload');
    el('zuNick').focus();
  }

  async function submitUpload() {
    const nick = el('zuNick').value.trim();
    const comment = el('zuComment').value.trim();
    const pw = el('zuPw').value.trim();
    const err = el('zuErr');
    if (!nick) { err.textContent = '닉네임을 적어 주세요.'; err.hidden = false; return; }
    if (!/^\d{4}$/.test(pw)) { err.textContent = '4자리 숫자 비밀번호를 정해 주세요.'; err.hidden = false; return; }
    err.hidden = true;
    el('zuSubmit').disabled = true;
    el('zuSubmit').textContent = '올리는 중…';

    try {
      const full = document.createElement('canvas');
      full.width = W; full.height = H;
      renderTo(full);
      const small = document.createElement('canvas');
      small.width = 540; small.height = 960;
      small.getContext('2d').drawImage(full, 0, 0, 540, 960);

      const imgId = await IN.Store.Media.put(full.toDataURL('image/jpeg', 0.9), 'story.jpg');
      const thumbId = await IN.Store.Media.put(small.toDataURL('image/jpeg', 0.82), 'story-thumb.jpg');

      const entry = {
        id: IN.U.uid('z'),
        nick: nick.slice(0, CFG.LIMITS.NAME),
        comment: comment.slice(0, CFG.LIMITS.ZONE_COMMENT),
        pw: IN.U.hash(pw),
        img: 'idb://' + imgId,
        thumb: 'idb://' + thumbId,
        createdAt: new Date().toISOString(),
        hidden: false
      };
      IN.Store.Zone.add(entry);
      IN.Store.write(CFG.KEYS.nickname, entry.nick);
      IN.App.closeModal('zoneUpload');
      setStatus('자랑존에 올렸어요! 🏆');
      if (IN.App) IN.App.go('zone');
      IN.App.toast('자랑존에 올렸어요 🏆');
    } catch (e) {
      err.textContent = '올리지 못했어요. 사진을 줄여서 다시 시도해 주세요.';
      err.hidden = false;
      console.warn(e);
    } finally {
      el('zuSubmit').disabled = false;
      el('zuSubmit').textContent = '자랑존에 올리기';
    }
  }

  /* ── 초기화 ──────────────────────────────────────────── */
  function resetTemplate() {
    if (!confirm('이 템플릿에 넣은 사진과 스티커를 처음 상태로 되돌릴까요?')) return;
    state[cur] = TPL.newState()[cur];
    stickersOf[cur] = [];
    sel = -1; selSt = -1; mode = null;
    syncControls(); requestDraw();
  }

  function bind() {
    el('edOne').addEventListener('change', (e) => {
      const files = [...e.target.files];
      put(files, Math.max(0, sel));
      e.target.value = '';
    });
    el('edMulti').addEventListener('change', (e) => {
      put([...e.target.files], 0);
      e.target.value = '';
    });
    el('edMany').addEventListener('click', () => el('edMulti').click());
    el('edSwap').addEventListener('click', () => el('edOne').click());
    el('edZoom').addEventListener('input', (e) => {
      if (sel < 0) return;
      const p = state[cur].p[sel];
      if (p) { p.z = +e.target.value; requestDraw(); }
    });
    el('edTitle').addEventListener('input', (e) => { state[cur].title = e.target.value; requestDraw(); });
    el('edMsg').addEventListener('input', (e) => { state[cur].msg = e.target.value; requestDraw(); });

    el('edStickers').addEventListener('click', (e) => {
      const b = e.target.closest('[data-token]');
      if (b) addSticker(b.dataset.token);
    });
    el('edStSize').addEventListener('input', (e) => {
      const s = stickersOf[cur][selSt];
      if (s) { s.size = +e.target.value; el('edStSizeVal').textContent = Math.round(s.size) + 'px'; requestDraw(); }
    });
    el('edStRot').addEventListener('input', (e) => {
      const s = stickersOf[cur][selSt];
      if (s) { s.rot = +e.target.value; el('edStRotVal').textContent = Math.round(s.rot) + '°'; requestDraw(); }
    });
    el('edStOp').addEventListener('input', (e) => {
      const s = stickersOf[cur][selSt];
      if (s) { s.op = +e.target.value / 100; el('edStOpVal').textContent = Math.round(s.op * 100) + '%'; requestDraw(); }
    });
    el('edStDel').addEventListener('click', () => {
      if (selSt < 0) return;
      stickersOf[cur].splice(selSt, 1);
      selSt = -1;
      requestDraw();
    });
    el('edStFront').addEventListener('click', () => {
      if (selSt < 0) return;
      const list = stickersOf[cur];
      list.push(list.splice(selSt, 1)[0]);
      selSt = list.length - 1;
      requestDraw();
    });

    el('edSavePng').addEventListener('click', savePng);
    el('edUpload').addEventListener('click', openUpload);
    el('edReset').addEventListener('click', resetTemplate);
    el('edStClose').addEventListener('click', () => { selSt = -1; requestDraw(); });

    el('zuSubmit').addEventListener('click', submitUpload);
    el('zuCancel').addEventListener('click', () => {
      IN.App.closeModal('zoneUpload');
    });
    el('zoneUpload').querySelectorAll('[data-close="zoneUpload"], #zuBackdrop, #zuClose').forEach((b) => b.addEventListener('click', () => IN.App.closeModal('zoneUpload')));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Delete' && selSt >= 0 && document.getElementById('view-make').offsetParent) {
        stickersOf[cur].splice(selSt, 1); selSt = -1; requestDraw();
      }
    });
  }

  function init() {
    if (el('edStrip').dataset.ready) return;
    el('edStrip').dataset.ready = '1';

    thumbs = TPL.T.map((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ed-thumb';
      const c = document.createElement('canvas');
      c.width = W / 5; c.height = H / 5;
      b.append(c);
      const s = document.createElement('span');
      s.textContent = t.n;
      b.append(s);
      b.addEventListener('click', () => { cur = i; sel = -1; selSt = -1; mode = null; syncControls(); requestDraw(); });
      el('edStrip').append(b);
      return c;
    });

    buildStickerPanel();
    bind();
    bindCanvas();
    bindStage();
    ST.preload().then(thumbAll);
    syncControls();
    thumbAll();
    draw();

    /* 폰트가 늦게 와도 한 번 더 그린다 */
    if (document.fonts) {
      const again = () => { thumbAll(); draw(); };
      document.fonts.addEventListener('loadingdone', again);
      setTimeout(again, 1200);
    }
  }

  IN.Editor = { init, draw, state, stickersOf };
})();
