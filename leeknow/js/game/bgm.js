/* 리노의 고양이 카페 1025 — BGM
   리노 솔로곡 ‘Youth’ (SKZ-PLAYER, Stray Kids 공식 채널) YouTube IFrame 재생 +
   차단·오프라인일 때를 위한 Web Audio 자체 멜로디 폴백 + 소리 ON/OFF */
window.BGM = (function () {
  const CFG = (window.LK && LK.CFG) || {};
  const VIDEO_ID = (CFG.BGM && CFG.BGM.videoId) || 'NI2NBjZGYfM';
  const KEY = 'lk1025.bgm.v1';

  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

  let mode = 'idle';           /* idle | loading | yt | synth | off | error */
  let player = null, apiLoading = false, apiReady = false, lastErr = null, ytState = -9;
  let watchdog = null, started = false, duckLevel = 1;
  const listeners = [];

  function emit() {
    listeners.forEach((f) => { try { f(state()); } catch (e) {} });
  }
  function state() { return { on, mode, started }; }

  /* ---------- YouTube ---------- */
  function loadApi() {
    if (apiReady || apiLoading) return;
    apiLoading = true;
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      apiReady = true;
      if (typeof prev === 'function') prev();
      createPlayer();
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { apiLoading = false; useSynth('api-error'); };
    document.head.appendChild(s);
  }

  function host() {
    let el = document.getElementById('bgmHost');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bgmHost';
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:220px;height:124px;overflow:hidden;pointer-events:none;opacity:0.01';
      document.body.appendChild(el);
    }
    const inner = document.createElement('div');
    inner.id = 'bgmPlayer';
    el.innerHTML = '';
    el.appendChild(inner);
    return inner;
  }

  function createPlayer() {
    if (player) return;
    try {
      player = new window.YT.Player(host(), {
        width: '220', height: '124', videoId: VIDEO_ID,
        playerVars: {
          autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3,
          loop: 1, playlist: VIDEO_ID, playsinline: 1, rel: 0, modestbranding: 1
        },
        events: {
          onReady: () => {
            try { player.setVolume(Math.round(48 * duckLevel)); player.unMute(); } catch (e) {}
            if (on && started) playYT();
            emit();
          },
          onStateChange: (e) => {
            const st = e && e.data;
            ytState = st;
            if (st === 1) { mode = 'yt'; stopSynth(); emit(); }
            if (st === 0) { try { player.seekTo(0); player.playVideo(); } catch (er) {} }
          },
          onError: (e) => { lastErr = e && e.data; useSynth('yt-error'); }
        }
      });
    } catch (e) { useSynth('yt-throw'); }
  }

  function playYT() {
    if (!player || !player.playVideo) return;
    mode = 'loading';
    try { player.unMute(); player.setVolume(Math.round(48 * duckLevel)); player.playVideo(); } catch (e) {}
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      let st = -1;
      try { st = player.getPlayerState(); } catch (e) {}
      /* 1=playing, 3=buffering → 정상. 그 외엔 자체 멜로디로 */
      if (st !== 1 && st !== 3) useSynth('blocked');
      else { mode = 'yt'; emit(); }
    }, 2600);
  }

  /* ---------- Web Audio 폴백 멜로디 ---------- */
  const synth = (function () {
    const ctxRef = { c: null, master: null };
    let timer = null, next = 0, step = 0, playing = false, duck = 1;
    const F = { F3: 174.61, C4: 261.63, D4: 293.66, F4: 349.23, G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, F5: 698.46 };
    /* 2마디 · 8분음표 32칸 (0 = 쉼표) */
    const MELODY = [
      'A4', 'C5', 'D5', 'C5', 'A4', 'G4', 0, 'F4', 'G4', 'A4', 'C5', 0, 'D5', 'C5', 'A4', 0,
      'F4', 'G4', 'A4', 0, 'C5', 'D5', 'F5', 'D5', 'C5', 'A4', 'G4', 'A4', 'F4', 0, 0, 0
    ];
    const BASS = ['F3', 0, 0, 0, 0, 0, 0, 0, 'C4', 0, 0, 0, 0, 0, 0, 0,
                  'F3', 0, 0, 0, 0, 0, 0, 0, 'C4', 0, 0, 0, 0, 0, 0, 0];

    function ensure() {
      if (!ctxRef.c) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctxRef.c = new AC();
        ctxRef.master = ctxRef.c.createGain();
        ctxRef.master.gain.value = 0;
        ctxRef.master.connect(ctxRef.c.destination);
      }
      if (ctxRef.c.state === 'suspended') ctxRef.c.resume().catch(() => {});
      return ctxRef.c;
    }
    function tone(freq, when, dur, gain, type) {
      const c = ctxRef.c; if (!c) return;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(freq, when);
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(gain, when + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
      o.connect(g); g.connect(ctxRef.master);
      o.start(when); o.stop(when + dur + 0.04);
    }
    function tick() {
      const c = ctxRef.c; if (!c) return;
      while (next < c.currentTime + 0.4) {
        const i = step % 32;
        const note = MELODY[i];
        if (note) {
          tone(F[note], next, 0.42, 0.16, 'triangle');
          tone(F[note] * 2, next, 0.28, 0.045, 'sine');
        }
        const b = BASS[i];
        if (b) tone(F[b], next, 0.85, 0.09, 'sine');
        if (i % 8 === 0) tone(F.C5 * 2, next, 0.5, 0.022, 'sine');
        next += 0.42;
        step++;
      }
    }
    return {
      play() {
        const c = ensure(); if (!c) return;
        if (playing) return;
        playing = true;
        next = c.currentTime + 0.08;
        ctxRef.master.gain.cancelScheduledValues(c.currentTime);
        ctxRef.master.gain.setTargetAtTime(0.5 * duck, c.currentTime, 0.6);
        timer = setInterval(tick, 140);
        tick();
      },
      stop() {
        playing = false;
        clearInterval(timer); timer = null;
        if (ctxRef.c && ctxRef.master) ctxRef.master.gain.setTargetAtTime(0, ctxRef.c.currentTime, 0.15);
      },
      setDuck(v) {
        duck = v;
        if (ctxRef.c && ctxRef.master && playing) ctxRef.master.gain.setTargetAtTime(0.5 * duck, ctxRef.c.currentTime, 0.2);
      },
      isPlaying() { return playing; }
    };
  })();

  function stopSynth() { synth.stop(); }

  function useSynth(reason) {
    clearTimeout(watchdog);
    try { if (player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    mode = 'synth';
    if (on) synth.play();
    emit();
  }

  /* ---------- 공개 ---------- */
  function start() {
    started = true;
    if (!on) { mode = 'off'; emit(); return; }
    if (mode === 'synth') { synth.play(); emit(); return; }
    if (player && player.playVideo) { playYT(); return; }
    mode = 'loading'; emit();
    loadApi();
    /* API 준비 전 3초 넘으면 폴백 */
    setTimeout(() => { if (on && mode === 'loading' && !apiReady) useSynth('api-timeout'); }, 3200);
  }

  function stop() {
    clearTimeout(watchdog);
    try { if (player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    stopSynth();
    mode = 'off'; emit();
  }

  function toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    if (on) { started = true; start(); } else { stop(); }
    emit();
    return on;
  }

  function duck(v) { duckLevel = v; try { if (player && player.setVolume) player.setVolume(Math.round(48 * v)); } catch (e) {} synth.setDuck(v); }

  function bindGesture() {
    if (bindGesture.done) return;
    bindGesture.done = true;
    const go = () => {
      document.removeEventListener('pointerdown', go, true);
      document.removeEventListener('keydown', go, true);
      if (on && !started) start();
    };
    document.addEventListener('pointerdown', go, true);
    document.addEventListener('keydown', go, true);
  }

  document.addEventListener('DOMContentLoaded', () => { bindGesture(); emit(); });

  function debug() {
    let ps = ytState;
    try { if (player && player.getPlayerState) ps = player.getPlayerState(); } catch (e) {}
    return { mode, apiReady, apiLoading, hasPlayer: !!player, ytState: ps, lastErr, on, started };
  }

  return { start, stop, toggle, isOn: () => on, onChange: (f) => listeners.push(f), state, duck, bindGesture, debug, VIDEO_ID };
})();
