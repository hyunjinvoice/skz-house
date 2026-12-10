/* ==========================================================================
   PICK! 0320 · 생일 축하카드 꾸미기 & 포토존(광장)
   --------------------------------------------------------------------------
   · 꾸미기: 배경 사진(내 사진 / 관리자 등록 사진) · 스티커 120여 종 ·
     무료 글꼴 12종 · 글씨 색/크기 · PNG 저장 · 포토존 업로드
   · 포토존: 폴라로이드처럼 걸린 카드 · 하트 · 🚨 신고 ·
     4자리 비밀번호로 내 카드 수정/삭제 · 기기당 하루 1장 업로드
   · 카드 그림은 1080×1350 캔버스 하나로 그리고, 화면 미리보기와
     저장 PNG 가 똑같이 나오도록 했어요. 업로드한 카드는 브라우저
     저장소(IndexedDB)에 'idb://card-…' 주소로 보관합니다.
   ========================================================================== */
window.PickCard = (function () {
  const CFG = window.PICK_CONFIG || {};
  const el = (id) => document.getElementById(id);

  const W = 1080, H = 1350;
  const PHOTO = { x: 40, y: 40, w: W - 80, h: 930 };
  const LS_CARDS = 'pick0320.cards.v1';
  const LS_LIKED = 'pick0320.cardLikedByMe.v1';
  const LS_DAY = 'pick0320.cardDay.v1';
  const LS_BGS = 'pick0320.cardbgs.v1';        // 관리자가 등록한 기본 배경 사진
  const LS_USERBGS = 'pick0320.carduserbgs.v1'; // 방문자가 직접 올린 내 사진 (관리자 목록과 분리)
  const LS_HIDDEN = 'pick0320.cardsHidden.v1';

  const COLORS = ['#d63f7c', '#ff7fae', '#ff5c9d', '#f7c948', '#ff9f1c', '#8fdbc7', '#6b53a8', '#5b8def', '#3f3f46', '#ffffff'];

  /* ── 스티커 120여 종 ─────────────────────────────────── */
  /* ── 스티커 목록 ────────────────────────────────────────
     2026-12-03 · 기기(OS)에 따라 네모/가로줄로 깨지는 최신 이모지
     (Unicode 13.0 이상: 🩷 🩵 🩶 🫶 🫧 🪩 🪷 🪻 🫅 🪼 🪅 🪆 🪡 🪢 🧋 ❤️‍🔥 등)는
     목록에서 빼고, 어떤 기기에서도 똑같이 보이는 커스텀 SVG 스티커를 넣었어요.
     그래도 기기에 없는 글자는 paintStickers 에서 한 번 더 걸러 냅니다. */
  const STICKERS = [
    { cat: '하트', icon: '💗', list: ['💗', '💖', '💘', '💕', '💞', '💓', '💙', '💜', '🤍', '🖤', '💚', '💛', '🧡', '❤️', '💝', '💟', '♥️'] },
    { cat: '별·반짝이', icon: '✨', list: ['⭐', '🌟', '✨', '💫', '🌠', '🌙', '☀️', '🌞', '🔆', '🌝', '🎇', '🎆', '✴️', '❇️', '🔮', '💎'] },
    { cat: '리본·보우', icon: '🎀', list: ['🎀', '🎗️', '🩰', '🧵', '🎁', '🎊', '🎉', '🥳', '👑'] },
    { cat: '케이크·초', icon: '🎂', list: ['🎂', '🍰', '🧁', '🕯️', '🍭', '🍬', '🍫', '🍪', '🥮', '🍩', '🍨', '🍧', '🥂', '🍾'] },
    { cat: '꽃·나비', icon: '🌸', list: ['🌸', '🌷', '🌹', '🌺', '🌻', '🌼', '💐', '🏵️', '🌿', '🍀', '🍃', '🦋', '🐝', '🌱', '🌾', '🌵'] },
    { cat: '테이프·프레임', icon: '📎', list: ['📎', '🖇️', '📌', '📍', '🔖', '🏷️', '📷', '🎞️', '🖼️', '💌', '📮', '📝'] },
    { cat: '동물·키치', icon: '🐾', list: ['svg:dumpling', '🐰', '🐻', '🐼', '🐨', '🦊', '🐱', '🐶', '🐹', '🐥', '🐣', '🦄', '🐸', '🐙', '🐞', '🐳', '🥟', '🍄', '👾', '🌈'] },
    { cat: '생일·파티', icon: '🎈', list: ['🎈', '🎏', '🎐', '🎠', '🎡', '🎪', '🎭', '🃏', '🀄', '🧸'] }
  ];

  /* ── 커스텀 SVG 스티커 (만두) ──────────────────────────
     이모지가 아니라 그림이라 어떤 OS·브라우저에서도 절대 깨지지 않고,
     미리보기 · PNG 저장 · 포토존 업로드 모두 같은 그림으로 그려져요. */
  const SVG_STICKERS = {
    'svg:dumpling': {
      label: '만두',
      svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">' +
        '<defs><linearGradient id="db" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffefa"/><stop offset="1" stop-color="#f6e9cf"/></linearGradient></defs>' +
        '<path d="M18 80c0 20 20 32 46 32s46-12 46-32c0-13-8-22-20-26 3-9-2-17-10-20-6-2-12 0-16 4-4-4-10-6-16-4-8 3-13 11-10 20-12 4-20 13-20 26z" fill="url(#db)" stroke="#e4cba6" stroke-width="2.6"/>' +
        '<path d="M64 30c-4 6-6 14-6 22M64 30c4 6 6 14 6 22M46 40c2 8 6 14 12 18M82 40c-2 8-6 14-12 18" fill="none" stroke="#dcc09a" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="46" cy="82" rx="6.4" ry="7.4" fill="#3b2b33"/><ellipse cx="82" cy="82" rx="6.4" ry="7.4" fill="#3b2b33"/>' +
        '<circle cx="48" cy="79.4" r="2.4" fill="#fff"/><circle cx="84" cy="79.4" r="2.4" fill="#fff"/>' +
        '<path d="M58 92c2 3 10 3 12 0" fill="none" stroke="#b9768c" stroke-width="2.6" stroke-linecap="round"/>' +
        '<ellipse cx="34" cy="92" rx="7" ry="4.4" fill="#ffc2d4" opacity=".8"/><ellipse cx="94" cy="92" rx="7" ry="4.4" fill="#ffc2d4" opacity=".8"/>' +
        '</svg>'
    }
  };

  function isSvgToken(e) { return typeof e === 'string' && e.indexOf('svg:') === 0; }
  function svgSrc(e) {
    const it = SVG_STICKERS[e];
    if (!it) return '';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(it.svg);
  }
  function stickerLabel(e) {
    if (isSvgToken(e)) return (SVG_STICKERS[e] && SVG_STICKERS[e].label) || '스티커';
    return e;
  }

  /* 기기에 없는 글자(두부·가로줄) 걸러 내기 — U+10FFFF 모양과 픽셀이 같으면 미지원 */
  const glyphOkCache = new Map();
  function glyphOk(ch) {
    if (!ch) return false;
    if (glyphOkCache.has(ch)) return glyphOkCache.get(ch);
    let ok = true;
    try {
      const c = document.createElement('canvas');
      c.width = 48; c.height = 48;
      const g = c.getContext('2d', { willReadFrequently: true });
      const shot = function (t) {
        g.clearRect(0, 0, 48, 48);
        g.font = '32px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#000';
        g.fillText(t, 24, 24);
        return g.getImageData(0, 0, 48, 48).data;
      };
      const a = shot(ch);
      const b = shot('\u{10FFFF}');
      let same = true;
      for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) { same = false; break; } }
      let blank = true;
      for (let i = 3; i < a.length; i += 4) { if (a[i]) { blank = false; break; } }
      ok = !same && !blank;
    } catch (e) { ok = true; }
    glyphOkCache.set(ch, ok);
    return ok;
  }
  function safeList(catIndex) {
    const list = (STICKERS[catIndex] || STICKERS[0]).list;
    return list.filter(function (e) { return isSvgToken(e) || glyphOk(e); });
  }

  /* SVG 스티커 이미지 미리 불러오기 (미리보기 · 저장 · 업로드 공용) */
  const svgImgs = {};
  let svgReady = null;
  function ensureSvgReady() {
    if (svgReady) return svgReady;
    svgReady = Promise.all(Object.keys(SVG_STICKERS).map(function (k) {
      return new Promise(function (resolve) {
        const im = new Image();
        im.onload = function () { svgImgs[k] = im; resolve(); };
        im.onerror = function () { resolve(); };
        im.src = svgSrc(k);
      });
    }));
    return svgReady;
  }

  function initialBg() {
    const a = adminBgs()[0];
    return a && a.src ? a.src : 'gradient';
  }
  const state = {
    bg: initialBg(),
    stickers: [],
    text: { msg: '현진아 생일 축하해! 🎂', font: 'Nanum Pen Script', size: 46, color: '#d63f7c' }
  };
  let selected = -1;
  let cat = 0;
  let editingId = '';
  let drag = null;
  let inited = false;
  const imgCache = new Map();

  /* ── 작은 유틸 ───────────────────────────────────────── */
  function readJSON(key, fb) {
    try {
      const raw = localStorage.getItem(key);
      const v = raw ? JSON.parse(raw) : fb;
      return v == null ? fb : v;
    } catch (e) { return fb; }
  }
  function writeJSON(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  /* 저장소(IndexedDB)를 못 쓰는 환경(사생활 보호 모드 등)에서는 dataURL 로 보관 */
  async function putImage(id, dataUrl) {
    try {
      if (window.PickMedia && window.PickMedia.put) return await window.PickMedia.put(id, dataUrl);
    } catch (e) { /* 아래로 */ }
    return dataUrl;
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'card-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }
  function deviceId() {
    return (window.PickReports && window.PickReports.deviceId) ? window.PickReports.deviceId() : 'dev';
  }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function hash4(pw) {
    /* 4자리 확인용 짧은 해시 (평문 저장을 피하려는 용도) */
    let h = 2166136261;
    const s = 'pick0320:' + String(pw);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function toast(msg, kind) { if (window.PickApp) window.PickApp.toast(msg, kind); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function fontCss(font) {
    const list = CFG.FONTS || [];
    const hit = list.filter(function (f) { return f.id === font; })[0];
    return hit ? hit.css : "'Nanum Pen Script', cursive";
  }
  function fontId(font) {
    const list = CFG.FONTS || [];
    return list.some(function (f) { return f.id === font; }) ? font : (list[1] ? list[1].id : 'default');
  }

  /* ── 배경 목록 ───────────────────────────────────────── */
  function defaultBgs() {
    const out = [{ src: 'gradient', label: '핑크 그라데이션' }];
    const content = (window.PickCMS && window.PickCMS.data && window.PickCMS.data.gallery) || [];
    content.slice(0, 6).forEach(function (g, i) {
      const src = g.thumb || g.src;
      if (src) out.push({ src: src, label: '현진 사진 ' + (i + 1) });
    });
    return out;
  }
  function adminBgs() {
    const list = readJSON(LS_BGS, []);
    return Array.isArray(list) ? list : [];
  }
  function userBgs() {
    const list = readJSON(LS_USERBGS, []);
    return Array.isArray(list) ? list : [];
  }
  function allBgs() {
    return adminBgs()
      .map(function (b) { return Object.assign({}, b, { kind: 'admin' }); })
      .concat(userBgs().map(function (b) { return Object.assign({}, b, { kind: 'user' }); }))
      .concat(defaultBgs().map(function (b) { return Object.assign({}, b, { kind: 'default' }); }));
  }
  function saveBgs(list) { writeJSON(LS_BGS, list); }
  function saveUserBgs(list) { writeJSON(LS_USERBGS, list); }

  /* ── 카드 저장소 ─────────────────────────────────────── */
  /* 예시 카드는 사진 파일 대신 '설계도'만 두고, 화면에서 그때그때 그립니다.
     (배포 파일 수를 늘리지 않으면서 진짜 편집기 결과와 똑같이 보여요) */
  function samples() {
    return [
      {
        id: 'sample-1', nick: '감별사 1호', msg: '현진아 태어나 줘서 고마워! 올해도 반짝반짝 🩷',
        hearts: 12, isSample: true, created_at: '2026-12-01T10:00:00.000Z',
        design: {
          bg: 'assets/gallery/jin-1.jpg',
          stickers: [
            { e: '🎂', x: 150, y: 150, s: 140, r: -0.2 }, { e: '💗', x: 900, y: 190, s: 120, r: 0.25 },
            { e: '⭐', x: 520, y: 120, s: 80, r: 0 }, { e: '🌸', x: 210, y: 880, s: 110, r: 0.1 },
            { e: '🎀', x: 820, y: 880, s: 150, r: -0.15 }
          ],
          text: { msg: '현진아 생일 축하해! 🎂', font: 'Nanum Pen Script', size: 52, color: '#d63f7c' }
        }
      },
      {
        id: 'sample-2', nick: '스테이', msg: '0320 생일 축하해 🎂 우리 같이 오래 보자!',
        hearts: 9, isSample: true, created_at: '2026-12-01T11:00:00.000Z',
        design: {
          bg: 'assets/gallery/jin-3.jpg',
          stickers: [
            { e: '💗', x: 160, y: 170, s: 120, r: 0.2 }, { e: '💘', x: 900, y: 160, s: 130, r: -0.2 },
            { e: '💙', x: 880, y: 850, s: 120, r: 0.15 }, { e: '⭐', x: 520, y: 140, s: 90, r: 0 },
            { e: '✨', x: 960, y: 500, s: 80, r: 0.3 }, { e: '🌙', x: 150, y: 540, s: 90, r: -0.25 },
            { e: '🐰', x: 540, y: 540, s: 110, r: 0 }
          ],
          text: { msg: '0320 HAPPY HYUNJIN DAY 💗', font: 'Jua', size: 44, color: '#ff5c9d' }
        }
      },
      {
        id: 'sample-3', nick: '바보라차', msg: '오늘 하루 세상에서 제일 행복하게 🎀',
        hearts: 7, isSample: true, created_at: '2026-12-01T12:00:00.000Z',
        design: {
          bg: 'assets/gallery/jin-4.jpg',
          stickers: [
            { e: '🌸', x: 170, y: 160, s: 130, r: 0.15 }, { e: '🌷', x: 520, y: 150, s: 110, r: 0 },
            { e: '🌹', x: 900, y: 180, s: 110, r: -0.2 }, { e: '🪡', x: 150, y: 520, s: 85, r: -0.3 },
            { e: '🌝', x: 950, y: 540, s: 85, r: 0.4 }, { e: '🦋', x: 200, y: 860, s: 140, r: -0.1 },
            { e: '🌠', x: 880, y: 850, s: 110, r: 0.2 }
          ],
          text: { msg: '늘 반짝이는 너의 하루가 되길 🌟', font: 'Gowun Batang', size: 42, color: '#6b53a8' }
        }
      }
    ];
  }
  function hiddenSamples() {
    const l = readJSON(LS_HIDDEN, []);
    return Array.isArray(l) ? l : [];
  }
  function storedCards() {
    const list = readJSON(LS_CARDS, []);
    return Array.isArray(list) ? list : [];
  }
  function allCards() {
    const hid = hiddenSamples();
    return samples().filter(function (s) { return hid.indexOf(s.id) < 0; })
      .concat(storedCards());
  }
  function saveCards(list) { writeJSON(LS_CARDS, list); }
  function findCard(id) {
    return allCards().filter(function (c) { return String(c.id) === String(id); })[0] || null;
  }
  function byDevice() {
    const dev = deviceId();
    return storedCards().filter(function (c) { return c.device === dev; });
  }
  function dayState() {
    const s = readJSON(LS_DAY, {});
    if (!s || s.day !== todayKey()) return { day: todayKey(), count: 0 };
    return { day: s.day, count: Number(s.count) || 0 };
  }
  function setDayCount(n) { writeJSON(LS_DAY, { day: todayKey(), count: n }); }

  /* ── 이미지 캐시 ─────────────────────────────────────── */
  function resolveSrc(src) {
    if (!src) return '';
    if (/^idb:\/\//i.test(src)) return (window.PickViews && window.PickViews.mediaSrc) ? window.PickViews.mediaSrc(src) : '';
    return src;
  }
  function loadImg(src) {
    const key = String(src || '');
    if (!key) return Promise.resolve(null);
    if (imgCache.has(key)) return Promise.resolve(imgCache.get(key));
    return new Promise(function (resolve) {
      const im = new Image();
      im.onload = function () { imgCache.set(key, im); resolve(im); };
      im.onerror = function () { imgCache.set(key, null); resolve(null); };
      im.src = resolveSrc(key);
    });
  }
  async function ensureImg(src) {
    if (!src || src === 'gradient') return null;
    let url = resolveSrc(src);
    if (!url && window.PickMedia && /^idb:\/\//i.test(src)) {
      try { url = await window.PickMedia.resolve(src); } catch (e) { url = ''; }
    }
    if (!url) return null;
    return loadImg(url);
  }

  /* ── 카드 그리기 (미리보기 · 저장 · 내보내기 공용) ───────── */
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, rr); return; }
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function emojiFont(size) {
    return size + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Noto Sans KR",sans-serif';
  }
  function wrapText(ctx, text, maxW) {
    const chars = String(text || '').split('');
    const lines = [];
    let line = '';
    chars.forEach(function (ch) {
      if (ch === '\n') { lines.push(line); line = ''; return; }
      const t = line + ch;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = ch; }
      else line = t;
    });
    if (line || !lines.length) lines.push(line);
    return lines.slice(0, 4);
  }

  function drawCard(ctx, d, bgImg, opts) {
    const o = opts || {};
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    /* 종이 */
    const paper = ctx.createLinearGradient(0, 0, W * 0.3, H);
    paper.addColorStop(0, '#fffdfa');
    paper.addColorStop(1, '#fff2f8');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255, 176, 205, .30)';
    for (let y = 26; y < H; y += 40) {
      for (let x = 26; x < W; x += 40) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    }

    /* 사진 영역 */
    ctx.save();
    roundRect(ctx, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, 30);
    ctx.clip();
    if (bgImg && bgImg.naturalWidth) {
      const s = Math.max(PHOTO.w / bgImg.naturalWidth, PHOTO.h / bgImg.naturalHeight);
      const dw = bgImg.naturalWidth * s, dh = bgImg.naturalHeight * s;
      ctx.drawImage(bgImg, PHOTO.x + (PHOTO.w - dw) / 2, PHOTO.y + (PHOTO.h - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(255, 190, 215, .10)';
      ctx.fillRect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
    } else {
      const g = ctx.createLinearGradient(PHOTO.x, PHOTO.y, PHOTO.x + PHOTO.w, PHOTO.y + PHOTO.h);
      g.addColorStop(0, '#ffd9e8');
      g.addColorStop(0.5, '#fff1f7');
      g.addColorStop(1, '#ffe3ee');
      ctx.fillStyle = g;
      ctx.fillRect(PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(214, 63, 124, .45)';
      ctx.font = emojiFont(120);
      ctx.fillText('🩷', W / 2, PHOTO.y + PHOTO.h / 2 - 30);
      ctx.font = '600 30px "Noto Sans KR", sans-serif';
      ctx.fillText('배경 사진을 골라 주세요', W / 2, PHOTO.y + PHOTO.h / 2 + 70);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 168, 201, .9)';
    ctx.lineWidth = 6;
    roundRect(ctx, PHOTO.x, PHOTO.y, PHOTO.w, PHOTO.h, 30);
    ctx.stroke();

    /* 스티커 */
    (d.stickers || []).forEach(function (st, i) {
      ctx.save();
      ctx.translate(st.x, st.y);
      ctx.rotate(st.r || 0);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = emojiFont(st.s);
      ctx.globalAlpha = (st.o == null ? 1 : Math.max(0.1, Math.min(1, Number(st.o) || 1)));
      if (i === selected && o.showSel) {
        ctx.strokeStyle = 'rgba(214, 63, 124, .9)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.strokeRect(-st.s * 0.52, -st.s * 0.52, st.s * 1.04, st.s * 1.04);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(214, 63, 124, .12)';
        ctx.fillRect(-st.s * 0.52, -st.s * 0.52, st.s * 1.04, st.s * 1.04);
      }
      /* 컬러 이모지도 fillStyle 의 알파를 곱해서 그려지기 때문에,
         선택 표시용 반투명 색이 남아 있으면 스티커가 흐려 보입니다.
         스티커는 불투명 검정으로 칠해 두고 투명도는 globalAlpha 로만 조절해요. */
      if (isSvgToken(st.e)) {
        const im = svgImgs[st.e];
        if (im) ctx.drawImage(im, -st.s / 2, -st.s / 2, st.s, st.s);
        else {
          ctx.fillStyle = '#ffe3ee';
          ctx.beginPath();
          ctx.arc(0, 0, st.s * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = '#000000';
        ctx.fillText(st.e, 0, 0);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    });

    /* 축하 문구 */
    const msg = (d.text && d.text.msg) || '';
    const size = (d.text && d.text.size) || 46;
    const color = (d.text && d.text.color) || '#d63f7c';
    const family = fontCss(d.text && d.text.font);
    const areaTop = PHOTO.y + PHOTO.h + 26;
    const areaH = H - areaTop - 78;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = '600 ' + size + 'px ' + family;
    const lines = wrapText(ctx, msg, W - 180).slice(0, 3);
    const lh = size * 1.34;
    const totalH = lines.length * lh;
    let ty = areaTop + (areaH - totalH) / 2 + lh / 2;
    lines.forEach(function (line) {
      ctx.fillStyle = color;
      ctx.fillText(line, W / 2, ty);
      ty += lh;
    });

    /* 아래 브랜드 줄 */
    ctx.fillStyle = 'rgba(214, 63, 124, .78)';
    ctx.font = '700 26px "Noto Sans KR", sans-serif';
    ctx.fillText('PICK! 0320 · HAPPY HYUNJIN DAY', W / 2, H - 44);

    if (o.showSel && selected < 0) { /* 선택 없음 */ }
    ctx.restore();
  }

  /* ── 미리보기 캔버스 ─────────────────────────────────── */
  let bgImg = null;
  let painting = false;
  async function paint() {
    const cv = el('edCanvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const want = state.bg;
    if (want === 'gradient') { bgImg = null; }
    else if (!bgImg || bgImg.__src !== want) {
      const im = await ensureImg(want);
      if (im) im.__src = want;
      bgImg = im;
    }
    try { await ensureSvgReady(); } catch (e) { /* 무시 */ }
    drawCard(ctx, state, bgImg, { showSel: true });
  }

  /* ── 카드 위 터치(드래그) ─────────────────────────────── */
  function toCard(ev) {
    const hit = el('edHit');
    const r = hit.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
  }
  function hitTest(pt) {
    for (let i = state.stickers.length - 1; i >= 0; i--) {
      const st = state.stickers[i];
      const dx = pt.x - st.x, dy = pt.y - st.y;
      const a = -(st.r || 0);
      const rx = dx * Math.cos(a) - dy * Math.sin(a);
      const ry = dx * Math.sin(a) + dy * Math.cos(a);
      const half = st.s * 0.54;
      if (Math.abs(rx) <= half && Math.abs(ry) <= half) return i;
    }
    return -1;
  }
  function bindCanvas() {
    const hit = el('edHit');
    if (!hit) return;
    /* 손가락으로 빈 곳을 밀면 페이지가 그대로 스크롤되고(css touch-action: pan-y),
       스티커를 잡았을 때만 스크롤을 막고 드래그합니다. */
    hit.addEventListener('touchstart', function (ev) {
      if (!ev.touches || ev.touches.length !== 1 || !ev.cancelable) return;
      if (hitTest(toCard(ev.touches[0])) >= 0) ev.preventDefault();
    }, { passive: false });
    hit.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      const pt = toCard(ev);
      const i = hitTest(pt);
      selected = i;
      if (i >= 0) {
        const st = state.stickers[i];
        drag = { i: i, dx: pt.x - st.x, dy: pt.y - st.y };
        try { hit.setPointerCapture(ev.pointerId); } catch (e) {}
      } else {
        drag = null;
      }
      paintSel();
      paint();
    });
    hit.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      const pt = toCard(ev);
      const st = state.stickers[drag.i];
      if (!st) return;
      st.x = Math.max(30, Math.min(W - 30, pt.x - drag.dx));
      st.y = Math.max(30, Math.min(H - 30, pt.y - drag.dy));
      paint();
    });
    const end = function () { drag = null; };
    hit.addEventListener('pointerup', end);
    hit.addEventListener('pointercancel', end);
    hit.addEventListener('pointerleave', end);
  }

  /* 선택 표시줄 */
  function paintSel() {
    const bar = el('edSel');
    const op = el('edOp');
    if (!bar) return;
    const st = state.stickers[selected];
    if (selected < 0 || !st) {
      bar.hidden = true;
      if (op) op.hidden = true;
      return;
    }
    bar.hidden = false;
    if (op) op.hidden = false;
    el('edSelName').textContent = stickerLabel(st.e) + ' 스티커';
    const pct = Math.round((st.o == null ? 1 : Number(st.o)) * 100);
    const range = el('edOpacity');
    const val = el('edOpacityVal');
    if (range) range.value = String(pct);
    if (val) val.textContent = pct + '%';
  }

  /* ── 도구 패널 ───────────────────────────────────────── */
  function paintBgList() {
    const box = el('edBgs');
    if (!box) return;
    box.innerHTML = allBgs().map(function (b, i) {
      const url = b.src === 'gradient' ? '' : (resolveSrc(b.src) || '');
      const on = state.bg === b.src ? ' is-on' : '';
      return '<button class="ed-bg' + on + '" type="button" data-bg="' + i + '" aria-label="' + esc(b.label || '배경') + '">' +
        (url ? '<img src="' + esc(url) + '" alt="" loading="lazy" />' : '<span class="ed-bg-grad">🌸</span>') +
        '<i>' + esc(b.label || '') + (b.kind === 'admin' ? ' · 기본' : '') + '</i></button>';
    }).join('');
    box.querySelectorAll('[data-bg]').forEach(function (btn) {
      const b = allBgs()[Number(btn.dataset.bg)];
      if (b && b.src !== 'gradient' && !resolveSrc(b.src) && window.PickMedia && /^idb:\/\//i.test(b.src)) {
        window.PickMedia.resolve(b.src).then(function (u) {
          if (!u) return;
          let im = btn.querySelector('img');
          if (!im) {
            /* 배포본(묶음 파일)처럼 처음엔 주소를 몰라 꽃 모양만 보였던 자리에 사진을 채워 넣어요 */
            im = document.createElement('img');
            im.alt = '';
            im.loading = 'lazy';
            const grad = btn.querySelector('.ed-bg-grad');
            if (grad) grad.replaceWith(im); else btn.insertBefore(im, btn.firstChild);
          }
          im.src = u;
        });
      }
    });
  }
  function paintCats() {
    const box = el('edCats');
    if (!box) return;
    box.innerHTML = STICKERS.map(function (s, i) {
      return '<button class="ed-cat' + (i === cat ? ' is-on' : '') + '" type="button" data-cat="' + i + '">' +
        '<span aria-hidden="true">' + s.icon + '</span>' + esc(s.cat) + '</button>';
    }).join('');
  }
  function paintStickers() {
    const box = el('edStickers');
    if (!box) return;
    const list = safeList(cat);
    box.innerHTML = list.map(function (e, i) {
      const inner = isSvgToken(e)
        ? '<img src="' + svgSrc(e) + '" alt="' + esc(stickerLabel(e)) + ' 스티커" draggable="false" />'
        : e;
      return '<button class="ed-stk' + (isSvgToken(e) ? ' is-svg' : '') + '" type="button" data-stk="' + i + '" aria-label="' + esc(stickerLabel(e)) + ' 스티커 붙이기">' + inner + '</button>';
    }).join('');
  }
  function addSticker(emoji) {
    state.stickers.push({
      e: emoji,
      x: W / 2 + (Math.random() * 220 - 110),
      y: PHOTO.y + PHOTO.h / 2 + (Math.random() * 220 - 110),
      s: 180,
      o: 1,
      r: (Math.random() * 20 - 10) * Math.PI / 180
    });
    selected = state.stickers.length - 1;
    paintSel();
    paint();
    const box = el('edStickers');
    if (box) box.scrollTop = box.scrollHeight;
  }

  function paintTextTools() {
    const sel = el('edFont');
    if (sel && !sel.options.length) {
      sel.innerHTML = (CFG.FONTS || []).map(function (f) {
        return '<option value="' + esc(f.id) + '">' + esc(f.label) + '</option>';
      }).join('');
      sel.value = fontId(state.text.font);
      sel.style.fontFamily = fontCss(sel.value);
    }
    const colors = el('edColors');
    if (colors && !colors.children.length) {
      colors.innerHTML = COLORS.map(function (c) {
        return '<button class="ed-color' + (c === state.text.color ? ' is-on' : '') + '" type="button" data-color="' + c + '" style="--c:' + c + '" aria-label="글씨 색 ' + c + '"></button>';
      }).join('');
    }
    const t = el('edText');
    if (t && document.activeElement !== t) t.value = state.text.msg;
    const sz = el('edSize');
    if (sz) sz.value = state.text.size;
  }

  /* ── 탭 전환 ─────────────────────────────────────────── */
  function showTab(name) {
    const make = el('czMake');
    const zone = el('czZone');
    if (make) make.hidden = name !== 'make';
    if (zone) zone.hidden = name !== 'zone';
    document.querySelectorAll('.cz-tab').forEach(function (b) {
      const on = b.dataset.cz === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (name === 'zone') renderZone();
  }

  /* 카드 그림 주소 — 업로드 카드는 저장된 사진, 예시 카드는 그때그때 그려 캐시 */
  const cardImgCache = new Map();
  async function ensureCardImage(card) {
    if (!card) return '';
    if (card.img) {
      let url = resolveSrc(card.img);
      if (!url && window.PickMedia && /^idb:\/\//i.test(card.img)) {
        try { url = await window.PickMedia.resolve(card.img); } catch (e) { url = ''; }
      }
      if (url) return url;
    }
    if (card.design) {
      if (cardImgCache.has(card.id)) return cardImgCache.get(card.id);
      try {
        const dataUrl = await cardPng(card);
        if (dataUrl) cardImgCache.set(card.id, dataUrl);
        return dataUrl;
      } catch (e) { return ''; }
    }
    return '';
  }

  /* ── 포토존 ─────────────────────────────────────────── */
  function likedSet() {
    const l = readJSON(LS_LIKED, []);
    return new Set(Array.isArray(l) ? l.map(String) : []);
  }
  function toggleHeart(id) {
    const liked = likedSet();
    const cards = storedCards();
    const card = findCard(id);
    if (!card) return;
    const on = !liked.has(String(id));
    if (on) liked.add(String(id)); else liked.delete(String(id));
    writeJSON(LS_LIKED, Array.from(liked));
    if (card.isSample) {
      const hid = readJSON('pick0320.sampleHearts.v1', {});
      const cur = Number(hid[id] || card.hearts || 0) + (on ? 1 : -1);
      hid[id] = Math.max(0, cur);
      writeJSON('pick0320.sampleHearts.v1', hid);
    } else {
      const idx = cards.findIndex(function (c) { return String(c.id) === String(id); });
      if (idx >= 0) {
        cards[idx].hearts = Math.max(0, Number(cards[idx].hearts || 0) + (on ? 1 : -1));
        saveCards(cards);
      }
    }
    return on;
  }
  function heartCount(card) {
    if (card.isSample) {
      const hid = readJSON('pick0320.sampleHearts.v1', {});
      return Number(hid[card.id] != null ? hid[card.id] : card.hearts || 0);
    }
    return Number(card.hearts || 0);
  }
  function dateLabel(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  async function renderZone() {
    const grid = el('zoneGrid');
    if (!grid) return;
    const cards = allCards().slice().sort(function (a, b) {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    });
    el('zoneCount').textContent = cards.length;
    if (!cards.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🎂</span>아직 걸린 카드가 없어요. 첫 번째 카드를 만들어 주세요!</p>';
      return;
    }
    const liked = likedSet();
    const urls = {};
    for (const c of cards) { urls[c.id] = await ensureCardImage(c); }
    grid.innerHTML = cards.map(function (c) {
      const mine = !c.isSample && c.device === deviceId();
      return '<article class="zone-card" data-card="' + esc(c.id) + '">' +
        '<span class="zc-tape" aria-hidden="true"></span>' +
        '<div class="zc-photo"><img alt="' + esc(c.nick) + '님의 생일 축하카드" src="' + esc(urls[c.id] || '') + '" /></div>' +
        '<div class="zc-meta"><b>' + esc(c.nick) + '</b><span>' + esc(dateLabel(c.created_at)) + (c.isSample ? ' · 예시' : '') + '</span></div>' +
        (c.msg ? '<p class="zc-msg">' + esc(c.msg) + '</p>' : '') +
        '<div class="zc-foot">' +
          '<button class="zc-heart' + (liked.has(String(c.id)) ? ' is-on' : '') + '" type="button" data-heart="' + esc(c.id) + '" aria-pressed="' + liked.has(String(c.id)) + '" aria-label="하트">❤️ <b>' + heartCount(c) + '</b></button>' +
          '<button class="zc-report" type="button" data-report="card" data-id="' + esc(c.id) + '" data-name="' + esc(c.nick) + '" aria-label="신고">🚨</button>' +
          (mine ? '<button class="zc-mine" type="button" data-edit="' + esc(c.id) + '" aria-label="내 카드 수정">✏️</button>' +
                  '<button class="zc-mine" type="button" data-del="' + esc(c.id) + '" aria-label="내 카드 삭제">🗑</button>' : '') +
        '</div>' +
      '</article>';
    }).join('');

  }

  /* ── 카드 저장(PNG) ──────────────────────────────────── */
  function downloadCanvas(cv, name) {
    return new Promise(function (resolve) {
      cv.toBlob(function (blob) {
        if (!blob) { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
        resolve(true);
      }, 'image/png');
    });
  }
  async function renderDesignToCanvas(d) {
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }
    try { await ensureSvgReady(); } catch (e) { /* 무시 */ }
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const im = d.bg && d.bg !== 'gradient' ? await ensureImg(d.bg) : null;
    const keepSel = selected;
    selected = -1;
    drawCard(ctx, d, im, { showSel: false });
    selected = keepSel;
    return cv;
  }

  async function savePng() {
    const btn = el('edSavePng');
    const old = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = '저장하는 중…'; }
    try {
      const cv = await renderDesignToCanvas(state);
      const d = new Date();
      const name = 'PICK0320-생일축하카드-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.png';
      const ok = await downloadCanvas(cv, name);
      toast(ok ? '생일 축하카드를 PNG로 저장했어요! 🎂' : '저장하지 못했어요', ok ? 'good' : 'warn');
    } catch (e) {
      console.error(e);
      toast('저장 중 문제가 생겼어요', 'warn');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = old; }
    }
  }

  /* ── 포토존 업로드 모달 ───────────────────────────────── */
  let upTargetId = '';
  async function openUpload() {
    if (editingId) { /* 수정 모드: 바로 올리기 */ }
    else {
      const day = dayState();
      if (day.count >= 1) {
        toast('포토존에는 기기당 하루 1장만 올릴 수 있어요. 내일 다시 올려 주세요 🩷', 'warn');
        return;
      }
    }
    const cv = await renderDesignToCanvas(state);
    const thumb = el('cuThumb');
    if (thumb) thumb.src = cv.toDataURL('image/jpeg', 0.72);
    const saved = localStorage.getItem('pick0320.nickname') || '';
    const nick = el('cuNick');
    if (nick) nick.value = editingId ? ((findCard(editingId) || {}).nick || saved) : saved;
    const pw = el('cuPw');
    if (pw) pw.value = '';
    const msg = el('cuMsg');
    if (msg) msg.value = editingId ? ((findCard(editingId) || {}).msg || '') : '';
    const lim = el('cuLimit');
    if (lim) lim.textContent = editingId ? '✏️ 내 카드를 수정하고 있어요 — 수정은 하루 1장 제한에 포함되지 않아요' : '오늘 올릴 수 있는 카드: 1장 (기기당 하루 1장)';
    upTargetId = editingId;
    el('cardUpModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeUpload() {
    el('cardUpModal').hidden = true;
    if (el('resultModal').hidden && el('adminModal').hidden) document.body.style.overflow = '';
  }
  async function submitUpload(e) {
    if (e) e.preventDefault();
    const name = (el('cuNick').value || '').trim();
    const pw = (el('cuPw').value || '').trim();
    const msg = (el('cuMsg').value || '').trim();
    if (!name) { toast('닉네임을 적어 주세요', 'warn'); el('cuNick').focus(); return; }
    if (!/^\d{4}$/.test(pw)) { toast('4자리 숫자 비밀번호를 정해 주세요', 'warn'); el('cuPw').focus(); return; }

    const cv = await renderDesignToCanvas(state);
    const dataUrl = cv.toDataURL('image/jpeg', 0.9);
    const cards = storedCards();
    let rec;
    if (upTargetId) {
      const idx = cards.findIndex(function (c) { return String(c.id) === String(upTargetId); });
      if (idx < 0) { toast('카드를 찾지 못했어요', 'warn'); return; }
      const ref = await putImage('card-' + cards[idx].id, dataUrl);
      cards[idx].img = ref;
      cards[idx].msg = msg;
      cards[idx].design = JSON.parse(JSON.stringify(state));
      cards[idx].nick = name;
      cards[idx].pw = hash4(pw);
      cards[idx].updated_at = new Date().toISOString();
      rec = cards[idx];
      saveCards(cards);
      localStorage.setItem('pick0320.nickname', name);
      toast('내 카드를 수정했어요 ✏️', 'good');
    } else {
      const day = dayState();
      if (day.count >= 1) {
        toast('포토존에는 기기당 하루 1장만 올릴 수 있어요', 'warn');
        return;
      }
      const id = uuid();
      const ref = await putImage('card-' + id, dataUrl);
      rec = {
        id: id,
        nick: name,
        pw: hash4(pw),
        msg: msg,
        img: ref,
        design: JSON.parse(JSON.stringify(state)),
        hearts: 0,
        device: deviceId(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      cards.unshift(rec);
      saveCards(cards);
      setDayCount(day.count + 1);
      localStorage.setItem('pick0320.nickname', name);
      toast('포토존에 카드를 걸었어요! 다른 스테이가 하트를 눌러 줄 거예요 🎂', 'good');
    }
    closeUpload();
    editingId = '';
    showTab('zone');
    renderZone();
    if (window.PickAdmin && window.PickAdmin.onCardChanged) window.PickAdmin.onCardChanged();
  }

  /* ── 비밀번호 확인 모달 (수정/삭제) ───────────────────── */
  let pwAction = null;
  function askPassword(card, action) {
    pwAction = { card: card, action: action };
    el('cardPwTarget').textContent = '🎴 ' + card.nick + '님의 카드';
    el('cardPwInput').value = '';
    el('cardPwErr').hidden = true;
    el('cardPwModal').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { el('cardPwInput').focus(); }, 80);
  }
  function closePw() {
    el('cardPwModal').hidden = true;
    pwAction = null;
    if (el('resultModal').hidden && el('adminModal').hidden) document.body.style.overflow = '';
  }
  function submitPw(e) {
    if (e) e.preventDefault();
    if (!pwAction) return;
    const pw = (el('cardPwInput').value || '').trim();
    if (hash4(pw) !== pwAction.card.pw) {
      el('cardPwErr').hidden = false;
      el('cardPwInput').value = '';
      el('cardPwInput').focus();
      return;
    }
    const card = pwAction.card;
    const action = pwAction.action;
    closePw();
    if (action === 'edit') startEdit(card);
    else if (action === 'del') {
      if (window.confirm('"' + card.nick + '"님의 생일 축하카드를 삭제할까요?\n삭제하면 되돌릴 수 없어요.')) {
        removeCard(card.id);
        toast('카드를 삭제했어요', 'good');
      }
    }
  }

  function startEdit(card) {
    if (!card.design) {
      toast('이 카드는 사진만 있어서 수정할 수 없어요 (샘플 카드)', 'warn');
      return;
    }
    state.bg = card.design.bg || 'gradient';
    state.stickers = (card.design.stickers || []).map(function (s) { return Object.assign({}, s); });
    state.text = Object.assign({ msg: '', font: 'Nanum Pen Script', size: 46, color: '#d63f7c' }, card.design.text || {});
    editingId = card.id;
    selected = -1;
    showTab('make');
    paintBgList();
    paintTextTools();
    paintSel();
    paint();
    toast('내 카드를 불러왔어요. 고친 뒤 💾 저장 탭에서 올려 주세요 ✏️', 'good');
    const wrap = el('czMake');
    if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function removeCard(id) {
    const card = findCard(id);
    if (!card) return false;
    if (card.isSample) {
      const hid = hiddenSamples();
      if (hid.indexOf(id) < 0) hid.push(id);
      writeJSON(LS_HIDDEN, hid);
    } else {
      const cards = storedCards().filter(function (c) { return String(c.id) !== String(id); });
      saveCards(cards);
      if (window.PickMedia && card.img && /^idb:\/\//i.test(card.img)) window.PickMedia.del(card.img);
    }
    if (window.PickReports) window.PickReports.closeByTarget('card', id);
    renderZone();
    if (window.PickAdmin && window.PickAdmin.onCardChanged) window.PickAdmin.onCardChanged();
    return true;
  }

  /* ── 관리자용 ────────────────────────────────────────── */
  function adminList() { return allCards(); }

  async function addBgFiles(files) {
    const list = adminBgs();
    let n = 0;
    for (const file of Array.from(files || [])) {
      if (!file || !/^image\//.test(file.type)) continue;
      const dataUrl = await new Promise(function (resolve) {
        const fr = new FileReader();
        fr.onload = function () {
          const im = new Image();
          im.onload = function () {
            const side = 1600;
            const s = Math.min(1, side / Math.max(im.width, im.height));
            const cv = document.createElement('canvas');
            cv.width = Math.round(im.width * s);
            cv.height = Math.round(im.height * s);
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            resolve(cv.toDataURL('image/jpeg', 0.88));
          };
          im.onerror = function () { resolve(''); };
          im.src = fr.result;
        };
        fr.readAsDataURL(file);
      });
      if (!dataUrl) continue;
      const id = 'bg-' + uuid().slice(5, 13);
      const ref = await putImage(id, dataUrl);
      list.push({ id: id, src: ref, label: (file.name || '배경').replace(/\.[^.]+$/, '').slice(0, 20) });
      n += 1;
    }
    saveBgs(list);
    paintBgList();
    return n;
  }

  function removeBg(id) {
    const list = adminBgs().filter(function (b) { return String(b.id) !== String(id); });
    saveBgs(list);
    paintBgList();
  }

  /** 카드 한 장을 PNG dataURL 로 (design 이 있으면 다시 그리고, 없으면 저장본 사용) */
  async function cardPng(card) {
    if (card.design) {
      const cv = await renderDesignToCanvas(card.design);
      return cv.toDataURL('image/png');
    }
    let url = resolveSrc(card.img);
    if (!url && window.PickMedia) {
      try { url = await window.PickMedia.resolve(card.img); } catch (e) { url = ''; }
    }
    if (!url) return '';
    const im = await loadImg(url);
    if (!im) return '';
    const cv = document.createElement('canvas');
    cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    cv.getContext('2d').drawImage(im, 0, 0);
    return cv.toDataURL('image/png');
  }

  async function exportZip(progress) {
    const cards = allCards();
    const files = [];
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (progress) progress(i + 1, cards.length);
      const dataUrl = await cardPng(c);
      if (!dataUrl) continue;
      const name = String(c.nick || 'card').replace(/[\\/:*?"<>|]/g, '-').slice(0, 20) +
        '_' + (i + 1) + '.png';
      files.push({ name: name, data: window.PickZip.dataUrlToBytes(dataUrl) });
      await new Promise(function (r) { setTimeout(r, 30); });
    }
    if (!files.length) return 0;
    const blob = window.PickZip.build(files);
    const d = new Date();
    window.PickZip.download(blob, 'PICK0320-축하카드-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.zip');
    return files.length;
  }

  async function exportPngAll(progress) {
    const cards = allCards();
    let n = 0;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (progress) progress(i + 1, cards.length);
      const dataUrl = await cardPng(c);
      if (!dataUrl) continue;
      await new Promise(function (resolve) {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = String(c.nick || 'card').replace(/[\\/:*?"<>|]/g, '-').slice(0, 20) + '_' + (i + 1) + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(resolve, 420);
      });
      n += 1;
    }
    return n;
  }

  /* ── 초기화 ─────────────────────────────────────────── */
  /* 무료 글꼴을 미리 불러 두면 캔버스(미리보기·저장 PNG)에도 바로 적용돼요 */
  function preloadFonts() {
    if (!document.fonts || !document.fonts.load) return;
    (CFG.FONTS || []).forEach(function (f) {
      if (!f.css || f.id === 'default') return;
      const fam = f.css.split(',')[0].trim();
      try { document.fonts.load('40px ' + fam); } catch (e) { /* 무시 */ }
    });
  }

  function init() {
    ensureSvgReady();
    if (inited) return;
    inited = true;
    if (!el('edCanvas')) return;

    preloadFonts();
    paintBgList();
    paintCats();
    paintStickers();
    paintTextTools();
    bindCanvas();

    document.querySelectorAll('.cz-tab').forEach(function (b) {
      b.addEventListener('click', function () { showTab(b.dataset.cz); });
    });
    document.querySelectorAll('.ed-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.ed-tab').forEach(function (x) {
          x.classList.toggle('is-on', x === b);
          x.setAttribute('aria-selected', x === b ? 'true' : 'false');
        });
        ['bg', 'sticker', 'text', 'save'].forEach(function (k) {
          const pane = el('edp' + k.charAt(0).toUpperCase() + k.slice(1));
          if (pane) pane.hidden = k !== b.dataset.edp;
        });
        if (b.dataset.edp === 'text') paintTextTools();
      });
    });

    const bgPick = el('edBgPick');
    if (bgPick) bgPick.addEventListener('click', function () { el('edBgFile').click(); });
    const opRange = el('edOpacity');
    if (opRange) opRange.addEventListener('input', function (e) {
      const st = state.stickers[selected];
      if (!st) return;
      st.o = Math.max(0.1, Math.min(1, (Number(e.target.value) || 100) / 100));
      if (el('edOpacityVal')) el('edOpacityVal').textContent = Math.round(st.o * 100) + '%';
      paint();
    });

    el('edBgFile').addEventListener('change', async function (e) {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const dataUrl = await new Promise(function (resolve) {
        const fr = new FileReader();
        fr.onload = function () {
          const im = new Image();
          im.onload = function () {
            const s = Math.min(1, 1600 / Math.max(im.width, im.height));
            const cv = document.createElement('canvas');
            cv.width = Math.round(im.width * s);
            cv.height = Math.round(im.height * s);
            cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
            resolve(cv.toDataURL('image/jpeg', 0.88));
          };
          im.onerror = function () { resolve(''); };
          im.src = fr.result;
        };
        fr.readAsDataURL(f);
      });
      if (!dataUrl) { toast('사진을 읽지 못했어요', 'warn'); return; }
      const id = 'bguser-' + uuid().slice(5, 12);
      const ref = await putImage(id, dataUrl);
      const list = userBgs(); /* 내 사진은 관리자 목록과 따로 보관 */
      list.unshift({ id: id, src: ref, label: '내 사진' });
      saveUserBgs(list);
      state.bg = ref;
      paintBgList();
      paint();
      toast('내 사진을 배경으로 넣었어요 🖼️', 'good');
      e.target.value = '';
    });
    el('edBgGradient').addEventListener('click', function () { state.bg = 'gradient'; paintBgList(); paint(); });
    el('edBgs').addEventListener('click', function (e) {
      const b = e.target.closest('[data-bg]');
      if (!b) return;
      const item = allBgs()[Number(b.dataset.bg)];
      if (!item) return;
      state.bg = item.src;
      paintBgList();
      paint();
    });

    el('edCats').addEventListener('click', function (e) {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      cat = Number(b.dataset.cat);
      paintCats();
      paintStickers();
    });
    el('edStickers').addEventListener('click', function (e) {
      const b = e.target.closest('[data-stk]');
      if (!b) return;
      const list = safeList(cat);
      const emoji = list[Number(b.dataset.stk)];
      if (emoji) addSticker(emoji);
    });

    el('edText').addEventListener('input', function (e) {
      state.text.msg = e.target.value.slice(0, 40);
      paint();
    });
    el('edFont').addEventListener('change', function (e) {
      state.text.font = e.target.value;
      e.target.style.fontFamily = fontCss(e.target.value);
      paint();
    });
    el('edSize').addEventListener('input', function (e) {
      state.text.size = Number(e.target.value) || 46;
      paint();
    });
    el('edColors').addEventListener('click', function (e) {
      const b = e.target.closest('[data-color]');
      if (!b) return;
      state.text.color = b.dataset.color;
      document.querySelectorAll('.ed-color').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      paint();
    });

    document.querySelectorAll('[data-ed]').forEach(function (b) {
      b.addEventListener('click', function () {
        const st = state.stickers[selected];
        if (!st) return;
        const act = b.dataset.ed;
        if (act === 'smaller') st.s = Math.max(40, st.s - 16);
        if (act === 'bigger') st.s = Math.min(360, st.s + 16);
        if (act === 'rotL') st.r = (st.r || 0) - Math.PI / 24;
        if (act === 'rotR') st.r = (st.r || 0) + Math.PI / 24;
        if (act === 'front') { state.stickers.splice(selected, 1); state.stickers.push(st); selected = state.stickers.length - 1; }
        if (act === 'del') {
          state.stickers.splice(selected, 1);
          selected = -1;
          paintSel();
        }
        paint();
      });
    });

    el('edSavePng').addEventListener('click', savePng);
    el('edUpload').addEventListener('click', openUpload);
    el('edReset').addEventListener('click', function () {
      if (!window.confirm('지금 꾸민 카드를 처음부터 다시 만들까요?')) return;
      state.bg = initialBg();
      state.stickers = [];
      state.text = { msg: '현진아 생일 축하해! 🎂', font: 'Nanum Pen Script', size: 46, color: '#d63f7c' };
      editingId = '';
      selected = -1;
      paintBgList();
      paintTextTools();
      paintSel();
      paint();
    });
    el('zoneMake').addEventListener('click', function () { showTab('make'); });

    el('zoneGrid').addEventListener('click', function (e) {
      const rep = e.target.closest('[data-report]');
      if (rep) {
        if (window.PickReports) window.PickReports.open({ type: 'card', id: rep.dataset.id, name: rep.dataset.name, from: '포토존' });
        return;
      }
      const heart = e.target.closest('[data-heart]');
      if (heart) {
        const on = toggleHeart(heart.dataset.heart);
        heart.classList.toggle('is-on', !!on);
        heart.setAttribute('aria-pressed', on ? 'true' : 'false');
        const card = findCard(heart.dataset.heart);
        const b = heart.querySelector('b');
        if (card && b) b.textContent = heartCount(card);
        return;
      }
      const ed = e.target.closest('[data-edit]');
      if (ed) {
        const card = findCard(ed.dataset.edit);
        if (card) askPassword(card, 'edit');
        return;
      }
      const del = e.target.closest('[data-del]');
      if (del) {
        const card = findCard(del.dataset.del);
        if (card) askPassword(card, 'del');
      }
    });

    /* 업로드 모달 */
    el('cardUpForm').addEventListener('submit', submitUpload);
    document.querySelectorAll('[data-close="cardup"]').forEach(function (n) { n.addEventListener('click', closeUpload); });
    document.querySelectorAll('[data-close="cardpw"]').forEach(function (n) { n.addEventListener('click', closePw); });
    el('cardPwForm').addEventListener('submit', submitPw);

    document.addEventListener('pick:view', function (e) {
      if (e.detail === 'card') {
        paint();
        renderZone();
      }
    });

    paint();
    renderZone();
  }

  return {
    init: init,
    showTab: showTab,
    renderZone: renderZone,
    paint: paint,
    adminList: adminList,
    removeCard: removeCard,
    addBgFiles: addBgFiles,
    removeBg: removeBg,
    adminBgs: adminBgs,
    exportZip: exportZip,
    exportPngAll: exportPngAll,
    ensureCardImage: ensureCardImage,
    stickerCount: STICKERS.reduce(function (a, s) { return a + s.list.length; }, 0),
    state: state
  };
})();
