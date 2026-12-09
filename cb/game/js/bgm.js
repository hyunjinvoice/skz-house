/* ============================================================
   bgm.js — 창빈 ‘ULTRA’ BGM
   ────────────────────────────────────────────────────────────
   원칙: 라운드 전환 · 사망/리스폰 · 클리어/게임오버 화면에서도
        BGM(울트라)을 멈추거나 초기화하지 않는다.
        사용자가 🔊(M)로 음소거하거나 일시정지(❚❚)할 때만 멈춘다.

   ① YouTube(공식 SKZ-PLAYER ‘ULTRA’)를 우선 재생한다.
      붙는 동안에도 무음이 없도록 Web Audio 파워 신스가 바로 깔린다.
   ② 신스가 깔린 상태에서 유튜브 재생이 확인되면 신스를 0.35초 페이드아웃.
   ③ 어떤 이유로 소리가 비면(탭 전환·버퍼링·차단) 워치독이 0.7초 안에
      감지해 유튜브를 재개하고, 그래도 안 되면 신스를 이어 붙인다.
   ============================================================ */
(function () {
  'use strict';

  var CFG = {
    ytId: 't4YJEekL1f8',   /* Changbin "ULTRA" | [Stray Kids : SKZ-PLAYER] */
    startAt: 8,
    volume: 48,            /* 0~100 */
    tryYouTube: true,
    ytWaitMs: 3200,
    watchMs: 500,          /* 워치독 주기 */
    graceMs: 1200          /* 시작·전환 직후엔 이만큼은 기다려 준다 */
  };

  var muted = false;
  var paused = false;
  var running = false;
  var mode = 'none';       /* none | yt | synth */
  var ytState = -1;
  var yt = null, ytTimer = null, ytHolder = null, ytInner = null;
  var apiLoading = false, apiLoaded = false, ytTried = false;
  var actx = null, master = null, musicGain = null;
  var timer = null, nextT = 0, step = 0, synthLive = false;
  var wantSince = 0;       /* 이 시각부터 소리가 나야 한다 */
  var gaps = 0, heals = 0, adoptions = 0, resumeCount = 0;

  /* ---------- Web Audio ---------- */
  function audio() {
    if (actx) return actx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { actx = new AC(); } catch (e) { actx = null; }
    if (actx) {
      master = actx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(actx.destination);
      musicGain = actx.createGain();
      musicGain.gain.value = 0.0001;
      musicGain.connect(master);
    }
    return actx;
  }
  function resumeCtx() {
    if (!actx) return;
    try {
      if (actx.state === 'suspended' && actx.resume) actx.resume();
    } catch (e) {}
  }
  function now() { return actx ? actx.currentTime : 0; }
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function osc(type, freq, t0, dur, vol, dest, glideTo) {
    if (!actx) return;
    var o = actx.createOscillator();
    var g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, glideTo), t0 + dur * 0.8);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || musicGain);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noiseHit(t0, dur, vol, hp, dest) {
    if (!actx) return;
    var len = Math.max(1, Math.floor(actx.sampleRate * dur));
    var buf = actx.createBuffer(1, len, actx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    var src = actx.createBufferSource(); src.buffer = buf;
    var f = actx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = hp || 6000;
    var g = actx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(dest || musicGain);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }
  function kick(t0) {
    if (!actx) return;
    var o = actx.createOscillator();
    var g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t0);
    o.frequency.exponentialRampToValueAtTime(46, t0 + 0.14);
    g.gain.setValueAtTime(0.5, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
    o.connect(g); g.connect(musicGain);
    o.start(t0); o.stop(t0 + 0.19);
  }

  /* 16분음표 한 칸씩 예약한다 */
  var BASS = [40, 40, 43, 40, 45, 45, 47, 43, 40, 40, 43, 40, 45, 47, 45, 43];
  var LEAD = [76, 0, 74, 76, 71, 0, 69, 71, 74, 0, 76, 74, 71, 69, 67, 71];
  var STAB = [52, 55, 59];
  var BPM = 134;

  function schedule() {
    if (!actx || !synthLive || paused || muted) return;
    var spb = 60 / BPM / 4;                       /* 16분 */
    if (nextT < now() - 0.35) nextT = now() + 0.05;  /* 탭 스로틀 등으로 밀렸으면 몰아치지 않게 */
    while (nextT < now() + 0.2) {
      var s = step % 16;
      var t0 = nextT;
      /* 드럼 */
      if (s % 8 === 0 || s === 6) kick(t0);
      if (s === 4 || s === 12) noiseHit(t0, 0.13, 0.22, 1800);
      if (s % 2 === 1) noiseHit(t0, 0.03, 0.07, 8000);
      /* 베이스 (8분) */
      if (s % 2 === 0) {
        var bn = BASS[(step >> 1) % 16];
        osc('sawtooth', midi(bn), t0, spb * 1.7, 0.16);
        osc('square', midi(bn + 12), t0, spb * 1.2, 0.05);
      }
      /* 파워 코드 스탭 */
      if (s === 0 || s === 8) {
        STAB.forEach(function (n) {
          osc('sawtooth', midi(n + 12), t0, spb * 2.4, 0.045);
        });
      }
      /* 리드 훅 */
      var ln = LEAD[s];
      if (ln) {
        osc('square', midi(ln), t0, spb * 0.95, 0.085);
        osc('sawtooth', midi(ln) * 1.004, t0, spb * 0.95, 0.05);
        osc('triangle', midi(ln + 12), t0, spb * 0.6, 0.035);
      }
      step++;
      nextT += spb;
    }
  }

  function gainTo(v, sec) {
    if (!musicGain || !actx) return;
    try {
      musicGain.gain.cancelScheduledValues(now());
      musicGain.gain.setValueAtTime(Math.max(0.0001, musicGain.gain.value), now());
      musicGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), now() + Math.max(0.02, sec));
    } catch (e) {}
  }

  /* 신스를 켠다(이미 켜져 있으면 볼륨만 올린다). step은 이어서 간다. */
  function synthStart(fade) {
    if (!running || paused || muted) return;
    if (!audio()) return;
    resumeCtx();
    if (!synthLive) {
      synthLive = true;
      nextT = now() + 0.05;
      gainTo(0.55, fade == null ? 0.12 : fade);
      if (timer) clearInterval(timer);
      timer = setInterval(function () { try { schedule(); } catch (e) {} }, 30);
      schedule();
    } else {
      gainTo(0.55, fade == null ? 0.12 : fade);
    }
  }
  function synthFadeOut(sec) {
    gainTo(0.0001, sec || 0.35);
    var t = setTimeout(function () {
      if (mode === 'yt') synthHalt();
    }, (sec || 0.35) * 1000 + 80);
    if (t && t.unref) t.unref();
  }
  function synthHalt() {
    if (timer) { clearInterval(timer); timer = null; }
    synthLive = false;
  }

  /* ---------- YouTube ---------- */
  function tryYT() {
    if (!CFG.ytId || apiLoading || ytTried) return;
    ytTried = true;
    apiLoading = true;
    if (!ytHolder) {
      ytHolder = document.createElement('div');
      ytHolder.id = 'bgm-yt';
      ytHolder.setAttribute('aria-hidden', 'true');
      ytHolder.style.cssText = 'position:fixed;left:-9999px;top:0;width:240px;height:135px;opacity:0;pointer-events:none;';
      ytInner = document.createElement('div');
      ytInner.id = 'bgm-yt-player';
      ytHolder.appendChild(ytInner);
      document.body.appendChild(ytHolder);
    }
    window.onYouTubeIframeAPIReady = function () { apiLoaded = true; makePlayer(); };
    if (window.YT && window.YT.Player) { apiLoaded = true; makePlayer(); return; }
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = function () { onYTFail(); };
    document.head.appendChild(tag);
    ytTimer = setTimeout(function () {
      if (mode !== 'yt') onYTFail();
    }, CFG.ytWaitMs);
  }

  function makePlayer() {
    try {
      yt = new window.YT.Player('bgm-yt-player', {
        width: 240, height: 135,
        videoId: CFG.ytId,
        playerVars: {
          autoplay: 1, controls: 0, disablekb: 1, fs: 0, loop: 1,
          playlist: CFG.ytId, start: CFG.startAt, playsinline: 1,
          modestbranding: 1, rel: 0, iv_load_policy: 3
        },
        events: {
          onReady: function (e) {
            try {
              e.target.setVolume(CFG.volume);
              if (!muted) { e.target.unMute(); e.target.playVideo(); }
            } catch (x) {}
            setTimeout(function () {
              var ok = false;
              try { ok = yt && yt.getPlayerState && yt.getPlayerState() === 1; } catch (x) {}
              if (ok) adoptYT(); else onYTFail();
            }, 2400);
          },
          onStateChange: function (e) {
            try { ytState = e.data; } catch (x) {}
            if (e.data === 1 && !muted && !paused) adoptYT();
          },
          onError: function () { onYTFail(); }
        }
      });
    } catch (x) { onYTFail(); }
  }

  /* 유튜브가 실제로 재생 중 → 신스를 살짝 끄고 ULTRA 로 넘긴다 */
  function adoptYT() {
    if (mode === 'yt' && !synthLive) { wantSince = 0; return; }
    mode = 'yt';
    adoptions++;
    wantSince = 0;
    try { if (ytTimer) { clearTimeout(ytTimer); ytTimer = null; } } catch (x) {}
    try { if (yt && yt.setVolume) yt.setVolume(muted ? 0 : CFG.volume); } catch (x) {}
    if (synthLive) synthFadeOut(0.35);
  }

  /* 유튜브를 못 쓰는 환경 → 신스로 계속 간다. 플레이어는 없애지 않고 숨겨 둔다. */
  function onYTFail() {
    try { if (ytTimer) { clearTimeout(ytTimer); ytTimer = null; } } catch (x) {}
    if (ytHolder) ytHolder.style.display = 'none';
    if (mode === 'yt') return;      /* 이미 유튜브로 잘 나오고 있었으면 건드리지 않는다 */
    mode = 'synth';
    synthStart(0.15);
  }

  /* ---------- 상태 ---------- */
  function synthOk() { return !!(synthLive && timer && actx && actx.state === 'running'); }
  /* '지금 실제로 소리가 나고 있는가' — 어느 소스든 나고 있으면 true */
  function isPlaying() {
    if (!running || paused || muted) return false;
    if (mode === 'yt') return ytState === 1 || synthOk();
    return synthOk();
  }

  /* 유튜브 재생을 시도하고, 실제로 '재생 중(1)'이 됐는지 돌려준다 */
  function tryYTResume() {
    if (!(yt && yt.playVideo)) return false;
    try { yt.unMute(); yt.setVolume(CFG.volume); yt.playVideo(); } catch (e) { return false; }
    try { return !!(yt.getPlayerState && yt.getPlayerState() === 1); } catch (e) { return false; }
  }

  /* 소리가 비었으면 이어 붙인다 — 라운드 전환·리스폰에서도 같은 함수가 쓰인다 */
  function heal() {
    if (!running || paused || muted) return;
    heals++;
    resumeCtx();
    if (synthLive && !synthOk()) synthHalt();   /* 스케줄러가 죽었으면 다시 만든다 */
    var ytLive = tryYTResume();
    if (ytLive) {                               /* 유튜브가 살아 있으면 그쪽으로 */
      if (synthLive) adoptYT(); else mode = 'yt';
      return;
    }
    if (!ytTried && navigator.onLine !== false) tryYT();
    if (!synthLive) { mode = 'synth'; synthStart(0.1); }
  }

  function watchdog() {
    if (!running || paused || muted) { wantSince = 0; return; }
    if (isPlaying()) { wantSince = 0; return; }
    var t = Date.now();
    if (!wantSince) { wantSince = t; }
    if (t - wantSince < CFG.graceMs) return;
    gaps++;
    heal();
    wantSince = t;                  /* 붙인 뒤 다시 유예 */
  }

  /* ---------- public ---------- */
  var BGM = {
    track: '창빈 · ULTRA',
    get mode() { return mode; },
    get playing() { return isPlaying(); },
    get bgmPlaying() { return isPlaying(); },
    get ytState() { return ytState; },

    /* 이미 돌고 있으면 절대 다시 만들지 않는다 (라운드 전환·리스폰에서 호출돼도 무해) */
    start: function () {
      if (running) {
        if (paused) BGM.resume();
        else if (!isPlaying()) { wantSince = 0; heal(); }
        return;
      }
      running = true;
      paused = false;
      wantSince = Date.now();
      if (muted) return;
      synthStart(0.05);                       /* 무음 구간 없이 바로 깔기 */
      if (yt && yt.playVideo) {               /* 이전에 쓰던 플레이어가 있으면 이어서 재생 */
        if (tryYTResume()) adoptYT();
      } else if (CFG.tryYouTube && navigator.onLine !== false) {
        tryYT();
      }
    },

    /* 사용자가 직접 멈출 때만 쓴다 (일시정지 메뉴 · 소리 끄기) */
    pause: function () {
      paused = true;
      wantSince = 0;
      if (synthLive) synthFadeOut(0.15);
      try { if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (x) {}
    },

    resume: function () {
      if (!running || muted) return;
      paused = false;
      resumeCount++;
      wantSince = Date.now();
      resumeCtx();
      /* 유튜브가 바로 살아나지 않으면 신스로 무음 없이 메우고,
         유튜브가 재생을 시작하면 adoptYT()가 신스를 페이드아웃한다. */
      if (!(mode === 'yt' && tryYTResume())) {
        mode = 'synth';
        synthStart(0.12);
      }
    },

    /* 게임을 완전히 떠날 때만 (게임 안에서는 호출하지 않는다) */
    stop: function () {
      running = false;
      paused = false;
      wantSince = 0;
      synthHalt();
      if (musicGain) gainTo(0.0001, 0.15);
      try { if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (x) {}
    },

    setMuted: function (m) {
      muted = !!m;
      if (actx && master) master.gain.value = muted ? 0 : 1;
      if (muted) {
        wantSince = 0;
        synthHalt();
        try { if (yt && yt.pauseVideo) yt.pauseVideo(); } catch (x) {}
      } else if (running) {
        paused = false;
        wantSince = Date.now();
        resumeCtx();
        if (!(mode === 'yt' && tryYTResume())) {
          mode = 'synth';
          synthStart(0.12);
        }
      }
    },

    status: function () {
      var p = isPlaying();
      return {
        mode: mode, playing: p, bgmPlaying: p,
        running: running, paused: paused, muted: muted,
        yt: !!yt, ytState: ytState, synth: synthLive, synthOk: synthOk(),
        step: step, gaps: gaps, heals: heals, adopts: adoptions, resumes: resumeCount,
        actx: actx ? actx.state : 'none',
        track: BGM.track
      };
    }
  };

  setInterval(watchdog, CFG.watchMs);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { wantSince = 0; if (!isPlaying()) heal(); }
  });

  window.BGM = BGM;
})();
