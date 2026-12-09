/* 아주 가벼운 Web Audio 사운드 — 외부 파일 없이 신스로만 */
(function () {
  'use strict';
  const HD = (window.HD = window.HD || {});

  let ctx = null;
  let master = null;
  let musicBus = null;
  let sfxBus = null;
  let muted = !!HD.util.store('han-dream-muted');
  let musicOn = false;
  let timer = null;
  let nextBarTime = 0;
  let bar = 0;

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    musicBus.gain.value = 0.0;
    musicBus.connect(master);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.85;
    sfxBus.connect(master);
    return ctx;
  }

  function tone(freq, t0, dur, type, gain, bus) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(bus || sfxBus);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noise(t0, dur, gain, freq, q) {
    if (!ctx) return;
    const len = Math.ceil(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq || 900;
    f.Q.value = q || 0.8;
    const g = ctx.createGain();
    g.gain.value = gain || 0.12;
    src.connect(f);
    f.connect(g);
    g.connect(sfxBus);
    src.start(t0);
  }

  const sfx = {
    tap() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone(midi(84), t, 0.16, 'triangle', 0.075);
      tone(midi(91), t + 0.01, 0.12, 'sine', 0.035);
    },
    hover() {
      if (!ensure()) return;
      tone(midi(88), ctx.currentTime, 0.09, 'sine', 0.03);
    },
    found() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      [76, 81, 84, 88].forEach((n, i) => tone(midi(n), t + i * 0.075, 0.3, 'triangle', 0.07));
      tone(midi(96), t + 0.3, 0.5, 'sine', 0.035);
    },
    pop() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone(midi(79), t, 0.12, 'sine', 0.07);
      tone(midi(86), t + 0.06, 0.16, 'sine', 0.05);
    },
    wrong() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone(midi(55), t, 0.30, 'sine', 0.09);
      tone(midi(52), t + 0.11, 0.36, 'sine', 0.075);
    },
    splash() {
      if (!ensure()) return;
      noise(ctx.currentTime, 0.5, 0.22, 700, 0.6);
      noise(ctx.currentTime + 0.07, 0.4, 0.12, 1500, 0.9);
    },
    step() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone(midi(67), t, 0.14, 'sine', 0.05);
      noise(t, 0.09, 0.04, 500, 1.2);
    },
    stone() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      noise(t, 0.22, 0.13, 380, 1.0);
      tone(midi(48), t, 0.35, 'sine', 0.06);
    },
    door() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      noise(t, 1.2, 0.1, 220, 0.7);
      [45, 52, 57, 64].forEach((n, i) => tone(midi(n), t + i * 0.12, 1.1, 'sine', 0.06));
    },
    unlock() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      tone(midi(72), t, 0.2, 'triangle', 0.07);
      tone(midi(79), t + 0.11, 0.24, 'triangle', 0.06);
      tone(midi(84), t + 0.22, 0.4, 'triangle', 0.06);
    },
    fanfare() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      const seq = [72, 76, 79, 84, 88, 91, 96];
      seq.forEach((n, i) => {
        tone(midi(n), t + i * 0.12, 0.55, 'triangle', 0.075);
        tone(midi(n - 12), t + i * 0.12, 0.4, 'sine', 0.045);
      });
      [72, 76, 79, 84].forEach((n) => tone(midi(n), t + 0.95, 2.2, 'sine', 0.05));
    },
    sparkle() {
      if (!ensure()) return;
      const t = ctx.currentTime;
      [91, 96, 100, 103].forEach((n, i) => tone(midi(n), t + i * 0.05, 0.35, 'sine', 0.035));
    },
    woosh() {
      if (!ensure()) return;
      noise(ctx.currentTime, 0.45, 0.09, 1600, 0.5);
    },
  };

  function play(name) {
    if (muted) return;
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    const f = sfx[name];
    if (f) {
      try {
        f();
      } catch (e) {}
    }
  }

  // ---- 배경음: 몽환적인 마림바 + 패드 ----
  const CHORDS = [
    [53, 57, 60, 64], // Fmaj7
    [57, 60, 64, 67], // Am7
    [50, 53, 57, 60], // Dm7
    [55, 59, 62, 65], // G7(9)
  ];
  const MEL = [72, 76, 79, 81, 84, 79, 76, 74];

  function scheduleBar(t) {
    const chord = CHORDS[bar % CHORDS.length];
    chord.forEach((n, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = midi(n);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05 / (i + 1), t + 0.6);
      g.gain.linearRampToValueAtTime(0.0001, t + 3.6);
      o.connect(g);
      g.connect(musicBus);
      o.start(t);
      o.stop(t + 3.8);
    });
    // 마림바 아르페지오
    for (let i = 0; i < 4; i++) {
      const note = MEL[(bar * 2 + i) % MEL.length];
      const tt = t + i * 0.9;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(midi(note), tt);
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.exponentialRampToValueAtTime(0.045, tt + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 1.1);
      o.connect(g);
      g.connect(musicBus);
      o.start(tt);
      o.stop(tt + 1.2);
      // 반짝임
      if (i === 2) {
        const o2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        o2.type = 'sine';
        o2.frequency.value = midi(note + 12);
        g2.gain.setValueAtTime(0.0001, tt + 0.02);
        g2.gain.exponentialRampToValueAtTime(0.018, tt + 0.04);
        g2.gain.exponentialRampToValueAtTime(0.0001, tt + 0.9);
        o2.connect(g2);
        g2.connect(musicBus);
        o2.start(tt);
        o2.stop(tt + 1);
      }
    }
    bar++;
  }

  function tick() {
    if (!ctx || !musicOn) return;
    while (nextBarTime < ctx.currentTime + 1.2) {
      scheduleBar(nextBarTime);
      nextBarTime += 3.6;
    }
  }

  function startMusic() {
    if (muted) return;
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (musicOn) return;
    musicOn = true;
    bar = 0;
    nextBarTime = ctx.currentTime + 0.2;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 2.0);
    tick();
    timer = setInterval(tick, 300);
  }

  function stopMusic() {
    musicOn = false;
    if (timer) clearInterval(timer);
    timer = null;
    if (ctx && musicBus) {
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
      musicBus.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    }
  }

  function setMuted(m) {
    muted = !!m;
    HD.util.store('han-dream-muted', muted);
    if (ensure()) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(muted ? 0 : 0.9, ctx.currentTime + 0.15);
    }
    if (muted) stopMusic();
    return muted;
  }

  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
  }

  HD.audio = {
    play,
    unlock,
    startMusic,
    stopMusic,
    setMuted,
    isMuted: () => muted,
  };
})();
