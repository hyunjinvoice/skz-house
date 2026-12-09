/* ─────────────────────────────────────────────────────────────
   AUDIO · Web Audio 미니 신스 (효과음만)
   ───────────────────────────────────────────────────────────── */
(function () {
  let ctx = null;
  let muted = SM.LS.get('muted', false);

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
    const a = ac(); if (!a || muted) return;
    const t0 = a.currentTime + delay;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(a.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noise(dur = 0.09, gain = 0.16, hp = 900) {
    const a = ac(); if (!a || muted) return;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(a.destination);
    src.start();
  }

  const Audio = {
    get muted() { return muted; },
    toggle() {
      muted = !muted; SM.LS.set('muted', muted);
      if (!muted) this.tap();
      return muted;
    },
    unlock() { ac(); },
    tap() { tone(880, 0.05, 'triangle', 0.05); },
    shutter() {
      noise(0.11, 0.22, 1200);
      tone(1500, 0.06, 'square', 0.05, 0.02, 700);
      tone(420, 0.1, 'sine', 0.08, 0.03);
    },
    perfect() {
      [1046, 1318, 1568].forEach((f, i) => tone(f, 0.18, 'sine', 0.1, i * 0.07));
      tone(2093, 0.22, 'sine', 0.05, 0.22);
    },
    good() { tone(880, 0.12, 'sine', 0.09); tone(1174, 0.16, 'sine', 0.08, 0.09); },
    ok() { tone(740, 0.12, 'triangle', 0.07); },
    miss() { tone(300, 0.18, 'sawtooth', 0.06, 0, 180); },
    heart() { tone(1200, 0.07, 'sine', 0.06); tone(1600, 0.09, 'sine', 0.05, 0.05); },
    pop() { tone(520, 0.09, 'sine', 0.07, 0, 900); },
    done() {
      [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'sine', 0.09, i * 0.09));
    }
  };

  window.SM.audio = Audio;
})();
