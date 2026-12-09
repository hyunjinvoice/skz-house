/* ============================================================
   audio.js — Web Audio 레트로 신스 효과음 + 미니 BGM
   ============================================================ */
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var sfxGain = null;
  var bgmGain = null;
  var muted = false;
  var bgmPlaying = false;
  var bgmTimer = null;
  var step = 0;
  var nextNoteTime = 0;

  var broken = false;
  function ensure() {
    if (ctx) return ctx;
    if (broken) return null;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { broken = true; return null; }
    try {
      ctx = new AC();
    } catch (e) { broken = true; return null; }
    ctx.onerror = function () { broken = true; try { SFX.stopBgm(); } catch (_) {} };
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.85;
    master.connect(ctx.destination);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.5;
    sfxGain.connect(master);
    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.0;
    bgmGain.connect(master);
    return ctx;
  }

  function now() { return ctx ? ctx.currentTime : 0; }

  function tone(o) {
    if (!ensure()) return;
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
    var t0 = now() + (o.delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + (o.dur || 0.12));
    var vol = (o.vol == null ? 0.3 : o.vol);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || 0.12));
    osc.connect(g); g.connect(o.bus || sfxGain);
    osc.start(t0); osc.stop(t0 + (o.dur || 0.12) + 0.02);
  }

  function noise(o) {
    if (!ensure()) return;
    try { if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
    var t0 = now() + (o.delay || 0);
    var dur = o.dur || 0.2;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      var decay = Math.pow(1 - i / len, o.shape || 1.6);
      d[i] = (Math.random() * 2 - 1) * decay;
    }
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var f = ctx.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1200, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(60, o.to), t0 + dur);
    f.Q.value = o.q || 1.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(o.vol == null ? 0.28 : o.vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfxGain);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }

  var SFX = {
    get muted() { return muted; },

    init: function () {
      ensure();
      try { if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) {}
    },

    setMuted: function (m) {
      muted = !!m;
      if (master) master.gain.value = muted ? 0 : 0.85;
      if (muted) SFX.stopBgm();
    },
    toggleMute: function () {
      SFX.setMuted(!muted);
      return muted;
    },

    play: function (name) {
      if (muted) return;
      switch (name) {
        case 'jump':
          tone({ type: 'square', freq: 300, to: 660, dur: 0.14, vol: 0.16 });
          break;
        case 'land':
          noise({ freq: 420, to: 160, dur: 0.09, vol: 0.12, filter: 'lowpass' });
          break;
        case 'coin':
          tone({ type: 'square', freq: 1046, dur: 0.07, vol: 0.16 });
          tone({ type: 'square', freq: 1568, dur: 0.12, vol: 0.14, delay: 0.065 });
          break;
        case 'dash':
          noise({ freq: 1600, to: 240, dur: 0.22, vol: 0.18, filter: 'bandpass', q: 2 });
          tone({ type: 'sawtooth', freq: 520, to: 120, dur: 0.18, vol: 0.1 });
          break;
        case 'attack':
          tone({ type: 'square', freq: 520, to: 260, dur: 0.07, vol: 0.12 });
          noise({ freq: 2400, to: 800, dur: 0.08, vol: 0.1 });
          break;
        case 'hit':
          tone({ type: 'sawtooth', freq: 190, to: 60, dur: 0.3, vol: 0.26 });
          noise({ freq: 900, to: 120, dur: 0.26, vol: 0.2, filter: 'lowpass' });
          break;
        case 'bossHit':
          tone({ type: 'square', freq: 150, to: 80, dur: 0.12, vol: 0.2 });
          noise({ freq: 1600, to: 500, dur: 0.12, vol: 0.16 });
          break;
        case 'bossRoar':
          tone({ type: 'sawtooth', freq: 90, to: 60, dur: 0.6, vol: 0.22 });
          tone({ type: 'square', freq: 140, to: 100, dur: 0.5, vol: 0.12, delay: 0.05 });
          noise({ freq: 600, to: 200, dur: 0.6, vol: 0.14, filter: 'lowpass' });
          break;
        case 'bossDown':
          [0, 0.12, 0.24, 0.36].forEach(function (d, i) {
            tone({ type: 'sawtooth', freq: 440 / (i + 1) + 80, to: 90, dur: 0.5, vol: 0.2, delay: d });
          });
          noise({ freq: 2000, to: 120, dur: 0.9, vol: 0.26, filter: 'lowpass' });
          break;
        case 'clear':
          [523, 659, 784, 1046, 1318].forEach(function (f, i) {
            tone({ type: 'square', freq: f, dur: 0.18, vol: 0.16, delay: i * 0.1 });
          });
          tone({ type: 'triangle', freq: 1568, dur: 0.5, vol: 0.14, delay: 0.5 });
          break;
        case 'gameover':
          [392, 330, 262, 196].forEach(function (f, i) {
            tone({ type: 'sawtooth', freq: f, dur: 0.32, vol: 0.18, delay: i * 0.17 });
          });
          break;
        case 'powerup':
          [523, 659, 880, 1174].forEach(function (f, i) {
            tone({ type: 'square', freq: f, dur: 0.1, vol: 0.13, delay: i * 0.06 });
          });
          break;
        case 'select':
          tone({ type: 'square', freq: 880, to: 1180, dur: 0.07, vol: 0.12 });
          break;
        case 'qteGood':
          tone({ type: 'square', freq: 1046, dur: 0.1, vol: 0.2 });
          tone({ type: 'square', freq: 1568, dur: 0.22, vol: 0.18, delay: 0.08 });
          break;
        case 'qteMiss':
          tone({ type: 'sawtooth', freq: 220, to: 90, dur: 0.3, vol: 0.2 });
          break;
      }
    },

    /* ---------- 아주 가벼운 신스 BGM ---------- */
    startBgm: function () {
      if (muted) return;
      if (!ensure()) return;
      if (bgmPlaying) return;
      bgmPlaying = true;
      step = 0;
      nextNoteTime = now() + 0.08;
      bgmGain.gain.cancelScheduledValues(now());
      bgmGain.gain.setValueAtTime(0.0001, now());
      bgmGain.gain.exponentialRampToValueAtTime(0.5, now() + 1.2);
      bgmTimer = setInterval(schedule, 60);
      schedule();
    },

    stopBgm: function () {
      if (!bgmPlaying) return;
      bgmPlaying = false;
      if (bgmTimer) clearInterval(bgmTimer);
      bgmTimer = null;
      if (bgmGain) {
        bgmGain.gain.cancelScheduledValues(now());
        bgmGain.gain.setValueAtTime(bgmGain.gain.value, now());
        bgmGain.gain.exponentialRampToValueAtTime(0.0001, now() + 0.3);
      }
    }
  };

  var BASS = [55, 55, 82.4, 55, 73.4, 73.4, 98, 73.4];
  var ARP = [220, 329.6, 440, 329.6, 261.6, 392, 523.2, 392];

  function schedule() {
    if (!ctx || !bgmPlaying || broken) return;
    try { scheduleStep(); } catch (e) { broken = true; SFX.stopBgm(); }
  }

  function scheduleStep() {
    var spb = 60 / 128 / 2; // 8분음표
    while (nextNoteTime < now() + 0.18) {
      var s = step % 16;
      // bass
      if (s % 2 === 0) {
        tone({ type: 'triangle', freq: BASS[(step >> 1) % 8], dur: spb * 1.7, vol: 0.16, bus: bgmGain, delay: Math.max(0, nextNoteTime - now()) });
      }
      if (s % 2 === 1 && (step % 4 !== 0)) {
        tone({ type: 'square', freq: ARP[(step >> 1) % 8] * 2, dur: spb * 0.6, vol: 0.035, bus: bgmGain, delay: Math.max(0, nextNoteTime - now()) });
      }
      if (s === 0 || s === 8) {
        noise({ freq: 6000, dur: 0.03, vol: 0.06, bus: bgmGain, delay: Math.max(0, nextNoteTime - now()) });
      }
      step++;
      nextNoteTime += spb;
    }
  }

  window.SFX = SFX;
})();
