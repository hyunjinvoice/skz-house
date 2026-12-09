/* Web Audio 효과음 — 야옹, 찌, 맑은 벨, 버튼 */
window.SFX = (function () {
  let ctx = null;
  let enabled = true;
  try { enabled = localStorage.getItem('lk1025.sound') !== 'off'; } catch (e) {}

  function ensure() {
    if (navigator.webdriver) return null; // 자동화 환경에는 오디오 장치가 없어 조용히 넘어갑니다
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gain, glideTo, delay) {
    const c = ensure();
    if (!c || !enabled) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, glideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain == null ? 0.12 : gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function noise(dur, gain, hp) {
    const c = ensure();
    if (!c || !enabled) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp || 900;
    const g = c.createGain();
    g.gain.value = gain == null ? 0.08 : gain;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }

  const api = {
    get enabled() { return enabled; },
    unlock() { ensure(); },
    toggle() {
      enabled = !enabled;
      try { localStorage.setItem('lk1025.sound', enabled ? 'on' : 'off'); } catch (e) {}
      if (enabled) api.click();
      return enabled;
    },
    set(v) {
      enabled = !!v;
      try { localStorage.setItem('lk1025.sound', enabled ? 'on' : 'off'); } catch (e) {}
      return enabled;
    },
    click() { tone(620, 0.07, 'triangle', 0.07, 760); },
    tick() { tone(880, 0.05, 'sine', 0.04); },
    meow() {
      const c = ensure(); if (!c || !enabled) return;
      tone(680, 0.13, 'sawtooth', 0.05, 1120);
      tone(1120, 0.22, 'sawtooth', 0.045, 520, 0.12);
      tone(720, 0.12, 'sine', 0.05, 380, 0.3);
    },
    purr() {
      const c = ensure(); if (!c || !enabled) return;
      for (let i = 0; i < 5; i++) tone(120 + (i % 2) * 8, 0.09, 'triangle', 0.03, null, i * 0.08);
    },
    bell() {
      tone(1318, 0.5, 'sine', 0.09);
      tone(1975, 0.45, 'sine', 0.05, null, 0.02);
      tone(2637, 0.35, 'sine', 0.03, null, 0.05);
    },
    sparkle() {
      [880, 1108, 1318, 1760].forEach((f, i) => tone(f, 0.18, 'sine', 0.05, null, i * 0.055));
    },
    bobber() { tone(520, 0.09, 'sine', 0.07, 260); noise(0.08, 0.03, 1400); },
    splash() { noise(0.22, 0.09, 700); tone(320, 0.14, 'sine', 0.04, 160); },
    wrong() { tone(220, 0.18, 'sawtooth', 0.05, 150); tone(160, 0.22, 'triangle', 0.04, 110, 0.08); },
    sigh() { tone(340, 0.3, 'sine', 0.05, 210); },
    start() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, null, i * 0.08)); }
  };
  return api;
})();
