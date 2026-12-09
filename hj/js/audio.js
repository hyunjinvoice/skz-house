/* ==========================================================================
   PICK! 0320 · 효과음 (WebAudio 로 만드는 작은 아케이드 사운드)
   ========================================================================== */
(function () {
  const KEY = 'pick0320.sound';

  const PickAudio = {
    ctx: null,
    enabled: localStorage.getItem(KEY) !== 'off',

    _ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { this.ctx = new AC(); } catch (e) { return null; }
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem(KEY, this.enabled ? 'on' : 'off');
      if (this.enabled) this.blip(880, 0.06, 0.05, 'sine');
      return this.enabled;
    },

    tone(freq, dur, gain = 0.06, type = 'sine', when = 0) {
      const ctx = this._ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    },

    blip(freq = 660, dur = 0.08, gain = 0.05, type = 'triangle') { this.tone(freq, dur, gain, type); },

    click() { this.tone(520, 0.07, 0.045, 'square'); },

    move() { this.tone(240, 0.04, 0.022, 'square'); },

    drop() {
      this.tone(520, 0.12, 0.05, 'square');
      this.tone(392, 0.16, 0.04, 'square', 0.08);
    },

    grab() {
      this.tone(300, 0.1, 0.05, 'sawtooth');
      this.tone(520, 0.12, 0.05, 'triangle', 0.07);
      this.tone(760, 0.14, 0.05, 'triangle', 0.15);
    },

    miss() {
      this.tone(220, 0.2, 0.05, 'sawtooth');
      this.tone(160, 0.28, 0.05, 'sawtooth', 0.12);
    },

    win(rank) {
      const base = rank === 1 ? 1 : rank === 2 ? 0.92 : 0.84;
      const notes = rank === 0
        ? [523, 659, 784]
        : [523, 659, 784, 1047, 1319];
      notes.forEach((f, i) => this.tone(f * base, 0.28, 0.055, 'triangle', i * 0.1));
      if (rank >= 1) this.tone(1568, 0.5, 0.035, 'sine', notes.length * 0.1);
    },

    token() {
      this.tone(784, 0.1, 0.05, 'triangle');
      this.tone(1175, 0.18, 0.045, 'triangle', 0.08);
    },

    error() { this.tone(180, 0.18, 0.06, 'square'); }
  };

  window.PickAudio = PickAudio;
})();
