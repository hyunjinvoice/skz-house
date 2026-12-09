/* ─────────────────────────────────────────────────────────────
   BGM · 승민 '그날 (SONG by VER.)'
   YouTube IFrame(숨김) + 자동재생이 막히면 Web Audio 폴백
   ───────────────────────────────────────────────────────────── */
(function () {
  const VIDEO_ID = 'MCLX7anEh5s';
  const KEY = 'seungmin0922.bgm';

  const S = {
    on: true,
    mode: null,          // 'yt' | 'synth'
    player: null,
    ytLoading: false,
    ytFailed: false,
    ctx: null,
    master: null,
    timer: null,
    bar: 0,
    toast: function () {},
    armed: false,
    embedded: false,
    host: false
  };

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  /* ── UI ─────────────────────────────────────────────── */
  function paint() {
    document.querySelectorAll('[data-bgm]').forEach((b) => {
      b.classList.toggle('is-on', S.on);
      b.setAttribute('aria-pressed', S.on ? 'true' : 'false');
      const icon = b.querySelector('[data-bgm-icon]');
      if (icon) icon.textContent = S.on ? '🎵' : '🔇';
    });
    broadcast();
  }

  function broadcast() {
    if (!S.host) return;
    document.querySelectorAll('iframe').forEach((f) => {
      try { f.contentWindow.postMessage({ skzBgm: 'state', on: S.on }, '*'); } catch (e) {}
    });
  }

  function bindButtons() {
    document.querySelectorAll('[data-bgm]').forEach((b) => {
      if (b._bgmBound) return;
      b._bgmBound = true;
      b.addEventListener('click', (e) => { e.preventDefault(); toggle(); });
    });
    paint();
  }

  /* ── Web Audio 폴백 (직접 만든 잔잔한 루프) ────────────── */
  const BARS = [
    [57, 64, 69, 73, 69, 64],   // A
    [56, 64, 68, 71, 68, 64],   // E/G#
    [54, 61, 66, 69, 66, 61],   // F#m
    [50, 62, 66, 69, 66, 62]    // D
  ];

  function startSynth() {
    if (!S.on || S.mode === 'synth') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!S.ctx) S.ctx = new AC();
      if (S.ctx.state === 'suspended') S.ctx.resume();
    } catch (e) { return; }
    S.mode = 'synth';
    const ctx = S.ctx;
    if (!S.master) {
      S.master = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      S.master.gain.value = 0;
      S.master.connect(lp).connect(ctx.destination);
    }
    const now = ctx.currentTime;
    S.master.gain.cancelScheduledValues(now);
    S.master.gain.setValueAtTime(Math.max(0.0001, S.master.gain.value), now);
    S.master.gain.linearRampToValueAtTime(0.14, now + 1.4);
    const beat = 0.42;
    const playBar = () => {
      if (S.mode !== 'synth') return;
      const t0 = S.ctx.currentTime + 0.06;
      const chord = BARS[S.bar % BARS.length];
      S.bar += 1;
      // 낮은 패드는 두 마디에 한 번
      if (S.bar % 2 === 1) pad(midi(chord[0] - 12), t0, beat * 6.4, 0.5);
      chord.forEach((n, i) => {
        note(midi(n + 12), t0 + i * beat, beat * 1.9, i === 0 ? 0.9 : 0.62);
      });
      // 한 마디 마지막에 살짝 쉬는 멜로디
      note(midi(chord[chord.length - 1] + 12), t0 + beat * 5.4, beat * 1.2, 0.4);
    };
    playBar();
    clearInterval(S.timer);
    S.timer = setInterval(playBar, beat * 6 * 1000);
  }

  function note(freq, t, dur, vol) {
    const ctx = S.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, 0.075 * vol), t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(S.master);
    o.start(t);
    o.stop(t + dur + 0.06);
  }

  function pad(freq, t, dur, vol) {
    const ctx = S.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05 * vol, t + 0.5);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(S.master);
    o.start(t);
    o.stop(t + dur + 0.1);
  }

  function stopSynth() {
    if (S.mode !== 'synth') return;
    clearInterval(S.timer);
    S.timer = null;
    S.mode = null;
    if (S.master && S.ctx) {
      const now = S.ctx.currentTime;
      S.master.gain.cancelScheduledValues(now);
      S.master.gain.setValueAtTime(Math.max(0.0001, S.master.gain.value), now);
      S.master.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    }
  }

  /* ── YouTube IFrame ─────────────────────────────────── */
  function loadYT() {
    return new Promise((resolve, reject) => {
      if (window.YT && window.YT.Player) return resolve();
      if (S.ytLoading) { S._waiters.push({ resolve, reject }); return; }
      S.ytLoading = true;
      S._waiters = [{ resolve, reject }];
      const done = (fn) => {
        const list = S._waiters || [];
        S._waiters = [];
        list.forEach((w) => fn(w));
      };
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        try { if (typeof prev === 'function') prev(); } catch (e) {}
        done((w) => w.resolve());
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => done((w) => w.reject(new Error('yt-script')));
      document.head.appendChild(s);
      setTimeout(() => {
        if (window.YT && window.YT.Player) done((w) => w.resolve());
        else done((w) => w.reject(new Error('yt-timeout')));
      }, 4200);
    });
  }

  function createPlayer() {
    if (S.player) return;
    let wrap = document.getElementById('bgmYtWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'bgmYtWrap';
      wrap.className = 'bgm-yt';
      wrap.setAttribute('aria-hidden', 'true');
      const host = document.createElement('div');
      host.id = 'bgmYtHost';
      wrap.appendChild(host);
      document.body.appendChild(wrap);
    }
    try {
      S.player = new window.YT.Player('bgmYtHost', {
        width: 240,
        height: 140,
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 0, controls: 0, disablekb: 1, fs: 0, loop: 1,
          playlist: VIDEO_ID, playsinline: 1, rel: 0, modestbranding: 1
        },
        events: {
          onReady: () => { if (S.armed) tryPlay(); },
          onStateChange: (e) => { if (e.data === 1) S.mode = 'yt'; },
          onError: () => {
            S.ytFailed = true;
            try { S.player.destroy(); } catch (e) {}
            S.player = null;
            startSynth();
          }
        }
      });
    } catch (e) {
      S.ytFailed = true;
      startSynth();
    }
  }

  function tryPlay() {
    if (!S.on || !S.player || typeof S.player.playVideo !== 'function') return;
    try {
      S.player.setVolume(48);
      S.player.unMute();
      S.player.playVideo();
    } catch (e) {}
    setTimeout(() => {
      if (!S.on) return;
      let st = -1;
      try { st = S.player ? S.player.getPlayerState() : -1; } catch (e) {}
      // 1: 재생 중, 3: 버퍼링 — 그 외(자동재생 차단·오류)면 폴백
      if (st !== 1 && st !== 3) startSynth();
    }, 1700);
  }

  function primeAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!S.ctx) S.ctx = new AC();
      if (S.ctx.state === 'suspended') S.ctx.resume();
    } catch (e) {}
  }

  function start() {
    if (!S.on) return;
    primeAudio();
    if (S.mode === 'synth') return;
    if (S.player) { tryPlay(); return; }
    if (S.ytFailed) { startSynth(); return; }
    loadYT().then(() => createPlayer()).catch(() => { S.ytFailed = true; startSynth(); });
  }

  function stop() {
    if (S.player && typeof S.player.pauseVideo === 'function') {
      try { S.player.pauseVideo(); } catch (e) {}
    }
    stopSynth();
    S.mode = null;
  }

  /* ── 토글 ───────────────────────────────────────────── */
  function toggle() {
    S.on = !S.on;
    S.armed = true;
    primeAudio();
    try { localStorage.setItem(KEY, S.on ? '1' : '0'); } catch (e) {}
    if (S.embedded) {
      try { window.parent.postMessage({ skzBgm: 'toggle' }, '*'); } catch (e) {}
    } else if (S.on) {
      start();
      S.toast("🎵 승민 '그날' BGM을 켰어요");
    } else {
      stop();
      S.toast('BGM을 껐어요');
    }
    paint();
  }

  /* ── 초기화 ─────────────────────────────────────────── */
  function init(opts) {
    opts = opts || {};
    S.toast = opts.toast || function () {};
    S.host = !!opts.host;
    S.embedded = window.self !== window.top;
    try {
      const saved = localStorage.getItem(KEY);
      S.on = saved === null ? true : saved !== '0';
    } catch (e) { S.on = true; }

    if (S.embedded) {
      window.addEventListener('message', (e) => {
        const d = e.data || {};
        if (d.skzBgm === 'state') {
          S.on = !!d.on;
          paint();
        }
      });
      try { window.parent.postMessage({ skzBgm: 'hello' }, '*'); } catch (e) {}
    } else {
      // 플레이어를 미리 만들어 두고, 첫 제스처 안에서 바로 재생 시도
      if (S.on) loadYT().then(() => createPlayer()).catch(() => { S.ytFailed = true; });
      const kick = () => { S.armed = true; primeAudio(); if (S.on) start(); };
      document.addEventListener('pointerdown', kick, { once: true, capture: true });
      document.addEventListener('keydown', kick, { once: true, capture: true });
    }

    if (S.host) {
      window.addEventListener('message', (e) => {
        const d = e.data || {};
        if (d.skzBgm === 'hello') broadcast();
        else if (d.skzBgm === 'toggle') toggle();
      });
    }

    bindButtons();
  }

  window.SKBGM = {
    init,
    toggle,
    start,
    stop,
    paint,
    isOn: () => S.on,
    mode: () => S.mode,
    refresh: bindButtons
  };
})();
