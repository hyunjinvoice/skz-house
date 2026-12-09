/* =========================================================
   한의 꿈속 정글 0914 — bgm.js
   한(HAN) 「Hold my hand」 | [Stray Kids : SKZ-PLAYER]
   · YouTube IFrame API 로 공식 영상(DzBB7izZnZk)을 반복 재생
   · 사용자가 누른 그 순간 playVideo() 를 호출해 자동재생 차단을 피한다
   · 유튜브가 준비되기 전에 다른 소리(신스 등)로 대체하지 않는다
   ========================================================= */
window.Bgm = (function () {
  'use strict';

  const VIDEO_ID = 'DzBB7izZnZk';
  const STORE_KEY = 'han0914.sitebgm';
  const VOL = 55;

  let want = readPref();
  let mode = 'off';              /* off | loading | playing | blocked | error */
  let player = null;
  let apiLoading = false;
  let apiCbs = [];
  let paused = false;
  let started = false;
  let watchTimer = null;
  let toldError = false;
  let explicit = false;          /* 사용자가 직접 눌러서 시작했는지 */

  function readPref() {
    try { return localStorage.getItem(STORE_KEY) !== 'off'; } catch (e) { return true; }
  }
  function writePref(v) {
    try { localStorage.setItem(STORE_KEY, v ? 'on' : 'off'); } catch (e) { /* 무시 */ }
  }
  function say(msg) {
    try {
      if (window.HD && HD.ui && HD.ui.toast) HD.ui.toast(msg, 2600);
      else if (window.IN && IN.App && IN.App.toast) IN.App.toast(msg);
    } catch (e) { /* 무시 */ }
  }

  /* ---------------- 화면 버튼 ---------------- */
  function paint() {
    const label = { off: '🔇 BGM 꺼짐', loading: '🎵 BGM 불러오는 중…', playing: '🎵 BGM 켜짐', blocked: '🎵 BGM 다시 시도', error: '🔇 BGM 연결 안 됨' }[mode];
    document.querySelectorAll('.bgm-toggle').forEach(function (b) {
      b.classList.toggle('is-on', mode === 'playing');
      b.classList.toggle('is-loading', mode === 'loading');
      b.setAttribute('aria-pressed', mode === 'playing' ? 'true' : 'false');
      b.setAttribute('aria-label', mode === 'playing' ? '배경음악 끄기 — 한 Hold my hand' : '배경음악 켜기 — 한 Hold my hand');
      b.title = mode === 'playing' ? 'BGM 끄기 · 한 「Hold my hand」' : 'BGM 켜기 · 한 「Hold my hand」';
      const t = b.querySelector('.bgm-label');
      if (t && !b.hasAttribute('data-compact')) t.textContent = want ? label : '🔇 BGM 꺼짐';
    });
    document.documentElement.classList.toggle('bgm-on', mode === 'playing');
  }

  function bindButtons() {
    document.querySelectorAll('.bgm-toggle').forEach(function (b) {
      if (b.__bgmBound) return;
      b.__bgmBound = true;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      });
    });
    paint();
  }

  /* ---------------- YouTube ---------------- */
  function host() {
    let h = document.getElementById('bgmHost');
    if (!h) {
      h = document.createElement('div');
      h.id = 'bgmHost';
      h.className = 'bgm-host';
      h.setAttribute('aria-hidden', 'true');
      h.innerHTML = '<div id="bgmFrame"></div>';
      document.body.appendChild(h);
    }
    return h;
  }

  function loadApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    apiCbs.push(cb);
    if (apiLoading) return;
    apiLoading = true;
    window.onYouTubeIframeAPIReady = function () {
      apiLoading = false;
      apiCbs.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = function () {
      apiLoading = false;
      apiCbs = [];
      fail('api');
    };
    document.head.appendChild(s);
  }

  function createPlayer() {
    host();
    try {
      player = new window.YT.Player('bgmFrame', {
        width: '200', height: '120', videoId: VIDEO_ID,
        playerVars: {
          autoplay: 1, controls: 0, disablekb: 1, fs: 0, loop: 1, playlist: VIDEO_ID,
          modestbranding: 1, playsinline: 1, rel: 0, iv_load_policy: 3
        },
        events: {
          onReady: function (ev) {
            try { ev.target.setVolume(VOL); ev.target.playVideo(); } catch (e) {}
            watch();
          },
          onStateChange: function (ev) {
            const s = ev.data;
            if (s === 1) { mode = 'playing'; clearTimeout(watchTimer); paint(); }
            if (s === 3) { if (mode !== 'playing') { mode = 'loading'; paint(); } }
            if (s === 0) { try { ev.target.seekTo(0); ev.target.playVideo(); } catch (e) {} }
            if (s === 2 && want && !document.hidden && !paused) {
              try { ev.target.playVideo(); } catch (e) {}
            }
          },
          onError: function () { fail('player'); }
        }
      });
    } catch (e) { fail('create'); }
  }

  function watch() {
    clearTimeout(watchTimer);
    watchTimer = setTimeout(function () {
      if (mode === 'playing' || !want) return;
      let st = -1;
      try { st = player && player.getPlayerState ? player.getPlayerState() : -1; } catch (e) { st = -1; }
      if (st === 1 || st === 3) { mode = 'playing'; paint(); return; }
      mode = 'blocked';
      paint();
      if (explicit && !toldError) {
        toldError = true;
        say('BGM을 아직 못 켰어요 · 🎵 버튼을 한 번 더 눌러 주세요');
      }
    }, 7000);
  }

  function fail() {
    mode = 'blocked';
    clearTimeout(watchTimer);
    paint();
    if (explicit && !toldError) {
      toldError = true;
      say('BGM을 불러오지 못했어요 · 🎵 버튼으로 다시 시도해 주세요');
    }
  }

  function start() {
    if (!want || paused) return;
    delete document.documentElement.dataset.bgmPaused;
    started = true;
    if (mode === 'playing' || mode === 'loading') return;
    mode = 'loading';
    paint();
    loadApi(function () {
      if (player) {
        try { player.playVideo(); } catch (e) {}
        watch();
        return;
      }
      createPlayer();
      watch();
    });
  }

  function stop() {
    clearTimeout(watchTimer);
    if (player) { try { player.pauseVideo(); } catch (e) {} }
    mode = 'off';
    paint();
  }

  function toggle() {
    /* 재생이 막힌 상태에서 누르면 '끄기'가 아니라 다시 시도 */
    if (want && mode === 'blocked') {
      explicit = true;
      toldError = false;
      mode = 'off';
      start();
      return;
    }
    want = !want;
    writePref(want);
    explicit = true;
    toldError = false;
    if (want) {
      paused = false;
      mode = 'off';
      start();
      say('BGM을 켰어요 · 한 「Hold my hand」 🎵');
    } else {
      stop();
      say('BGM을 껐어요');
    }
    paint();
  }

  function pause() {
    paused = true;
    document.documentElement.dataset.bgmPaused = '1';
    clearTimeout(watchTimer);
    if (player) { try { player.pauseVideo(); } catch (e) {} }
  }

  function resume() {
    if (!paused) return;
    paused = false;
    delete document.documentElement.dataset.bgmPaused;
    if (!want) return;
    if (player) { try { player.playVideo(); } catch (e) {} watch(); }
    else if (!started) start();
  }

  /* 첫 터치/클릭 안에서 시작 — 브라우저 자동재생 정책 대응 */
  function arm() {
    const fire = function () {
      document.removeEventListener('pointerdown', fire, true);
      document.removeEventListener('keydown', fire, true);
      if (want && !paused && mode === 'off') start();
    };
    document.addEventListener('pointerdown', fire, true);
    document.addEventListener('keydown', fire, true);
  }

  /* 사이트(부모 창)가 게임 화면을 열고 닫을 때 BGM 을 멈추고 다시 켠다 */
  window.addEventListener('message', function (e) {
    const d = e && e.data;
    if (!d || typeof d !== 'object') return;
    if (d.hanBgm === 'pause') pause();
    else if (d.hanBgm === 'resume') resume();
  });

  function init() {
    bindButtons();
    arm();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);

  /* 게임 화면이 열려 있는 동안에는 사이트 BGM 을 멈춘다(게임 안 BGM 과 겹치지 않게) */
  function suppress(on) {
    if (on) pause();
    else resume();
  }

  return {
    start: start, pause: pause, resume: resume, toggle: toggle, suppress: suppress,
    setOn: function (v) { if (!!v !== want) toggle(); },
    isOn: function () { return want && mode === 'playing'; },
    get mode() { return mode; }
  };
})();
