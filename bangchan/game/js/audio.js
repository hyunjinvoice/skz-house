/* =========================================================
   CHAN'S BACKSTAGE MISSION · audio.js
   게임 효과음(SFX) 전용.
   배경음악은 사이트의 방찬 “Eternity”(YouTube b4zq-KJLUf0) 한 곡뿐이며,
   게임은 어떤 신스 멜로디도 스스로 만들지 않는다.
   ========================================================= */
window.Sound = (function () {
  'use strict';

  let ctx = null, master = null, sfxGain = null;
  let muted = false;
  let started = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.5; sfxGain.connect(master);
    return ctx;
  }

  function resume() {
    const c = ensure();
    if (!c) return null;
    if (c.state === 'suspended') c.resume().catch(() => {});
    return c;
  }

  function tone(opts) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (opts.delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(opts.freq, t0);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + (opts.dur || 0.2));
    const vol = opts.vol == null ? 0.3 : opts.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (opts.dur || 0.2));
    o.connect(g); g.connect(opts.bus || sfxGain);
    o.start(t0); o.stop(t0 + (opts.dur || 0.2) + 0.03);
  }

  function noise(opts) {
    const c = ensure();
    if (!c) return;
    const dur = opts.dur || 0.25;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = opts.filter || 'bandpass';
    f.frequency.value = opts.freq || 1200; f.Q.value = opts.q || 0.9;
    const g = c.createGain(); g.gain.value = opts.vol == null ? 0.25 : opts.vol;
    src.connect(f); f.connect(g); g.connect(opts.bus || sfxGain);
    src.start();
  }

  const SFX = {
    click() { tone({ freq: 620, to: 700, dur: 0.07, vol: 0.14, type: 'triangle' }); },
    door() {
      noise({ freq: 420, q: 1.2, dur: 0.30, vol: 0.2 });
      tone({ freq: 180, to: 120, dur: 0.28, vol: 0.16, type: 'sine' });
    },
    open() {
      noise({ freq: 900, q: 0.7, dur: 0.22, vol: 0.18 });
      tone({ freq: 300, to: 520, dur: 0.16, vol: 0.1, type: 'triangle' });
    },
    collect() {
      [880, 1174, 1568].forEach((f, i) => tone({ freq: f, dur: 0.22, vol: 0.16, type: 'triangle', delay: i * 0.06 }));
      tone({ freq: 2093, dur: 0.3, vol: 0.06, type: 'sine', delay: 0.2 });
    },
    error() {
      tone({ freq: 220, to: 110, dur: 0.28, vol: 0.22, type: 'sawtooth' });
      noise({ freq: 260, q: 0.8, dur: 0.18, vol: 0.12 });
    },
    place() {
      noise({ freq: 300, q: 0.9, dur: 0.12, vol: 0.2 });
      tone({ freq: 160, to: 90, dur: 0.18, vol: 0.2, type: 'sine' });
      tone({ freq: 523, dur: 0.2, vol: 0.1, type: 'triangle', delay: 0.04 });
    },
    unlock() {
      [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, dur: 0.4, vol: 0.13, type: 'triangle', delay: i * 0.09 }));
    },
    bonus() {
      [784, 988, 1319].forEach((f, i) => tone({ freq: f, dur: 0.3, vol: 0.12, type: 'sine', delay: i * 0.07 }));
    },
    tick() { tone({ freq: 1200, dur: 0.05, vol: 0.07, type: 'square' }); },
    count() {
      tone({ freq: 880, dur: 0.16, vol: 0.2, type: 'triangle' });
      tone({ freq: 1320, dur: 0.12, vol: 0.08, type: 'sine', delay: 0.02 });
    },
    curtain() {
      noise({ freq: 500, q: 0.5, dur: 1.1, vol: 0.16, filter: 'lowpass' });
      [196, 262, 330, 392].forEach((f, i) => tone({ freq: f, dur: 1.4, vol: 0.1, type: 'sine', delay: i * 0.06 }));
    },
    fanfare() {
      const notes = [523, 659, 784, 1046, 1319];
      notes.forEach((f, i) => tone({ freq: f, dur: 0.7, vol: 0.12, type: 'triangle', delay: i * 0.1 }));
      tone({ freq: 261, dur: 1.4, vol: 0.1, type: 'sine', delay: 0.4 });
    },
    timeup() {
      [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, dur: 0.5, vol: 0.14, type: 'triangle', delay: i * 0.14 }));
    }
  };

  /* 배경음악 API — 예전 호출부가 남아 있어도 아무 곡도 만들지 않는다(빈 동작) */
  function startMusic() { resume(); }   /* 효과음 컨텍스트만 깨운다 */
  function stopMusic() {}
  function setMusicVol() {}
  function duckMusic() {}
  function unduckMusic() {}

  return {
    resume,
    sfx(name) {
      if (muted) return;
      const c = resume(); if (!c) return;
      const fn = SFX[name];
      if (fn) { try { fn(); } catch (e) {} }
    },
    startMusic,          /* 게임 자체 BGM 없음 — 사이트의 방찬 Eternity(YouTube)가 담당 */
    stopMusic, setMusicVol, duckMusic, unduckMusic,
    hasMusicEngine() { return false; },
    toggleMute() {
      muted = !muted;
      const c = ensure();
      if (c && master) master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, c.currentTime + 0.2);
      return muted;
    },
    isMuted() { return muted; },
    unlock() { started = true; resume(); },
    isStarted() { return started; }
  };
})();
