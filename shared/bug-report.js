/* ==========================================================================
   SKZ 8 HOUSE · 🐛 오류 신고 (전체 사이트 공통)
   --------------------------------------------------------------------------
   · 하우스 메인 + 8개 방이 모두 이 파일을 불러 씁니다.
       /        →  <script src="shared/bug-report.js">
       /hj/ 등  →  <script src="../shared/bug-report.js">
   · 상단 언어 바(shared/i18n.js 가 만드는 .skz-langbar)의 **왼쪽 빈 자리**에
     작은 알약 버튼 '🐛 오류 신고'를 넣습니다. 이미 있는 36px 띠 안에 들어가므로
     본문·게임·메뉴를 1픽셀도 가리지 않습니다.
   · 버튼을 누르면 유형 4개 + 내용(최대 1000자)을 적는 모달이 뜨고,
     Supabase 의 submit_bug_report 함수로 조용히 보냅니다.
   · 신고는 관리자(하우스 메인 🔑 → 🐛 오류 신고함)에서만 볼 수 있습니다.
     (bug_reports 는 RLS + 정책 없음 → 방문자는 읽지 못하고 쓰기만 됩니다)

   데이터가 쌓이는 곳: public.bug_reports
   SQL 실행 파일: downloads/skz_house_bug_reports.sql (Supabase SQL Editor 에서 한 번 실행)
   ========================================================================== */
(function () {
  'use strict';

  var RPC = 'submit_bug_report';
  var ROOM_KEYS = ['in', 'hj', 'cb', 'han', 'felix', 'seungmin', 'bangchan', 'leeknow'];
  var CATS = ['ui', 'media', 'text', 'etc'];

  /* ── 4개국어 문구 (SKZI18N.lang 에 맞춰 바뀝니다) ─────────────── */
  var STR = {
    ko: {
      btn: '오류 신고',
      title: '오류 신고',
      sub: '불편한 점을 살짝 알려 주시면 바로 고칠게요!',
      where: '현재 위치',
      typeLabel: '어떤 문제인가요?',
      cats: { ui: '화면·버튼 오류', media: '사진·소리 안 나옴', text: '오타·번역', etc: '기타' },
      msgLabel: '자세한 내용',
      ph: '어떤 부분이 어떻게 안 되는지 적어 주세요.\n(예: 갤러리 사진을 누르면 아무것도 안 떠요)',
      done: '{n}/1000',
      send: '보내기',
      sending: '보내는 중…',
      close: '닫기',
      needMsg: '내용을 한 글자라도 적어 주세요!',
      ok: '고마워요! 신고가 접수됐어요 🐛',
      fail: '보내지 못했어요. 잠시 뒤 다시 시도해 주세요.',
      pending: '아직 오류 신고함이 열리지 않았어요 (관리자 SQL 적용 대기 중)'
    },
    en: {
      btn: 'Report a bug',
      title: 'Report a bug',
      sub: 'Tell us what feels broken and we will fix it right away!',
      where: 'You are on',
      typeLabel: 'What went wrong?',
      cats: { ui: 'Screen · button', media: 'Photo · sound', text: 'Typo · translation', etc: 'Other' },
      msgLabel: 'Details',
      ph: 'Tell us what happened and where.\n(e.g. tapping a gallery photo does nothing)',
      done: '{n}/1000',
      send: 'Send',
      sending: 'Sending…',
      close: 'Close',
      needMsg: 'Please write at least one character!',
      ok: 'Thank you! Your report was sent 🐛',
      fail: 'Could not send it. Please try again in a moment.',
      pending: 'The bug inbox is not open yet (waiting for the admin to run the SQL).'
    },
    ja: {
      btn: '不具合を報告',
      title: '不具合を報告',
      sub: '気になったところを教えてもらえたら、すぐ直します！',
      where: '今のページ',
      typeLabel: 'どんな問題ですか？',
      cats: { ui: '画面・ボタン', media: '写真・音が出ない', text: '誤字・翻訳', etc: 'その他' },
      msgLabel: '詳しい内容',
      ph: 'どこで何が起きたか教えてください。\n（例：ギャラリーの写真を押しても何も出ない）',
      done: '{n}/1000',
      send: '送信',
      sending: '送信中…',
      close: '閉じる',
      needMsg: '1文字だけでも書いてください！',
      ok: 'ありがとう！報告を受け付けました 🐛',
      fail: '送信できませんでした。少し後でもう一度お試しください。',
      pending: 'まだ報告BOXが開いていません（管理者のSQL実行待ち）'
    },
    zh: {
      btn: '问题反馈',
      title: '问题反馈',
      sub: '告诉我们哪里不太对，我们会马上修好！',
      where: '当前位置',
      typeLabel: '遇到什么问题了？',
      cats: { ui: '画面·按钮', media: '照片·声音不显示', text: '错字·翻译', etc: '其他' },
      msgLabel: '详细内容',
      ph: '请写下在哪里、发生了什么。\n（例：点开画廊照片后什么都没有出现）',
      done: '{n}/1000',
      send: '发送',
      sending: '发送中…',
      close: '关闭',
      needMsg: '请至少写一个字！',
      ok: '谢谢！反馈已收到 🐛',
      fail: '发送失败，请稍后再试一次。',
      pending: '反馈箱还没开启（等待管理员执行 SQL）'
    }
  };

  var ROOM_NAME = {
    house:      { ko: '하우스 메인', en: 'House main',   ja: 'ハウス・メイン', zh: '大宅主页' },
    in:         { ko: '정인 방',     en: "Jungin's room", ja: 'ジョンインの部屋', zh: '정인 房间' },
    hj:         { ko: '현진 방',     en: "Hyunjin's room", ja: 'ヒョンジンの部屋', zh: '현진 房间' },
    cb:         { ko: '창빈 방',     en: "Changbin's room", ja: 'チャンビンの部屋', zh: '창빈 房间' },
    han:        { ko: '한 방',       en: "Han's room",   ja: 'ハンの部屋',    zh: '한 房间' },
    felix:      { ko: '필릭스 방',   en: "Felix's room", ja: 'フィリックスの部屋', zh: '필릭스 房间' },
    seungmin:   { ko: '승민 방',     en: "Seungmin's room", ja: 'スンミンの部屋', zh: '승민 房间' },
    bangchan:   { ko: '방찬 방',     en: "Bang Chan's room", ja: 'バンチャンの部屋', zh: '방찬 房间' },
    leeknow:    { ko: '리노 방',     en: "Lee Know's room", ja: 'リノの部屋',   zh: '리노 房间' },
    games:      { ko: '미니게임방',  en: 'Mini-game room', ja: 'ミニゲームの部屋', zh: '小游戏房' }
  };

  /* ── 지금 어느 방인가 ───────────────────────────────── */
  function detectRoom() {
    var seg = String((location && location.pathname) || '').toLowerCase().split('/').filter(Boolean);
    for (var i = 0; i < seg.length; i++) {
      if (seg[i].indexOf('.') > -1) break;          /* index.html 같은 파일명부터는 보지 않음 */
      if (ROOM_KEYS.indexOf(seg[i]) > -1) return seg[i];
      if (seg[i] === 'games') return 'games';
    }
    return 'house';
  }
  var room = detectRoom();

  /* ── 언어 ─────────────────────────────────────────────── */
  function lang() {
    try {
      if (window.SKZI18N && window.SKZI18N.lang) return window.SKZI18N.lang;
    } catch (e) { /* 아래 기본값 */ }
    return 'ko';
  }
  function S() { return STR[lang()] || STR.ko; }
  function roomName(l) {
    var r = ROOM_NAME[room] || ROOM_NAME.house;
    return r[l] || r.ko;
  }
  function fmt(s, n) { return String(s).replace('{n}', n); }

  /* ── 어느 Supabase 로 보내나 (shared/visits.js 와 같은 규약) ── */
  function endpoint() {
    var url = '', key = '';
    function pick(u, k) {
      if (!url && u) url = String(u);
      if (!key && k) key = String(k);
    }
    try {
      if (window.HOUSE_CFG && window.HOUSE_CFG.remote) {
        pick(window.HOUSE_CFG.remote.url, window.HOUSE_CFG.remote.key);
      }
      if (window.PICK_CONFIG) pick(window.PICK_CONFIG.SUPABASE_URL, window.PICK_CONFIG.SUPABASE_ANON_KEY);   /* 현진 */
      if (window.LK && window.LK.CFG) pick(window.LK.CFG.SUPABASE_URL, window.LK.CFG.SUPABASE_ANON_KEY);     /* 리노 */
      if (window.IN && window.IN.CFG) pick(window.IN.CFG.SUPABASE_URL, window.IN.CFG.SUPABASE_ANON_KEY);     /* 나머지 6개 방 */
    } catch (e) { /* 설정을 못 읽으면 조용히 포기 */ }
    return { url: url.replace(/\/+$/, ''), key: key };
  }
  function pageUrl() {
    try { return String(location.origin + location.pathname).slice(0, 1000); }
    catch (e) { return String(location.href || '').slice(0, 1000); }
  }

  /* ── 스타일 ───────────────────────────────────────────── */
  function injectStyle() {
    if (document.getElementById('skz-bug-style')) return;
    var st = document.createElement('style');
    st.id = 'skz-bug-style';
    st.textContent = [
      /* 상단 언어 바 왼쪽 빈 자리의 알약 버튼 — 36px 띠 안에 들어가 본문을 가리지 않습니다 */
      '.skz-langbar .skz-bug-btn{margin-right:auto;display:inline-flex;align-items:center;gap:4px;',
        'height:26px;min-width:0;padding:0 10px 0 8px;border-radius:999px;flex:none;white-space:nowrap;',
        'border:1px solid #ffd0e2;background:#fff3f8;color:#b8467a;',
        'font:700 11px/1 system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo",sans-serif;letter-spacing:-.01em;',
        'cursor:pointer;-webkit-tap-highlight-color:transparent;',
        'transition:background .15s,border-color .15s,transform .12s}',
      '.skz-langbar .skz-bug-btn:hover{background:#ffe6f1;border-color:#ffb9d4}',
      '.skz-langbar .skz-bug-btn:active{transform:scale(.96)}',
      '.skz-langbar .skz-bug-btn .skz-bug-ico{font-size:12px;line-height:1}',
      '@media (max-width:380px){.skz-langbar .skz-bug-btn{padding:0 8px 0 7px;font-size:10.5px;gap:3px}}',

      /* 모달 */
      '.skz-bug-modal{position:fixed;inset:0;z-index:99995;display:flex;align-items:center;justify-content:center;',
        'padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));',
        'background:rgba(34,20,44,.44);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);',
        'font-family:system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo",sans-serif}',
      '.skz-bug-modal[hidden]{display:none}',
      '.skz-bug-card{position:relative;width:min(392px,100%);max-height:calc(100svh - 44px);overflow:auto;',
        'border-radius:24px;border:2px solid #fff;padding:22px 20px 18px;text-align:left;color:#3d2b36;',
        'background:linear-gradient(180deg,#fffdfd 0%,#fff6fa 100%);box-shadow:0 26px 64px rgba(90,30,60,.34);',
        'animation:skzBugIn .3s cubic-bezier(.2,1.25,.4,1) both;-webkit-overflow-scrolling:touch}',
      '@keyframes skzBugIn{from{opacity:0;transform:translateY(16px) scale(.95)}to{opacity:1;transform:none}}',
      '.skz-bug-x{position:absolute;right:11px;top:11px;z-index:2;display:grid;place-items:center;width:32px;height:32px;',
        'border:0;border-radius:50%;background:#ffeaf3;color:#c8557f;font-size:13px;line-height:1;cursor:pointer;',
        'touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
      '.skz-bug-x:active{background:#ffd8e8;transform:scale(.94)}',
      '.skz-bug-eyebrow{margin:0 0 4px;font-size:10px;font-weight:800;letter-spacing:.14em;color:#d285a5}',
      '.skz-bug-title{margin:0 0 5px;font-size:19px;font-weight:800;letter-spacing:-.01em;color:#43202f}',
      '.skz-bug-sub{margin:0 0 12px;font-size:11.5px;line-height:1.6;color:#94707f}',
      '.skz-bug-where{display:flex;align-items:center;gap:6px;margin:0 0 14px;padding:7px 11px;border-radius:11px;',
        'background:#fff0f6;border:1px solid #ffdbea;font-size:11.5px;color:#a15576;min-width:0}',
      '.skz-bug-where b{font-size:12px;font-weight:800;color:#8c3659;white-space:nowrap;overflow:hidden;',
        'text-overflow:ellipsis;min-width:0}',
      '.skz-bug-label{margin:0 0 7px;font-size:11px;font-weight:800;letter-spacing:.02em;color:#8d6474}',
      '.skz-bug-cats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 14px}',
      '.skz-bug-cats button{appearance:none;cursor:pointer;border:1px solid #efd7e1;background:#fff;color:#6c5361;',
        'font:700 11.5px/1.25 system-ui,-apple-system,sans-serif;padding:9px 10px;border-radius:12px;',
        'transition:all .15s;-webkit-tap-highlight-color:transparent}',
      '.skz-bug-cats button[aria-pressed="true"]{background:#44203a;border-color:#44203a;color:#fff}',
      '.skz-bug-cats button:active{transform:scale(.97)}',
      '.skz-bug-text{display:block;width:100%;box-sizing:border-box;resize:vertical;min-height:92px;',
        'border:1.5px solid #f0d9e3;border-radius:14px;background:#fff;padding:11px 13px;',
        'font:400 12.5px/1.65 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#3d2b36}',
      '.skz-bug-text:focus{outline:none;border-color:#ffb3d1;box-shadow:0 0 0 3px rgba(255,179,209,.24)}',
      '.skz-bug-text::placeholder{color:#bda4b0}',
      '.skz-bug-foot{display:flex;align-items:center;gap:10px;margin-top:10px}',
      '.skz-bug-count{margin-right:auto;font-size:10.5px;color:#b79aa6;font-variant-numeric:tabular-nums}',
      '.skz-bug-send{appearance:none;cursor:pointer;border:0;border-radius:999px;padding:11px 22px;',
        'font:800 12.5px/1 system-ui,-apple-system,sans-serif;color:#fff;letter-spacing:.01em;',
        'background:linear-gradient(180deg,#ff89b3,#ec5b8d);box-shadow:0 6px 16px rgba(232,91,141,.32);',
        'transition:transform .12s,opacity .2s;-webkit-tap-highlight-color:transparent}',
      '.skz-bug-send:active{transform:scale(.97)}',
      '.skz-bug-send[disabled]{opacity:.6;cursor:default}',

      /* 감사 토스트 */
      '.skz-bug-toast{position:fixed;left:50%;bottom:max(26px,calc(env(safe-area-inset-bottom) + 18px));',
        'transform:translate(-50%,14px);z-index:99999;max-width:min(360px,calc(100vw - 32px));text-align:center;',
        'padding:12px 18px;border-radius:16px;font-size:12.5px;font-weight:700;line-height:1.5;',
        'color:#43202f;background:linear-gradient(180deg,#fff7fb,#ffe4ef);border:1.5px solid #ffd0e2;',
        'box-shadow:0 14px 34px rgba(120,40,75,.26);font-family:system-ui,-apple-system,sans-serif;',
        'opacity:0;pointer-events:none;transition:opacity .26s,transform .26s}',
      '.skz-bug-toast.on{opacity:1;transform:translate(-50%,0)}',
      '.skz-bug-toast.warn{background:linear-gradient(180deg,#fffaf0,#ffeecd);border-color:#ffdda1;color:#5c4416}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 버튼 (상단 언어 바 왼쪽 빈 자리) ─────────────────── */
  var btn = null, tries = 0;

  function mountButton() {
    if (btn && document.body.contains(btn)) return true;
    var bar = document.querySelector('.skz-langbar');
    if (!bar) return false;
    var old = bar.querySelector('.skz-bug-btn');
    if (old) old.parentNode.removeChild(old);
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'skz-bug-btn';
    btn.setAttribute('data-no-i18n', '1');
    btn.innerHTML = '<span class="skz-bug-ico" aria-hidden="true">🐛</span><span class="skz-bug-txt"></span>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      open();
    });
    bar.insertBefore(btn, bar.firstChild);
    syncLabels();
    return true;
  }

  function mountLoop() {
    if (mountButton()) return;
    if (tries++ > 40) return;                       /* 약 20초까지만 기다립니다 */
    setTimeout(mountLoop, 500);
  }

  /* ── 모달 ─────────────────────────────────────────────── */
  var modal = null, cardEl = null, txt = null, countEl = null, sendBtn = null, catsBox = null, whereEl = null;
  var titleEl = null, subEl = null, typeLabelEl = null, msgLabelEl = null, xEl = null;
  var cat = 'ui';
  var busy = false;
  var lastFocus = null;

  function build() {
    if (modal) return;
    modal = document.createElement('div');
    modal.id = 'skzBugModal';
    modal.className = 'skz-bug-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'skzBugTitle');
    modal.setAttribute('data-no-i18n', '1');
    modal.hidden = true;
    modal.innerHTML =
      '<div class="skz-bug-card">' +
        '<button class="skz-bug-x" type="button" data-bug-close aria-label="닫기">✕</button>' +
        '<p class="skz-bug-eyebrow">BUG REPORT</p>' +
        '<h2 class="skz-bug-title" id="skzBugTitle">오류 신고</h2>' +
        '<p class="skz-bug-sub"></p>' +
        '<p class="skz-bug-where"><span class="skz-bug-where-k"></span><b class="skz-bug-where-v"></b></p>' +
        '<p class="skz-bug-label skz-bug-type-label"></p>' +
        '<div class="skz-bug-cats" role="group"></div>' +
        '<p class="skz-bug-label skz-bug-msg-label"></p>' +
        '<textarea class="skz-bug-text" id="skzBugText" maxlength="1000" rows="4" data-no-i18n></textarea>' +
        '<div class="skz-bug-foot"><span class="skz-bug-count"></span>' +
          '<button class="skz-bug-send" type="button" data-bug-send></button></div>' +
      '</div>';
    (document.body || document.documentElement).appendChild(modal);

    cardEl = modal.querySelector('.skz-bug-card');
    txt = modal.querySelector('#skzBugText');
    countEl = modal.querySelector('.skz-bug-count');
    sendBtn = modal.querySelector('[data-bug-send]');
    catsBox = modal.querySelector('.skz-bug-cats');
    whereEl = modal.querySelector('.skz-bug-where-v');
    titleEl = modal.querySelector('.skz-bug-title');
    subEl = modal.querySelector('.skz-bug-sub');
    typeLabelEl = modal.querySelector('.skz-bug-type-label');
    msgLabelEl = modal.querySelector('.skz-bug-msg-label');
    xEl = modal.querySelector('.skz-bug-x');

    CATS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.cat = c;
      b.setAttribute('aria-pressed', String(c === cat));
      b.addEventListener('click', function () { cat = c; syncCats(); });
      catsBox.appendChild(b);
    });

    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    modal.querySelectorAll('[data-bug-close]').forEach(function (b) {
      b.addEventListener('click', function () { close(); });
    });
    sendBtn.addEventListener('click', send);
    txt.addEventListener('input', updateCount);
    document.addEventListener('keydown', onKey);
    syncLabels();
  }

  function onKey(e) {
    if (e.key !== 'Escape' || !modal || modal.hidden) return;
    e.stopPropagation();
    close();
  }

  function syncCats() {
    if (!catsBox) return;
    var s = S();
    Array.prototype.forEach.call(catsBox.querySelectorAll('button'), function (b) {
      b.textContent = s.cats[b.dataset.cat] || b.dataset.cat;
      b.setAttribute('aria-pressed', String(b.dataset.cat === cat));
    });
  }

  function updateCount() {
    if (!txt || !countEl) return;
    countEl.textContent = fmt(S().done, txt.value.length);
  }

  /* 언어가 바뀌면 버튼·모달 글자를 다시 */
  function syncLabels() {
    var s = S(), l = lang();
    if (btn) {
      var t = btn.querySelector('.skz-bug-txt');
      if (t) t.textContent = s.btn;
      btn.setAttribute('aria-label', s.title);
      btn.title = s.title;
    }
    if (!modal) return;
    titleEl.textContent = s.title;
    subEl.textContent = s.sub;
    modal.querySelector('.skz-bug-where-k').textContent = s.where;
    whereEl.textContent = roomName(l);
    typeLabelEl.textContent = s.typeLabel;
    msgLabelEl.textContent = s.msgLabel;
    txt.placeholder = s.ph;
    xEl.setAttribute('aria-label', s.close);
    sendBtn.textContent = busy ? s.sending : s.send;
    updateCount();
    syncCats();
  }

  function open() {
    build();
    lastFocus = document.activeElement;
    modal.hidden = false;
    syncLabels();
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) { /* 무시 */ }
    setTimeout(function () { try { txt.focus(); } catch (e) { /* 무시 */ } }, 90);
    nudgeBar();
  }

  function close() {
    if (!modal) return;
    modal.hidden = true;
    try { document.documentElement.style.overflow = ''; } catch (e) { /* 무시 */ }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* 무시 */ } }
    /* 닫히면 상단 언어 바가 다시 내려옵니다 (i18n 의 300ms 캐시를 지나서 몇 번 더 물어봅니다) */
    [40, 260, 560, 900].forEach(function (ms) {
      setTimeout(function () {
        if (window.SKZI18N && SKZI18N.checkModal) {
          try { SKZI18N.checkModal(); } catch (e) { /* 무시 */ }
        }
      }, ms);
    });
  }

  /* 모달이 떠 있는 동안 상단 언어 바(과 그 안의 신고 버튼)가 비켜나게 합니다.
     shared/i18n.js 가 body.skz-has-modal 을 보고 바를 접는데, 그 판단은 300ms
     캐시를 쓰기 때문에 열린 직후 몇 번 다시 물어 확실히 반영시킵니다. */
  function nudgeBar() {
    [30, 180, 420, 700].forEach(function (ms) {
      setTimeout(function () {
        if (window.SKZI18N && SKZI18N.checkModal) {
          try { SKZI18N.checkModal(); } catch (e) { /* 무시 */ }
        }
      }, ms);
    });
  }

  /* ── 감사 토스트 ─────────────────────────────────────── */
  var toastEl = null, toastTimer = 0;
  function toast(text, kind) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'skz-bug-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.setAttribute('data-no-i18n', '1');
      (document.body || document.documentElement).appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.className = 'skz-bug-toast' + (kind === 'warn' ? ' warn' : '');
    void toastEl.offsetWidth;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, kind === 'warn' ? 3600 : 2600);
  }

  /* ── 보내기 ───────────────────────────────────────────── */
  function setBusy(v) {
    busy = v;
    if (sendBtn) {
      sendBtn.disabled = v;
      sendBtn.textContent = v ? S().sending : S().send;
    }
  }

  function send() {
    if (busy) return;
    var msg = String(txt.value || '').trim();
    if (!msg) { toast(S().needMsg, 'warn'); try { txt.focus(); } catch (e) { /* 무시 */ } return; }
    if (msg.length > 1000) msg = msg.slice(0, 1000);

    var ep = endpoint();
    if (!ep.url || !ep.key) { toast(S().pending, 'warn'); return; }

    setBusy(true);
    fetch(ep.url + '/rest/v1/rpc/' + RPC, {
      method: 'POST',
      headers: { apikey: ep.key, 'Content-Type': 'application/json' },   /* Bearer 는 붙이지 않습니다 */
      body: JSON.stringify({
        p_room: room,
        p_page_url: pageUrl(),
        p_category: CATS.indexOf(cat) > -1 ? cat : 'etc',
        p_message: msg,
        p_user_agent: String(navigator.userAgent || '').slice(0, 300)
      }),
      cache: 'no-store'
    }).then(function (res) {
      return res.text().then(function (body) {
        if (!res.ok) {
          /* SQL 을 아직 실행하지 않았으면 PostgREST 가 404 PGRST202 를 냅니다 — 오류가 아니라 안내 */
          if (res.status === 404 || /PGRST202|Could not find the function|does not exist|schema cache/i.test(body)) {
            var e1 = new Error('pending'); e1.kind = 'pending'; throw e1;
          }
          var e2 = new Error('RPC ' + res.status + ' ' + String(body || '').slice(0, 140)); e2.kind = 'fail'; throw e2;
        }
        var d = null;
        try { d = body ? JSON.parse(body) : null; } catch (e) { d = null; }
        if (d && d.ok === false) {
          var e3 = new Error('rejected'); e3.kind = 'fail'; throw e3;
        }
        return d;
      });
    }).then(function () {
      txt.value = '';
      cat = 'ui';
      updateCount();
      syncCats();
      close();
      toast(S().ok, 'ok');
    }).catch(function (err) {
      try {
        console.warn('[BUG] 신고를 보내지 못했어요:', (err && err.message) || err);
      } catch (e) { /* 무시 */ }
      toast((err && err.kind === 'pending') ? S().pending : S().fail, 'warn');
    }).then(function () {
      setBusy(false);
    });
  }

  /* ── 시작 ─────────────────────────────────────────────── */
  function boot() {
    injectStyle();
    mountLoop();
    var s = window.SKZI18N;
    if (s && s.onChange) {
      s.onChange(function () { syncLabels(); });
    } else {
      document.addEventListener('skz:lang', function () { syncLabels(); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.SKZBUG = {
    room: function () { return room; },
    open: open,
    close: close,
    endpoint: endpoint
  };
})();
