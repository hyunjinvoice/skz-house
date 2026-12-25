/* @hyunjinvoice · 영상 컷편집 & 워터마크 (100% 브라우저 내 처리)
 * - 기본: WebCodecs(VideoDecoder/Encoder · AudioDecoder/Encoder) + Mediabunny(로컬 번들) 고속 저장(비실시간)
 * - 폴백: <video> + <canvas> + AudioContext(GainNode) + MediaRecorder 실시간 저장
 * - 서버·외부 CDN 없음 (js/mediabunny.min.mjs 로컬 번들)
 */
(function () {
  'use strict';

  // ---------- helpers ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  var round1 = function (t) { return Math.round(t * 10) / 10; };
  var even = function (n) { return Math.max(2, Math.round(n / 2) * 2); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  function fmt(t) {
    t = Math.max(0, t || 0);
    var m = Math.floor(t / 60);
    var s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
  }
  function fmtPct(n) {
    return (Math.round(n * 10) / 10) + '%';
  }
  function fmtSize(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + 'MB';
    if (bytes >= 1024) return Math.round(bytes / 1024) + 'KB';
    return bytes + 'B';
  }

  // ---------- constants ----------
  var STORAGE_KEY = 'hyunjinvoice_vidcut_settings_v1';
  var PRESET_SRC = {
    white: 'assets/watermarks/hyunjinvoice_watermark_white.png',
    shadow: 'assets/watermarks/hyunjinvoice_watermark_white_shadow.png',
    black: 'assets/watermarks/hyunjinvoice_watermark_black.png'
  };
  var WM_ASPECT_FALLBACK = 379 / 749; // 749x379
  var MIME_CANDIDATES = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm'
  ];
  var TEXT_FONT_FAMILY = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
  var FAST_LIB_URL = 'js/mediabunny.min.mjs?v=1.1';
  var FAST_SPECS = [
    { fmt: 'mp4', vcodec: 'avc', acodec: 'aac', ext: 'mp4', mime: 'video/mp4' },
    { fmt: 'mp4', vcodec: 'avc', acodec: 'opus', ext: 'mp4', mime: 'video/mp4' },
    { fmt: 'webm', vcodec: 'vp9', acodec: 'opus', ext: 'webm', mime: 'video/webm' },
    { fmt: 'webm', vcodec: 'vp8', acodec: 'opus', ext: 'webm', mime: 'video/webm' }
  ];
  var FAST_CANCEL = { __vidcutCancel: true };

  // ---------- state ----------
  var state = {
    preset: 'shadow',   // none | white | shadow | black | custom | text
    customImg: null,
    customName: '',
    text: '@hyunjinvoice',
    textColor: 'white', // white | black
    textShadow: true,
    size: 28,           // 10 ~ 60 (% of output width)
    opacity: 90,        // 10 ~ 100 (%)
    x: 78,              // center X (0 ~ 100 %)
    y: 88,              // center Y (0 ~ 100 %)
    volume: 100,        // 0 ~ 200 (%)
    ratio: 'original',  // original | story | square
    mode: 'merge'       // merge | split
  };

  var mediaLoaded = false;
  var loadedFromStorage = false;
  var duration = 0;
  var start = 0;
  var end = 0;
  var segments = [];   // [{start, end}]
  var videoUrl = null;
  var customUrl = null;
  var videoFileName = '';
  var previewStopAt = null;
  var dirty = true;
  var lastSeekInput = 0;
  var exporting = false;
  var cancelRequested = false;
  var resultUrls = [];
  var toastTimer = 0;
  var videoFile = null;        // 현재 불러온 원본 File (고속 저장 디먹싱용)
  var fastLibPromise = null;
  var fastState = {
    libLoaded: false,
    libError: null,
    lastEngine: null,      // 'fast' | 'realtime'
    currentEngine: null,
    lastFastError: null,
    fastCount: 0,
    fallbackCount: 0,
    lastOutput: null
  };
  var progressLog = [];

  // ---------- elements ----------
  var video = $('#video');
  var pcanvas = $('#previewCanvas');
  var pctx = pcanvas.getContext('2d', { alpha: false });
  var bgCanvas = document.createElement('canvas');
  var measureCanvas = document.createElement('canvas');
  var measureCtx = measureCanvas.getContext('2d');

  var fileInput = $('#fileInput');
  var fileDrop = $('#fileDrop');
  var fileTitle = $('#fileTitle');
  var fileSub = $('#fileSub');
  var videoMeta = $('#videoMeta');

  var secPreview = $('#secPreview');
  var secWm = $('#secWm');
  var secVol = $('#secVol');
  var secExport = $('#secExport');
  var resultCard = $('#resultCard');
  var resultList = $('#resultList');

  var playBtn = $('#playBtn');
  var curTimeEl = $('#curTime');
  var durTimeEl = $('#durTime');
  var seekBar = $('#seekBar');
  var startRead = $('#startRead');
  var endRead = $('#endRead');
  var lenRead = $('#lenRead');
  var segList = $('#segList');
  var segSummary = $('#segSummary');
  var segEmptyHint = $('#segEmptyHint');

  var wmPresets = $('#wmPresets');
  var wmFileInput = $('#wmFileInput');
  var wmFileBtn = $('#wmFileBtn');
  var wmFileName = $('#wmFileName');
  var customRow = $('#customRow');
  var textRow = $('#textRow');
  var wmText = $('#wmText');
  var textColorToggle = $('#textColorToggle');
  var textShadowChk = $('#textShadowChk');
  var wmAdjust = $('#wmAdjust');
  var grid9 = $('#grid9');
  var xRange = $('#xRange');
  var yRange = $('#yRange');
  var sizeRange = $('#sizeRange');
  var opacityRange = $('#opacityRange');
  var xOut = $('#xOut');
  var yOut = $('#yOut');
  var sizeOut = $('#sizeOut');
  var opacityOut = $('#opacityOut');

  var volRange = $('#volRange');
  var volOut = $('#volOut');
  var volMuteBtn = $('#volMuteBtn');
  var volOrigBtn = $('#volOrigBtn');

  var ratioToggle = $('#ratioToggle');
  var modeToggle = $('#modeToggle');
  var exportSummary = $('#exportSummary');
  var exportBtn = $('#exportBtn');
  var progressWrap = $('#progressWrap');
  var progressLabel = $('#progressLabel');
  var progressPct = $('#progressPct');
  var progressFill = $('#progressFill');
  var cancelBtn = $('#cancelBtn');
  var formatHint = $('#formatHint');

  var toastEl = $('#toast');

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  // ---------- audio graph (GainNode: preview + export) ----------
  var audioCtx = null;
  var srcNode = null;
  var gainNode = null;
  var streamDest = null;

  function ensureAudioGraph() {
    if (audioCtx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      audioCtx = new AC();
      srcNode = audioCtx.createMediaElementSource(video);
      gainNode = audioCtx.createGain();
      streamDest = audioCtx.createMediaStreamDestination();
      srcNode.connect(gainNode);
      gainNode.connect(audioCtx.destination);   // 미리보기로 듣는 소리
      gainNode.connect(streamDest);             // MediaRecorder로 들어가는 소리
      applyGain(true);
    } catch (e) {
      console.warn('[vidcut] audio graph failed', e);
      audioCtx = null; gainNode = null; streamDest = null; srcNode = null;
    }
  }

  function resumeAudio() {
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
  }

  function applyGain(immediate) {
    if (!gainNode || !audioCtx) return;
    var g = clamp(state.volume, 0, 200) / 100;
    try {
      if (immediate) {
        gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
        gainNode.gain.setValueAtTime(g, audioCtx.currentTime);
      } else if (gainNode.gain.setTargetAtTime) {
        gainNode.gain.setTargetAtTime(g, audioCtx.currentTime, 0.012);
      } else {
        gainNode.gain.value = g;
      }
    } catch (e) {
      try { gainNode.gain.value = g; } catch (e2) {}
    }
  }

  // ---------- settings persistence ----------
  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        preset: state.preset,
        text: state.text,
        textColor: state.textColor,
        textShadow: state.textShadow,
        size: state.size,
        opacity: state.opacity,
        x: state.x,
        y: state.y,
        volume: state.volume,
        ratio: state.ratio,
        mode: state.mode
      }));
    } catch (e) {}
  }

  function num(v, lo, hi, fallback) {
    v = Number(v);
    if (!isFinite(v)) return fallback;
    return clamp(v, lo, hi);
  }

  function loadSettings() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) {}
    if (!saved || typeof saved !== 'object') return false;
    if (['none', 'white', 'shadow', 'black', 'custom', 'text'].indexOf(saved.preset) >= 0) state.preset = saved.preset;
    if (typeof saved.text === 'string') state.text = saved.text.slice(0, 30);
    if (saved.textColor === 'white' || saved.textColor === 'black') state.textColor = saved.textColor;
    state.textShadow = saved.textShadow !== false;
    state.size = num(saved.size, 10, 60, state.size);
    state.opacity = num(saved.opacity, 10, 100, state.opacity);
    state.x = num(saved.x, 0, 100, state.x);
    state.y = num(saved.y, 0, 100, state.y);
    state.volume = num(saved.volume, 0, 200, state.volume);
    if (['original', 'story', 'square'].indexOf(saved.ratio) >= 0) state.ratio = saved.ratio;
    if (['merge', 'split'].indexOf(saved.mode) >= 0) state.mode = saved.mode;
    if (state.preset === 'custom' && !state.customImg) state.preset = 'shadow';
    return true;
  }

  // ---------- watermark images ----------
  var wmImages = {};
  var wmStatus = { white: 'loading', shadow: 'loading', black: 'loading' };

  function preloadWatermarks() {
    ['white', 'shadow', 'black'].forEach(function (k) {
      var img = new Image();
      img.onload = function () {
        wmStatus[k] = 'loaded';
        dirty = true;
        updateSegSummary();
      };
      img.onerror = function () {
        wmStatus[k] = 'error';
        toast('워터마크 이미지를 불러오지 못했어요: ' + k);
      };
      img.src = PRESET_SRC[k];
      wmImages[k] = img;
    });
  }

  function getActiveImage() {
    if (state.preset === 'custom') return state.customImg || null;
    if (state.preset === 'white' || state.preset === 'shadow' || state.preset === 'black') {
      var img = wmImages[state.preset];
      return (img && img.complete && img.naturalWidth) ? img : null;
    }
    return null;
  }

  function getActiveAspect() {
    if (state.preset === 'text') return null;
    if (state.preset === 'custom') {
      var c = state.customImg;
      if (c && c.naturalWidth) return c.naturalHeight / c.naturalWidth;
      return WM_ASPECT_FALLBACK;
    }
    var img = wmImages[state.preset];
    if (img && img.naturalWidth) return img.naturalHeight / img.naturalWidth;
    return WM_ASPECT_FALLBACK;
  }

  // ---------- dimensions ----------
  function getExportDims() {
    var vw = video.videoWidth || 1080;
    var vh = video.videoHeight || 1920;
    if (state.ratio === 'story') return { w: 1080, h: 1920 };
    if (state.ratio === 'square') return { w: 1080, h: 1080 };
    var k = Math.min(1, 1920 / Math.max(vw, vh));
    return { w: even(vw * k), h: even(vh * k) };
  }

  function applyPreviewSize() {
    var d = getExportDims();
    var k = Math.min(1, 720 / Math.max(d.w, d.h));
    pcanvas.width = even(d.w * k);
    pcanvas.height = even(d.h * k);
    dirty = true;
  }

  // ---------- composition drawing (preview + export 공용) ----------
  function drawBlurBg(ctx, W, H, v, sw, sh) {
    var vw = sw || v.videoWidth || v.width || 1, vh = sh || v.videoHeight || v.height || 1;
    var bw = Math.max(16, Math.round(W / 8)), bh = Math.max(16, Math.round(H / 8));
    if (bgCanvas.width !== bw || bgCanvas.height !== bh) { bgCanvas.width = bw; bgCanvas.height = bh; }
    var bctx = bgCanvas.getContext('2d');
    var s = Math.max(bw / vw, bh / vh) * 1.14; // cover + 살짝 확대(블러 가장자리 여백)
    var dw = vw * s, dh = vh * s;
    bctx.save();
    bctx.fillStyle = '#000';
    bctx.fillRect(0, 0, bw, bh);
    try { bctx.filter = 'blur(' + Math.max(2, Math.round(bw / 26)) + 'px)'; } catch (e) {}
    bctx.drawImage(v, (bw - dw) / 2, (bh - dh) / 2, dw, dh);
    bctx.restore();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bgCanvas, 0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function measureTextW(text, fontSize) {
    measureCtx.font = '800 ' + fontSize + 'px ' + TEXT_FONT_FAMILY;
    return Math.max(measureCtx.measureText(text).width, fontSize * 0.6);
  }

  // 워터마크 크기/위치 계산 (W,H = 그릴 캔버스 크기)
  function getWatermarkGeometry(W, H) {
    if (state.preset === 'none') return { kind: 'none' };
    if (state.preset === 'text') {
      var t = (state.text || '').trim();
      if (!t) return { kind: 'none' };
      var fontSize = Math.max(8, W * (state.size / 100) * 0.30);
      var tw = measureTextW(t, fontSize);
      return { kind: 'text', text: t, fontSize: fontSize, w: tw, h: fontSize * 1.15 };
    }
    var img = getActiveImage();
    if (state.preset === 'custom' && !state.customImg) return { kind: 'none' };
    if (state.preset !== 'custom' && !img && wmStatus[state.preset] === 'error') return { kind: 'none' };
    var aspect = getActiveAspect();
    var w = W * state.size / 100;
    var h = w * aspect;
    return { kind: 'image', img: img, w: w, h: h };
  }

  function clampCenter(W, H, gw, gh) {
    var halfW = Math.min(gw / 2, W / 2);
    var halfH = Math.min(gh / 2, H / 2);
    return {
      cx: clamp(state.x / 100 * W, halfW, W - halfW),
      cy: clamp(state.y / 100 * H, halfH, H - halfH),
      halfW: halfW,
      halfH: halfH
    };
  }

  function drawWatermark(ctx, W, H) {
    var geo = getWatermarkGeometry(W, H);
    if (geo.kind === 'none') return;
    var c = clampCenter(W, H, geo.w, geo.h);
    ctx.save();
    ctx.globalAlpha = clamp(state.opacity, 0, 100) / 100;
    if (geo.kind === 'image') {
      if (geo.img) ctx.drawImage(geo.img, c.cx - geo.w / 2, c.cy - geo.h / 2, geo.w, geo.h);
    } else if (geo.kind === 'text') {
      ctx.font = '800 ' + geo.fontSize + 'px ' + TEXT_FONT_FAMILY;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (state.textShadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.62)';
        ctx.shadowBlur = geo.fontSize * 0.22;
        ctx.shadowOffsetY = geo.fontSize * 0.05;
      }
      ctx.fillStyle = state.textColor === 'black' ? '#000000' : '#ffffff';
      ctx.fillText(geo.text, c.cx, c.cy);
    }
    ctx.restore();
  }

  // v: <video> 또는 소스 캔버스(WebCodecs 디코딩 프레임), sw/sh: 소스 가로·세로(없으면 videoWidth/width)
  function drawComposition(ctx, W, H, v, sw, sh) {
    ctx.save();
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    var vw = sw || v.videoWidth || v.width || 1, vh = sh || v.videoHeight || v.height || 1;
    if (state.ratio === 'original') {
      ctx.drawImage(v, 0, 0, W, H);
    } else {
      drawBlurBg(ctx, W, H, v, vw, vh);
      var s = Math.min(W / vw, H / vh);
      var dw = vw * s, dh = vh * s;
      ctx.drawImage(v, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    drawWatermark(ctx, W, H);
    ctx.restore();
  }

  function drawPreview() {
    if (!mediaLoaded || video.readyState < 2) return;
    drawComposition(pctx, pcanvas.width, pcanvas.height, video);
  }

  // ---------- preview loop ----------
  function previewLoop() {
    if (mediaLoaded && video.readyState >= 2) {
      if (!video.paused || dirty) {
        drawPreview();
        dirty = false;
      }
      if (!video.paused && !exporting) {
        updateTimeUI();
        if (previewStopAt != null && video.currentTime >= previewStopAt - 0.004) {
          video.pause();
          previewStopAt = null;
        }
      }
    }
    requestAnimationFrame(previewLoop);
  }

  function updateTimeUI() {
    var t = video.currentTime || 0;
    curTimeEl.textContent = fmt(t);
    if (performance.now() - lastSeekInput > 260) {
      seekBar.value = String(clamp(t, 0, Math.max(duration, 0.001)));
    }
  }

  function setPlayIcon() {
    playBtn.textContent = video.paused ? '▶' : '⏸';
  }

  // ---------- seeking ----------
  function seekTo(t) {
    return new Promise(function (resolve) {
      if (!mediaLoaded) return resolve();
      var target = clamp(t, 0, Math.max(0, duration - 0.001));
      if (video.readyState >= 2 && Math.abs(video.currentTime - target) < 0.002) {
        dirty = true;
        return resolve();
      }
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        video.removeEventListener('seeked', finish);
        clearTimeout(timer);
        dirty = true;
        resolve();
      };
      var timer = setTimeout(finish, 4000);
      video.addEventListener('seeked', finish);
      try { video.currentTime = target; } catch (e) { finish(); }
    });
  }

  // ---------- segment preview / play ----------
  // 재생은 사용자 터치 핸들러 안에서 곧바로 video.play()를 호출해야 해요 (특히 iOS 사파리 자동재생 정책)
  function playRange(s, e, fromStart) {
    if (!mediaLoaded) return;
    resumeAudio();
    previewStopAt = e;
    if (fromStart || video.currentTime < s - 0.01 || video.currentTime >= e - 0.05 || video.ended) {
      try { video.currentTime = s; } catch (err) {}
    }
    var pr;
    try { pr = video.play(); } catch (err) { toast('재생할 수 없어요.'); }
    if (pr && pr.catch) {
      pr.catch(function (err) {
        if (err && err.name === 'AbortError') return;
        toast('재생할 수 없어요: ' + (err && err.message ? err.message : err));
      });
    }
    setPlayIcon();
  }

  function pauseVideo() {
    video.pause();
    previewStopAt = null;
    setPlayIcon();
  }

  // ---------- range (start/end) ----------
  function updateRangeRead() {
    startRead.textContent = fmt(start);
    endRead.textContent = fmt(end);
    lenRead.textContent = Math.max(0, end - start).toFixed(1) + '초';
    updateExportSummary();
  }

  function markStart() {
    if (!mediaLoaded) return;
    var t = clamp(round1(video.currentTime), 0, duration);
    if (t >= end - 0.05) end = Math.floor(duration * 10) / 10;
    start = clamp(t, 0, Math.max(0, end - 0.1));
    start = round1(start);
    updateRangeRead();
    dirty = true;
  }

  function markEnd() {
    if (!mediaLoaded) return;
    var t = clamp(round1(video.currentTime), 0, duration);
    if (t <= start + 0.05) start = 0;
    end = round1(Math.min(duration, Math.max(t, start + 0.1)));
    updateRangeRead();
    dirty = true;
  }

  function updateSegSummary() {
    if (segments.length) {
      var total = segments.reduce(function (a, s) { return a + (s.end - s.start); }, 0);
      segSummary.textContent = segments.length + '개 구간 · 총 ' + total.toFixed(1) + '초';
      segEmptyHint.hidden = true;
    } else {
      segSummary.textContent = '없음 (현재 선택 구간 사용)';
      segEmptyHint.hidden = false;
    }
    updateExportSummary();
  }

  function getExportSegments() {
    if (segments.length) {
      return segments.map(function (s) { return { start: s.start, end: s.end }; });
    }
    var s = round1(start), e = round1(end);
    if (e - s < 0.05) return [];
    return [{ start: s, end: e }];
  }

  function updateExportSummary() {
    if (!exportSummary) return;
    var segs = getExportSegments();
    var total = segs.reduce(function (a, s) { return a + (s.end - s.start); }, 0);
    var n = (state.mode === 'split' && segments.length > 0) ? segs.length : 1;
    exportSummary.textContent = '총 ' + total.toFixed(1) + '초 · ' + n + '개 영상으로 저장' +
      (segments.length ? ' (구간 목록 ' + segments.length + '개 사용)' : ' (지금 선택한 구간 사용)');
  }

  function renderSegments() {
    segList.innerHTML = '';
    segments.forEach(function (seg, i) {
      var li = document.createElement('li');
      li.className = 'seg-item';
      var info = document.createElement('div');
      info.className = 'seg-info';
      var t = document.createElement('strong');
      t.textContent = (i + 1) + '. ' + fmt(seg.start) + ' – ' + fmt(seg.end);
      var sub = document.createElement('span');
      sub.textContent = '길이 ' + (seg.end - seg.start).toFixed(1) + '초';
      info.appendChild(t); info.appendChild(sub);

      var btns = document.createElement('div');
      btns.className = 'seg-btns';
      function mk(act, label, cls, aria, disabled) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn' + (cls ? ' ' + cls : '');
        b.dataset.action = act;
        b.dataset.index = String(i);
        b.textContent = label;
        b.setAttribute('aria-label', aria);
        if (disabled) b.disabled = true;
        return b;
      }
      btns.appendChild(mk('play', '▶', '', '이 구간 미리보기', false));
      btns.appendChild(mk('up', '▲', '', '위로 이동', i === 0));
      btns.appendChild(mk('down', '▼', '', '아래로 이동', i === segments.length - 1));
      btns.appendChild(mk('del', '🗑', 'del', '구간 삭제', false));
      li.appendChild(info); li.appendChild(btns);
      segList.appendChild(li);
    });
    updateSegSummary();
  }

  function addSegment() {
    if (!mediaLoaded) return;
    var s = round1(start), e = round1(end);
    if (e - s < 0.1) { toast('구간이 너무 짧아요. 최소 0.1초는 돼야 해요.'); return; }
    segments.push({ start: s, end: e });
    renderSegments();
    toast('구간 ' + segments.length + ' 추가됨 (' + fmt(s) + ' ~ ' + fmt(e) + ')');
  }

  // ---------- watermark UI ----------
  function updateWatermarkUI() {
    $$('.wm-chip', wmPresets).forEach(function (c) {
      c.classList.toggle('active', c.dataset.preset === state.preset);
    });
    customRow.hidden = state.preset !== 'custom';
    textRow.hidden = state.preset !== 'text';
    wmText.value = state.text;
    $$('button', textColorToggle).forEach(function (b) {
      b.classList.toggle('active', b.dataset.color === state.textColor);
    });
    textShadowChk.checked = !!state.textShadow;
    xRange.value = String(state.x); xOut.textContent = fmtPct(state.x);
    yRange.value = String(state.y); yOut.textContent = fmtPct(state.y);
    sizeRange.value = String(state.size); sizeOut.textContent = Math.round(state.size) + '%';
    opacityRange.value = String(state.opacity); opacityOut.textContent = Math.round(state.opacity) + '%';
  }

  function updateVolumeUI() {
    volRange.value = String(state.volume);
    volOut.textContent = Math.round(state.volume) + '%';
  }

  function updateRatioUI() {
    $$('button', ratioToggle).forEach(function (b) {
      b.classList.toggle('active', b.dataset.ratio === state.ratio);
    });
    $$('button', modeToggle).forEach(function (b) {
      b.classList.toggle('active', b.dataset.mode === state.mode);
    });
  }

  function applyGridPosition(pos, silent) {
    var d = getExportDims();
    var W = d.w, H = d.h;
    var geo = getWatermarkGeometry(W, H);
    if (geo.kind === 'none') {
      if (!silent) toast('워터마크를 먼저 골라 주세요.');
      return false;
    }
    var mx = W * 0.05, my = H * 0.06;
    var col = pos[1], row = pos[0];
    var cx = col === 'l' ? mx + geo.w / 2 : (col === 'c' ? W / 2 : W - mx - geo.w / 2);
    var cy = row === 't' ? my + geo.h / 2 : (row === 'm' ? H / 2 : H - my - geo.h / 2);
    var halfWpct = Math.min(geo.w / 2 / W * 100, 50);
    var halfHpct = Math.min(geo.h / 2 / H * 100, 50);
    state.x = round1(clamp(cx / W * 100, halfWpct, 100 - halfWpct));
    state.y = round1(clamp(cy / H * 100, halfHpct, 100 - halfHpct));
    updateWatermarkUI();
    dirty = true;
    if (!silent) saveSettings();
    return true;
  }

  // 워터마크 터치/마우스 드래그
  var dragging = false;
  var dragMoved = false;

  function canvasPoint(clientX, clientY) {
    var r = pcanvas.getBoundingClientRect();
    return {
      nx: (clientX - r.left) / Math.max(1, r.width),
      ny: (clientY - r.top) / Math.max(1, r.height)
    };
  }

  function hitWatermark(clientX, clientY) {
    if (!mediaLoaded) return false;
    var geo = getWatermarkGeometry(pcanvas.width, pcanvas.height);
    if (geo.kind === 'none') return false;
    var c = clampCenter(pcanvas.width, pcanvas.height, geo.w, geo.h);
    var p = canvasPoint(clientX, clientY);
    var px = p.nx * pcanvas.width, py = p.ny * pcanvas.height;
    var padX = Math.max(pcanvas.width * 0.035, 22 / Math.max(1, pcanvas.getBoundingClientRect().width) * pcanvas.width);
    var padY = Math.max(pcanvas.height * 0.035, 22 / Math.max(1, pcanvas.getBoundingClientRect().height) * pcanvas.height);
    return Math.abs(px - c.cx) <= c.halfW + padX && Math.abs(py - c.cy) <= c.halfH + padY;
  }

  function dragTo(clientX, clientY) {
    var geo = getWatermarkGeometry(pcanvas.width, pcanvas.height);
    if (geo.kind === 'none') return;
    var p = canvasPoint(clientX, clientY);
    var halfWpct = Math.min(geo.w / 2 / pcanvas.width * 100, 50);
    var halfHpct = Math.min(geo.h / 2 / pcanvas.height * 100, 50);
    state.x = round1(clamp(p.nx * 100, halfWpct, 100 - halfWpct));
    state.y = round1(clamp(p.ny * 100, halfHpct, 100 - halfHpct));
    xRange.value = String(state.x); xOut.textContent = fmtPct(state.x);
    yRange.value = String(state.y); yOut.textContent = fmtPct(state.y);
    dirty = true;
    dragMoved = true;
  }

  function bindDrag() {
    // 터치
    pcanvas.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      var t = e.touches[0];
      if (!hitWatermark(t.clientX, t.clientY)) return;
      dragging = true; dragMoved = false;
      pcanvas.classList.add('dragging');
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    pcanvas.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      if (e.cancelable) e.preventDefault();
      var t = e.touches[0];
      dragTo(t.clientX, t.clientY);
    }, { passive: false });
    var endTouch = function () {
      if (!dragging) return;
      dragging = false;
      pcanvas.classList.remove('dragging');
      if (dragMoved) saveSettings();
    };
    pcanvas.addEventListener('touchend', endTouch);
    pcanvas.addEventListener('touchcancel', endTouch);

    // 마우스 (데스크톱·테스트)
    pcanvas.addEventListener('mousedown', function (e) {
      if (e.button !== 0) return;
      if (!hitWatermark(e.clientX, e.clientY)) return;
      e.preventDefault();
      dragging = true; dragMoved = false;
      pcanvas.classList.add('dragging');
    });
    window.addEventListener('mousemove', function (e) {
      if (!dragging) return;
      dragTo(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', function () {
      if (!dragging) return;
      dragging = false;
      pcanvas.classList.remove('dragging');
      if (dragMoved) saveSettings();
    });
  }

  // ---------- MIME selection ----------
  function pickMime() {
    if (typeof window.MediaRecorder === 'undefined') return null;
    for (var i = 0; i < MIME_CANDIDATES.length; i++) {
      var m = MIME_CANDIDATES[i];
      try {
        if (MediaRecorder.isTypeSupported(m)) {
          return { mime: m, ext: m.indexOf('mp4') >= 0 ? 'mp4' : 'webm', base: m.split(';')[0] };
        }
      } catch (e) {}
    }
    return null;
  }

  function updateFormatHint() {
    var m = pickMime();
    var fastOk = hasWebCodecs();
    if (!m && !fastOk) {
      formatHint.textContent = '⚠️ 이 브라우저는 영상 저장(MediaRecorder)을 지원하지 않아요.';
      return;
    }
    var base = '';
    if (m) {
      base = m.ext === 'mp4'
        ? '저장 형식: MP4 — 갤럭시·아이폰·인스타 어디서든 잘 열려요.'
        : '저장 형식: WebM — 이 브라우저는 MP4 녹화를 지원하지 않아 WebM으로 저장돼요. (크롬 최신 버전은 MP4로 저장돼요)';
    }
    formatHint.textContent = base + (fastOk
      ? ' ⚡ 고속 저장(WebCodecs)을 쓸 수 있어요. 지원되지 않는 영상·기기면 실시간 저장으로 자동 전환돼요.'
      : ' 이 기기는 실시간 저장으로 동작해요(영상 길이만큼 시간 소요).');
  }

  // ---------- file loading ----------
  function loadVideoFile(file) {
    if (!file) return;
    if (videoUrl) { URL.revokeObjectURL(videoUrl); videoUrl = null; }
    video.pause();
    previewStopAt = null;
    exporting = false;
    cancelRequested = false;
    videoUrl = URL.createObjectURL(file);
    videoFileName = file.name || 'video';
    videoFile = file;
    video.src = videoUrl;
    video.load();
    mediaLoaded = false;
    duration = 0; start = 0; end = 0;
    segments.length = 0;
    renderSegments();

    fileTitle.textContent = videoFileName;
    fileSub.textContent = '다른 영상을 고르려면 여기를 다시 터치';
    fileDrop.classList.add('has-file');

    secPreview.hidden = false;
    secWm.hidden = false;
    secVol.hidden = false;
    secExport.hidden = false;
    resultCard.hidden = true;
    clearResults();

    setProgressUI(false);
    exportBtn.disabled = true;
    updateFormatHint();
    preloadFastLib();   // 영상이 로드되면 고속 저장 라이브러리(로컬 번들)를 미리 받아 둠
  }

  function onMetadata() {
    mediaLoaded = true;
    duration = (isFinite(video.duration) && video.duration > 0) ? video.duration : 0;
    start = 0;
    end = Math.floor(duration * 10) / 10;
    if (end <= 0) end = round1(duration);
    seekBar.max = String(Math.max(duration, 0.01));
    seekBar.value = '0';
    durTimeEl.textContent = fmt(duration);
    videoMeta.hidden = false;
    videoMeta.textContent = '📄 ' + videoFileName + ' · ' + fmt(duration) + ' · ' + video.videoWidth + '×' + video.videoHeight + ' · ' + fmtSize(videoFileSize);
    applyPreviewSize();
    updateRangeRead();
    updateTimeUI();
    dirty = true;
    exportBtn.disabled = false;
    var m = pickMime();
    if (!m) toast('이 브라우저는 영상 저장을 지원하지 않아요.');
    setPlayIcon();
    // 저장된 설정이 없던 첫 방문이면 워터마크를 오른쪽 아래에 기본 배치
    if (!loadedFromStorage) {
      loadedFromStorage = true;
      applyGridPosition('br', true);
    }
    dirty = true;
  }

  var videoFileSize = 0;

  // ---------- export ----------
  function setProgressUI(show) {
    progressWrap.hidden = !show;
    exportBtn.disabled = show || !mediaLoaded;
  }

  function setProgress(label, frac) {
    var pct = Math.round(clamp(frac, 0, 1) * 100);
    progressLabel.textContent = label;
    progressPct.textContent = pct + '%';
    progressFill.style.width = pct + '%';
    progressLog.push({ label: label, pct: pct, t: Math.round(performance.now()) });
    if (progressLog.length > 400) progressLog.splice(0, progressLog.length - 400);
  }

  function clearResults() {
    resultUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    resultUrls = [];
    resultList.innerHTML = '';
  }

  function makeResult(blob, mimeInfo, label, segIndex) {
    var d = new Date();
    var stamp = d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes());
    var filename = 'hyunjinvoice_' + stamp + (segIndex ? '_seg' + segIndex : '') + '.' + mimeInfo.ext;
    var url = URL.createObjectURL(blob);
    resultUrls.push(url);
    return { blob: blob, url: url, filename: filename, label: label, ext: mimeInfo.ext, size: blob.size };
  }

  function renderResults(items) {
    resultCard.hidden = false;
    items.forEach(function (it) {
      var wrap = document.createElement('div');
      wrap.className = 'result-item';

      var v = document.createElement('video');
      v.className = 'result-video';
      v.controls = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.preload = 'metadata';
      v.src = it.url;
      wrap.appendChild(v);

      var meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = it.label + ' · ' + fmtSize(it.size) + ' · ' + it.ext.toUpperCase();
      wrap.appendChild(meta);

      var btns = document.createElement('div');
      btns.className = 'result-btns';
      var a = document.createElement('a');
      a.className = 'btn primary';
      a.href = it.url;
      a.download = it.filename;
      a.textContent = '💾 저장하기';
      btns.appendChild(a);

      var file = null;
      try {
        file = new File([it.blob], it.filename, { type: it.blob.type || (it.ext === 'mp4' ? 'video/mp4' : 'video/webm') });
      } catch (e) {}
      var canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
      if (canShare) {
        var sb = document.createElement('button');
        sb.type = 'button';
        sb.className = 'btn';
        sb.textContent = '📤 공유하기';
        sb.addEventListener('click', function () {
          navigator.share({ files: [file], title: it.filename }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            toast('공유를 열지 못했어요.');
          });
        });
        btns.appendChild(sb);
      }
      wrap.appendChild(btns);
      resultList.appendChild(wrap);
    });
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exportOne(segs, mimeInfo, onProgress) {
    return new Promise(function (resolve, reject) {
      var d = getExportDims();
      var W = d.w, H = d.h;
      var canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext('2d', { alpha: false });

      if (typeof canvas.captureStream !== 'function') {
        return reject(new Error('이 브라우저는 canvas.captureStream을 지원하지 않아요'));
      }
      var stream;
      try { stream = canvas.captureStream(30); } catch (e) { return reject(e); }
      var audioTracks = (streamDest && streamDest.stream) ? streamDest.stream.getAudioTracks() : [];
      audioTracks.forEach(function (t) { try { stream.addTrack(t); } catch (e) {} });
      var videoTrack = stream.getVideoTracks()[0];

      var bitrate = Math.round(clamp(W * H * 3.2, 3000000, 12000000));
      var recorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType: mimeInfo.mime, videoBitsPerSecond: bitrate, audioBitsPerSecond: 128000 });
      } catch (e) {
        try { recorder = new MediaRecorder(stream, { mimeType: mimeInfo.mime }); }
        catch (e2) { try { recorder = new MediaRecorder(stream); } catch (e3) { return reject(e3); } }
      }

      var chunks = [];
      recorder.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onerror = function (e) { console.error('[vidcut] recorder error', e); };
      var stopped = new Promise(function (res) { recorder.onstop = res; });

      var drawActive = true;
      var rafId = 0;
      function loop() {
        if (!drawActive) return;
        if (video.readyState >= 2) drawComposition(ctx, W, H, video);
        rafId = requestAnimationFrame(loop);
      }

      var totalDur = segs.reduce(function (a, s) { return a + (s.end - s.start); }, 0) || 1;
      var doneDur = 0;
      var cancelled = false;
      var started = false;

      async function step() {
        try {
          // 첫 구간은 녹화 시작 전에 미리 위치를 옮기고 첫 프레임을 그려 둠 (검은 첫 프레임 방지)
          await seekTo(segs[0].start);
          drawComposition(ctx, W, H, video);
          if (cancelRequested) cancelled = true;
          if (!cancelled) {
            recorder.start(250);
            started = true;
            rafId = requestAnimationFrame(loop);
          }
          for (var idx = 0; idx < segs.length && !cancelled; idx++) {
            var seg = segs[idx];
            if (cancelRequested) { cancelled = true; break; }
            if (idx > 0) {
              await seekTo(seg.start);
              drawComposition(ctx, W, H, video);
              if (cancelRequested) { cancelled = true; break; }
              if (recorder.state === 'paused') { try { recorder.resume(); } catch (e) {} }
            }
            var pr = video.play();
            if (pr && pr.catch) pr.catch(function (e) { console.error('[vidcut] play failed', e); });
            var res = await new Promise(function (res2) {
              function check() {
                if (cancelRequested) return res2('cancel');
                if (video.currentTime >= seg.end - 0.002 || video.ended) return res2('end');
                var frac = clamp((video.currentTime - seg.start) / Math.max(0.001, seg.end - seg.start), 0, 1);
                if (onProgress) onProgress(clamp((doneDur + frac * (seg.end - seg.start)) / totalDur, 0, 1), idx);
                requestAnimationFrame(check);
              }
              requestAnimationFrame(check);
            });
            video.pause();
            doneDur += (seg.end - seg.start);
            if (res === 'cancel' || cancelRequested) { cancelled = true; break; }
            if (idx < segs.length - 1) {
              try { if (recorder.state === 'recording') recorder.pause(); } catch (e) {}
              await new Promise(function (r) { setTimeout(r, 40); });
            }
          }
        } catch (err) {
          console.error('[vidcut] export step error', err);
        }
        drawActive = false;
        cancelAnimationFrame(rafId);
        try { video.pause(); } catch (e) {}
        if (started) {
          try {
            if (recorder.state !== 'inactive') {
              if (recorder.state === 'paused') recorder.resume();
              recorder.stop();
            }
          } catch (e) {
            console.warn('[vidcut] stop error', e);
          }
          await Promise.race([stopped, new Promise(function (r) { setTimeout(r, 4000); })]);
        }
        if (videoTrack) { try { videoTrack.stop(); } catch (e) {} }
        if (cancelled || !started) return resolve(null);
        if (onProgress) onProgress(1, segs.length - 1);
        resolve(new Blob(chunks, { type: mimeInfo.base || 'video/webm' }));
      }

      step();
    });
  }

  // ---------- 고속 저장 (WebCodecs + Mediabunny, 비실시간) ----------
  function hasWebCodecs() {
    return typeof window.VideoDecoder === 'function' && typeof window.VideoEncoder === 'function' &&
      typeof window.VideoFrame === 'function' && typeof window.EncodedVideoChunk === 'function' &&
      typeof window.AudioData === 'function' && window.isSecureContext !== false;
  }

  function loadMediaBunny() {
    if (!fastLibPromise) {
      var url = new URL(FAST_LIB_URL, document.baseURI).href;
      fastLibPromise = import(url).then(function (m) {
        fastState.libLoaded = true;
        fastState.libError = null;
        return m;
      }).catch(function (e) {
        fastState.libError = String((e && e.message) || e);
        fastLibPromise = null;
        throw e;
      });
    }
    return fastLibPromise;
  }

  function preloadFastLib() {
    if (!hasWebCodecs()) return;
    try { loadMediaBunny().catch(function () {}); } catch (e) {}
  }

  function pickVideoBitrate(W, H) {
    return Math.round(clamp(W * H * 3.2, 3000000, 12000000));
  }

  function fastPossible() {
    return hasWebCodecs() && !!videoFile;
  }

  // 출력 코덱 조합 선택: MP4(H.264+AAC) → MP4(H.264+Opus) → WebM(VP9+Opus) → WebM(VP8+Opus)
  async function chooseFastSpec(MB, W, H, hasAudio, aCh, aSrcRate, fps) {
    var bitrate = pickVideoBitrate(W, H);
    for (var i = 0; i < FAST_SPECS.length; i++) {
      var base = FAST_SPECS[i];
      var vOk = false;
      try {
        vOk = await MB.canEncodeVideo(base.vcodec, { width: W, height: H, bitrate: bitrate, frameRate: fps || 30 });
      } catch (e) { vOk = false; }
      if (!vOk) continue;
      if (!hasAudio) {
        return { fmt: base.fmt, vcodec: base.vcodec, acodec: null, ext: base.ext, mime: base.mime, aOutRate: 48000 };
      }
      var rates = base.acodec === 'opus' ? [48000] : [aSrcRate || 48000, 48000];
      for (var r = 0; r < rates.length; r++) {
        var aOk = false;
        try {
          aOk = await MB.canEncodeAudio(base.acodec, { numberOfChannels: aCh, sampleRate: rates[r], bitrate: 128000 });
        } catch (e) { aOk = false; }
        if (aOk) {
          return { fmt: base.fmt, vcodec: base.vcodec, acodec: base.acodec, ext: base.ext, mime: base.mime, aOutRate: rates[r] };
        }
      }
    }
    return null;
  }

  // 구간 목록을 WebCodecs로 디코딩 → 캔버스 합성(워터마크·블러 배경) → 재인코딩 → MP4/WebM로 먹싱
  async function fastExportOutput(MB, file, segs, onProgress) {
    if (cancelRequested) throw FAST_CANCEL;
    var dims = getExportDims();
    var W = dims.w, H = dims.h;
    var input = new MB.Input({ formats: MB.ALL_FORMATS, source: new MB.BlobSource(file) });
    var output = null;
    try {
      if (!(await input.canRead())) throw new Error('이 영상 형식은 고속 저장에서 열 수 없어요');
      var vtrack = await input.getPrimaryVideoTrack();
      if (!vtrack) throw new Error('영상 트랙을 찾지 못했어요');
      if (!(await vtrack.canDecode())) throw new Error('이 영상 코덱은 WebCodecs로 디코딩할 수 없어요');

      var atrack = await input.getPrimaryAudioTrack();
      var hasAudio = !!atrack;
      var aSrcRate = 48000, aCh = 1;
      if (hasAudio) {
        if (!(await atrack.canDecode())) throw new Error('이 오디오 코덱은 WebCodecs로 디코딩할 수 없어요');
        aSrcRate = (await atrack.getSampleRate()) || 48000;
        aCh = Math.max(1, Math.min(2, (await atrack.getNumberOfChannels()) || 1));
      }

      var fps = 30;
      try {
        var fm = await vtrack.computeFrameRateMetrics();
        if (fm && fm.bestGuessFrameRate >= 5 && fm.bestGuessFrameRate <= 120) fps = fm.bestGuessFrameRate;
      } catch (e) {}

      var spec = await chooseFastSpec(MB, W, H, hasAudio, aCh, aSrcRate, fps);
      if (!spec) throw new Error('이 브라우저에서는 고속 인코딩(WebCodecs)을 쓸 수 없어요');

      var target = new MB.BufferTarget();
      var format = spec.fmt === 'mp4'
        ? new MB.Mp4OutputFormat({ fastStart: 'in-memory' })
        : new MB.WebMOutputFormat();
      output = new MB.Output({ format: format, target: target });

      var videoSource = new MB.VideoSampleSource({ codec: spec.vcodec, bitrate: pickVideoBitrate(W, H), keyFrameInterval: 2 });
      output.addVideoTrack(videoSource, { frameRate: fps });

      var audioSource = null;
      if (hasAudio) {
        var aEnc = { codec: spec.acodec, bitrate: 128000 };
        if (spec.aOutRate !== aSrcRate) aEnc.transform = { sampleRate: spec.aOutRate };
        audioSource = new MB.AudioBufferSource(aEnc);
        output.addAudioTrack(audioSource);
      }

      await output.start();

      var outCanvas = document.createElement('canvas');
      outCanvas.width = W; outCanvas.height = H;
      var octx = outCanvas.getContext('2d', { alpha: false });
      var sink = new MB.CanvasSink(vtrack, { poolSize: 3 });
      var asink = hasAudio ? new MB.AudioSampleSink(atrack) : null;
      var gain = clamp(state.volume, 0, 200) / 100;

      var totalDur = segs.reduce(function (a, s) { return a + (s.end - s.start); }, 0) || 1;
      var outOffset = 0, doneDur = 0, frames = 0, audioChunks = 0;
      var lastPct = -1;

      for (var si = 0; si < segs.length; si++) {
        if (cancelRequested) throw FAST_CANCEL;
        var seg = segs[si];
        var segDur = Math.max(0.001, seg.end - seg.start);

        // ---- 영상: 소스 구간 프레임을 순서대로 디코딩 → 합성 → 인코딩
        for await (var wrap of sink.canvases(seg.start, seg.end)) {
          if (cancelRequested) throw FAST_CANCEL;
          if (wrap.timestamp < seg.start - 0.002) continue;
          drawComposition(octx, W, H, wrap.canvas, wrap.canvas.width, wrap.canvas.height);
          var rel = clamp(wrap.timestamp - seg.start, 0, segDur);
          var vs = new MB.VideoSample(outCanvas, {
            timestamp: outOffset + rel,
            duration: Math.max(0.001, Math.min(wrap.duration || (1 / fps), Math.max(0.001, segDur - rel)))
          });
          try {
            await videoSource.add(vs);
          } finally {
            vs.close();
          }
          frames++;
          var frac = clamp((doneDur + rel) / totalDur, 0, 1);
          if (onProgress && frac - lastPct >= 0.02) { lastPct = frac; onProgress(frac); }
        }
        doneDur += segDur;

        // ---- 오디오: 구간 샘플을 잘라 이어 붙이고 음량(게인) 적용 + 클리핑 → 인코딩
        if (hasAudio) {
          var nOut = Math.max(0, Math.round(segDur * aSrcRate));
          var chans = [];
          for (var c = 0; c < aCh; c++) chans.push(new Float32Array(nOut));
          for await (var asmp of asink.samples(seg.start, seg.end)) {
            if (cancelRequested) throw FAST_CANCEL;
            try {
              var srS = asmp.sampleRate || aSrcRate;
              var n0 = Math.round((asmp.timestamp - seg.start) * srS);
              var f0 = Math.max(0, Math.round((seg.start - asmp.timestamp) * srS));
              var f1 = Math.min(asmp.numberOfFrames, Math.round((seg.end - asmp.timestamp) * srS));
              if (f1 > f0) {
                var len = f1 - f0;
                var tmp = new Float32Array(len);
                for (var c2 = 0; c2 < aCh; c2++) {
                  var plane = c2 < asmp.numberOfChannels ? c2 : 0;
                  asmp.copyTo(tmp, { planeIndex: plane, format: 'f32-planar', frameOffset: f0, frameCount: len });
                  var arr = chans[c2];
                  for (var k = 0; k < len; k++) {
                    var idx = n0 + f0 + k;
                    if (idx >= 0 && idx < nOut) {
                      var gv = tmp[k] * gain;
                      arr[idx] = gv > 1 ? 1 : (gv < -1 ? -1 : gv);
                    }
                  }
                }
                audioChunks++;
              }
            } finally {
              try { asmp.close(); } catch (e) {}
            }
          }
          if (nOut > 0) {
            var ab = new AudioBuffer({ length: nOut, numberOfChannels: aCh, sampleRate: aSrcRate });
            for (var c3 = 0; c3 < aCh; c3++) ab.copyToChannel(chans[c3], c3);
            await audioSource.add(ab);
          }
        }

        outOffset += segDur;
        if (onProgress) onProgress(clamp(doneDur / totalDur, 0, 1));
      }

      await output.finalize();
      var buf = target.buffer;
      if (!buf) throw new Error('출력 파일이 만들어지지 않았어요');
      var blob = new Blob([buf], { type: spec.mime });
      fastState.lastOutput = {
        engine: 'fast', fmt: spec.fmt, ext: spec.ext, codecs: spec.vcodec + (spec.acodec ? '+' + spec.acodec : ''),
        w: W, h: H, dur: Math.round(outOffset * 1000) / 1000, frames: frames, audioChunks: audioChunks, bytes: blob.size
      };
      return { blob: blob, mimeInfo: { ext: spec.ext, base: spec.mime, mime: spec.mime, fast: true } };
    } catch (err) {
      if (output && output.state !== 'finalized' && output.state !== 'canceled') {
        try { await output.cancel(); } catch (e) {}
      }
      if (err === FAST_CANCEL || cancelRequested) return null;
      throw err;
    } finally {
      try { input.dispose(); } catch (e) {}
    }
  }

  async function runFastJobs(jobs, onProgress) {
    var MB = await loadMediaBunny();
    var results = [];
    for (var j = 0; j < jobs.length; j++) {
      if (cancelRequested) return { cancelled: true, results: results };
      var res = await fastExportOutput(MB, videoFile, jobs[j].segs, (function (jj, nn) {
        return function (frac) { if (onProgress) onProgress(jj, nn, frac); };
      })(j, jobs.length));
      if (!res) return { cancelled: true, results: results };
      results.push(res);
    }
    return { cancelled: false, results: results };
  }

  // 폴백: 기존 MediaRecorder 실시간 녹화 경로
  async function runRealtimeJobs(jobs, mimeInfo, labelFor) {
    var results = [];
    var n = jobs.length;
    for (var i = 0; i < n; i++) {
      if (cancelRequested) break;
      var job = jobs[i];
      var blob = await exportOne(job.segs, mimeInfo, (function (ii, jj) {
        return function (frac, idx) {
          var detail;
          if (jj.segs.length > 1) detail = '구간 ' + ((idx || 0) + 1) + '/' + jj.segs.length + ' 합치는 중';
          else if (n > 1) detail = '구간 ' + (ii + 1) + '/' + n + ' 저장 중';
          else detail = '영상 만드는 중';
          setProgress('실시간 저장 중… ' + detail, (ii + frac) / n);
        };
      })(i, job));
      if (!blob) break;
      results.push(makeResult(blob, mimeInfo, labelFor(job), job.segIndex));
    }
    return results;
  }

  async function onExportClick() {
    if (exporting || !mediaLoaded) return;
    var segs = getExportSegments();
    if (!segs.length) { toast('저장할 구간이 없어요. 시작과 끝을 확인해 주세요.'); return; }
    var mimeInfo = pickMime();
    var canFast = fastPossible();
    if (!mimeInfo && !canFast) { toast('이 브라우저는 영상 저장을 지원하지 않아요.'); return; }

    exporting = true;
    cancelRequested = false;
    fastState.currentEngine = null;
    try { video.pause(); } catch (e) {}
    previewStopAt = null;
    setPlayIcon();
    resumeAudio();
    // 이 클릭(사용자 제스처) 안에서 video.play()를 한 번 불러 두면 iOS 사파리에서도 이후 자동 재생이 허용돼요
    try {
      var up = video.play();
      if (up && up.then) up.then(function () { try { video.pause(); } catch (e) {} }).catch(function () {});
    } catch (e) {}
    setProgressUI(true);
    setProgress('준비 중…', 0);
    cancelBtn.textContent = '■ 취소';
    clearResults();
    resultCard.hidden = true;

    var isSplit = state.mode === 'split' && segments.length > 0;
    var jobs = [];
    if (isSplit) {
      for (var ji = 0; ji < segs.length; ji++) jobs.push({ segs: [segs[ji]], segIndex: ji + 1, range: segs[ji] });
    } else {
      jobs.push({ segs: segs, segIndex: 0, range: null });
    }
    function labelFor(job) {
      if (job.segIndex) return '구간 ' + job.segIndex + ' (' + fmt(job.range.start) + '–' + fmt(job.range.end) + ')';
      return segs.length > 1 ? (segs.length + '개 구간 합침') : (fmt(segs[0].start) + '–' + fmt(segs[0].end));
    }

    var results = [];
    var engine = 'realtime';
    try {
      if (canFast) {
        try {
          fastState.currentEngine = 'fast';
          setProgress('⚡ 고속 저장 준비 중…', 0);
          var fastOut = await runFastJobs(jobs, function (j, n, frac) {
            var lbl = n > 1 ? ('⚡ 고속 저장 중… (' + (j + 1) + '/' + n + ')') : '⚡ 고속 저장 중…';
            setProgress(lbl, (j + frac) / n);
          });
          if (fastOut && fastOut.cancelled) {
            engine = 'fast';
          } else if (fastOut) {
            engine = 'fast';
            fastState.fastCount++;
            for (var fi = 0; fi < fastOut.results.length; fi++) {
              var fr = fastOut.results[fi];
              results.push(makeResult(fr.blob, fr.mimeInfo, labelFor(jobs[fi]), jobs[fi].segIndex));
            }
          }
        } catch (fastErr) {
          if (cancelRequested) {
            engine = 'fast';
          } else {
            fastState.lastFastError = String((fastErr && fastErr.message) || fastErr);
            fastState.fallbackCount++;
            console.info('[vidcut] ⚡ 고속 저장을 쓸 수 없어 실시간 저장으로 전환합니다:', fastState.lastFastError);
            if (!mimeInfo) throw fastErr;
            engine = 'realtime';
            fastState.currentEngine = 'realtime';
            setProgress('실시간 저장 중…', 0);
            results = await runRealtimeJobs(jobs, mimeInfo, labelFor);
          }
        }
      } else if (mimeInfo) {
        fastState.currentEngine = 'realtime';
        results = await runRealtimeJobs(jobs, mimeInfo, labelFor);
      }
    } catch (err) {
      console.error('[vidcut] export failed', err);
      toast('저장 중 문제가 생겼어요: ' + (err && err.message ? err.message : err));
    }

    fastState.lastEngine = engine;
    fastState.currentEngine = null;
    exporting = false;
    dirty = true;
    setProgressUI(false);
    exportBtn.disabled = false;
    if (cancelRequested) toast('취소했어요.');
    if (results.length) renderResults(results);
    else if (!cancelRequested) toast('영상을 만들지 못했어요. 다시 한 번 시도해 주세요.');
    cancelRequested = false;
  }

  // ---------- bindings ----------
  fileInput.addEventListener('change', function () {
    var f = fileInput.files && fileInput.files[0];
    if (!f) return;
    videoFileSize = f.size || 0;
    resumeAudio();
    loadVideoFile(f);
    fileInput.value = '';
  });

  video.addEventListener('loadedmetadata', onMetadata);
  video.addEventListener('durationchange', function () {
    if (!mediaLoaded) return;
    if (isFinite(video.duration) && video.duration > 0) {
      duration = video.duration;
      seekBar.max = String(Math.max(duration, 0.01));
      durTimeEl.textContent = fmt(duration);
      if (end <= 0 || end > duration) end = Math.min(end || duration, Math.floor(duration * 10) / 10);
      updateRangeRead();
    }
  });
  video.addEventListener('seeked', function () { dirty = true; });
  video.addEventListener('loadeddata', function () { dirty = true; });
  video.addEventListener('play', function () { setPlayIcon(); });
  video.addEventListener('pause', function () { setPlayIcon(); });
  video.addEventListener('ended', function () { previewStopAt = null; setPlayIcon(); });
  video.addEventListener('error', function () {
    if (video.src) toast('영상을 열지 못했어요. 다른 영상 파일로 시도해 주세요.');
  });

  playBtn.addEventListener('click', function () {
    if (!mediaLoaded) return;
    if (video.paused) playRange(start, end, false);
    else pauseVideo();
  });

  seekBar.addEventListener('input', function () {
    if (!mediaLoaded) return;
    lastSeekInput = performance.now();
    var t = clamp(parseFloat(seekBar.value) || 0, 0, duration);
    try { video.currentTime = t; } catch (e) {}
    curTimeEl.textContent = fmt(t);
    dirty = true;
  });

  $$('.nudge-grid .btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!mediaLoaded) return;
      var dt = parseFloat(b.dataset.nudge) || 0;
      var t = clamp((video.currentTime || 0) + dt, 0, duration);
      try { video.currentTime = t; } catch (e) {}
      lastSeekInput = performance.now() - 1000;
      curTimeEl.textContent = fmt(t);
      dirty = true;
    });
  });

  $('#setStartBtn').addEventListener('click', markStart);
  $('#setEndBtn').addEventListener('click', markEnd);
  $('#previewSegBtn').addEventListener('click', function () {
    if (!mediaLoaded) return;
    playRange(round1(start), round1(end), true);
  });
  $('#addSegBtn').addEventListener('click', addSegment);

  segList.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-action]') : null;
    if (!b) return;
    var i = parseInt(b.dataset.index, 10);
    var seg = segments[i];
    if (!seg) return;
    var act = b.dataset.action;
    if (act === 'play') {
      playRange(seg.start, seg.end, true);
    } else if (act === 'up' && i > 0) {
      var tmp = segments[i - 1]; segments[i - 1] = segments[i]; segments[i] = tmp;
      renderSegments();
    } else if (act === 'down' && i < segments.length - 1) {
      var tmp2 = segments[i + 1]; segments[i + 1] = segments[i]; segments[i] = tmp2;
      renderSegments();
    } else if (act === 'del') {
      segments.splice(i, 1);
      renderSegments();
    }
  });

  // watermark presets
  wmPresets.addEventListener('click', function (e) {
    var chip = e.target.closest ? e.target.closest('.wm-chip') : null;
    if (!chip) return;
    var p = chip.dataset.preset;
    if (p === 'custom' && !state.customImg) {
      state.preset = 'custom';
      updateWatermarkUI();
      wmFileInput.click();
      return;
    }
    state.preset = p;
    updateWatermarkUI();
    dirty = true;
    saveSettings();
  });

  wmFileBtn.addEventListener('click', function () { wmFileInput.click(); });
  wmFileInput.addEventListener('change', function () {
    var f = wmFileInput.files && wmFileInput.files[0];
    wmFileInput.value = '';
    if (!f) return;
    var url = URL.createObjectURL(f);
    var img = new Image();
    img.onload = function () {
      if (customUrl) URL.revokeObjectURL(customUrl);
      customUrl = url;
      state.customImg = img;
      state.customName = f.name || 'custom.png';
      state.preset = 'custom';
      wmFileName.textContent = state.customName;
      updateWatermarkUI();
      dirty = true;
      saveSettings();
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      toast('워터마크 이미지를 불러오지 못했어요.');
    };
    img.src = url;
  });

  wmText.addEventListener('input', function () {
    state.text = wmText.value;
    dirty = true;
    saveSettings();
  });
  textColorToggle.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-color]') : null;
    if (!b) return;
    state.textColor = b.dataset.color;
    updateWatermarkUI();
    dirty = true;
    saveSettings();
  });
  textShadowChk.addEventListener('change', function () {
    state.textShadow = textShadowChk.checked;
    dirty = true;
    saveSettings();
  });

  grid9.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-pos]') : null;
    if (!b) return;
    applyGridPosition(b.dataset.pos, false);
  });

  xRange.addEventListener('input', function () {
    state.x = parseFloat(xRange.value) || 0;
    xOut.textContent = fmtPct(state.x);
    dirty = true;
    saveSettings();
  });
  yRange.addEventListener('input', function () {
    state.y = parseFloat(yRange.value) || 0;
    yOut.textContent = fmtPct(state.y);
    dirty = true;
    saveSettings();
  });
  sizeRange.addEventListener('input', function () {
    state.size = parseFloat(sizeRange.value) || 10;
    sizeOut.textContent = Math.round(state.size) + '%';
    dirty = true;
    saveSettings();
  });
  opacityRange.addEventListener('input', function () {
    state.opacity = parseFloat(opacityRange.value) || 10;
    opacityOut.textContent = Math.round(state.opacity) + '%';
    dirty = true;
    saveSettings();
  });

  // volume
  function setVolume(v) {
    state.volume = clamp(Math.round(v), 0, 200);
    applyGain(false);
    updateVolumeUI();
    saveSettings();
  }
  volRange.addEventListener('input', function () {
    resumeAudio();
    state.volume = clamp(parseFloat(volRange.value) || 0, 0, 200);
    volOut.textContent = Math.round(state.volume) + '%';
    applyGain(false);
    saveSettings();
  });
  volMuteBtn.addEventListener('click', function () { setVolume(0); });
  volOrigBtn.addEventListener('click', function () { setVolume(100); });

  // ratio & mode
  ratioToggle.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-ratio]') : null;
    if (!b) return;
    state.ratio = b.dataset.ratio;
    updateRatioUI();
    if (mediaLoaded) applyPreviewSize();
    updateExportSummary();
    dirty = true;
    saveSettings();
  });
  modeToggle.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button[data-mode]') : null;
    if (!b) return;
    state.mode = b.dataset.mode;
    updateRatioUI();
    updateExportSummary();
    saveSettings();
  });

  exportBtn.addEventListener('click', onExportClick);
  cancelBtn.addEventListener('click', function () {
    if (!exporting) return;
    cancelRequested = true;
    progressLabel.textContent = '취소하는 중…';
  });

  // 첫 터치에 오디오 그래프 준비 (브라우저 자동재생 정책 대응)
  document.addEventListener('pointerdown', function () { resumeAudio(); }, { passive: true });

  // ---------- init ----------
  function checkSupport() {
    var ok = true;
    if (typeof window.MediaRecorder === 'undefined') ok = false;
    if (typeof HTMLCanvasElement.prototype.captureStream !== 'function') ok = false;
    if (!ok) $('#unsupported').hidden = false;
    return ok;
  }

  function init() {
    checkSupport();
    preloadWatermarks();
    var hasSaved = loadSettings();
    loadedFromStorage = hasSaved;
    if (!hasSaved) {
      state.x = 78; state.y = 88;
    }
    updateWatermarkUI();
    updateVolumeUI();
    updateRatioUI();
    updateRangeRead();
    updateFormatHint();
    bindDrag();
    // 초기 오프스크린 캔버스 크기
    pcanvas.width = 9; pcanvas.height = 16;
    requestAnimationFrame(previewLoop);
    if (hasSaved) applyGain(true);
  }

  // 자동 테스트·디버그용 훅
  window.vidcutDebug = {
    getState: function () {
      return {
        preset: state.preset, text: state.text, textColor: state.textColor, textShadow: state.textShadow,
        size: state.size, opacity: state.opacity, x: state.x, y: state.y, volume: state.volume,
        ratio: state.ratio, mode: state.mode, customName: state.customName
      };
    },
    getGain: function () { return gainNode ? gainNode.gain.value : null; },
    getAudioGraph: function () {
      return { hasContext: !!audioCtx, hasSource: !!srcNode, hasGain: !!gainNode, hasStreamDest: !!streamDest, state: audioCtx ? audioCtx.state : null };
    },
    getWatermarkStatus: function () { return { white: wmStatus.white, shadow: wmStatus.shadow, black: wmStatus.black }; },
    getSegments: function () { return segments.map(function (s) { return { start: s.start, end: s.end }; }); },
    getRange: function () { return { start: start, end: end, duration: duration, loaded: mediaLoaded }; },
    getExportDims: getExportDims,
    getPreviewSize: function () { return { w: pcanvas.width, h: pcanvas.height }; },
    pickMime: pickMime,
    isExporting: function () { return exporting; },
    // ---- 고속 저장(WebCodecs) 디버그 훅 ----
    getEngineInfo: function () {
      return {
        webcodecs: hasWebCodecs(),
        mediabunny: fastState.libLoaded,
        mediabunnyError: fastState.libError,
        libraryUrl: FAST_LIB_URL,
        lastEngine: fastState.lastEngine,
        currentEngine: fastState.currentEngine,
        lastFastError: fastState.lastFastError,
        fastCount: fastState.fastCount,
        fallbackCount: fastState.fallbackCount,
        lastOutput: fastState.lastOutput
      };
    },
    getProgressLog: function () { return progressLog.slice(); },
    clearProgressLog: function () { progressLog.length = 0; },
    preloadFastLib: function () {
      return loadMediaBunny().then(function () { return true; }).catch(function () { return false; });
    },
    probeFastSpec: async function () {
      try {
        if (!hasWebCodecs()) return { webcodecs: false };
        var MB = await loadMediaBunny();
        if (!videoFile) return { webcodecs: true, mediabunny: true, file: false };
        var input = new MB.Input({ formats: MB.ALL_FORMATS, source: new MB.BlobSource(videoFile) });
        try {
          var canRead = await input.canRead();
          var vt = canRead ? await input.getPrimaryVideoTrack() : null;
          var at = canRead ? await input.getPrimaryAudioTrack() : null;
          var info = {
            webcodecs: true, mediabunny: true, file: true, canRead: canRead,
            vcodec: vt ? await vt.getCodec() : null,
            acodec: at ? await at.getCodec() : null,
            vdecode: vt ? await vt.canDecode() : null,
            adecode: at ? await at.canDecode() : null
          };
          if (!vt || !info.vdecode) return info;
          var d = getExportDims();
          var aSrcRate = at ? ((await at.getSampleRate()) || 48000) : 48000;
          var aCh = at ? Math.max(1, Math.min(2, (await at.getNumberOfChannels()) || 1)) : 1;
          var spec = await chooseFastSpec(MB, d.w, d.h, !!at, aCh, aSrcRate, 30);
          info.spec = spec;
          info.w = d.w; info.h = d.h;
          info.aSrcRate = aSrcRate; info.aCh = aCh;
          return info;
        } finally { try { input.dispose(); } catch (e) {} }
      } catch (e) {
        return { error: String((e && e.message) || e) };
      }
    }
  };

  init();
})();
