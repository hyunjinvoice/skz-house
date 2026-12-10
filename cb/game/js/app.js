/* ============================================================
   app.js — 화면 흐름 · 오버레이 · 카드 저장 · 컨트롤
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s) { return document.querySelector(s); };
  var canvas = $('#game');
  var overlay = $('#overlay');
  var hud = {
    hearts: $('#hud-hearts'),
    coins: $('#hud-coins'),
    score: $('#hud-score'),
    stage: $('#hud-stage'),
    timer: $('#hud-timer'),
    timerWrap: $('#hud-timer-wrap'),
    bossbar: $('#bossbar'),
    bossname: $('#bossname'),
    bosshp: $('#bosshp')
  };
  var app = {
    stageIndex: 0,
    summary: null,
    lastClear: null,
    finishedRun: false,
    introTimer: null,
    respawnTimer: null,
    paused: false
  };

  /* ---------------- HUD ---------------- */
  function hearts(n) {
    var out = '';
    for (var i = 0; i < 3; i++) out += '<i class="' + (i < n ? '' : 'off') + '">♥</i>';
    return out;
  }

  function onHud(d) {
    hud.hearts.innerHTML = hearts(d.hp);
    hud.coins.textContent = d.coins;
    hud.score.textContent = d.score.toLocaleString();
    hud.stage.textContent = d.stage;
    if (d.timeLeft != null) {
      hud.timerWrap.classList.remove('hidden');
      hud.timer.textContent = d.timeLeft + 's';
      hud.timerWrap.classList.toggle('warn', d.timeLeft <= 15);
    } else {
      hud.timerWrap.classList.add('hidden');
    }
    if (d.boss && d.boss.hp > 0) {
      hud.bossbar.classList.remove('hidden');
      hud.bossname.textContent = d.boss.name;
      hud.bosshp.style.width = Math.max(0, (d.boss.hp / d.boss.maxHp) * 100) + '%';
    } else if (d.boss) {
      hud.bossbar.classList.remove('hidden');
      hud.bosshp.style.width = '0%';
    } else {
      hud.bossbar.classList.add('hidden');
    }
  }

  /* ---------------- overlay helpers ---------------- */
  function show(html, cls) {
    overlay.className = 'overlay ' + (cls || '');
    overlay.innerHTML = html;
    overlay.classList.remove('hidden');
    overlay.scrollTop = 0;
  }
  function hide() {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }

  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------------- title ---------------- */
  function showTitle() {
    BL.setState('title');
    hud.bossbar.classList.add('hidden');
    show(
      '<div class="panel title-panel">' +
        '<p class="subtitle">HTML5 ARCADE · 4 STAGES</p>' +
        '<h1 class="game-title">BOSS<span>LEVEL</span></h1>' +
        '<div class="badge0811">08.11 · CHANGBIN</div>' +
        '<p class="desc">밤의 도시를 질주하고, 불꽃을 피하고, 두 명의 보스를 격파하세요.<br>' +
        '마지막 타이밍 미션까지 성공하면 <b>특별 엔딩</b>과 <b>08.11 한정 카드</b>가 열려요.</p>' +
        '<div class="stagechips">' +
          '<span>① 밤의 도시 질주</span><span>② 불꽃·발판 탈출</span><span>③ NOISE WARDEN</span><span>④ BOSS LEVEL</span>' +
        '</div>' +
        '<button class="bigbtn" id="btn-start">▶ 게임 시작</button>' +
        '<p class="credits">BGM · 창빈 ‘ULTRA’ (Stray Kids : SKZ-PLAYER)</p>' +
        '<p class="credits">현진이목소리감별사 · @hyunjinvoice</p>' +
      '</div>',
      'center'
    );
    $('#btn-start').addEventListener('click', function () {
      window.SFX.init();
      window.SFX.play('select');
      if (window.BGM) window.BGM.start();
      showControlsGuide(function () { startNewRun(); });
    });
  }

  /* ---------------- flow ---------------- */
  function startNewRun() {
    window.SFX.init();
    clearTimeout(app.respawnTimer);
    app.respawnTimer = null;
    BL.newRun();
    app.finishedRun = false;
    app.summary = null;
    app.inRun = true;
    app.suspended = false;
    app.suspendedState = null;
    hideResumeChoice();
    goStage(0);
  }

  /* ── 중간 이탈 · 재진입 ────────────────────────────────
     게임 화면을 떠나면 판을 버리지 않고 일시정지해 둔다.
     다시 들어오면 「이어서 하기 / 처음부터 다시 시작」을 고르게 한다. */
  function hideResumeChoice() {
    if (app.choiceEl) { app.choiceEl.remove(); app.choiceEl = null; }
  }

  function suspendRun() {
    hideResumeChoice();
    if (!app.inRun || app.suspended) return;   /* 이미 멈춰 있으면 그대로 */
    app.suspended = true;
    app.suspendedState = BL.state;
    clearTimeout(app.introTimer); app.introTimer = null;
    clearTimeout(app.respawnTimer); app.respawnTimer = null;
    if (BL.state === 'play') BL.pause();
    if (window.BGM) window.BGM.pause();
  }

  function resumeRun() {
    hideResumeChoice();
    if (!app.suspended) return;
    app.suspended = false;
    var st = app.suspendedState;
    if (st === 'play') {
      app.paused = false;
      BL.resume();
      if (window.BGM) window.BGM.resume();
    } else if (st === 'ready') {
      /* 인트로를 아주 짧게 다시 보여주고 시작 */
      app.paused = false;
      clearTimeout(app.introTimer);
      app.introTimer = setTimeout(function () {
        hide();
        if (window.BGM) window.BGM.resume();
        BL.go();
      }, 650);
    } else if (st === 'paused') {
      app.paused = true;                 /* 열려 있던 일시정지 메뉴 그대로 */
    } else if (st === 'dead') {
      if (window.BGM) window.BGM.resume();
      clearTimeout(app.respawnTimer);
      app.respawnTimer = setTimeout(function () { respawnNow(); }, 2000);
    } else if (st === 'clear' || st === 'ending') {
      if (window.BGM) window.BGM.resume();
    }
  }

  function showResumeChoice() {
    if (!app.suspended || app.choiceEl) return;
    var run = BL.run || { score: 0, coins: 0, hearts: 3 };
    var st = window.STAGES[app.stageIndex] || { code: 'STAGE', title: '' };
    var host = document.querySelector('.stagewrap') || document.body;
    var m = document.createElement('div');
    m.className = 'resume-choice';
    m.innerHTML =
      '<div class="panel rc-panel">' +
        '<p class="subtitle">PAUSED · 잠깐 멈춰 있어요</p>' +
        '<h3 class="ovh">이어서 할까요?</h3>' +
        '<p class="ovp">나가 있는 동안 <b>' + st.code + '</b> 진행이 그대로 멈춰 있었어요.<br>' +
        '이어서 하거나, 처음부터 새로 시작할 수 있어요.</p>' +
        '<div class="statgrid">' +
          '<div><small>STAGE</small><b>' + (app.stageIndex + 1) + ' / 4</b></div>' +
          '<div><small>SCORE</small><b>' + Math.round(run.score).toLocaleString() + '</b></div>' +
          '<div><small>COIN</small><b>' + run.coins + '</b></div>' +
        '</div>' +
        '<div class="btnrow">' +
          '<button class="bigbtn pink" id="btn-continue">▶ 이어서 하기</button>' +
        '</div>' +
        '<div class="btnrow">' +
          '<button class="bigbtn ghost" id="btn-fresh">↻ 처음부터 다시 시작</button>' +
        '</div>' +
      '</div>';
    host.appendChild(m);
    app.choiceEl = m;
    m.querySelector('#btn-continue').addEventListener('click', function () {
      window.SFX.play('select');
      resumeRun();
    });
    m.querySelector('#btn-fresh').addEventListener('click', function () {
      window.SFX.play('select');
      hideResumeChoice();
      resetToTitle();
    });
  }

  /* 완전 초기화 — 타이틀 화면에서 새로 시작 */
  function resetToTitle() {
    clearTimeout(app.introTimer); app.introTimer = null;
    clearTimeout(app.respawnTimer); app.respawnTimer = null;
    hideResumeChoice();
    app.stageIndex = 0;
    app.paused = false;
    app.finishedRun = false;
    app.inRun = false;
    app.suspended = false;
    app.suspendedState = null;
    app.summary = null;
    app.lastClear = null;
    if (window.BGM) window.BGM.stop();
    if (window.SFX) { try { window.SFX.stopBgm(); } catch (e) {} }
    BL.reset();
    onHud({ hp: 3, coins: 0, score: 0, stage: 'STAGE 1', timeLeft: null, boss: null });
    var tip = $('#pad-tip');
    if (tip) tip.textContent = '코인 10개를 모으고 EXIT로!';
    showTitle();
  }

  function goStage(index) {
    clearTimeout(app.respawnTimer);
    app.respawnTimer = null;
    app.stageIndex = index;
    app.paused = false;
    app.finishedRun = false;
    BL.loadStage(index);
    hud.bossbar.classList.add('hidden');
    var st = window.STAGES[index];
    var tip = $('#pad-tip');
    if (tip) {
      tip.innerHTML = '<b style="color:rgba(233,216,255,.72)">' + st.code + ' · ' + st.title + '</b><br>' +
        st.goal.replace(/<[^>]+>/g, '') + '<br><span style="opacity:.7">◀▶ 이동 · JUMP 점프 · DASH 회피 · ATK 공격</span>';
    }
    show(
      '<div class="intro">' +
        '<div class="kicker">' + st.code + '</div>' +
        '<h2>' + st.title + '</h2>' +
        '<p>' + st.goal + '</p>' +
        '<div class="go">READY · GO!</div>' +
      '</div>',
      'center'
    );
    clearTimeout(app.introTimer);
    app.introTimer = setTimeout(function () {
      hide();
      BL.go();
    }, 1750);
  }

  function nextStage() {
    if (app.stageIndex + 1 >= window.STAGES.length) return;
    goStage(app.stageIndex + 1);
  }

  function retryStage() {
    goStage(app.stageIndex);
  }

  /* 죽으면 그 스테이지 첫 시작 위치로 즉시 리스폰 (죽은 자리 X) */
  function respawnNow(silent) {
    clearTimeout(app.respawnTimer);
    app.respawnTimer = null;
    hide();
    app.paused = false;
    app.finishedRun = false;
    var id = BL.restartRound();          /* 적 · 투사체 · 함정 · 타이머 · 체력 3 · 1.6초 무적 */
    if (id) app.stageIndex = id - 1;
    var st = window.STAGES[app.stageIndex];
    var tip = $('#pad-tip');
    if (tip && st) {
      tip.innerHTML = '<b style="color:rgba(233,216,255,.72)">' + st.code + ' · ' + st.title + '</b><br>' +
        st.goal.replace(/<[^>]+>/g, '') + '<br><span style="opacity:.7">◀▶ 이동 · JUMP 점프 · DASH 회피 · ATK 공격</span>';
    }
    if (!silent) toast('STAGE ' + (app.stageIndex + 1) + ' 시작 지점에서 다시 시작!');
    if (window.BGM) window.BGM.start();
  }

  /* ---------------- hooks ---------------- */
  var hooks = {
    onHud: onHud,

    onStageClear: function (info) {
      /* BGM(울트라)은 클리어 화면에서도 계속 — 다음 라운드로 자연스럽게 이어지게. */
      app.lastClear = info;
      app.summary = {
        score: info.score, coins: info.coins,
        stagesCleared: info.stage, hearts: info.hearts,
        totalTime: 0, date: new Date()
      };
      var isFinal = info.isFinal;
      show(
        '<div class="panel">' +
          '<p class="subtitle">STAGE ' + info.stage + ' CLEAR</p>' +
          '<h3 class="ovh">' + (isFinal ? '최종 보스 격파!' : '스테이지 클리어!') + '</h3>' +
          '<div class="gradebig"><span class="g" style="font-size:34px">+' + (info.clearBonus + info.heartBonus + info.timeBonus).toLocaleString() + '</span><span class="lbl">BONUS</span></div>' +
          '<div class="statgrid">' +
            '<div><small>SCORE</small><b>' + info.score.toLocaleString() + '</b></div>' +
            '<div><small>COIN</small><b>' + info.coins + '</b></div>' +
            '<div><small>HEART</small><b>' + info.hearts + ' / 3</b></div>' +
          '</div>' +
          '<p class="ovp">클리어 보너스 ' + info.clearBonus + ' · 체력 보너스 ' + info.heartBonus + ' · 시간 보너스 ' + info.timeBonus + '</p>' +
          '<button class="bigbtn" id="btn-next">' + (isFinal ? '특별 엔딩 보기 ✦' : '다음 스테이지 →') + '</button>' +
        '</div>',
        'center'
      );
      var btn = $('#btn-next');
      btn.addEventListener('click', function () {
        window.SFX.play('select');
        if (isFinal) {
          // clearStage 후 엔딩 훅이 오지 않는 경우 대비
          if (BL.state !== 'ending') {
            BL.debug.killBoss();
          }
        } else {
          nextStage();
        }
      });
    },

    onGameOver: function (sum, info) {
      /* BGM(울트라)은 게임오버·리스폰에서도 그대로 (음소거하지 않은 한). */
      app.summary = sum;
      app.finishedRun = true;
      if (info && info.id) app.stageIndex = info.id - 1;
      hud.bossbar.classList.add('hidden');
      var st = info && info.code ? info : (window.STAGES[app.stageIndex] || { code: 'STAGE', title: '' });
      show(
        '<div class="panel">' +
          '<p class="subtitle">GAME OVER</p>' +
          '<h3 class="ovh">' + st.code + ' 처음부터 다시!</h3>' +
          '<p class="ovp">죽은 자리로 돌아가지 않고 <b>' + st.code + ' 시작 지점</b>에서 다시 시작해요.<br>' +
            '적 · 투사체 · 함정 · 타이머 · 체력이 모두 처음 상태로 돌아가고, 1.6초 무적으로 시작해요.</p>' +
          '<div class="statgrid">' +
            '<div><small>SCORE</small><b>' + sum.score.toLocaleString() + '</b></div>' +
            '<div><small>STAGE</small><b>' + (sum.stagesCleared || 0) + ' / 4</b></div>' +
            '<div><small>COIN</small><b>' + sum.coins + '</b></div>' +
          '</div>' +
          '<div class="respawn-bar"><i></i></div>' +
          '<p class="ovp respawn-note">잠시 뒤 자동으로 리스폰돼요</p>' +
          '<div class="btnrow">' +
            '<button class="bigbtn pink" id="btn-retry">↻ 지금 바로 리스폰</button>' +
            '<button class="bigbtn ghost" id="btn-result">결과 카드</button>' +
          '</div>' +
        '</div>',
        'center'
      );
      $('#btn-retry').addEventListener('click', function () { window.SFX.play('select'); respawnNow(); });
      $('#btn-result').addEventListener('click', function () { openResultCard(); });
      clearTimeout(app.respawnTimer);
      app.respawnTimer = setTimeout(function () { respawnNow(); }, 2400);
    },

    onEnding: function (sum) {
      app.summary = sum;
      app.finishedRun = true;
      hud.bossbar.classList.add('hidden');
      var grade = Cards.gradeOf(sum.score);
      show(
        '<div class="ending">' +
          '<div class="crown">✦ ✦ ✦</div>' +
          '<h2>ALL CLEAR!</h2>' +
          '<p class="subtitle" style="margin-top:6px">BOSS LEVEL · FINAL STAGE CLEARED</p>' +
          '<div class="lines">' +
            '<p>Stray Kids everywhere all around the world</p>' +
            '<p>You make Stray Kids STAY</p>' +
          '</div>' +
          '<div class="card0811">08.11</div>' +
          '<p class="ovp">창빈, 생일 축하해! 🎂<br>네 목소리처럼 이 무대도 계속 빛날 거야.</p>' +
          '<div class="statrow">' +
            '<span>SCORE <b>' + sum.score.toLocaleString() + '</b></span>' +
            '<span>GRADE <b>' + grade + '</b></span>' +
            '<span>COIN <b>' + sum.coins + '</b></span>' +
            '<span>STAGE <b>4 / 4</b></span>' +
          '</div>' +
          '<div class="btnrow">' +
            '<button class="bigbtn pink" id="btn-result2">결과 카드 저장</button>' +
            '<button class="bigbtn" id="btn-cert">08.11 인증 카드 저장</button>' +
          '</div>' +
          '<div class="btnrow"><button class="bigbtn ghost" id="btn-again">↻ 처음부터 다시</button></div>' +
          '<p class="credits">BGM · 창빈 ‘ULTRA’ (Stray Kids : SKZ-PLAYER)</p>' +
        '<p class="credits">현진이목소리감별사 · @hyunjinvoice</p>' +
        '</div>',
        'top'
      );
      $('#btn-result2').addEventListener('click', function () { openResultCard(); });
      $('#btn-cert').addEventListener('click', function () { openCertCard(); });
      $('#btn-again').addEventListener('click', function () { window.SFX.play('select'); startNewRun(); });
      window.SFX.play('clear');
    }
  };

  /* ---------------- cards ---------------- */
  function ensureFont() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('700 40px GmarketSansBold'),
      document.fonts.ready
    ]).catch(function () {});
  }

  function canvasURL(cv) { return cv.toDataURL('image/png'); }

  function showCardModal(cv, filename, caption) {
    var url;
    try { url = canvasURL(cv); } catch (e) { toast('이미지를 만들 수 없어요'); return; }
    var m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML =
      '<div class="modalbox">' +
        '<img alt="결과 카드" src="' + url + '" />' +
        '<p class="cap">' + caption + '</p>' +
        '<div class="btnrow">' +
          '<button class="bigbtn pink" id="btn-save-png">⬇ PNG 저장</button>' +
          '<button class="bigbtn ghost" id="btn-close-modal">닫기</button>' +
        '</div>' +
        '<p class="cap">저장이 안 되면 이미지를 길게 눌러 저장해 주세요.</p>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
    m.querySelector('#btn-close-modal').addEventListener('click', function () { m.remove(); });
    m.querySelector('#btn-save-png').addEventListener('click', function () {
      cv.toBlob(function (blob) {
        if (!blob) { toast('저장 실패 — 이미지를 길게 눌러 주세요'); return; }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        toast('PNG 저장 완료 · ' + filename);
        window.SFX.play('coin');
      }, 'image/png');
    });
  }

  function openResultCard() {
    ensureFont().then(function () {
      var sum = app.summary || { score: 0, coins: 0, stagesCleared: 0, hearts: 0, date: new Date() };
      var g = Cards.gradeOf(sum.score);
      var cv = Cards.result(sum, g);
      showCardModal(cv, 'changbin_boss_level_result.png', '최종 점수 · 클리어 스테이지 · 코인 · 등급 (' + g + ')<br>창빈 08.11 · BOSS LEVEL 결과 카드');
    });
  }

  function openCertCard() {
    ensureNormalCert();
  }
  function ensureNormalCert() {
    if (!app.finishedRun) {
      toast('4개 스테이지를 모두 클리어하면 열려요!');
      return;
    }
    ensureFont().then(function () {
      var sum = app.summary || { score: 0, coins: 0, stagesCleared: 4, date: new Date() };
      var g = Cards.gradeOf(sum.score);
      var cv = Cards.certificate(sum, g);
      showCardModal(cv, 'changbin_0811_clear_certificate.png', '창빈 생일 기념 08.11 한정 클리어 인증 카드<br>BOSS LEVEL 전 스테이지 클리어 기념');
    });
  }

  /* ---------------- 조작 안내 (게임 시작 전 크게 한 번) ---------------- */
  function controlsHTML() {
    return (
      '<div class="panel guide-panel">' +
        '<p class="subtitle">HOW TO PLAY</p>' +
        '<h3 class="ovh">조작 키 위치 안내</h3>' +
        '<p class="ovp">버튼 위치만 익히면 바로 달릴 수 있어요!</p>' +
        '<div class="guide-stage" aria-hidden="true">' +
          '<div class="guide-side left">' +
            '<span class="guide-key">◀</span><span class="guide-key">▶</span>' +
            '<em>왼쪽 아래 · 이동</em>' +
          '</div>' +
          '<div class="guide-sky"><span class="guide-runner">🏃</span></div>' +
          '<div class="guide-side right">' +
            '<span class="guide-key jump">JUMP</span>' +
            '<span class="guide-key dash">DASH</span>' +
            '<span class="guide-key atk">ATK</span>' +
            '<em>오른쪽 아래 · 점프 · 대시 · 공격</em>' +
          '</div>' +
        '</div>' +
        '<div class="guide-rows">' +
          '<div class="guide-row"><b>📱 모바일</b><span>◀ ▶ 이동 · JUMP 점프 · DASH 대시(무적) · ATK 공격</span></div>' +
          '<div class="guide-row"><b>⌨️ 키보드</b><span>← → 이동 · SPACE 점프 · SHIFT 대시 · X 공격 · ESC 일시정지</span></div>' +
        '</div>' +
        '<button class="bigbtn" id="btn-guide-start">준비됐어요 · 시작!</button>' +
      '</div>'
    );
  }

  function showControlsGuide(onReady) {
    show(controlsHTML(), 'center');
    var b = $('#btn-guide-start');
    if (b) {
      b.addEventListener('click', function () {
        window.SFX.play('select');
        hide();
        onReady();
      });
    }
  }

  /* ---------------- pause / sound ---------------- */
  function togglePause() {
    if (BL.state === 'play') {
      BL.pause();
      if (window.BGM) window.BGM.pause();
      app.paused = true;
      show(
        '<div class="panel">' +
          '<p class="subtitle">PAUSED</p>' +
          '<h3 class="ovh">잠깐 쉬는 중</h3>' +
          '<p class="ovp">돼끼가 간식 먹고 있어요 🍠</p>' +
          '<div class="btnrow">' +
            '<button class="bigbtn" id="btn-resume">계속하기</button>' +
            '<button class="bigbtn ghost" id="btn-guide">조작 안내</button>' +
            '<button class="bigbtn ghost" id="btn-restart">스테이지 다시</button>' +
          '</div>' +
        '</div>',
        'center'
      );
      $('#btn-resume').addEventListener('click', function () { hide(); app.paused = false; BL.resume(); if (window.BGM) window.BGM.resume(); window.SFX.play('select'); });
      $('#btn-guide').addEventListener('click', function () {
        window.SFX.play('select');
        showControlsGuide(function () { hide(); app.paused = false; BL.resume(); if (window.BGM) window.BGM.resume(); });
      });
      $('#btn-restart').addEventListener('click', function () { hide(); app.paused = false; retryStage(); });
    } else if (app.paused) {
      hide();
      app.paused = false;
      BL.resume();
      if (window.BGM) window.BGM.resume();
    }
  }

  function toggleSound() {
    var muted = window.SFX.toggleMute();
    if (window.BGM) window.BGM.setMuted(muted);
    $('#btn-sound').textContent = muted ? '🔇' : '🔊';
    if (!muted && BL.state === 'play' && window.BGM) window.BGM.resume();
    if (muted) toast('소리 꺼짐');
    else {
      var st = window.BGM ? window.BGM.status() : null;
      toast(st && st.mode === 'yt' ? '소리 켜짐 · BGM 창빈 ULTRA' : '소리 켜짐 · BGM ULTRA (신스)');
    }
  }

  /* ---------------- controls ---------------- */
  var KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    Space: 'jump', KeyW: 'jump', ArrowUp: 'jump',
    ShiftLeft: 'dash', ShiftRight: 'dash', KeyZ: 'dash',
    KeyX: 'attack', KeyJ: 'attack', KeyK: 'attack'
  };

  function bindKeyboard() {
    window.addEventListener('keydown', function (e) {
      if (e.code === 'Escape') { e.preventDefault(); togglePause(); return; }
      if (e.code === 'KeyM') { toggleSound(); return; }
      var k = KEYMAP[e.code];
      if (!k) return;
      e.preventDefault();
      if (e.repeat) return;
      if (BL.state === 'play') BL.key(k, true);
      else BL.press(k);
    });
    window.addEventListener('keyup', function (e) {
      var k = KEYMAP[e.code];
      if (!k) return;
      e.preventDefault();
      BL.key(k, false);
    });
    window.addEventListener('blur', function () {
      BL.key('left', false); BL.key('right', false); BL.key('jump', false);
    });
  }

  function bindTouch() {
    var btns = document.querySelectorAll('.pbtn');
    Array.prototype.forEach.call(btns, function (b) {
      var k = b.getAttribute('data-k');
      var down = function (e) {
        e.preventDefault();
        b.classList.add('on');
        if (BL.state === 'play') BL.press(k);
        else BL.press(k);
        if (window.SFX) window.SFX.init();
      };
      var up = function (e) {
        e.preventDefault();
        b.classList.remove('on');
        BL.release(k);
      };
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('pointerleave', function (e) {
        if (b.classList.contains('on')) up(e);
      });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }

  function bindUI() {
    $('#btn-pause').addEventListener('click', function () { togglePause(); });
    $('#btn-sound').addEventListener('click', function () { toggleSound(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && BL.state === 'play') togglePause();
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    BL.init({ canvas: canvas, hooks: hooks });
    onHud({ hp: 3, coins: 0, score: 0, stage: 'STAGE 1', timeLeft: null, boss: null });
    bindKeyboard();
    bindTouch();
    bindUI();
    showTitle();
    // 폰트 미리 로드
    ensureFont();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // 검수용
  app.inRun = false;
  app.suspended = false;
  app.suspendedState = null;
  app.choiceEl = null;

  window.APP = {
    startNewRun: startNewRun,
    goStage: goStage,
    respawnNow: respawnNow,
    resetToTitle: resetToTitle,
    onEnter: function () { if (app.suspended) showResumeChoice(); },
    onLeave: suspendRun,
    resumeRun: resumeRun,
    isSuspended: function () { return !!app.suspended; },
    openResultCard: openResultCard,
    openCertCard: openCertCard,
    summary: function () { return app.summary; },
    togglePause: togglePause,
    hideOverlay: hide,
    bgm: function () { return window.BGM ? window.BGM.status() : null; },
  };
})();
