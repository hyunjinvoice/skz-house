/* =========================================================
   용복이의 케이크 가게 0915 — bgm.js
   필릭스 "Slow It Down" 배경음악
   · YouTube IFrame API 로 공식 영상 재생 (루프)
   · 자동재생이 막히거나 영상을 못 불러오면 Web Audio 폴백 멜로디
   · 🎵 BGM 토글 버튼 (여러 개 동기화) · 설정은 localStorage 에 기억
   ========================================================= */
window.Bgm = (function () {
  'use strict';

  const VIDEO_ID = 'YWsczzufh6Q';          /* 필릭스 "Slow It Down" | SKZ-PLAYER */
  const STORE_KEY = 'felix0915.bgm';
  const VOL = 58;

  let want = readPref();
  let mode = 'off';                        /* off | yt | synth */
  let player = null, apiLoading = false, apiCbs = [];
  let checkTimer = null, retryTimer = null;
  let paused = false, started = false;
  const listeners = [];

  /* ---------------- 설정 저장 ---------------- */
  function readPref() {
    try { return localStorage.getItem(STORE_KEY) !== 'off'; } catch (e) { return true; }
  }
  function writePref(v) {
    try { localStorage.setItem(STORE_KEY, v ? 'on' : 'off'); } catch (e) { /* 무시 */ }
  }

  /* ---------------- 화면 버튼 ---------------- */
  function paint() {
    const on = want && !paused;
    document.querySelectorAll('.bgm-toggle').forEach(function (b) {
      b.classList.toggle('is-on', want);
      b.setAttribute('aria-pressed', want ? 'true' : 'false');
      const label = b.getAttribute('data-label') || '🎵 BGM';
      b.textContent = want ? '🎵 ' + label + ' 켜짐' : '🔇 ' + label + ' 꺼짐';
      b.title = want ? '배경음악 끄기 (필릭스 · Slow It Down)' : '배경음악 켜기 (필릭스 · Slow It Down)';
    });
    document.documentElement.classList.toggle('bgm-on', !!(want && !paused));
    listeners.forEach(function (fn) { try { fn(want, mode); } catch (e) {} });
    void on;
  }

  function bindButtons() {
    document.querySelectorAll('.bgm-toggle').forEach(function (b) {
      if (b.__bgmBound) return;
      b.__bgmBound = true;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        toggle();
      });
    });
    paint();
  }

  /* ---------------- YouTube IFrame ---------------- */
  function hostEl() {
    let host = document.getElementById('bgmHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'bgmHost';
      host.className = 'bgm-host';
      host.setAttribute('aria-hidden', 'true');
      host.innerHTML = '<div id="bgmFrame"></div>';
      document.body.appendChild(host);
    }
    return host;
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
    s.onerror = function () { apiLoading = false; apiCbs = []; useSynth('api-error'); };
    document.head.appendChild(s);
    /* API 스크립트가 막힌 경우(광고 차단·오프라인)도 폴백 */
    setTimeout(function () {
      if (!window.YT || !window.YT.Player) { apiLoading = false; apiCbs = []; useSynth('api-timeout'); }
    }, 5000);
  }

  function startYt() {
    if (mode === 'yt' || paused) return;
    hostEl();
    loadApi(function () {
      if (player) {
        try { player.playVideo(); } catch (e) {}
        checkYtSoon();
        return;
      }
      try {
        player = new window.YT.Player('bgmFrame', {
          width: '3', height: '3', videoId: VIDEO_ID,
          playerVars: {
            autoplay: 1, controls: 0, disablekb: 1, fs: 0, loop: 1, playlist: VIDEO_ID,
            modestbranding: 1, playsinline: 1, rel: 0, iv_load_policy: 3
          },
          events: {
            onReady: function (ev) {
              try { ev.target.setVolume(VOL); ev.target.playVideo(); } catch (e) {}
              checkYtSoon();
            },
            onStateChange: function (ev) {
              const s = ev.data;
              if (s === 1 || s === 3) {
                if (mode !== 'yt') { mode = 'yt'; stopSynth(); paint(); }
                if (s === 1) clearTimeout(retryTimer);
              }
              if (s === 0) { try { ev.target.seekTo(0); ev.target.playVideo(); } catch (e) {} }
            },
            onError: function () { useSynth('yt-error'); }
          }
        });
      } catch (e) { useSynth('yt-fail'); }
    });
    checkYtSoon();
  }

  function checkYtSoon() {
    clearTimeout(checkTimer);
    checkTimer = setTimeout(function () {
      if (paused || !want || mode === 'synth' || mode === 'yt') return;
      let st = -1;
      try { st = player && player.getPlayerState ? player.getPlayerState() : -1; } catch (e) { st = -1; }
      if (st === 1 || st === 3) { mode = 'yt'; stopSynth(); paint(); return; }
      useSynth('autoplay-blocked');
    }, 2400);
  }

  /* ---------------- Web Audio 폴백 (직접 만든 잔잔한 루프) ---------------- */
  const SYNTH_CHORDS = [
    [57, 60, 64, 67],   /* Am7  */
    [53, 57, 60, 64],   /* Fmaj7 */
    [48, 55, 59, 64],   /* Cmaj7 */
    [55, 59, 62, 67]    /* G    */
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  const BEAT = 60 / 70;               /* 70 BPM */

  let ac = null, master = null, schedTimer = null, nextBar = 0, barIdx = 0;
  let synthOn = false;

  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function ensureAudio() {
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ac = new AC(); } catch (e) { return null; }
    master = ac.createGain();
    master.gain.value = 0.0001;
    master.connect(ac.destination);
    return ac;
  }

  function pluck(freq, at, dur, vol, type) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(master);
    o.start(at); o.stop(at + dur + 0.03);
    /* 기타 배음 — 살짝 겹쳐 아날로그 느낌 */
    const o2 = ac.createOscillator(), g2 = ac.createGain();
    o2.type = 'sine';
    o2.frequency.value = freq * 2;
    g2.gain.setValueAtTime(0.0001, at);
    g2.gain.exponentialRampToValueAtTime(vol * 0.22, at + 0.03);
    g2.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.7);
    o2.connect(g2); g2.connect(master);
    o2.start(at); o2.stop(at + dur);
  }

  function softHit(at, vol, freq, dur) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq || 70, at);
    o.frequency.exponentialRampToValueAtTime(38, at + (dur || 0.18));
    g.gain.setValueAtTime(vol || 0.12, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + (dur || 0.18));
    o.connect(g); g.connect(master);
    o.start(at); o.stop(at + (dur || 0.18) + 0.02);
  }

  function hat(at, vol) {
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * 0.05);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5200;
    const g = ac.createGain(); g.gain.value = vol || 0.035;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(at);
  }

  function scheduleBar() {
    if (!ac || !synthOn) return;
    const horizon = ac.currentTime + 1.4;
    while (nextBar < horizon) {
      const chord = SYNTH_CHORDS[barIdx % SYNTH_CHORDS.length];
      const t0 = nextBar;
      /* 베이스 + 아르페지오 */
      pluck(midi(chord[0] - 12), t0, BEAT * 1.6, 0.07, 'sine');
      for (let i = 0; i < 8; i++) {
        const n = chord[ARP[i]];
        const t = t0 + i * BEAT * 0.5;
        pluck(midi(n), t, BEAT * 0.9, i % 4 === 0 ? 0.085 : 0.06, 'triangle');
      }
      /* 잔잔한 박자 */
      softHit(t0, 0.10, 72, 0.2);
      softHit(t0 + BEAT * 2, 0.07, 64, 0.18);
      for (let i = 0; i < 8; i++) if (i % 2 === 1) hat(t0 + i * BEAT * 0.5, 0.022);
      nextBar += BEAT * 4;
      barIdx++;
    }
  }

  function startSynth() {
    if (synthOn || paused) return;
    const c = ensureAudio();
    if (!c) return;
    synthOn = true;
    if (mode !== 'synth') { mode = 'synth'; paint(); }
    master.gain.cancelScheduledValues(c.currentTime);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), c.currentTime);
    master.gain.exponentialRampToValueAtTime(0.20, c.currentTime + 1.6);
    nextBar = c.currentTime + 0.25;
    barIdx = 0;
    scheduleBar();
    if (schedTimer) clearInterval(schedTimer);
    schedTimer = setInterval(scheduleBar, 300);
  }

  function stopSynth() {
    synthOn = false;
    if (schedTimer) { clearInterval(schedTimer); schedTimer = null; }
    if (ac && master) {
      try {
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.2);
      } catch (e) {}
    }
  }

  function useSynth(reason) {
    if (paused || !want) return;
    if (mode === 'synth') { startSynth(); return; }
    clearTimeout(checkTimer);
    mode = 'synth';
    startSynth();
    paint();
    void reason;
  }

  /* ---------------- 켜기 / 끄기 ---------------- */
  function start() {
    if (!want || paused) return;
    started = true;
    /* 사용자 제스처 안에서 오디오를 한 번 깨워 둔다 (iOS·자동재생 차단 대비) */
    try {
      const c = ensureAudio();
      if (c && c.state === 'suspended') c.resume();
    } catch (e) { /* 무시 */ }
    startYt();
  }

  function stopAll() {
    clearTimeout(checkTimer);
    clearTimeout(retryTimer);
    if (player) { try { player.pauseVideo(); } catch (e) {} }
    stopSynth();
    mode = 'off';
    paint();
  }

  function toggle() {
    setOn(!want, true);
  }

  function setOn(v, fromUser) {
    want = !!v;
    writePref(want);
    if (want) {
      paused = false;
      mode = 'off';
      start();
    } else {
      stopAll();
    }
    paint();
    if (fromUser && IN.App) {
      IN.App.toast(want ? 'BGM을 켰어요 · 필릭스 “Slow It Down” 🎵' : 'BGM을 껐어요');
    }
  }

  function pause() {
    paused = true;
    if (player) { try { player.pauseVideo(); } catch (e) {} }
    stopSynth();
    if (mode === 'yt') mode = 'yt';
    paint();
  }

  function resume() {
    if (!paused) return;
    paused = false;
    if (!want) { paint(); return; }
    if (mode === 'yt' && player) { try { player.playVideo(); } catch (e) {} }
    else if (mode === 'synth') startSynth();
    else if (!started) start();
    paint();
  }

  /* 첫 터치/클릭에서 시작 (브라우저 자동재생 정책) */
  function arm() {
    const fire = function () {
      document.removeEventListener('pointerdown', fire, true);
      document.removeEventListener('keydown', fire, true);
      if (want && !paused && mode === 'off') start();
    };
    document.addEventListener('pointerdown', fire, true);
    document.addEventListener('keydown', fire, true);
  }

  function init() {
    bindButtons();
    arm();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else setTimeout(init, 0);

  return {
    toggle: toggle, setOn: setOn, start: start, pause: pause, resume: resume,
    isOn: function () { return !!want; },
    get mode() { return mode; },
    onChange: function (fn) { listeners.push(fn); }
  };
})();
