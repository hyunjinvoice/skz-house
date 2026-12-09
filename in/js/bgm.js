/* 빵집 정인 0208 — BGM
   아이엔 ‘NO RETURN’ (SKZ-PLAYER · Stray Kids 공식 채널) YouTube IFrame 재생 +
   자동재생 차단·오프라인일 때를 위한 Web Audio 자체 멜로디 폴백 + 🎵 켜기/끄기 */
window.INBGM = (function () {
  const CFG = (window.IN && window.IN.CFG) || {};
  const VIDEO_ID = (CFG.BGM && CFG.BGM.videoId) || 'masFBnN7jsA';
  const TITLE = (CFG.BGM && CFG.BGM.title) || 'NO RETURN';
  const KEY = 'in0208.bgm.v1';

  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}

  let mode = 'idle';           /* idle | loading | yt | synth | off | error */
  let player = null, apiLoading = false, apiReady = false, lastErr = null, ytState = -9;
  let watchdog = null, started = false;
  const listeners = [];

  function emit() {
    paint();
    listeners.forEach((f) => { try { f(state()); } catch (e) {} });
  }
  function state() { return { on, mode, started }; }

  /* ── 버튼(상단 배지 · 허브 칩) ───────────────────────── */
  function paint() {
    document.querySelectorAll('[data-bgm]').forEach((b) => {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-off', !on);
      if (mode === 'yt') b.classList.add('is-playing'); else b.classList.remove('is-playing');
      const txt = b.querySelector('.bgm-txt');
      if (txt) txt.textContent = on ? (b.dataset.bgmLabel || 'BGM 켜짐') : (b.dataset.bgmOff || 'BGM 꺼짐');
      const ico = b.querySelector('.bgm-ico');
      if (ico && ico.dataset.set !== '1') { ico.textContent = '🎵'; ico.dataset.set = '1'; }
    });
  }

  function mount() {
    document.querySelectorAll('[data-bgm]').forEach((b) => {
      if (b.dataset.bgmBound) return;
      b.dataset.bgmBound = '1';
      b.addEventListener('click', (e) => {
        e.preventDefault();
        const now = toggle();
        if (window.IN && IN.App && IN.App.toast) {
          IN.App.toast(now ? `BGM을 켰어요 · 아이엔 ‘${TITLE}’ 🎵` : 'BGM을 껐어요 🔇');
        }
      });
    });
    paint();
  }

  /* ── YouTube ─────────────────────────────────────────── */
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
            try { player.setVolume(46); player.unMute(); } catch (e) {}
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
    try { player.unMute(); player.setVolume(46); player.playVideo(); } catch (e) {}
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      let st = -1;
      try { st = player.getPlayerState(); } catch (e) {}
      /* 1=playing, 3=buffering → 정상. 그 외엔 자체 멜로디로 */
      if (st !== 1 && st !== 3) useSynth('blocked');
      else { mode = 'yt'; emit(); }
    }, 2600);
  }

  /* ── Web Audio 폴백 멜로디 (신스팝 · Am–F–C–G) ───────── */
  const synth = (function () {
    const ctxRef = { c: null, master: null };
    let timer = null, next = 0, step = 0, playing = false;
    const F = {
      A2: 110, C3: 130.81, D3: 146.83, E3: 164.81, F2: 87.31, F3: 174.61, G2: 98, G3: 196,
      A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392,
      A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99
    };
    /* 4마디 · 8분음표 64칸 (0 = 쉼표) — “You cannot return” 훅의 윤곽 */
    const MELODY = [
      'A4', 0, 'C5', 0, 'E5', 0, 'D5', 'C5', 'B4', 0, 'C5', 0, 'A4', 0, 0, 0,
      'A4', 0, 'C5', 0, 'F4', 0, 'E5', 'C5', 'A4', 0, 'G4', 0, 'A4', 0, 0, 0,
      'G4', 0, 'C5', 0, 'E5', 0, 'G5', 'E5', 'D5', 0, 'C5', 0, 'D5', 0, 0, 0,
      'B4', 0, 'D5', 0, 'G5', 0, 'D5', 'B4', 'D5', 0, 'E5', 0, 'D5', 0, 0, 0
    ];
    const ROOTS = ['A2', 'F2', 'C3', 'G2'];
    const STEP = 0.26;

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
      g.gain.linearRampToValueAtTime(gain, when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
      o.connect(g); g.connect(ctxRef.master);
      o.start(when); o.stop(when + dur + 0.04);
    }
    function tick() {
      const c = ctxRef.c; if (!c) return;
      while (next < c.currentTime + 0.5) {
        const i = step % 64;
        const note = MELODY[i];
        if (note) {
          tone(F[note], next, 0.34, 0.13, 'triangle');       /* 리드 */
          tone(F[note] * 2, next, 0.18, 0.026, 'sine');      /* 전화벨 같은 하이톤 */
        }
        const bar = Math.floor(i / 16);
        if (i % 16 === 0 || i % 16 === 8) tone(F[ROOTS[bar]], next, STEP * 7, 0.1, 'sine');
        if (i % 16 === 14) tone(F[ROOTS[bar]] * 2, next, 0.22, 0.05, 'sine');
        if (i % 4 === 0) tone(F.C5 * 2, next, 0.09, 0.014, 'square');  /* 하이햇 느낌 */
        next += STEP;
        step++;
      }
    }
    return {
      play() {
        const c = ensure(); if (!c) return;
        if (playing) return;
        playing = true;
        next = c.currentTime + 0.06;
        ctxRef.master.gain.cancelScheduledValues(c.currentTime);
        ctxRef.master.gain.setTargetAtTime(0.62, c.currentTime, 0.6);
        timer = setInterval(tick, 140);
        tick();
      },
      stop() {
        playing = false;
        clearInterval(timer); timer = null;
        if (ctxRef.c && ctxRef.master) ctxRef.master.gain.setTargetAtTime(0, ctxRef.c.currentTime, 0.15);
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
    if (window.IN && IN.App && IN.App.toast && !useSynth.said && reason !== 'off') {
      useSynth.said = true;
      IN.App.toast('브라우저가 자동재생을 막아 자체 멜로디로 들려드려요 🎵');
    }
  }

  /* ── 공개 ────────────────────────────────────────────── */
  function start() {
    started = true;
    if (!on) { mode = 'off'; emit(); return; }
    if (mode === 'synth') { synth.play(); emit(); return; }
    if (player && player.playVideo) { playYT(); return; }
    mode = 'loading'; emit();
    loadApi();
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

  function debug() {
    let ps = ytState;
    try { if (player && player.getPlayerState) ps = player.getPlayerState(); } catch (e) {}
    return { mode, apiReady, apiLoading, hasPlayer: !!player, ytState: ps, lastErr, on, started, synthPlaying: synth.isPlaying() };
  }

  document.addEventListener('DOMContentLoaded', () => { mount(); bindGesture(); emit(); });

  return { start, stop, toggle, isOn: () => on, onChange: (f) => listeners.push(f), state, mount, bindGesture, debug, VIDEO_ID, TITLE };
})();
