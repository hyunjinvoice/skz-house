/* ============================================================
   bgm.js — 방찬 ‘Eternity’ 배경음악 (YouTube 전용)
   · 공식 영상 b4zq-KJLUf0 “Bang Chan Eternity | [Stray Kids : SKZ-RECORD]” 하나만 튼다.
   · Web Audio 신스·오르골 같은 대체 멜로디는 없다. 어떤 경우에도 엉뚱한 곡을 재생하지 않는다.
   · 🎵 BGM 버튼을 눌렀을 때 그 클릭 이벤트 안에서 곧바로 playVideo() 를 부른다(자동재생 정책).
   · 플레이어는 240×240 크기로 화면 밖에 둔다(1×1 숨김 프레임은 브라우저가 차단할 수 있음).
   · 유튜브 임베드가 막히면 작은 미니 플레이어를 띄워 바로 들을 수 있게 한다.
   ============================================================ */
window.IN = window.IN || {};

(function () {
  'use strict';

  var CFG = {
    ytId: 'b4zq-KJLUf0',   /* Bang Chan “Eternity” | [Stray Kids : SKZ-RECORD] */
    startAt: 0,
    volume: 45,            /* 0~100 */
    watchMs: 1800          /* playVideo() 뒤 실제로 재생되는지 확인하는 시간 */
  };
  var PREF_KEY = 'cb1003.bgm.v1';
  var WATCH_URL = 'https://www.youtube.com/watch?v=' + CFG.ytId;
  var EMBED_URL = 'https://www.youtube.com/embed/' + CFG.ytId;

  var player = null;
  var apiState = 'none';        /* none | loading | api | error */
  var ready = false;            /* YT 플레이어 onReady 완료 */
  var running = false;          /* 사용자가 BGM 을 켜 둔 상태 */
  var paused = false;           /* 잠깐 멈춤(게임 결과 영상 등) */
  var wantPlay = false;         /* API 가 준비되기 전에 눌렀을 때 기억 */
  var miniOn = false;           /* 미니 플레이어가 떠 있는 상태 */

  var holder = null, mini = null, miniFrame = null;
  var watchTimer = null, lastGesture = false;

  var debug = (window.__bgmDebug = window.__bgmDebug || {});
  debug.videoId = CFG.ytId;

  /* ---------- 작은 도우미 ---------- */
  function fire() {
    try { window.dispatchEvent(new CustomEvent('bc-bgm-change')); } catch (e) {}
  }
  function readPref() { try { return localStorage.getItem(PREF_KEY); } catch (e) { return null; } }
  function writePref(v) { try { localStorage.setItem(PREF_KEY, v); } catch (e) {} }
  function originParam() {
    try {
      if (location.protocol === 'http:' || location.protocol === 'https:') return location.origin;
    } catch (e) {}
    return '';
  }
  function ytState() {
    try { if (player && player.getPlayerState) return player.getPlayerState(); } catch (e) {}
    return -99;
  }

  /* ---------- 플레이어 그릇(화면 밖 240×240) ---------- */
  function ensureHolder() {
    if (holder && document.body && document.body.contains(holder)) return holder;
    holder = document.createElement('div');
    holder.id = 'bgm-yt';
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = 'position:fixed;left:-400px;top:0;width:240px;height:240px;' +
      'overflow:hidden;pointer-events:none;border:0;z-index:-1;background:transparent;';
    var inner = document.createElement('div');
    inner.id = 'bgm-yt-player';
    holder.appendChild(inner);
    var host = document.body || document.documentElement;
    host.appendChild(holder);
    return holder;
  }

  /* ---------- YouTube IFrame API ---------- */
  function loadApi() {
    if (apiState === 'api' || apiState === 'loading') return;
    apiState = 'loading';
    if (window.YT && window.YT.Player) { apiState = 'api'; makePlayer(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      apiState = 'api';
      if (typeof prev === 'function') { try { prev(); } catch (e) {} }
      makePlayer();
    };
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = function () { apiState = 'error'; showMini('api'); };
    document.head.appendChild(tag);
  }

  function makePlayer() {
    if (player) return;
    ensureHolder();
    var vars = {
      autoplay: 0, controls: 0, disablekb: 1, fs: 0, loop: 0,
      playsinline: 1, modestbranding: 1, rel: 0, iv_load_policy: 3,
      enablejsapi: 1
    };
    var o = originParam();
    if (o) vars.origin = o;
    try {
      player = new window.YT.Player('bgm-yt-player', {
        width: 240, height: 240, videoId: CFG.ytId, playerVars: vars,
        events: {
          onReady: function () {
            ready = true;
            debug.ready = true;
            debug.apiLoaded = true;
            try { player.setVolume(CFG.volume); } catch (x) {}
            try { player.unMute(); } catch (x) {}
            /* 버튼을 먼저 눌렀다면 준비되는 즉시 재생 */
            if (wantPlay && running && !paused) attempt(false);
            fire();
          },
          onStateChange: function (e) {
            debug.lastState = e.data;
            if (e.data === 1 && running) {
              miniOn = false;
              hideMini();
              fire();
            }
          },
          onError: function (e) {
            debug.lastError = e && e.data;
            /* 2·5·100·101·150 — 임베드 재생 불가. 다른 곡을 틀지 않고 미니 플레이어를 연다. */
            showMini('embed:' + (e && e.data));
          }
        }
      });
    } catch (x) {
      showMini('init');
    }
  }

  /* 플레이어에 playVideo() 를 부른다 */
  function attempt(fromGesture) {
    if (!ready || !player || !running || paused) return false;
    debug.playCalls = (debug.playCalls || 0) + 1;
    debug.lastCallFromGesture = !!fromGesture;
    try {
      player.setVolume(CFG.volume);
      try { if (player.isMuted && player.isMuted()) player.unMute(); } catch (x) {}
      player.playVideo();
    } catch (e) {
      showMini('play');
      return false;
    }
    lastGesture = !!fromGesture;
    armWatch();
    fire();
    return true;
  }

  /* 재생이 실제로 시작됐는지 잠시 뒤 확인 — 클릭으로 시도했는데 막혔을 때만 미니 플레이어 */
  function armWatch() {
    if (watchTimer) clearTimeout(watchTimer);
    watchTimer = setTimeout(function () {
      watchTimer = null;
      if (!running || paused) return;
      var st = ytState();
      debug.lastState = st;
      if (st === 1 || st === 3) return;       /* 재생 중 · 버퍼링 */
      if (lastGesture) showMini('blocked');
    }, CFG.watchMs);
  }
  function stopWatch() { if (watchTimer) { clearTimeout(watchTimer); watchTimer = null; } }

  /* ---------- 미니 플레이어 ---------- */
  function ensureMini() {
    if (mini && document.body && document.body.contains(mini)) return mini;
    mini = document.createElement('div');
    mini.id = 'bgm-mini';
    mini.className = 'bgm-mini';
    mini.setAttribute('role', 'dialog');
    mini.setAttribute('aria-label', '방찬 Eternity 미니 플레이어');
    mini.innerHTML =
      '<div class="bgm-mini-top"><b>🎵 방찬 · Eternity</b>' +
      '<button type="button" class="bgm-mini-x" id="bgmMiniClose" aria-label="BGM 끄기">✕</button></div>' +
      '<div class="bgm-mini-frame" id="bgmMiniFrame"></div>' +
      '<p class="bgm-mini-note">브라우저가 배경음악 재생을 막아 이 플레이어로 열었어요. ' +
      '<b>▶</b> 를 누르면 바로 들려요. ' +
      '<a href="' + WATCH_URL + '" target="_blank" rel="noopener">유튜브에서 열기 ↗</a></p>';
    (document.body || document.documentElement).appendChild(mini);
    mini.querySelector('#bgmMiniClose').addEventListener('click', function () {
      hideMini();
      BGM.setMuted(true);
    });
    return mini;
  }
  function miniFrameEl() {
    if (!mini) return null;
    return mini.querySelector('#bgmMiniFrame');
  }
  function showMini(reason) {
    debug.miniReason = reason || 'blocked';
    if (!running) return;
    /* 숨은 플레이어가 같이 울리지 않도록 멈쳐 둔다 — 소리는 미니 플레이어 한 쪽만 */
    try { if (ready && player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    stopWatch();
    var box = ensureMini();
    box.hidden = false;
    miniOn = true;
    var fr = miniFrameEl();
    if (fr && !fr.querySelector('iframe')) {
      var src = EMBED_URL + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      var o = originParam();
      if (o) src += '&origin=' + encodeURIComponent(o);
      fr.innerHTML = '<iframe src="' + src + '" title="Bang Chan Eternity" ' +
        'allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    }
    fire();
  }
  function hideMini() {
    if (mini) {
      mini.hidden = true;
      var fr = miniFrameEl();
      if (fr) fr.innerHTML = '';       /* iframe 을 지워 소리를 끊는다 */
    }
    miniOn = false;
    fire();
  }

  /* ---------- public ---------- */
  var BGM = {
    track: '방찬 · Eternity',
    videoId: CFG.ytId,

    get mode() {
      if (miniOn) return 'mini';
      if (!ready) return apiState === 'loading' ? 'loading' : (apiState === 'error' ? 'mini' : 'idle');
      return running && !paused ? 'yt' : 'idle';
    },

    wantsAuto: function () { return readPref() !== 'off'; },

    /* 🎵 BGM 켜기 — 반드시 클릭/터치 핸들러 안에서 부른다 */
    start: function () {
      running = true;
      paused = false;
      wantPlay = true;
      writePref('on');
      if (ready) attempt(true);
      else loadApi();
      fire();
      return true;
    },

    /* 잠깐 멈춤 — 켜 둔 상태(running)는 유지한다 */
    pause: function () {
      paused = true;
      stopWatch();
      try { if (ready && player.pauseVideo) player.pauseVideo(); } catch (e) {}
      fire();
    },
    resume: function () {
      if (!running) return;
      paused = false;
      if (miniOn) return;                      /* 미니 플레이어가 알아서 재생 중 */
      if (ready) attempt(false); else loadApi();
      fire();
    },

    stop: function () {
      running = false;
      paused = false;
      wantPlay = false;
      hideMini();
      stopWatch();
      try { if (ready && player.pauseVideo) player.pauseVideo(); } catch (e) {}
      fire();
    },

    setMuted: function (m) {
      if (m) {
        running = false; paused = false; wantPlay = false;
        stopWatch(); hideMini();
        try { if (ready && player.pauseVideo) player.pauseVideo(); } catch (e) {}
        writePref('off');
      } else {
        BGM.start();
      }
      fire();
    },

    toggle: function () {
      if (BGM.isOn()) { BGM.setMuted(true); return false; }
      BGM.start();
      return true;
    },

    isOn: function () { return !!running && !paused; },

    status: function () {
      return {
        mode: BGM.mode, running: running, paused: paused, mini: miniOn,
        ready: ready, api: apiState, yt: !!player,
        playCalls: debug.playCalls || 0, state: ytState(),
        track: BGM.track, videoId: CFG.ytId
      };
    }
  };

  /* 페이지가 뜨면 플레이어를 미리 만들어 둔다 — 버튼을 누른 순간 바로 playVideo() */
  function boot() {
    ensureHolder();
    loadApi();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.IN.BGM = BGM;
})();
