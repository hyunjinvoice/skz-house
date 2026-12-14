/* ==========================================================================
   SKZ HOUSE · 공통 다국어(한국어 KO · 영어 EN · 일본어 JA · 중국어 ZH) 모듈
   --------------------------------------------------------------------------
   · 모든 페이지(하우스 메인 + 8개 방)가 같은 파일을 상대경로로 불러 씁니다.
       /        →  <script src="shared/i18n.js">
       /hj/ 등  →  <script src="../shared/i18n.js">
   · 선택 언어는 localStorage('skz_house_lang')에 저장되어 페이지를 오가도 유지됩니다.
   · 사전은 shared/lang/common.<lang>.json + shared/lang/<page>.<lang>.json 두 개를
     합쳐서 씁니다. (없으면 한국어 원문 그대로 = 안전한 기본값)
   · 화면의 텍스트 노드/placeholder·title·aria-label·alt 를 사전과 맞춰 바꾸고,
     새로 그려지는 내용은 MutationObserver 로 계속 따라갑니다.
   · 사전에 없는 문자열(사용자가 쓴 방명록 글 등)은 건드리지 않습니다.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'skz_house_lang';
  var LANGS = [
    { code: 'ko', label: '한국어', short: 'KO', html: 'ko' },
    { code: 'en', label: 'English', short: 'EN', html: 'en' },
    { code: 'ja', label: '日本語', short: 'JA', html: 'ja' },
    { code: 'zh', label: '中文', short: 'ZH', html: 'zh-CN' }
  ];
  var CODES = LANGS.map(function (l) { return l.code; });
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-label'];
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, SVG: 1, CANVAS: 1 };

  function readLang() {
    try {
      var v = localStorage.getItem(KEY);
      return CODES.indexOf(v) >= 0 ? v : '';
    } catch (e) { return ''; }
  }

  var lang = readLang();          /* '' = 아직 고르지 않음 */
  var hasChosen = !!lang;
  var dict = Object.create(null);
  var patterns = [];
  var page = '';
  var base = '';
  var observer = null;
  var applying = false;
  var queued = false;
  var readyPromise = null;

  /* ── 사전 로드 ─────────────────────────────────────────── */
  var scriptEl = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var noBar = !!(scriptEl && scriptEl.dataset && scriptEl.dataset.nobar);

  function scriptBase() {
    var s = scriptEl;
    if (!s || !s.src) return './';
    return s.src.replace(/[^/]*$/, '');
  }

  function detectPage() {
    if (scriptEl && scriptEl.dataset && scriptEl.dataset.page) return scriptEl.dataset.page;
    var p = location.pathname.replace(/\/index\.html$/, '/');
    var m = p.match(/\/(hj|in|cb|han|felix|seungmin|bangchan|leeknow)\/?$/);
    return m ? m[1] : 'house';
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; });
  }

  function buildPatterns() {
    patterns = [];
    Object.keys(dict).forEach(function (k) {
      if (k.indexOf('{0}') < 0) return;
      var parts = k.split(/\{\d+\}/);
      var src = parts.map(function (p) {
        return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }).join('(.+?)');
      patterns.push({ re: new RegExp('^' + src + '$'), key: k, count: parts.length - 1 });
    });
    patterns.sort(function (a, b) { return b.key.length - a.key.length; });
  }

  function load(l) {
    if (readyPromise && l === load._lang) return readyPromise;
    load._lang = l;
    dict = Object.create(null);
    patterns = [];
    if (!l || l === 'ko') { readyPromise = Promise.resolve(); apply(); return readyPromise; }
    /* 사전은 언어별 파일 하나(shared/lang/common.<lang>.json)만 씁니다.
       페이지마다 다른 파일을 두면 방·게임처럼 공통 문구가 섞이는 곳에서 빠지는 키가 생겨요. */
    readyPromise = fetchJson(base + 'lang/common.' + l + '.json').then(function (d) {
      if (d) Object.keys(d).forEach(function (k) { dict[k] = d[k]; });
      buildPatterns();
      /* 언어를 오갈 때도 쓸 수 있게 번역문 → 원문 표를 계속 쌓아 둡니다 */
      Object.keys(dict).forEach(function (k) {
        var v = dict[k];
        if (typeof v === 'string' && v) rev[norm(v)] = k;
      });
      apply();
    });
    return readyPromise;
  }

  /* ── 번역 조회 ─────────────────────────────────────────── */
  function norm(s) {
    return String(s).replace(/\s+/g, ' ').trim();
  }

  function t(str) {
    if (!str || lang === 'ko' || !lang) return str;
    var k = norm(str);
    if (!k) return str;
    if (dict[k] != null) return dict[k];
    for (var i = 0; i < patterns.length; i++) {
      var p = patterns[i];
      var m = k.match(p.re);
      if (!m) continue;
      var out = dict[p.key];
      for (var j = 0; j < p.count; j++) {
        out = out.replace('{' + j + '}', m[j + 1]);
      }
      return out;
    }
    return str;
  }

  /* ── DOM 적용 ──────────────────────────────────────────── */
  var orig = new WeakMap();   /* TextNode → 원문 */
  var rev = Object.create(null);   /* 번역문 → 원문 (앱이 번역된 글자를 다시 복사해 그릴 때 대비) */

  function sourceOf(text) {
    var k = norm(text);
    return rev[k] != null ? rev[k] : text;
  }

  var ATTR_SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1 };

  function shouldSkip(el) {
    if (!el) return true;
    if (SKIP_TAGS[el.tagName]) return true;
    if (el.closest('[data-no-i18n]')) return true;
    if (el.isContentEditable) return true;
    return false;
  }

  /* 속성은 textarea·input 의 placeholder/title/aria-label 도 번역해야 해서
     따로 판단합니다. (value 는 사용자가 쓴 글일 수 있어 건드리지 않음) */
  function shouldSkipAttr(el) {
    if (!el) return true;
    if (ATTR_SKIP[el.tagName]) return true;
    if (el.closest('[data-no-i18n]')) return true;
    return false;
  }

  function applyText(node) {
    var el = node.parentElement;
    if (!el || shouldSkip(el)) return;
    var raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    /* 번역은 항상 «처음 한국어 원문»을 기준으로 합니다.
       (EN → JA 처럼 언어를 바꿔도 영어 문장을 다시 일본어로 찾는 일이 없도록) */
    if (!orig.has(node)) orig.set(node, sourceOf(raw));
    var src = orig.get(node);
    /* 예전에 번역문을 원문으로 잘못 기억한 경우 되돌리기 */
    if (lang !== 'ko' && rev[norm(src)] != null) src = rev[norm(src)];
    var out = (lang && lang !== 'ko') ? t(src) : src;
    if (out === raw) return;
    /* 문장이 인라인 태그로 잘린 경우 앞뒤 공백을 유지해야 단어가 붙지 않아요 */
    var lead = (raw.match(/^\s*/) || [''])[0];
    var trail = (raw.match(/\s*$/) || [''])[0];
    var painted = lead + out + trail;
    if (node.nodeValue !== painted) node.nodeValue = painted;
  }

  function applyAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (shouldSkipAttr(el)) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var v = el.getAttribute(a);
      if (!v || !v.trim()) return;
      var store = orig.get(el);
      if (!store) { store = {}; orig.set(el, store); }
      if (!(a in store)) store[a] = sourceOf(v);
      var src = store[a];
      var out = lang && lang !== 'ko' ? t(src) : src;
      if (el.getAttribute(a) !== out) el.setAttribute(a, out);
    });
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { applyText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) applyAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 1) applyAttrs(n);
      else applyText(n);
    }
  }

  function apply() {
    if (!document.body) return;
    applying = true;
    try {
      walk(document.body);
      applyTitle();
      syncBar();
    } finally {
      applying = false;
    }
  }

  function applyTitle() {
    var ttl = orig.get(document);
    if (!ttl) { ttl = { title: document.title }; orig.set(document, ttl); }
    var out = lang && lang !== 'ko' ? t(ttl.title) : ttl.title;
    if (document.title !== out) document.title = out;
  }

  function queue() {
    if (queued || applying) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      apply();
    });
  }

  /* ── 언어 바꾸기 ───────────────────────────────────────── */
  function setLang(l) {
    if (CODES.indexOf(l) < 0) l = 'ko';
    lang = l;
    hasChosen = true;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    var meta = LANGS.filter(function (x) { return x.code === l; })[0] || LANGS[0];
    document.documentElement.setAttribute('lang', meta.html);
    load(l).then(function () {
      document.dispatchEvent(new CustomEvent('skz:lang', { detail: { lang: l } }));
      syncBar();
      syncPicker();
    });
  }

  function onChange(fn) { document.addEventListener('skz:lang', fn); }

  /* ── 상단 언어 버튼 ────────────────────────────────────── */
  function injectStyle() {
    if (document.getElementById('skz-i18n-style')) return;
    var st = document.createElement('style');
    st.id = 'skz-i18n-style';
    st.textContent = [
      /* ── 상단 언어 바 ─────────────────────────────────────────────
         화면 맨 위에 얇은 띠(--skz-bar-h)로 자리를 차지하고, 그 아래에 페이지 내용이
         시작합니다. 예전에는 우측 상단에 떠 있는 알약이라 방·게임의 BGM 버튼과
         같은 자리에 겹쳤어요(2026-12-10 피드백). 이제 띠 높이만큼 본문을 내려
         어떤 화면에서도 겹치지 않습니다. */
      ':root{--skz-bar-h:36px}',
      '.skz-langbar{position:fixed;top:0;left:0;right:0;height:var(--skz-bar-h);z-index:9000;display:flex;align-items:center;justify-content:flex-end;gap:2px;',
        'background:rgba(255,255,255,.94);border-bottom:1px solid rgba(0,0,0,.09);border-radius:0;',
        'padding:0 max(8px,env(safe-area-inset-right)) 0 8px;box-shadow:0 1px 8px rgba(20,10,40,.07);',
        'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
        'font-family:system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1}',
      '.skz-langbar button{appearance:none;border:0;background:transparent;color:#4a4458;cursor:pointer;',
        'font:600 11px/1 system-ui,-apple-system,sans-serif;letter-spacing:.03em;padding:0 9px;border-radius:999px;',
        'height:30px;min-width:31px;text-align:center;transition:background .15s,color .15s}',
      '.skz-langbar button[aria-pressed="true"]{background:#2a1640;color:#fff}',
      '.skz-langbar button:hover{background:rgba(42,22,64,.10)}',
      '.skz-langbar button[aria-pressed="true"]:hover{background:#2a1640}',
      '.skz-langpick{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin:10px 0 4px}',
      '.skz-langpick-label{font:600 11px/1 system-ui,sans-serif;letter-spacing:.06em;color:#8b8497;margin-right:2px}',
      '.skz-langpick button{appearance:none;cursor:pointer;border:1px solid rgba(0,0,0,.14);background:#fff;color:#3b3348;',
        'font:600 12px/1 system-ui,-apple-system,sans-serif;padding:7px 12px;border-radius:999px;transition:all .15s}',
      '.skz-langpick button[aria-pressed="true"]{background:#2a1640;border-color:#2a1640;color:#fff}',
      '.skz-langpick button:hover{border-color:#2a1640}',
      noBar ? '' : 'body{padding-top:var(--skz-bar-h)}',
      /* 해시(#메뉴)로 이동하거나 scrollIntoView 할 때도 바 높이만큼 여백을 두고 내려옵니다 */
      'html{scroll-padding-top:calc(var(--skz-bar-h) + 8px)}',
      '@media (max-width:520px){.skz-langbar{height:var(--skz-bar-h)}',
        '.skz-langbar button{padding:0 8px;font-size:10.5px;min-width:29px;height:28px}}',
      '@media print{.skz-langbar{display:none}}',
      /* CSS 로 그리는 글자(지금 · , 현재 화면 표시)도 언어에 맞게 */
      'html[lang="en"] .menu-now::before{content:"Now · "}',
      'html[lang="ja"] .menu-now::before{content:"今 · "}',
      'html[lang="zh"] .menu-now::before{content:"现在 · "}',
      /* 하우스 메인의 한국어 부제 알약은 다른 언어에서 제목과 겹치므로 숨김 */
      'html:not([lang="ko"]) .intro .title .t-kr{display:none}',
      /* ── 모달·라이트박스가 열리면 언어 바는 비켜갑니다 (2026-12-14) ──────
         사진 크게 보기(라이트박스)나 팝업을 열면 오른쪽 위 닫기(✕) 버튼 자리에
         이 바(z-index 9000)가 덮여 버튼이 가려지고 눌리지 않았어요.
         어떤 모달이든 열려 있으면(body.skz-has-modal) 바를 위로 접어 숨기고,
         닫히면 원래대로 내려옵니다. 아래 :has() 규칙은 자바스크립트가 상태를
         붙이기 전 한 순간을 위한 안전망입니다(늘 떠 있는 요소와 겹치지 않도록
         hidden 속성으로 닫히는 것만 골랐습니다). */
      '.skz-langbar{transition:opacity .15s ease,transform .15s ease,visibility .15s ease}',
      /* ① 실제로 바를 숨기는 규칙 — 모든 브라우저에서 동작해야 하므로 :has() 와 섮지 않게 따로 */
      'body.skz-has-modal .skz-langbar{opacity:0!important;pointer-events:none!important;',
        'visibility:hidden!important;transform:translateY(-100%)!important;z-index:-1!important}',
      /* ② 자바스크립트가 상태를 붙이기 전 한 순간을 막는 안전망 (지원 브라우저에서만) */
      '@supports selector(:has(*)){',
        'body:has(.lightbox:not([hidden])) .skz-langbar,',
        'body:has(.modal:not([hidden])) .skz-langbar,',
        'body:has(.g-modal:not([hidden])) .skz-langbar,',
        'body:has(.invite:not([hidden])) .skz-langbar,',
        'body:has(.overlay:not([hidden])) .skz-langbar,',
        'body:has(.sheet:not([hidden])) .skz-langbar,',
        'body:has(.resume-overlay:not([hidden])) .skz-langbar,',
        'body:has(.resume-choice:not([hidden])) .skz-langbar{',
          'opacity:0!important;pointer-events:none!important;visibility:hidden!important;',
          'transform:translateY(-100%)!important;z-index:-1!important}',
      '}',
      /* 라이트박스 닫기 버튼은 노치·상태바 있는 기기에서도 손이 닿게 */
      '.lightbox .lb-close{top:max(14px,calc(env(safe-area-inset-top,0px) + 10px))!important;',
        'right:max(14px,calc(env(safe-area-inset-right,0px) + 10px))!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function makeButtons(cls) {
    var wrap = document.createElement('div');
    wrap.className = cls;
    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.lang = l.code;
      b.textContent = l.short;
      b.setAttribute('aria-label', l.label);
      b.setAttribute('aria-pressed', String(lang === l.code));
      b.addEventListener('click', function () { setLang(l.code); });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function bar() {
    var el = document.querySelector('.skz-langbar');
    if (el) return el;
    el = makeButtons('skz-langbar');
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Language');
    (document.body || document.documentElement).appendChild(el);
    return el;
  }

  function syncBar() {
    if (noBar) return;
    var b = bar();
    Array.prototype.forEach.call(b.querySelectorAll('button'), function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === (lang || '')));
    });
  }

  /* ── 모달 열림 감지 → 언어 바 숨김 ──────────────────────
     라이트박스·결과 모달·초대장·관리자 창…… 어떤 팝업이 열려도 상단 바가
     닫기(✕) 버튼을 덮지 않도록, 모달이 하나라도 떠 있으면 body 에
     `skz-has-modal` 을 붙입니다(위 CSS 가 바를 접어 숨깁니다).
     · 닫히는 방식이 hidden 속성이든 class 든 inline style 이든 모두 따라갑니다.
     · 이름을 모르는 팝업도 잡도록 화면을 거의 다 덮는 고정 레이어를 함께 봅니다. */
  var MODAL_HINT = '[class*="modal" i],[id*="modal" i],[class*="overlay" i],[id*="overlay" i],' +
    '[class*="lightbox" i],[id*="lightbox" i],[class*="dialog" i],[class*="popup" i],' +
    '[class*="invite" i],[class*="sheet" i],[class*="resume" i],[role="dialog"],[aria-modal="true"]';
  /* hidden 속성이 아닌 class 로 닫히는 팝업이 있어도 이 목록은 늘 ‘지금 보이는지’를 따집니다 */
  var MODAL_EXACT = '.lightbox,.modal,.g-modal,.invite,.overlay,.sheet,.resume-overlay,' +
    '.resume-choice,.modal-wrap,.dialog,[role="dialog"],[aria-modal="true"]';
  var modalWatchStarted = false;
  var modalTick = 0;
  var modalSettle = 0;
  var scanAt = 0;
  var scanResult = false;      /* 느린 길 마지막 결과 — 300ms 안에 다시 물을 때 그대로 답합니다 */

  function shown(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hidden) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    if (el.closest('[hidden]')) return false;
    var cs = window.getComputedStyle(el);
    /* opacity 는 보지 않습니다 — 팝업은 대개 opacity 0→1 로 떠오르기 때문에
       열린 직후에 물어보면 아직 0 이라 ‘닫힌 것’으로 잘못 읽힙니다. */
    if (!cs || cs.display === 'none' || cs.visibility === 'hidden') return false;
    return el.getClientRects().length > 0;
  }

  /* 화면을 거의 다 덮는 고정/절대 레이어인지 — 클래스 이름을 몰라도 잡는 안전망 */
  function coversScreen(el) {
    var r = el.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (!vw || !vh || !r.width || !r.height) return false;
    if (r.width < vw * 0.6 || r.height < vh * 0.5) return false;
    var cs = window.getComputedStyle(el);
    if (!cs || (cs.position !== 'fixed' && cs.position !== 'absolute')) return false;
    if (cs.pointerEvents === 'none') return false;          /* 배경 장식은 제외 */
    var z = parseInt(cs.zIndex, 10);
    return isNaN(z) || z >= 10;                             /* z 0~3 배경 장식은 제외 */
  }

  function modalOpenNow() {
    var i, el;
    /* ① 빠른 길: hidden 속성으로 닫히는 대표 팝업들 */
    var quick = document.querySelectorAll(
      '.lightbox:not([hidden]),.modal:not([hidden]),.g-modal:not([hidden]),.invite:not([hidden]),' +
      '.overlay:not([hidden]),.sheet:not([hidden]),.resume-overlay:not([hidden]),.resume-choice:not([hidden])');
    for (i = 0; i < quick.length; i++) {
      if (shown(quick[i])) return true;
    }
    /* ② 느린 길(이름·방식이 다른 팝업): 300ms 에 한 번만 훑습니다 */
    var now = Date.now();
    if (now - scanAt < 300) return scanResult;
    scanAt = now;
    scanResult = false;
    var cand = document.querySelectorAll(MODAL_HINT);
    for (i = 0; i < cand.length; i++) {
      el = cand[i];
      if (!shown(el)) continue;
      if (el.matches(MODAL_EXACT) || coversScreen(el)) { scanResult = true; break; }
    }
    return scanResult;
  }

  function checkModalState() {
    if (noBar || !document.body) return;
    var open = modalOpenNow();
    var has = document.body.classList.contains('skz-has-modal');
    if (open === has) return;
    if (open) document.body.classList.add('skz-has-modal');
    else document.body.classList.remove('skz-has-modal');
  }

  function scheduleModalCheck() {
    if (noBar) return;
    if (!modalTick) {
      var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
      modalTick = raf(function () { modalTick = 0; checkModalState(); });
    }
    /* 열리는 애니메이션·레이아웃이 끝난 뒤 한 번 더 — 첫 순간에 놓친 것을 스스로 바로잡습니다 */
    if (!modalSettle) {
      modalSettle = setTimeout(function () { modalSettle = 0; checkModalState(); }, 160);
    }
  }

  function watchModals() {
    if (noBar || modalWatchStarted || !document.body) return;
    modalWatchStarted = true;
    checkModalState();
    /* 열고 닫는 순간을 바로 따라가기 (hidden·class·style·aria-hidden) */
    if (window.MutationObserver) {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'childList' && (m.addedNodes.length || m.removedNodes.length)) { scheduleModalCheck(); return; }
          if (m.type === 'attributes') { scheduleModalCheck(); return; }
        }
      }).observe(document.body, {
        childList: true, subtree: true,
        attributes: true, attributeFilter: ['hidden', 'style', 'class', 'aria-hidden']
      });
    }
    /* 페이지 스크립트가 바를 직접 건드리는 경우까지 대비한 가벼운 신호들 */
    document.addEventListener('click', scheduleModalCheck, true);
    document.addEventListener('keydown', scheduleModalCheck, true);
    window.addEventListener('pageshow', scheduleModalCheck);
    window.addEventListener('resize', scheduleModalCheck);
    setTimeout(checkModalState, 250);
    setTimeout(checkModalState, 1200);
  }

  /* ── 초대장 안 1차 언어 선택 ───────────────────────────── */
  function picker() {
    var box = document.createElement('div');
    box.className = 'skz-langpick';
    var lab = document.createElement('span');
    lab.className = 'skz-langpick-label';
    lab.textContent = 'LANGUAGE';
    box.appendChild(lab);
    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.lang = l.code;
      b.textContent = l.label;
      b.setAttribute('aria-pressed', String(lang === l.code));
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        setLang(l.code);
      });
      box.appendChild(b);
    });
    return box;
  }

  function syncPicker() {
    Array.prototype.forEach.call(document.querySelectorAll('.skz-langpick'), function (box) {
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.lang === (lang || '')));
      });
    });
  }

  function mountPicker() {
    if (noBar) return;
    /* 8개 방: 초대장 카드 안, 배지 아래(맨 위) */
    var card = document.querySelector('#inviteModal .invite-card, .invite-card');
    if (card && !card.querySelector('.skz-langpick')) {
      var badge = card.querySelector('.invite-badge');
      var box = picker();
      if (badge && badge.nextSibling) card.insertBefore(box, badge.nextSibling);
      else card.insertBefore(box, card.firstChild ? card.firstChild.nextSibling || card.firstChild : null);
      if (!box.parentNode) card.appendChild(box);
    }
    /* 하우스 메인: 인트로 헤더 맨 위에 인라인으로 */
    if (page === 'house') {
      var intro = document.querySelector('.intro');
      if (intro && !intro.querySelector('.skz-langpick')) {
        var b2 = picker();
        b2.classList.add('skz-langpick-inline');
        intro.insertBefore(b2, intro.firstChild);
      }
    }
  }

  /* ── alert / confirm / prompt 글자도 번역 ──────────────── */
  function patchDialogs() {
    if (window.__skzDialogPatched) return;
    window.__skzDialogPatched = true;
    var a = window.alert, c = window.confirm, p = window.prompt;
    window.alert = function (msg) { return a.call(window, t(msg)); };
    window.confirm = function (msg) { return c.call(window, t(msg)); };
    window.prompt = function (msg, def) { return p.call(window, t(msg), def); };
  }

  /* 해시(#cake·#game 등)로 바로 들어왔을 때, 그 화면이 상단 언어 바 뒤로 숨지 않게
     한 번만 살짝 내려 줍니다. (앱이 자기 스크롤을 마친 뒤 실행) */
  function alignHashTarget() {
    var id = (location.hash || '').replace('#', '');
    if (!id || id === 'admin') return;
    var el = document.getElementById(id) || document.getElementById('view-' + id);
    if (!el) return;
    var barH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--skz-bar-h')) || 36;
    var top = el.getBoundingClientRect().top;
    if (top < barH - 2) window.scrollTo(0, Math.max(0, (window.pageYOffset || 0) + top - barH));
  }

  /* ── 시작 ──────────────────────────────────────────────── */
  function init() {
    base = scriptBase();
    page = detectPage();
    injectStyle();
    patchDialogs();
    if (lang) {
      var meta = LANGS.filter(function (x) { return x.code === lang; })[0];
      if (meta) document.documentElement.setAttribute('lang', meta.html);
    }
    mountPicker();
    syncBar();
    applyTitle();
    watchModals();   /* 열려 있는 팝업이 있으면 상단 언어 바를 숨깁니다 */
    setTimeout(alignHashTarget, 700);
    window.addEventListener('hashchange', function () {
      setTimeout(alignHashTarget, 80);
      setTimeout(alignHashTarget, 600);
    });
    load(lang || 'ko').then(function () {
      apply();
      syncPicker();
        /* 초대장이 나중에 열리거나 다시 그려질 때도 선택 바가 유지되게 */
      if (observer) return;
      observer = new MutationObserver(function (muts) {
        if (applying) return;
        var need = false;
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'childList' && m.addedNodes && m.addedNodes.length) { need = true; break; }
          if (m.type === 'characterData') { need = true; break; }
          /* 나중에 스크립트가 바꿔 넣는 placeholder·title·aria-label 도 따라가기 */
          if (m.type === 'attributes' && m.target && m.target.nodeType === 1) {
            applyAttrs(m.target);
            continue;
          }
        }
        if (need) { mountPicker(); queue(); }
      });
      observer.observe(document.body, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ATTRS
      });
    });
  }

  window.SKZI18N = {
    get lang() { return lang || 'ko'; },
    get chosen() { return hasChosen; },
    get page() { return page; },
    langs: LANGS,
    t: t,
    setLang: setLang,
    apply: apply,
    onChange: onChange,
    remount: function () { mountPicker(); syncBar(); syncPicker(); },
    checkModal: checkModalState
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
