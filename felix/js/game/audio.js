/* =========================================================
   용복이의 케이크 가게 — audio.js
   Web Audio 생일축하 노래 + 효과음
   ========================================================= */
window.Sound = (function () {
  'use strict';

  let ctx = null;
  let master = null;
  let musicTimer = null;
  let playing = false;
  let muted = false;
  let started = false;

  const NOTES = {
    G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
    C4: 261.63, F4: 349.23
  };

  // [음, 박자]
  const MELODY = [
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2.5]
  ];
  const BEAT = 0.40;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (err) {
      return null;
    }
    if (!ctx) return null;
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, at, dur, vol, type) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.95);
    o.connect(g);
    g.connect(master);
    o.start(at);
    o.stop(at + dur + 0.05);
    // 배음 (뮤직박스 느낌)
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = 'sine';
    o2.frequency.value = freq * 2;
    g2.gain.setValueAtTime(0.0001, at);
    g2.gain.exponentialRampToValueAtTime(vol * 0.35, at + 0.015);
    g2.gain.exponentialRampToValueAtTime(0.0001, at + dur * 0.6);
    o2.connect(g2); g2.connect(master);
    o2.start(at); o2.stop(at + dur + 0.05);
  }

  function playMelodyOnce(startAt, transpose) {
    let t = startAt;
    const tr = transpose || 1;
    MELODY.forEach(function (n) {
      tone(NOTES[n[0]] * tr, t, n[1] * BEAT * 0.94, 0.16, 'triangle');
      t += n[1] * BEAT;
    });
    return t - startAt;
  }

  function startMusic() {
    const c = ensure();
    if (!c) return;
    unlock();
    if (playing) return;
    playing = true;
    started = true;
    const loop = function () {
      if (!playing) return;
      const dur = playMelodyOnce(ctx.currentTime + 0.15, 1);
      // 마지막 화음
      const t2 = ctx.currentTime + 0.15 + dur;
      tone(NOTES.C5 * 0.5, t2, 1.2, 0.10, 'sine');
      musicTimer = setTimeout(loop, (dur + 1.3) * 1000);
    };
    loop();
  }

  function stopMusic() {
    playing = false;
    if (musicTimer) clearTimeout(musicTimer);
    musicTimer = null;
  }

  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = m ? 0 : 0.5;
  }
  function isMuted() { return muted; }

  /* 효과음 */
  function noise(dur, filterType, freqStart, freqEnd, vol) {
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = filterType || 'bandpass';
    f.frequency.setValueAtTime(freqStart, c.currentTime);
    f.frequency.linearRampToValueAtTime(freqEnd, c.currentTime + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.2, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start();
  }

  function clap() { noise(0.12, 'bandpass', 1800, 900, 0.28); }
  function blow() { noise(0.7, 'lowpass', 1200, 220, 0.35); }
  function knife() { noise(0.25, 'highpass', 2600, 1400, 0.12); }
  function pop(f) { tone(f || 660, ctx ? ctx.currentTime : 0, 0.18, 0.18, 'sine'); }
  function sparkle() {
    if (!ctx) return;
    const base = ctx.currentTime;
    [880, 1100, 1320, 1760].forEach(function (f, i) { tone(f, base + i * 0.06, 0.3, 0.09, 'sine'); });
  }

  return {
    unlock, startMusic, stopMusic, setMuted, isMuted, clap, blow, knife, pop, sparkle,
    get started() { return started; }
  };
})();
