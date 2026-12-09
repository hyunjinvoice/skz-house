/* =========================================================
   용복이의 케이크 가게 0915 — gameui.js
   단계 UI · 탑뷰/측면뷰 전환 · 손짜기 파이핑 · 스프링클 붓 · 토핑 배치
   ========================================================= */
window.IN = window.IN || {};

IN.Game = (function () {
  'use strict';

  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const STORAGE_KEY = 'felix0915.cake.v1';

  const STEPS = [
    { id: 'sheet',   icon: '🍰', name: '시트' },
    { id: 'cream',   icon: '🎨', name: '크림' },
    { id: 'filling', icon: '🍓', name: '속 재료' },
    { id: 'piping',  icon: '🌀', name: '파이핑' },
    { id: 'topping', icon: '✨', name: '토핑' },
    { id: 'special', icon: '🕯️', name: '장식' },
    { id: 'package', icon: '🎁', name: '포장' }
  ];

  let state = Cake.defaults();
  let step = 1;
  let view = 'top';          // top | side | slice
  let started = false;
  let canvas, ctx, cam = { k: 1, tx: 0, ty: 0 };
  /* 사용자 확대/이동 — 두 손가락 핀치·확대 버튼 */
  let zoom = { z: 1, u: 0.5, v: 0.5, fx: Cake.TCX, fy: Cake.TCY };
  const pointers = new Map();
  let pinch = null;
  let selectedKind = 'strawberry';
  let selectedTopping = -1;
  let cat = 'all';
  let history = [];
  let gesture = null;        // {type:'cream'|'sprinkle'|'move', ...}
  let live = null;           // 진행 중인 스트로크/스프링클 (미리보기)
  let dwellTimer = null;
  let selectedTier = -1;     // 테두리 자동 짜기 대상 (없으면 맨 위단)
  let paused = false;        // 재진입 선택창이 떠 있는 동안 판을 멈춤
  let leftPaused = false;    // 게임 화면을 떠났다가 돌아온 상태
  let pendingResume = false; // 초대장이 닫힌 뒤 선택창을 띄울 예정
  let completed = false;     // 엔딩까지 완성한 케이크

  const HINTS = {
    1: '모양·단·크기를 고르면 위에서 내려다본 모양이 바로 바뀌어요',
    2: '크림 색과 스타일을 골라 보세요. 직접 믹스도 가능!',
    3: '층마다 다른 속 재료를 넣을 수 있어요. 단면으로 확인!',
    4: '짧게 톡 = 한 덩어리, 길게 끌면 = 쭉 짜져요. 윗면·옆면 모두 짤 수 있어요',
    5: '토핑을 고르고 케이크를 콕! 스프링클은 꾹 누르거나 그으며 뿌려요',
    6: '초·문구·토퍼·리본·진주 테두리로 마지막 장식을!',
    7: '상자와 리본, 메시지 카드까지 완성하면 끝!'
  };

  /* ---------------- 저장 ---------------- */
  function load() {
    const base = Cake.defaults();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const s = JSON.parse(raw);
      const merged = Object.assign({}, base, s);
      merged.cream = Object.assign({}, base.cream, s.cream || {});
      merged.piping = Object.assign({}, base.piping, s.piping || {});
      merged.decor = Object.assign({}, base.decor, s.decor || {});
      merged.box = Object.assign({}, base.box, s.box || {});
      merged.toppings = Array.isArray(s.toppings) ? s.toppings : [];
      merged.strokes = Array.isArray(s.strokes) ? s.strokes : [];
      merged.sprinkles = Array.isArray(s.sprinkles) ? s.sprinkles : [];
      if (merged.toppings.some(function (t) { return t.vv === undefined; })) {
        merged.toppings = [];  // 구버전 상태는 버린다
      }
      if (s.decor && s.decor.photo) {
        const im = new Image();
        im.onload = render;
        im.src = s.decor.photo;
        Cake.IMAGES.__photo = im;
      }
      return merged;
    } catch (err) { return base; }
  }
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { state.__step = step; localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* 용량 초과 무시 */ }
    }, 260);
  }

  /* ---------------- 캔버스/카메라 ---------------- */
  function fit() {
    const D = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const r = canvas.getBoundingClientRect();
    const w = Math.max(160, Math.round(r.width * D));
    const h = Math.max(160, Math.round(r.height * D));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w: w, h: h };
  }

  function viewFocus() {
    if (view === 'top') return [Cake.TCX, Cake.TCY];
    if (view === 'side') {
      const cb = Cake.contentBounds(state);
      return [Cake.CX, (cb.top + cb.bottom) / 2];
    }
    return [Cake.W / 2, Cake.H / 2];
  }
  function resetZoom() {
    const f = viewFocus();
    zoom = { z: 1, u: 0.5, v: 0.5, fx: f[0], fy: f[1] };
    paintZoomLevel();
  }
  function baseCamFor(cw, ch) {
    if (view === 'slice') {
      const k = Math.min(cw, ch) / Cake.W;
      return { k: k, tx: (cw - Cake.W * k) / 2, ty: (ch - Cake.H * k) / 2 };
    }
    if (view === 'top') {
      const size = Cake.TR * 2.62;
      const k = Math.min(cw, ch) / size * 0.98;
      return { k: k, tx: cw / 2 - Cake.TCX * k, ty: ch / 2 - Cake.TCY * k };
    }
    const cb = Cake.contentBounds(state);
    const halfW = cb.halfW * (step === 7 ? 1.62 : 1.0);
    const k = Math.min(cw / (halfW * 2), ch / (cb.bottom - cb.top)) * 0.97;
    const cy = (cb.top + cb.bottom) / 2;
    return { k: k, tx: cw / 2 - Cake.CX * k, ty: ch / 2 - cy * k };
  }
  function applyCam(cw, ch) {
    const b = baseCamFor(cw, ch);
    const k = b.k * zoom.z;
    cam = { k: k, tx: zoom.u * cw - zoom.fx * k, ty: zoom.v * ch - zoom.fy * k };
  }
  /* (sx, sy) 화면지점 아래의 케이크를 그 자리에 둔 채 배율만 바꾼다 */
  function zoomTo(z2, sx, sy) {
    const cw = canvas.width, ch = canvas.height;
    const lx = (sx - cam.tx) / cam.k, ly = (sy - cam.ty) / cam.k;
    zoom.z = Math.max(1, Math.min(4, z2));
    zoom.u = Math.max(0, Math.min(1, sx / cw));
    zoom.v = Math.max(0, Math.min(1, sy / ch));
    zoom.fx = lx; zoom.fy = ly;
    render();
  }
  function zoomBy(f) {
    if (!canvas) return;
    zoomTo(zoom.z * f, canvas.width / 2, canvas.height / 2);
  }
  function paintZoomLevel() {
    const lv = document.getElementById('cgZoomLv');
    if (lv) lv.textContent = '×' + (Math.round(zoom.z * 10) / 10).toFixed(1);
    const wrap = document.querySelector('.cg-canvas-wrap');
    if (wrap) wrap.classList.toggle('is-zoomed', zoom.z > 1.02);
  }

  function renderState() {
    if (!live) return state;
    const copy = Object.assign({}, state);
    if (live.type === 'cream') copy.strokes = state.strokes.concat([live.stroke]);
    if (live.type === 'sprinkle') copy.sprinkles = state.sprinkles.concat([live.strip]);
    return copy;
  }

  function render() {
    if (!canvas) return;
    const { w: cw, h: ch } = fit();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const st = renderState();

    if (view === 'slice') {
      applyCam(cw, ch);
      const g = ctx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#FFF9E9'); g.addColorStop(1, '#FFEAB8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      ctx.setTransform(cam.k, 0, 0, cam.k, cam.tx, cam.ty);
      Cake.renderSlice(ctx, st, Cake.W, Cake.H);
      return;
    }

    applyCam(cw, ch);
    if (view === 'top') {
      ctx.setTransform(cam.k, 0, 0, cam.k, cam.tx, cam.ty);
      Cake.renderTop(ctx, st, { bg: true, ribbon: step >= 6 });
    } else {
      ctx.setTransform(cam.k, 0, 0, cam.k, cam.tx, cam.ty);
      Cake.renderSide(ctx, st, { bg: true, package: step === 7, ribbon: step >= 6 });
    }
    drawSelection();
    paintZoomLevel();
  }

  function drawSelection() {
    if (selectedTopping < 0 || !state.toppings[selectedTopping]) { selectedTopping = -1; return; }
    const g = Cake.geometry(state);
    const tp = state.toppings[selectedTopping];
    const p = Cake.toppingScreen(state, g, tp, view === 'side' ? 'side' : 'top');
    if (!p) return;
    const base = Cake.TOPPINGS[tp.kind] ? Cake.TOPPINGS[tp.kind].size : 34;
    const scale = view === 'top' ? p.t.tr / 318 : p.t.r / 202;
    const s = base * Math.max(0.55, scale);
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = 'rgba(217,138,0,.92)';
    ctx.lineWidth = 2.6 / cam.k;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(22, s * 1.25), 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    const bx = p.x, by = p.y - s * 1.9 - 16;
    ctx.beginPath();
    ctx.arc(bx, by, 15, 0, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#F08AA0';
    ctx.lineWidth = 2.2 / cam.k;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5, by - 5); ctx.lineTo(bx + 5, by + 5);
    ctx.moveTo(bx + 5, by - 5); ctx.lineTo(bx - 5, by + 5);
    ctx.stroke();
    ctx.restore();
    drawSelection.last = { bx: bx, by: by, r: 20 };
  }

  /* ---------------- 단계 UI ---------------- */
  function renderSteps() {
    $('#cgSteps').innerHTML = STEPS.map(function (s, i) {
      const n = i + 1;
      const cls = n === step ? 'on' : (n < step ? 'done' : '');
      return '<button class="cg-step ' + cls + '" type="button" role="tab" aria-selected="' + (n === step) + '" data-step="' + n + '">' +
        '<b>' + n + '</b><span aria-hidden="true">' + s.icon + '</span>' + s.name + '</button>';
    }).join('');
    const on = $('#cgSteps .cg-step.on');
    if (on && on.scrollIntoView) {
      try { on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    }
  }

  function renderPanel() {
    const cur = STEPS[step - 1];
    let html = '<div class="cg-panel-head"><div class="cg-kicker">STEP ' + step + ' / 7</div>' +
      '<h3>' + cur.icon + ' ' + cur.name + '</h3><p>' + HINTS[step] + '</p></div>';
    html += '<div class="cg-panel-body">' + panelFor(step) + '</div>';
    $('#cgPanel').innerHTML = html;
    bindPanel(step);
    $('#cgStepLabel').textContent = step + ' / 7';
    $('#cgBar').style.width = Math.round(step / 7 * 100) + '%';
    $('#cgPrev').disabled = step === 1;
    $('#cgNext').textContent = step === 7 ? '🎉 케이크 완성!' : '다음 →';
    $('#cgHint').textContent = HINTS[step] + viewHint();
    renderSteps();
  }

  function viewHint() {
    if (step === 4) return view === 'side' ? ' · 지금 옆면에 짜는 중' : ' · 지금 윗면에 짜는 중';
    if (step === 5) return view === 'side' ? ' · 지금 옆면에 붙이는 중' : ' · 지금 윗면에 붙이는 중';
    return '';
  }

  function opt(k, label, on, extra) {
    return '<button class="cg-opt ' + (on ? 'on' : '') + '" data-k="' + k + '" type="button">' + (extra || '') + label + '</button>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function panelFor(s) {
    if (s === 1) return panelSheet();
    if (s === 2) return panelCream();
    if (s === 3) return panelFilling();
    if (s === 4) return panelPiping();
    if (s === 5) return panelTopping();
    if (s === 6) return panelSpecial();
    return panelPackage();
  }

  /* -------- 1. 시트 -------- */
  function panelSheet() {
    let h = '';
    h += '<div class="cg-group"><div class="cg-group-title">모양 <small>케이크 시트</small></div><div class="cg-opts">';
    ['round', 'heart', 'square', 'star'].forEach(function (k) {
      h += '<button class="cg-opt cg-shape ' + (state.shape === k ? 'on' : '') + '" data-k="shape:' + k + '" type="button">' +
        '<canvas class="cg-shape-cv" data-shape="' + k + '" width="64" height="64"></canvas>' +
        '<span>' + Cake.SHAPE_NAMES[k] + '</span></button>';
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">단수 <small>층을 쌓아요</small></div><div class="cg-opts">';
    [1, 2, 3].forEach(function (n) {
      let bars = '<span class="cg-tierbars">';
      for (let i = 0; i < n; i++) bars += '<i style="width:' + (24 - i * 6) + 'px"></i>';
      bars += '</span>';
      h += opt('tiers:' + n, n + '단', state.tiers === n, bars);
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">크기</div><div class="cg-opts">';
    h += opt('size:mini', '미니 케이크', state.size === 'mini', '<span class="cg-em">🧁</span>');
    h += opt('size:full', '홀케이크', state.size === 'full', '<span class="cg-em">🎂</span>');
    h += '</div><p class="cg-note">미니는 1~2인용, 홀은 파티용 크기예요</p></div>';
    return h;
  }

  function paintShapeThumbs() {
    $$('.cg-shape-cv').forEach(function (cv) {
      const shape = cv.getAttribute('data-shape');
      const c = cv.getContext('2d');
      c.clearRect(0, 0, cv.width, cv.height);
      const pts = Cake.outline(shape);
      c.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = 32 + pts[i][0] * 26, y = 32 + pts[i][1] * 26;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath();
      const g = c.createLinearGradient(0, 6, 0, 58);
      g.addColorStop(0, '#FFF3B0');
      g.addColorStop(1, '#F7C948');
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = '#D9A21A';
      c.lineWidth = 2;
      c.stroke();
    });
  }

  /* -------- 2. 크림 -------- */
  function panelCream() {
    const c = state.cream;
    let h = '';
    h += '<div class="cg-group"><div class="cg-group-title">크림 색상</div><div class="cg-opts">';
    Cake.COLOR_KEYS.forEach(function (k) {
      const col = Cake.COLORS[k];
      h += opt('color:' + k, col.name, c.color === k, '<span class="cg-swatch" style="background:' + col.hex + '"></span>');
    });
    h += '</div></div>';
    h += '<div class="cg-group"><div class="cg-group-title">스타일</div><div class="cg-opts">';
    const styles = { solid: '단색', gradient: '그라데이션', twotone: '투톤', mix: '직접 믹스' };
    Object.keys(styles).forEach(function (k) { h += opt('style:' + k, styles[k], c.style === k); });
    h += '</div></div>';

    if (c.style === 'twotone' || c.style === 'mix') {
      h += '<div class="cg-mixbox"><div class="cg-group-title">두 번째 색</div><div class="cg-opts">';
      Cake.COLOR_KEYS.forEach(function (k) {
        h += opt('second:' + k, Cake.COLORS[k].name, c.second === k, '<span class="cg-swatch" style="background:' + Cake.COLORS[k].hex + '"></span>');
      });
      h += '</div>';
      if (c.style === 'mix') {
        const a = Cake.COLORS[c.color], b = Cake.COLORS[c.second];
        h += '<div class="cg-mix-row" style="margin-top:10px">' +
          '<div class="cg-mix-swatch" id="cgMixSwatch" style="background:' + Cake.mix(a.hex, b.hex, 1 - c.mix / 100) + '"></div>' +
          '<div style="flex:1;min-width:140px">' +
          '<input type="range" id="cgMixRange" min="0" max="100" step="5" value="' + c.mix + '" style="--c1:' + a.hex + ';--c2:' + b.hex + '">' +
          '<div class="cg-mix-label" id="cgMixLabel">' + a.name + ' <em>' + c.mix + '%</em> + ' + b.name + ' <em>' + (100 - c.mix) + '%</em></div>' +
          '</div></div>';
      }
      h += '</div>';
    }
    if (c.style === 'gradient') h += '<p class="cg-note">선택한 색이 위에서 아래로 은은하게 번져요</p>';
    return h;
  }

  /* -------- 3. 속 재료 -------- */
  function tierLabel(i) {
    const n = state.tiers;
    if (n === 1) return '1단';
    if (n === 2) return i === 0 ? '아래단' : '맨 위단';
    return ['아래단', '가운데단', '맨 위단'][i];
  }

  function panelFilling() {
    let h = '';
    for (let i = state.tiers - 1; i >= 0; i--) {
      h += '<div class="cg-fill-row"><span class="cg-tier-tag">' + tierLabel(i) + '</span><div class="cg-fill-chips">';
      Cake.FILLING_KEYS.forEach(function (k) {
        const f = Cake.FILLINGS[k];
        h += '<button class="cg-fchip ' + (state.filling[i] === k ? 'on' : '') + '" data-fill="' + i + ':' + k + '" type="button">' +
          '<i style="background:' + f.color + '"></i>' + f.name + '</button>';
      });
      h += '</div></div>';
    }
    h += '<button class="cg-section-btn" id="cgToSlice" type="button">🔪 단면으로 보기</button>';
    h += '<p class="cg-note">케이크를 자르면 이 속 재료가 그대로 보여요</p>';
    return h;
  }

  /* -------- 4. 파이핑 -------- */
  function panelPiping() {
    let h = '';
    h += '<div class="cg-group"><div class="cg-group-title">짜기 도구 <small>짧게 톡 / 길게 쭉</small></div><div class="cg-opts">';
    Cake.TIP_KEYS.forEach(function (k) {
      h += opt('tip:' + k, Cake.TIPS[k].name, state.piping.tip === k, '<span class="cg-em">' + Cake.TIPS[k].icon + '</span>');
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">크림 색</div><div class="cg-opts cg-swatches">';
    Object.keys(Cake.PIPING_COLORS).forEach(function (k) {
      h += '<button class="cg-color ' + (state.piping.color === k ? 'on' : '') + '" data-k="pcolor:' + k + '" type="button" ' +
        'style="background:' + Cake.PIPING_COLORS[k] + '" aria-label="' + k + '"></button>';
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">굵기</div><div class="cg-opts">';
    [['1', '얇게'], ['2', '보통'], ['3', '굵게']].forEach(function (w) {
      h += opt('pwidth:' + w[0], w[1], String(state.piping.width) === w[0]);
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">손맛 안내</div>' +
      '<p class="cg-help">🖐️ <b>짧게 톡</b> 누르면 로제트 한 덩어리, <b>길게 누르며 드래그</b>하면 쭉 이어져요.<br>' +
      '⬆️ 윗면 / ↔️ 옆면을 눌러 방향을 바꾸고 양쪽 다 짜 보세요.</p>' +
      '<div class="cg-opts" style="margin-top:8px">' +
      '<button class="cg-mini" data-auto="top" type="button">🧁 윗면 테두리 자동</button>' +
      '<button class="cg-mini" data-auto="side" type="button">🎀 옆면 테두리 자동</button>' +
      '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">정리</div><div class="cg-opts">' +
      '<button class="cg-mini" id="cgUndo2" type="button">↩ 되돌리기</button>' +
      '<button class="cg-mini danger" id="cgClearPiping" type="button">🧽 파이핑 전체 지우기</button>' +
      '</div></div>';
    return h;
  }

  /* -------- 5. 토핑 -------- */
  function panelTopping() {
    let h = '<div class="cg-cats">';
    [['all', '전체'], ['fruit', '🍓 과일'], ['dessert', '🍪 디저트'], ['deco', '✨ 장식'], ['skzoo', '🐣 스키주']].forEach(function (c) {
      h += '<button data-cat="' + c[0] + '" class="' + (cat === c[0] ? 'on' : '') + '" type="button">' + c[1] + '</button>';
    });
    h += '</div>';

    h += '<div class="cg-top-grid">';
    if (cat === 'skzoo') {
      Cake.SKZOO.forEach(function (s) {
        h += '<button class="cg-top-chip ' + (selectedKind === s.id ? 'on' : '') + '" data-top="' + s.id + '" type="button">' +
          '<canvas width="76" height="76"></canvas><span>' + s.name + '</span></button>';
      });
    } else {
      Cake.TOPPING_KEYS.filter(function (k) { return Cake.TOPPINGS[k]; }).forEach(function (k) {
        const t = Cake.TOPPINGS[k];
        if (cat !== 'all' && t.cat !== cat) return;
        h += '<button class="cg-top-chip ' + (selectedKind === k ? 'on' : '') + '" data-top="' + k + '" type="button">' +
          '<canvas width="76" height="76"></canvas><span>' + t.name + '</span></button>';
      });
    }
    h += '</div>';

    if (Cake.TOPPINGS[selectedKind] && Cake.TOPPINGS[selectedKind].pour) {
      h += '<p class="cg-help hot">🍬 <b>스프링클 붓</b> — 꾹 누르고 있으면 한 곳에 왕창 쏟아지고, 누른 채 움직이면 움직이는 대로 뿌려져요.</p>';
    } else {
      h += '<p class="cg-help">아래에서 토핑을 고르고 <b>윗면이든 옆면이든</b> 케이크를 콕 누르면 붙어요. 붙은 토핑은 끌어서 옮기고, 누르면 ✕가 떠서 지울 수 있어요.</p>';
    }

    h += '<div class="cg-top-tools">' +
      '<button class="cg-mini" id="cgUndo2" type="button">↩ 되돌리기</button>' +
      '<button class="cg-mini danger" id="cgDelTopping" type="button">✕ 선택 삭제</button>' +
      '<button class="cg-mini danger" id="cgClearTopping" type="button">토핑 전체 지우기</button>' +
      '<span class="cg-mini ghost">토핑 ' + state.toppings.length + '개 · 스프링클 ' + state.sprinkles.length + '줄</span>' +
      '</div>';
    return h;
  }

  function paintToppingIcons() {
    $$('.cg-top-chip').forEach(function (chip) {
      const kind = chip.getAttribute('data-top');
      const cv = $('canvas', chip);
      if (!cv) return;
      const c2 = cv.getContext('2d');
      c2.clearRect(0, 0, 76, 76);
      c2.save();
      c2.translate(38, 40);
      const img = Cake.IMAGES[kind];
      if (Cake.TOPPINGS[kind]) {
        const s = Cake.TOPPINGS[kind].size;
        Cake.drawTopping(c2, kind, 0, 0, Math.min(26, s * 1.05), 0, 3, null);
      } else if (img) {
        if (img.complete) c2.drawImage(img, -30, -30, 60, 60);
        else img.addEventListener('load', paintToppingIcons, { once: true });
      }
      c2.restore();
    });
  }

  /* -------- 6. 장식 -------- */
  function panelSpecial() {
    const d = state.decor;
    let h = '';
    h += '<div class="cg-group"><div class="cg-group-title">초 <small>0915 숫자 초</small></div><div class="cg-opts">';
    h += opt('candle:none', '초 없음', d.candle === 'none');
    h += opt('candle:0915', '0 9 1 5 초', d.candle === '0915', '<span class="cg-em">🕯️</span>');
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">생일 문구</div>' +
      '<input class="cg-input" id="cgMsgInput" maxlength="24" value="' + esc(d.message) + '" placeholder="케이크에 새길 문구">' +
      '<div class="cg-presets">' +
      ['용복아 생일 축하해!', 'HAPPY BIRTHDAY 0915', '용복이 사랑해', '0915 생일 축하해 🎂'].map(function (t) {
        return '<button data-preset="' + esc(t) + '" type="button">' + t + '</button>';
      }).join('') + '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">토퍼 <small>케이크 위 픽</small></div><div class="cg-opts">';
    h += opt('topper:none', '없음', d.topper === 'none');
    h += opt('topper:text', '문구 토퍼', d.topper === 'text');
    h += opt('topper:0915', '0915 토퍼', d.topper === '0915');
    h += opt('topper:photo', '내 사진 토퍼', d.topper === 'photo', '<span class="cg-em">🖼️</span>');
    h += '</div>';
    if (d.topper === 'text') {
      h += '<input class="cg-input" id="cgTopperInput" maxlength="18" style="margin-top:8px" value="' + esc(d.topperText) + '" placeholder="토퍼에 쓸 문구">';
    }
    if (d.topper === 'photo') {
      h += '<div class="cg-upload-row">' +
        '<div class="cg-upload-preview" id="cgUploadPreview">' + (d.photo ? '<img src="' + d.photo + '" alt="업로드한 사진">' : '🖼️') + '</div>' +
        '<label class="cg-section-btn" for="cgPhotoInput" style="cursor:pointer">📷 사진 올리기</label>' +
        '<input type="file" id="cgPhotoInput" accept="image/*" class="hidden">' +
        '</div>' +
        '<p class="cg-note">' + (d.photo ? '사진 토퍼가 케이크에 꽂혔어요' : '사진을 올리면 케이크 위 토퍼로 꽂혀요') + '</p>';
    }
    h += '</div>';

    h += '<div class="cg-group"><div class="cg-group-title">리본 · 진주 테두리</div><div class="cg-opts">';
    h += opt('ribbon:1', '🎀 리본 두르기', d.ribbon);
    h += opt('ribbon:0', '리본 없음', !d.ribbon);
    h += '</div><div class="cg-opts" style="margin-top:7px">';
    h += opt('pearls:1', '🤍 진주 테두리 켜기', !!d.pearls);
    h += opt('pearls:0', '진주 테두리 끄기', !d.pearls);
    h += '</div><p class="cg-note">진주 테두리는 언제든 켜고 끌 수 있어요 (해제 가능)</p></div>';
    return h;
  }

  /* -------- 7. 포장 -------- */
  function boxPreviewSVG(box) {
    const b = Cake.BOXES[box];
    const rib = Cake.RIBBON_COLORS[state.box.ribbonColor] || '#FFD23F';
    return '<svg class="cg-bx" viewBox="0 0 100 60" preserveAspectRatio="none">' +
      '<rect x="2" y="8" width="96" height="50" rx="6" fill="' + b.lid + '"/>' +
      '<rect x="9" y="15" width="82" height="36" rx="4" fill="' + b.inner + '"/>' +
      '<rect x="34" y="15" width="32" height="36" rx="4" fill="#FFFDF6" opacity=".55"/>' +
      '<rect x="46" y="8" width="8" height="50" fill="' + rib + '"/>' +
      '<circle cx="50" cy="30" r="7" fill="' + rib + '"/>' +
      '</svg>';
  }

  function panelPackage() {
    let h = '';
    h += '<div class="cg-group"><div class="cg-group-title">케이크 상자</div><div class="cg-box-grid">';
    Object.keys(Cake.BOXES).forEach(function (k) {
      h += '<button class="cg-box-card ' + (state.box.design === k ? 'on' : '') + '" data-box="' + k + '" type="button">' +
        boxPreviewSVG(k) + '<span>' + Cake.BOXES[k].name + '</span></button>';
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">리본 색</div><div class="cg-ribbon-dots">';
    Object.keys(Cake.RIBBON_COLORS).forEach(function (k) {
      h += '<button class="' + (state.box.ribbonColor === k ? 'on' : '') + '" data-ribbon="' + k + '" type="button" ' +
        'style="background:' + Cake.RIBBON_COLORS[k] + '" aria-label="' + k + '"></button>';
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">스티커</div><div class="cg-sticker-row">';
    Object.keys(Cake.STICKERS).forEach(function (k) {
      h += '<button class="' + (state.box.sticker === k ? 'on' : '') + '" data-sticker="' + k + '" type="button">' + Cake.STICKERS[k] + '</button>';
    });
    h += '</div></div>';

    h += '<div class="cg-group"><div class="cg-group-title">메시지 카드</div>' +
      '<textarea class="cg-input" id="cgCardInput" maxlength="80" placeholder="케이크와 함께 전할 메시지">' + esc(state.box.card) + '</textarea></div>';
    h += '<p class="cg-note">완성 버튼을 누르면 뽁아리가 케이크를 잘라 단면까지 보여 줘요!</p>';
    return h;
  }

  /* ---------------- 패널 이벤트 ---------------- */
  function bindPanel(s) {
    const panel = $('#cgPanel');
    panel.addEventListener('click', function (e) {
      const b = e.target.closest('button');
      if (!b || !panel.contains(b)) return;

      if (b.dataset.k) {
        const parts = b.dataset.k.split(':');
        const key = parts[0], val = parts[1];
        if (key === 'shape') state.shape = val;
        if (key === 'tiers') { state.tiers = Number(val); normalizeFillings(); }
        if (key === 'size') state.size = val;
        if (key === 'color') state.cream.color = val;
        if (key === 'style') state.cream.style = val;
        if (key === 'second') state.cream.second = val;
        if (key === 'tip') state.piping.tip = val;
        if (key === 'pcolor') state.piping.color = val;
        if (key === 'pwidth') state.piping.width = Number(val);
        if (key === 'candle') state.decor.candle = val;
        if (key === 'topper') state.decor.topper = val;
        if (key === 'ribbon') state.decor.ribbon = val === '1';
        if (key === 'pearls') state.decor.pearls = val === '1';
        render(); renderPanel(); save();
        return;
      }
      if (b.dataset.fill) {
        const p = b.dataset.fill.split(':');
        state.filling[Number(p[0])] = p[1];
        render(); renderPanel(); save();
        return;
      }
      if (b.dataset.top) {
        selectedKind = b.dataset.top;
        selectedTopping = -1;
        renderPanel();
        render();
        return;
      }
      if (b.dataset.cat) { cat = b.dataset.cat; renderPanel(); return; }
      if (b.dataset.preset) {
        state.decor.message = b.dataset.preset;
        render(); renderPanel(); save();
        return;
      }
      if (b.dataset.box) { state.box.design = b.dataset.box; render(); renderPanel(); save(); return; }
      if (b.dataset.ribbon) { state.box.ribbonColor = b.dataset.ribbon; render(); renderPanel(); save(); return; }
      if (b.dataset.sticker) { state.box.sticker = b.dataset.sticker; render(); renderPanel(); save(); return; }
      if (b.dataset.auto) { autoBorder(b.dataset.auto); return; }

      const id = b.id;
      if (id === 'cgToSlice') { setView('slice'); return; }
      if (id === 'cgUndo' || id === 'cgUndo2') { undo(); return; }
      if (id === 'cgClearPiping') {
        if (!state.strokes.length) { toast('지울 파이핑이 없어요'); return; }
        pushHistory(); state.strokes = []; render(); renderPanel(); save(); toast('파이핑을 모두 지웠어요');
        return;
      }
      if (id === 'cgDelTopping') {
        if (selectedTopping >= 0) {
          pushHistory();
          state.toppings.splice(selectedTopping, 1);
          selectedTopping = -1;
          render(); renderPanel(); save();
        } else toast('지울 토핑을 먼저 콕 눌러 주세요');
        return;
      }
      if (id === 'cgClearTopping') {
        if (!state.toppings.length) { toast('지울 토핑이 없어요'); return; }
        pushHistory(); state.toppings = []; selectedTopping = -1;
        render(); renderPanel(); save(); toast('토핑을 모두 지웠어요');
        return;
      }
    });

    const range = $('#cgMixRange');
    if (range) {
      range.addEventListener('input', function () {
        state.cream.mix = Number(range.value);
        const a = Cake.COLORS[state.cream.color], b = Cake.COLORS[state.cream.second];
        const sw = $('#cgMixSwatch');
        if (sw) sw.style.background = Cake.mix(a.hex, b.hex, 1 - state.cream.mix / 100);
        const lb = $('#cgMixLabel');
        if (lb) lb.innerHTML = a.name + ' <em>' + state.cream.mix + '%</em> + ' + b.name + ' <em>' + (100 - state.cream.mix) + '%</em>';
        render(); save();
      });
    }

    const msg = $('#cgMsgInput');
    if (msg) msg.addEventListener('input', function () { state.decor.message = msg.value; render(); save(); });
    const topInp = $('#cgTopperInput');
    if (topInp) topInp.addEventListener('input', function () { state.decor.topperText = topInp.value; render(); save(); });
    const card = $('#cgCardInput');
    if (card) card.addEventListener('input', function () { state.box.card = card.value; render(); save(); });

    const file = $('#cgPhotoInput');
    if (file) {
      file.addEventListener('change', function () {
        const f = file.files && file.files[0];
        if (!f) return;
        const fr = new FileReader();
        fr.onload = function () {
          const im = new Image();
          im.onload = function () {
            Cake.IMAGES.__photo = im;
            state.decor.photo = fr.result;
            if (state.decor.topper !== 'photo') state.decor.topper = 'photo';
            render(); renderPanel(); save();
            toast('사진 토퍼를 꽂았어요!');
          };
          im.src = fr.result;
        };
        fr.readAsDataURL(f);
      });
    }

    paintToppingIcons();
    if (s === 1) paintShapeThumbs();
    renderTools();
  }

  /* ---------------- 미리보기 도구줄 ---------------- */
  function renderTools() {
    const tools = $('#cgTools');
    if (!tools) return;
    let h = '';
    if (step === 4) {
      h += '<span class="cg-tool-now">🖌️ ' + Cake.TIPS[state.piping.tip].name + '</span>' +
        '<span class="cg-tool-swatch" style="background:' + Cake.PIPING_COLORS[state.piping.color] + '"></span>';
    }
    if (step === 5) {
      const nm = Cake.TOPPINGS[selectedKind] ? Cake.TOPPINGS[selectedKind].name : (Cake.SKZOO.find(function (x) { return x.id === selectedKind; }) || {}).name;
      h += '<span class="cg-tool-now">' + (Cake.TOPPINGS[selectedKind] && Cake.TOPPINGS[selectedKind].pour ? '🍬 ' : '✨ ') + (nm || selectedKind) + '</span>';
    }
    h += '<button class="cg-mini" id="cgUndo" type="button">↩ 되돌리기</button>' +
      '<button class="cg-mini danger" id="cgClearAll" type="button">🧹 전부 없애기</button>';
    tools.innerHTML = h;
    const undoBtn = $('#cgUndo');
    if (undoBtn) undoBtn.addEventListener('click', undo);
    const clearBtn = $('#cgClearAll');
    if (clearBtn) clearBtn.addEventListener('click', clearAll);
  }

  /* ---------------- 전부 없애기 ---------------- */
  /* 케이크 위에 올린 것을 한 번에 싹 지운다 (시트·속 재료·포장은 그대로) */
  function clearAll() {
    const d = state.decor;
    const nothing = !state.toppings.length && !state.strokes.length && !state.sprinkles.length &&
      d.candle === 'none' && d.topper === 'none' && !d.ribbon && !d.pearls && !d.photo && !d.message;
    if (nothing) { toast('없앨 장식이 없어요'); return; }
    pushHistory(true);
    state.toppings = [];
    state.strokes = [];
    state.sprinkles = [];
    selectedTopping = -1;
    state.cream = Object.assign({}, Cake.defaults().cream);
    state.decor = Object.assign({}, Cake.defaults().decor, {
      candle: 'none', message: '', topper: 'none', topperText: '', photo: null, ribbon: false, pearls: false
    });
    Cake.IMAGES.__photo = null;
    render(); renderPanel(); save();
    toast('케이크 위에 올린 걸 전부 없앴어요 · ↩ 되돌리기로 되살릴 수 있어요');
  }

  /* ---------------- 히스토리 ---------------- */
  function snapshot(full) {
    const o = { t: state.toppings, s: state.strokes, p: state.sprinkles };
    if (full) { o.f = 1; o.c = state.cream; o.d = state.decor; }
    return JSON.stringify(o);
  }
  function pushHistory(full) {
    history.push(snapshot(full));
    if (history.length > 30) history.shift();
  }
  function undo() {
    if (!history.length) { toast('되돌릴 작업이 없어요'); return; }
    const snap = JSON.parse(history.pop());
    state.toppings = snap.t;
    state.strokes = snap.s;
    state.sprinkles = snap.p;
    if (snap.f) {
      state.cream = Object.assign({}, Cake.defaults().cream, snap.c || {});
      state.decor = Object.assign({}, Cake.defaults().decor, snap.d || {});
      Cake.IMAGES.__photo = state.decor.photo ? Cake.IMAGES.__photo : null;
    }
    selectedTopping = -1;
    render(); renderPanel(); save();
  }

  function normalizeFillings() {
    const n = state.tiers;
    if (!Array.isArray(state.filling)) state.filling = [];
    while (state.filling.length < n) state.filling.push('cream');
    state.filling.length = n;
  }

  /* ---------------- 좌표 ---------------- */
  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    const px = (e.clientX - r.left) * (canvas.width / r.width);
    const py = (e.clientY - r.top) * (canvas.height / r.height);
    return { x: (px - cam.tx) / cam.k, y: (py - cam.ty) / cam.k };
  }

  function hitPoint(x, y) {
    const g = Cake.geometry(state);
    if (view === 'top') {
      const h = Cake.topHit(state, g, x, y);
      if (!h) return null;
      return { tier: h.tier, u: h.u, w: h.v, t: h.t, view: 'top' };
    }
    const h = Cake.sideHit(state, g, x, y);
    if (!h) return null;
    return { tier: h.tier, u: h.u, w: h.h, t: h.t, view: 'side' };
  }

  function normToCanvas(u, w, tier) {
    const g = Cake.geometry(state);
    const t = g.tiers[tier];
    if (!t) return null;
    if (view === 'top') return { x: Cake.TCX + u * t.tr, y: Cake.TCY + w * t.tr };
    const fr = t.topY + Cake.frontV(state.shape, u) * t.ry;
    return { x: Cake.CX + u * t.r, y: fr + w * t.h };
  }

  /* ---------------- 토핑 ---------------- */
  function placeTopping(kind, hit) {
    pushHistory();
    const tp = {
      id: Date.now() + Math.random(),
      kind: kind,
      v: hit.view,
      tier: hit.tier,
      u: hit.u,
      vv: hit.view === 'top' ? hit.w : 0,
      h: hit.view === 'side' ? hit.w : 0,
      rot: (Math.random() - 0.5) * 0.5,
      seed: Math.random() * 10
    };
    state.toppings.push(tp);
    selectedTopping = state.toppings.length - 1;
    return selectedTopping;
  }

  function toppingHitAt(x, y) {
    const g = Cake.geometry(state);
    const v = view === 'side' ? 'side' : 'top';
    for (let i = state.toppings.length - 1; i >= 0; i--) {
      const tp = state.toppings[i];
      if (tp.v !== v) continue;
      const p = Cake.toppingScreen(state, g, tp, v);
      if (!p) continue;
      const base = Cake.TOPPINGS[tp.kind] ? Cake.TOPPINGS[tp.kind].size : 34;
      const scale = v === 'top' ? p.t.tr / 318 : p.t.r / 202;
      const s = base * Math.max(0.55, scale);
      if (Math.hypot(x - p.x, y - (p.y - s * 0.1)) < Math.max(22, s * 1.15)) return i;
    }
    return -1;
  }

  /* ---------------- 포인터 (두 손가락 핀치 확대) ---------------- */
  function canvasXY(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height)
    };
  }

  function onDown(e) {
    if (!canvas) return;
    if (paused) return;
    pointers.set(e.pointerId, canvasXY(e));

    /* 두 손가락이 닿으면 그리던 것을 잠깐 멈추고 확대 모드로 */
    if (pointers.size >= 2) {
      if (gesture) { gesture = null; live = null; }
      const arr = Array.from(pointers.values());
      pinch = { d: Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y) || 1, z0: zoom.z };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      render();
      return;
    }
    if (pinch) return;

    if (step !== 4 && step !== 5) return;
    if (view === 'slice') { toast('단면 보기에서는 꾸밀 수 없어요 · 윗면/옆면으로 돌아가 주세요'); return; }
    e.preventDefault();
    const p = toLogical(e);

    /* 선택 배지 ✕ */
    if (selectedTopping >= 0 && drawSelection.last) {
      const b = drawSelection.last;
      if (Math.hypot(p.x - b.bx, p.y - b.by) < 22) {
        pushHistory();
        state.toppings.splice(selectedTopping, 1);
        selectedTopping = -1;
        render(); renderPanel(); save();
        return;
      }
    }

    /* 기존 토핑 잡기 */
    const idx = toppingHitAt(p.x, p.y);
    if (idx >= 0) {
      selectedTopping = idx;
      gesture = { type: 'move', idx: idx, start: p, moved: false };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      render();
      return;
    }

    const hit = hitPoint(p.x, p.y);
    if (!hit) { toast('케이크 위를 눌러 주세요'); return; }

    if (step === 5) {
      selectedTopping = -1;
      if (Cake.TOPPINGS[selectedKind] && Cake.TOPPINGS[selectedKind].pour) {
        startSprinkle(hit, p);
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      } else {
        placeTopping(selectedKind, hit);
        gesture = { type: 'move', idx: selectedTopping, start: p, moved: false };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        render(); renderPanel(); save();
        Sound.pop(620);
      }
      return;
    }

    /* 4단계 — 크림 짜기 */
    selectedTopping = -1;
    selectedTier = hit.tier;
    const stroke = {
      id: Date.now() + Math.random(),
      v: hit.view,
      tier: hit.tier,
      tip: state.piping.tip,
      c: Cake.PIPING_COLORS[state.piping.color],
      w: 11 + state.piping.width * 5,
      pts: [[hit.u, hit.w]]
    };
    gesture = { type: 'cream', start: p, t0: Date.now(), stroke: stroke, last: hit, acc: 0 };
    live = { type: 'cream', stroke: stroke };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    render();
  }

  function onMove(e) {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, canvasXY(e));

    /* 핀치 확대/이동 */
    if (pinch && pointers.size >= 2) {
      const arr = Array.from(pointers.values());
      const a = arr[0], b = arr[1];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const z2 = Math.max(1, Math.min(4, pinch.z0 * (d / pinch.d)));
      zoomTo(z2, mx, my);
      return;
    }

    if (!gesture) return;
    const p = toLogical(e);
    if (gesture.type === 'move') {
      const tp = state.toppings[gesture.idx];
      if (!tp) return;
      if (Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) > 3) gesture.moved = true;
      if (!gesture.moved) return;
      const hit = hitPoint(p.x, p.y);
      if (hit) {
        tp.tier = hit.tier;
        tp.v = hit.view;
        tp.u = hit.u;
        tp.vv = hit.view === 'top' ? hit.w : 0;
        tp.h = hit.view === 'side' ? hit.w : 0;
        render();
      }
      return;
    }

    const hit = hitPoint(p.x, p.y);
    const vmode = gesture.type === 'cream' ? gesture.stroke.v : (gesture.strip ? gesture.strip.v : '');
    if (!hit || hit.view !== vmode) return;
    if (gesture.type === 'cream') {
      const st = gesture.stroke;
      const lastP = normToCanvas(st.pts[st.pts.length - 1][0], st.pts[st.pts.length - 1][1], st.tier);
      const cur = normToCanvas(hit.u, hit.w, hit.tier);
      const dist = lastP && cur ? Math.hypot(cur.x - lastP.x, cur.y - lastP.y) : 99;
      gesture.acc += dist;
      if (dist < 5) return;
      if (hit.tier !== st.tier) return;
      st.pts.push([hit.u, hit.w]);
      if (st.pts.length > 220) st.pts.shift();
      live = { type: 'cream', stroke: st };
      render();
      return;
    }

    if (gesture.type === 'sprinkle') {
      const strip = gesture.strip;
      const lastPt = strip.pts[strip.pts.length - 1];
      const lastP = normToCanvas(lastPt[0], lastPt[1], strip.tier);
      const cur = normToCanvas(hit.u, hit.w, hit.tier);
      if (hit.tier !== strip.tier) return;
      if (lastP && Math.hypot(cur.x - lastP.x, cur.y - lastP.y) < 7) return;
      strip.pts.push([hit.u, hit.w, 1]);
      if (strip.pts.length > 160) strip.pts.shift();
      strip._n = -1;
      live = { type: 'sprinkle', strip: strip };
      render();
    }
  }

  function onUp(e) {
    if (e && e.pointerId !== undefined) pointers.delete(e.pointerId);
    if (pinch) {
      if (pointers.size < 2) pinch = null;
      return;
    }
    if (!gesture) return;
    if (dwellTimer) { clearInterval(dwellTimer); dwellTimer = null; }

    if (gesture.type === 'cream') {
      const st = gesture.stroke;
      const dur = Date.now() - gesture.t0;
      if (st.pts.length < 2 || dur < 240) {
        /* 짧게 톡 → 로제트 한 덩어리 */
        st.single = true;
        st.pts = [st.pts[0]];
      }
      pushHistory();
      state.strokes.push(st);
      if (state.strokes.length > 80) state.strokes.shift();
      Sound.pop(700);
    } else if (gesture.type === 'sprinkle') {
      const strip = gesture.strip;
      pushHistory();
      state.sprinkles.push(strip);
      if (state.sprinkles.length > 80) state.sprinkles.shift();
      Sound.pop(880);
    } else if (gesture.type === 'move') {
      save();
    }
    gesture = null;
    live = null;
    render(); renderPanel(); save();
  }

  function startSprinkle(hit, p) {
    const strip = {
      id: Date.now() + Math.random(),
      v: hit.view,
      tier: hit.tier,
      seed: Math.random() * 9 + 1,
      pts: [[hit.u, hit.w, 1]]
    };
    gesture = { type: 'sprinkle', strip: strip, start: p, t0: Date.now() };
    live = { type: 'sprinkle', strip: strip };
    render();
    /* 꾹 누르고 있으면 한 곳에 왕창 */
    dwellTimer = setInterval(function () {
      if (!gesture || gesture.type !== 'sprinkle') return;
      const last = gesture.strip.pts[gesture.strip.pts.length - 1];
      last[2] = Math.min(14, (last[2] || 1) + 1.6);
      gesture.strip._n = -1;
      render();
    }, 130);
  }

  /* ---------------- 테두리 자동 짜기 ---------------- */
  function autoBorder(where) {
    if (view === 'slice') { setView('top'); }
    const tier = state.tiers - 1;
    const g = Cake.geometry(state);
    const t = g.tiers[tier];
    if (!t) return;
    pushHistory();
    const tip = state.piping.tip;
    const c = Cake.PIPING_COLORS[state.piping.color];
    const w = 11 + state.piping.width * 5;
    let pts = [];
    if (where === 'top') {
      /* 선택한 모양의 진짜 외곽선을 안쪽으로 살짝 들여 따라간다 */
      const inset = (w * 0.52) / t.tr;
      const path = Cake.insetOutline(state.shape, inset);
      pts = path.concat([[path[0][0], path[0][1]]]);
    } else {
      /* 옆면 — 각 단 몸통의 아래 테두리를 따라 한 바퀴 */
      const N = 56;
      for (let k = 0; k < state.tiers; k++) {
        const pts2 = [];
        for (let i = 0; i <= N; i++) {
          const u = -0.985 + 1.97 * i / N;
          pts2.push([u, 0.90]);
        }
        state.strokes.push({
          id: Date.now() + Math.random() + k * 0.1,
          v: 'side', tier: k, tip: tip, c: c, w: w, pts: pts2, border: true
        });
      }
      render(); renderPanel(); save();
      toast('옆면 테두리를 짰어요');
      return;
    }
    state.strokes.push({
      id: Date.now() + Math.random(),
      v: 'top', tier: tier, tip: tip, c: c, w: w, pts: pts, border: true
    });
    render(); renderPanel(); save();
    toast('윗면 테두리를 짰어요');
  }

  /* ---------------- 뷰 ---------------- */
  function setView(v) {
    view = v;
    resetZoom();
    $$('#cgViews .cg-vtab').forEach(function (b) {
      const on = b.dataset.cgview === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const badge = $('#cgBadge');
    if (badge) {
      badge.textContent = v === 'top' ? '탑뷰 · 위에서 내려다보기'
        : v === 'side' ? '측면뷰 · 옆면 꾸미기' : '단면 · 속 재료 확인';
    }
    const tierNow = $('#cgTierNow');
    if (tierNow) {
      tierNow.textContent = v === 'slice' ? '단면 미리보기' : (v === 'top' ? '윗면 보기' : '옆면 보기') + ' · ' + state.tiers + '단';
    }
    render();
    const hint = $('#cgHint');
    if (hint) hint.textContent = HINTS[step] + viewHint();
  }

  /* ---------------- 단계 이동 ---------------- */
  function go(n) {
    step = Math.max(1, Math.min(7, n));
    selectedTopping = -1;
    renderPanel();
    render();
    if (step === 3 && view === 'slice') { /* keep */ }
    const panelEl = $('#cgPanel');
    if (panelEl && window.innerWidth < 900) {
      const wrap = $('.cg');
      if (wrap) {
        const top = wrap.getBoundingClientRect().top + window.scrollY - 6;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }
  }

  /* ---------------- 완성 ---------------- */
  function finish() {
    if (state.decor.topper === 'photo' && !state.decor.photo) {
      toast('사진 토퍼를 올리거나 토퍼를 바꿔 주세요');
      go(6);
      return;
    }
    /* 완성한 케이크 — 다시 들어왔을 때 ‘이어서/처음부터’ 를 묻지 않는다 */
    completed = true;
    leftPaused = false;
    paused = false;
    pendingResume = false;
    hideResume();
    try { state.__done = true; state.__step = step; localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    Sound.unlock();
    if (window.Bgm) Bgm.pause();
    window.__endingRestart = function () {
      Ending.stop();
      restart(true);
    };
    Ending.start(state, {});
  }

  function restart(silent) {
    state = Cake.defaults();
    normalizeFillings();
    history = [];
    selectedTopping = -1;
    step = 1;
    view = 'top';
    completed = false;
    paused = false;
    leftPaused = false;
    pendingResume = false;
    hideResume();
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    renderPanel();
    setView('top');
    if (!silent) toast('새 케이크를 시작해요!');
  }

  function toast(msg) {
    if (IN.App && IN.App.toast) IN.App.toast(msg);
    else if (window.__toast) window.__toast(msg);
  }

  /* ---------------- 이어서 하기 / 처음부터 다시 시작 ---------------- */
  /* 지금 화면에 ‘만들던 케이크’가 남아 있는지 — 끝까지 완성한 판은 제외 */
  function hasProgress() {
    if (completed || state.__done) return false;
    if (step > 1) return true;
    const b = Cake.defaults();
    if (state.shape !== b.shape || state.tiers !== b.tiers || state.size !== b.size) return true;
    if (state.cream.color !== b.cream.color || state.cream.style !== b.cream.style ||
        state.cream.second !== b.cream.second || state.cream.mix !== b.cream.mix) return true;
    if (state.piping.tip !== b.piping.tip || state.piping.color !== b.piping.color ||
        Number(state.piping.width) !== Number(b.piping.width)) return true;
    if (JSON.stringify(state.filling) !== JSON.stringify(b.filling)) return true;
    if (state.toppings.length || state.strokes.length || state.sprinkles.length) return true;
    const d = state.decor, bd = b.decor;
    if (d.candle !== bd.candle || d.message !== bd.message || d.topper !== bd.topper ||
        d.topperText !== bd.topperText || d.photo || !!d.ribbon !== !!bd.ribbon || !!d.pearls !== !!bd.pearls) return true;
    const x = state.box, bx = b.box;
    if (x.design !== bx.design || x.ribbonColor !== bx.ribbonColor ||
        x.sticker !== bx.sticker || x.card !== bx.card) return true;
    return false;
  }

  function resumeStatsHTML() {
    const cur = STEPS[step - 1] || STEPS[0];
    const shape = Cake.SHAPE_NAMES[state.shape] || state.shape;
    const size = state.size === 'mini' ? '미니' : '홀';
    const cream = (Cake.COLORS[state.cream.color] || {}).name || state.cream.color;
    const styleName = { solid: '단색', gradient: '그라데이션', twotone: '투톤', mix: '직접 믹스' }[state.cream.style] || '';
    const rows = [
      ['진행 단계', 'STEP ' + step + ' / 7 · ' + cur.name],
      ['케이크', shape + ' · ' + state.tiers + '단 · ' + size + '케이크'],
      ['크림', cream + (styleName && state.cream.style !== 'solid' ? ' · ' + styleName : '')],
      ['올린 장식', '토핑 ' + state.toppings.length + '개 · 파이핑 ' + state.strokes.length + '줄 · 스프링클 ' + state.sprinkles.length + '줄']
    ];
    return rows.map(function (r) {
      return '<div class="cg-resume-row"><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>';
    }).join('');
  }

  function inviteOpen() {
    const m = document.getElementById('inviteModal');
    return !!(m && !m.hidden);
  }

  function maybeShowResume() {
    const viewEl = document.getElementById('view-cake');
    if (!viewEl || viewEl.hidden) return false;   /* 게임 화면일 때만 */
    if (!hasProgress()) { leftPaused = false; return false; }
    /* 초대장 모달이 떠 있으면 닫힌 뒤에 띄운다 */
    if (inviteOpen()) { pendingResume = true; return false; }
    showResume();
    return true;
  }

  function showResume() {
    const box = $('#cgResume');
    if (!box) return;
    pendingResume = false;
    paused = true;
    gesture = null;
    live = null;
    if (dwellTimer) { clearInterval(dwellTimer); dwellTimer = null; }
    const st = $('#cgResumeStats');
    if (st) st.innerHTML = resumeStatsHTML();
    box.hidden = false;
    box.classList.remove('is-out');
    try { render(); } catch (e) {}
    setTimeout(function () {
      const b = $('#cgResumeContinue');
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) { try { b.focus(); } catch (e2) {} } }
    }, 60);
  }

  function hideResume() {
    const box = $('#cgResume');
    if (box && !box.hidden) box.hidden = true;
  }

  /* ‘이어서 하기’ — 멈춰 둔 그 상태 그대로 */
  function resumeContinue() {
    hideResume();
    paused = false;
    leftPaused = false;
    pendingResume = false;
    render();
    toast('만들던 케이크를 이어서 할게요! 🍰');
  }

  /* ‘처음부터 다시 시작’ — 완전히 초기화 */
  function resumeRestart() {
    paused = false;
    leftPaused = false;
    pendingResume = false;
    restart(false);
  }

  /* 초대장이 닫혔을 때 앱에서 호출 — 미뤄 둔 선택창을 띄운다 */
  function onInviteClosed() {
    if (pendingResume) maybeShowResume();
  }

  /* 게임 화면을 떠날 때 — 진행 중이던 판의 타이머·루프를 잠시 멈춘다 */
  function leave() {
    if (dwellTimer) { clearInterval(dwellTimer); dwellTimer = null; }
    gesture = null;
    live = null;
    pinch = null;
    pointers.clear();
    hideResume();
    paused = false;
    if (started && hasProgress()) leftPaused = true;
    /* 대기 중인 자동 저장을 지금 바로 반영 */
    clearTimeout(saveTimer);
    try { state.__step = step; localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------------- 초기화 ---------------- */
  function enter() {
    if (started) {
      render();
      /* 게임 화면을 실제로 떠났다가 돌아온 경우에만 다시 물어본다
         (같은 게임 메뉴를 다시 눌렀을 때는 진행을 방해하지 않도록) */
      if (leftPaused) setTimeout(maybeShowResume, 40);
      return;
    }
    started = true;
    canvas = $('#cgCanvas');
    ctx = canvas.getContext('2d');
    state = load();
    completed = !!state.__done;
    step = Math.max(1, Math.min(7, Number(state.__step) || 1));
    normalizeFillings();
    Cake.loadImages('');
    renderPanel();
    setView('top');

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* 확대·축소 버튼 */
    const zoomBox = $('#cgZoom');
    if (zoomBox) {
      zoomBox.addEventListener('click', function (e) {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.zoom === 'in') zoomBy(1.4);
        else if (b.dataset.zoom === 'out') zoomBy(1 / 1.4);
        else { resetZoom(); render(); }
      });
    }

    $('#cgViews').addEventListener('click', function (e) {
      const b = e.target.closest('.cg-vtab');
      if (b) setView(b.dataset.cgview);
    });
    $('#cgSteps').addEventListener('click', function (e) {
      const b = e.target.closest('.cg-step');
      if (b) go(Number(b.dataset.step));
    });
    $('#cgHome').addEventListener('click', function () { if (IN.App) IN.App.go('hub'); });
    $('#cgPrev').addEventListener('click', function () { if (step > 1) go(step - 1); });
    $('#cgNext').addEventListener('click', function () {
      if (step < 7) { go(step + 1); return; }
      finish();
    });
    $('#cgReset').addEventListener('click', function () {
      if (!confirm('케이크를 처음부터 다시 만들까요?')) return;
      restart(false);
    });

    /* 재진입 선택창 */
    const rContinue = $('#cgResumeContinue');
    if (rContinue) rContinue.addEventListener('click', resumeContinue);
    const rRestart = $('#cgResumeRestart');
    if (rRestart) rRestart.addEventListener('click', resumeRestart);

    window.addEventListener('resize', function () {
      clearTimeout(window.__cgRs);
      window.__cgRs = setTimeout(render, 160);
    });
    setTimeout(render, 60);
    setTimeout(function () {
      const wrap = $('#cgApp');
      if (!wrap || $('#view-cake').hidden) return;
      const top = wrap.getBoundingClientRect().top + window.scrollY - 6;
      if (top > window.scrollY + 40) window.scrollTo({ top: top, behavior: 'smooth' });
    }, 260);
    setTimeout(function () {
      /* ‘이어서 / 처음부터’ 선택창이 떠 있으면 안내를 겹치지 않게 띄우지 않는다 */
      const rbox = $('#cgResume');
      if (rbox && !rbox.hidden) return;
      if (!state.toppings.length && !state.strokes.length) toast('단계를 따라 케이크를 만들어 보세요 🍰');
    }, 1200);
    /* 저장된 판이 있으면 ‘이어서 / 처음부터’ 선택창을 띄운다 (초대장이 떠 있으면 닫힌 뒤에) */
    setTimeout(maybeShowResume, 320);
    setTimeout(function () {
      if (!window.__cgZoomHint && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
        window.__cgZoomHint = 1;
        toast('두 손가락으로 벌리거나 🔍 버튼으로 케이크를 확대할 수 있어요');
      }
    }, 3200);
  }

  return {
    enter: enter, go: go, restart: restart, render: render, setView: setView,
    leave: leave, resumeContinue: resumeContinue, resumeRestart: resumeRestart,
    onInviteClosed: onInviteClosed, hasProgress: hasProgress,
    get state() { return state; },
    get step() { return step; },
    get view() { return view; },
    get cam() { return cam; },
    get zoom() { return zoom; },
    get paused() { return paused; },
    get leftPaused() { return leftPaused; },
    get dbg() { return { cw: canvas ? canvas.width : 0, ch: canvas ? canvas.height : 0, dpr: window.devicePixelRatio, paused: paused, leftPaused: leftPaused, completed: completed, step: step, view: view, resumeOpen: !!($('#cgResume') && !$('#cgResume').hidden) }; }
  };
})();
