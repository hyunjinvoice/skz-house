/* ==========================================================================
   PICK! 0320 · 메뉴 뷰 렌더링 (갤러리 · 직캠 · 플리 · 특전 · 축하 메시지 · 그림)
   --------------------------------------------------------------------------
   내용은 window.PickCMS.data (관리자 편집 반영) 에서 읽습니다.
   ========================================================================== */
(function () {
  const VIEWS = ['menu', 'play', 'gallery', 'cams', 'playlist', 'perks', 'wall', 'puzzle', 'card', 'art', 'share'];

  /* ── 주소로도 화면을 열 수 있게 ────────────────────────
     · 미니게임방에서 퍼즐로 바로 들어올 때: ?view=puzzle&from=mini
     · ?view= 값은 #해시보다 우선 (해시가 없을 때만)              */
  const QS = (function () { try { return new URLSearchParams(location.search); } catch (e) { return null; } })();
  const Q = (k) => (QS ? String(QS.get(k) || '').trim() : '');
  const FROM_MINI = Q('from') === 'mini';
  const MINI_HREF = '../games/minigame-room/?m=hj&v=20261216a';

  const el = (id) => document.getElementById(id);
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  /* 관리자 편집 내용이 있으면 그것을, 없으면 기본 콘텐츠를 */
  function D() {
    return (window.PickCMS && window.PickCMS.data) || window.PICK_CONTENT || {};
  }
  function safeUrl(u) {
    const s = String(u == null ? '' : u).trim();
    if (!s) return '';
    // 관리자에서 파일로 올린 이미지는 IndexedDB(idb://…)에 저장되고, 미리 불러온 주소로 바꿔 씁니다.
    if (/^idb:\/\//i.test(s)) return (window.PickMedia && window.PickMedia.url(s)) || '';
    if (/^(https?:|data:image\/|blob:|assets\/|\.{0,2}\/)/i.test(s)) return s;
    return '';
  }

  /* ── 업로드 이미지(idb://) 해석 ─────────────────────────
     관리자에서 직접 올린 사진은 IndexedDB 에 'idb://이미지ID' 로 저장돼요.
     img.src · 라이트박스 · 저장 버튼에 그대로 넣으면 엑박이 뜨기 때문에
     실제 DataURL 로 바꿔서 넣습니다. (동기 캐시 → 비동기 IndexedDB) */
  function mediaSrc(v) {
    const s = String(v == null ? '' : v).trim();
    if (!s) return '';
    if (/^idb:\/\//i.test(s)) return (window.PickMedia && window.PickMedia.url(s)) || '';
    return safeUrl(s);
  }

  async function resolveMedia(v) {
    const s = String(v == null ? '' : v).trim();
    if (!/^idb:\/\//i.test(s)) return mediaSrc(s);
    const cached = mediaSrc(s);
    if (cached) return cached;
    if (window.PickMedia && window.PickMedia.resolve) {
      try { return (await window.PickMedia.resolve(s)) || ''; } catch (e) { return ''; }
    }
    return '';
  }

  /* 화면에 그린 뒤, 아직 못 불러온 idb:// 이미지를 비동기로 채웁니다. */
  function wireMediaImages(root) {
    if (!root) return;
    root.querySelectorAll('img[data-m]').forEach((img) => {
      if (img.getAttribute('src')) return;
      resolveMedia(img.dataset.m).then((u) => { if (u) img.src = u; });
    });
    root.querySelectorAll('a[data-dl]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        if (!/^idb:\/\//i.test(String(a.dataset.dl || ''))) return;
        ev.preventDefault();
        downloadImage(a.dataset.dl, a.getAttribute('download') || 'pick0320.png');
      });
    });
  }

  /* 동기 변환만 필요한 곳(기존 호출 호환) */

  /* ── 유튜브 링크 → 영상 ID · 썸네일 ───────────────────
     관리자에서 '링크'를 넣든 'ID'만 넣든 똑같이 처리합니다.
     watch?v= / youtu.be/ / shorts/ / embed/ / live/ 모두 인식 */
  const YT = {
    idOf(v) {
      const s = String(v == null ? '' : v).trim();
      if (!s) return '';
      if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
      const m = s.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/|\/vi\/)([A-Za-z0-9_-]{11})/);
      return m ? m[1] : '';
    },
    /* 게시글 항목에서 영상 ID 찾기 — youtubeId(링크/ID) → links[].url 순서 */
    fromItem(it) {
      if (!it) return '';
      let id = YT.idOf(it.youtubeId || it.youtube || it.videoId || it.youtubeUrl || it.url);
      if (id) return id;
      const links = Array.isArray(it.links) ? it.links : [];
      for (const l of links) {
        id = YT.idOf(l && l.url);
        if (id) return id;
      }
      return '';
    },
    watch(id) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id); },
    thumb(id, q) { return 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/' + (q || 'hqdefault') + '.jpg'; }
  };
  window.PickYT = YT;

  /* 썸네일이 없으면 mqdefault → 그것도 없으면 회색 대신 그라데이션만 남깁니다 */
  function wireThumbs(root) {
    if (!root) return;
    root.querySelectorAll('img[data-yt]').forEach((img) => {
      const fb = img.dataset.fallback;
      const onErr = () => {
        img.removeEventListener('error', onErr);
        if (fb && img.getAttribute('src') !== fb) {
          img.setAttribute('src', fb);
          img.addEventListener('error', () => { img.style.display = 'none'; }, { once: true });
        } else {
          img.style.display = 'none';
        }
      };
      img.addEventListener('error', onErr);
      if (img.complete && img.naturalWidth === 0) onErr();
    });
  }

  /* ── 작은 유틸 (하트 · 이미지 저장) ──────────────────── */
  const LS_LIKED = 'pick0320.likedEntryIds.v1';
  const LS_LIKES = 'pick0320.likeCounts.v1';

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 용량 초과 등 무시 */ }
  }

  async function downloadImage(src, name) {
    if (!src) return;
    let url = await resolveMedia(src);
    if (!url) { return; }
    let finalUrl = url;
    try {
      const res = await fetch(url, { cache: 'force-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();
      finalUrl = URL.createObjectURL(blob);
      setTimeout(() => URL.revokeObjectURL(finalUrl), 8000);
    } catch (e) { finalUrl = url; }
    const a = document.createElement('a');
    a.href = finalUrl;
    a.download = name || 'pick0320.png';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function timeLabel(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return '방금';
    if (diff < 3600) return Math.floor(diff / 60) + '분 전';
    if (diff < 86400) return Math.floor(diff / 3600) + '시간 전';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return (y === new Date().getFullYear() ? '' : y + '.') + m + '.' + dd;
  }

  /* 방명록·카드 글꼴 이름 → CSS font-family */
  function fontCss(id) {
    const list = (window.PICK_CONFIG && window.PICK_CONFIG.FONTS) || [];
    const hit = list.filter(function (f) { return f.id === id; })[0];
    return (hit && hit.id !== 'default') ? hit.css : 'inherit';
  }

  /* ── 라이트박스 ───────────────────────────────────────── */
  const LB = {
    items: [],
    index: 0,
    opts: {},
    token: 0,
    open(items, index, opts) {
      this.items = items || [];
      this.index = index || 0;
      this.opts = opts || {};
      this.paint();
      el('lightbox').hidden = false;
      document.body.style.overflow = 'hidden';
    },
    close() {
      el('lightbox').hidden = true;
      const save = el('lbSave');
      if (save) save.hidden = true;
      const book = el('polaBookModal');
      document.body.style.overflow = (book && !book.hidden) ? 'hidden' : '';
    },
    paint() {
      const it = this.items[this.index];
      if (!it) return;
      const plain = !!this.opts.plain;   // 글씨 없이 사진만
      const token = ++this.token;        // 빠른 좌우 넘김 대비
      const img = el('lbImage');
      const src = mediaSrc(it.src);      // idb:// 는 실제 DataURL 로
      if (src) img.src = src;
      else img.removeAttribute('src');
      img.alt = it.title || '사진';
      img.dataset.raw = it.src || '';
      el('lbTitle').textContent = plain ? '' : (it.title || '');
      el('lbCaption').textContent = plain ? '' : (it.caption || '');
      el('lbCredit').textContent = plain ? '' : (it.credit || '');
      el('lbCount').textContent = (this.index + 1) + ' / ' + this.items.length;
      const cap = el('lbCapBox');
      if (cap) cap.classList.toggle('is-plain', plain);
      const save = el('lbSave');
      if (save) {
        save.hidden = !it.dl;
        save.dataset.src = it.src || '';
        save.dataset.dl = it.dl || 'pick0320.png';
      }
      /* 아직 IndexedDB 에서 안 불러온 이미지면 비동기로 채워 다시 그립니다 */
      if (!src && it.src) {
        resolveMedia(it.src).then((u) => {
          if (!u || token !== this.token) return;
          img.src = u;
        });
      }
    },
    step(dir) {
      if (!this.items.length) return;
      this.index = (this.index + dir + this.items.length) % this.items.length;
      this.paint();
    }
  };

  function saveName(src, title, i) {
    const file = String(src || '');
    if (!/^idb:\/\//i.test(file)) {
      const base = file.split('/').pop() || '';
      if (base && base.indexOf('.') > 0) return 'pick0320-' + base;
    }
    const safe = String(title || 'hyunjin').replace(/[\\/:*?"<>|]/g, '-').trim().slice(0, 30);
    return 'pick0320-' + (safe || ('photo-' + (i + 1))) + '.jpg';
  }
  function galleryItems() {
    return (D().gallery || []).map((g, i) => ({
      src: g.src, title: g.title, caption: g.caption, credit: g.credit,
      dl: saveName(g.src, g.title, i)
    }));
  }
  function perkName(p) {
    const file = String(p.file || p.img || '');
    // 관리자에서 올린 이미지(idb://…)는 파일 이름이 없으니 제목으로 저장 이름을 만듭니다.
    if (/^idb:\/\//i.test(file)) {
      const safe = String(p.title || 'wallpaper').split('')
        .map((c) => ('\\/:*?"<>|'.indexOf(c) >= 0 ? '-' : c)).join('').trim().slice(0, 30);
      return 'pick0320-' + (safe || 'wallpaper') + '.jpg';
    }
    return 'pick0320-' + (file.split('/').pop() || 'perk.jpg');
  }
  function artItems() {
    return (D().artworks || []).map((a) => {
      const file = String(a.src || a.thumb || '');
      const isRef = /^idb:\/\//i.test(file);
      const name = isRef ? '' : (file.split('/').pop() || '');
      const safeTitle = String(a.title || 'art').replace(/[\\/:*?"<>|]/g, '-').trim().slice(0, 30);
      return {
        src: a.src, title: a.title, caption: a.caption, credit: a.credit,
        dl: name ? 'pick0320-' + name : 'pick0320-' + (safeTitle || 'art') + '.jpg'
      };
    });
  }
  function perkItems(kind) {
    return (((D().perks || {})[kind]) || []).map((p) => ({
      src: p.img, title: p.title, caption: p.desc, credit: p.size, dl: perkName(p)
    }));
  }

  /* ── 렌더: 보기 제목/설명 ─────────────────────────────── */
  function renderHeads() {
    VIEWS.forEach((v) => {
      const node = el('view-' + v);
      if (!node) return;
      const meta = (D().views || {})[v];
      if (!meta) return;
      const eyebrow = node.querySelector('.view-eyebrow');
      const h2 = node.querySelector('.view-head h2');
      const desc = node.querySelector('.view-desc');
      if (eyebrow && meta.eyebrow != null) eyebrow.textContent = meta.eyebrow;
      if (h2 && meta.title != null) h2.textContent = (meta.icon ? meta.icon + ' ' : '') + meta.title;
      if (desc && meta.desc != null) desc.textContent = meta.desc;
    });
  }

  /* ── 렌더: 갤러리 ─────────────────────────────────────── */
  function renderGallery() {
    const grid = el('galleryGrid');
    if (!grid) return;
    const list = D().gallery || [];
    if (!list.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🖼️</span>아직 등록된 사진이 없어요.</p>';
      return;
    }
    grid.innerHTML = list.map((g, i) => {
      const raw = g.thumb || g.src || '';
      return `
      <figure class="photo-card">
        <button class="pc-open" type="button" data-pick="${i}" aria-label="${esc(g.title)} 크게 보기">
          <img src="${esc(mediaSrc(raw))}" alt="${esc(g.title)}" loading="lazy" data-m="${esc(raw)}" />
        </button>
        <button class="pc-save" type="button" data-save="${i}" aria-label="${esc(g.title)} 사진 저장" title="사진 저장">⤓</button>
      </figure>`;
    }).join('');
    grid.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => LB.open(galleryItems(), Number(btn.dataset.pick), { plain: true }));
    });
    grid.querySelectorAll('[data-save]').forEach((btn) => {
      btn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        const i = Number(btn.dataset.save);
        const it = galleryItems()[i];
        if (!it) return;
        btn.classList.add('is-busy');
        try {
          await downloadImage(it.src, it.dl);
          if (window.PickApp) window.PickApp.toast('사진을 저장했어요 ⤓', 'good');
        } catch (e) {
          if (window.PickApp) window.PickApp.toast('저장이 안 되면 사진을 길게 눌러 저장해 주세요', 'warn');
        } finally {
          btn.classList.remove('is-busy');
        }
      });
    });
    wireMediaImages(grid);
  }

  /* ── 렌더: 직캠 ───────────────────────────────────────
     갤러리·플리처럼 16:9 썸네일 + 재생 아이콘 + 제목 한 줄(2줄 클램프).
     연도·노트·링크 문구는 카드에 넣지 않습니다(제목만). */
  function renderCams() {
    const grid = el('camGrid');
    if (!grid) return;
    const list = D().cams || [];
    if (!list.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🎬</span>아직 등록된 직캠이 없어요.</p>';
      return;
    }
    grid.innerHTML = list.map((c) => {
      const yid = YT.fromItem(c);
      const title = esc(c.title || '직캠');
      const label = title + ' · 유튜브에서 보기';
      if (yid) {
        return `
      <a class="cam-card has-thumb" href="${YT.watch(yid)}" target="_blank" rel="noopener" aria-label="${label}" title="${title}">
        <span class="cam-thumb">
          <img class="yt-thumb" src="${YT.thumb(yid)}" alt="" data-yt="1" data-fallback="${YT.thumb(yid, 'mqdefault')}" />
          <span class="play" aria-hidden="true">▶</span>
        </span>
        <span class="cam-caption">${title}</span>
      </a>`;
      }
      const href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(c.search || c.title || '');
      return `
      <a class="cam-card" href="${href}" target="_blank" rel="noopener" aria-label="${label}" title="${title}">
        <span class="cam-thumb">
          <span class="play" aria-hidden="true">▶</span>
        </span>
        <span class="cam-caption">${title}</span>
      </a>`;
    }).join('');
    wireThumbs(grid);
  }

  /* ── 렌더: 플리 ─────────────────────────────────────────
     갤러리처럼 썸네일 + 제목 격자(모바일 2열 · 태블릿 3열 · 데스크톱 4열).
     카드를 누르면 유튜브 영상이 바로 열립니다. */
  function renderPlaylist() {
    const grid = el('playGrid');
    if (!grid) return;
    const list = D().playlist || [];
    if (!list.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🎧</span>아직 등록된 글이 없어요.</p>';
      return;
    }
    grid.innerHTML = list.map((p) => {
      const yid = YT.fromItem(p);
      if (yid) {
        return `
      <a class="play-card has-thumb" href="${YT.watch(yid)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} · 유튜브에서 보기" title="${esc(p.title)}">
        <span class="pc-thumb">
          <img class="yt-thumb" src="${YT.thumb(yid)}" alt="" data-yt="1" data-fallback="${YT.thumb(yid, 'mqdefault')}" />
          <span class="play" aria-hidden="true">▶</span>
        </span>
        <span class="pc-title">${esc(p.title)}</span>
      </a>`;
      }
      /* 영상이 없는 글(관리자 추가)은 예전처럼 설명·링크 카드로 */
      return `
      <article class="play-card plain">
        <div class="pc-body">
          <span class="pc-tag">${esc(p.tag || 'PLAYLIST')}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="play-links">
            ${(p.links || []).filter((l) => l && l.url).map((l) => `<a class="link-pill" href="${esc(safeUrl(l.url) || '#')}" target="_blank" rel="noopener">▶ ${esc(l.label || '듣기')}</a>`).join('')}
          </div>
        </div>
      </article>`;
    }).join('');
    wireThumbs(grid);
  }

  /* ── 렌더: 특전 ───────────────────────────────────────── */
  let perkKind = 'phone';
  function renderPerks(kind) {
    perkKind = kind || perkKind;
    const grid = el('perkGrid');
    if (!grid) return;
    const list = ((D().perks || {})[perkKind]) || [];
    if (!list.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🎁</span>아직 등록된 배경화면이 없어요.</p>';
      return;
    }
    grid.innerHTML = list.map((p, i) => {
      const file = p.file || p.img || '';
      const dlName = perkName(p).replace(/^pick0320-/i, '');
      return `
      <article class="perk-card" data-kind="${perkKind}" data-orient="${/세로/.test(p.size || '') ? 'port' : 'land'}">
        <div class="perk-preview" data-pick="${i}" role="button" tabindex="0" aria-label="배경화면 미리보기">
          <img src="${esc(mediaSrc(p.img))}" alt="" loading="lazy" data-m="${esc(p.img || '')}" />
        </div>
        <div class="perk-body">
          <a class="perk-dl" href="${esc(mediaSrc(file) || '#')}" data-dl="${esc(file)}" download="${esc('pick0320-' + dlName)}">⬇ 배경화면 저장</a>
        </div>
      </article>`;
    }).join('');
    grid.querySelectorAll('.perk-preview').forEach((pv) => {
      const open = () => LB.open(perkItems(perkKind), Number(pv.dataset.pick), { plain: true });
      pv.addEventListener('click', open);
      pv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    wireMediaImages(grid);
  }

  function bindPerkTabs() {
    document.querySelectorAll('.perk-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.perk-tab').forEach((t) => {
          t.classList.toggle('is-on', t === tab);
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        renderPerks(tab.dataset.perk);
      });
    });
  }

  /* ── 렌더: 그림 ───────────────────────────────────────── */
  function renderArt() {
    const grid = el('artGrid');
    if (!grid) return;
    const list = D().artworks || [];
    if (!list.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🎨</span>아직 등록된 작품이 없어요.</p>';
      return;
    }
    grid.innerHTML = list.map((a, i) => {
      const raw = a.thumb || a.src || '';
      return `
      <button class="art-item" type="button" data-pick="${i}" aria-label="${esc(a.title || '그림')} 크게 보기">
        <img src="${esc(mediaSrc(raw))}" alt="${esc(a.title || '그림')}" loading="lazy" data-m="${esc(raw)}" />
      </button>`;
    }).join('');
    grid.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => LB.open(artItems(), Number(btn.dataset.pick), { plain: true }));
    });
    wireMediaImages(grid);
  }

  /* ── 렌더: 축하 메시지 ────────────────────────────────── */
  let lastWallSig = null; // 첫 렌더에서 방명록이 비어 있어도 안내 문구가 보이도록
  function renderWall(state) {
    const grid = el('wallGrid');
    if (!grid || !state) return;
    const entries = state.entries || [];
    const mine = new Set(state.myEntryIds || []);
    el('wallCount').textContent = entries.length;
    let likedRaw = readJSON(LS_LIKED, []);
    if (!Array.isArray(likedRaw)) likedRaw = [];
    const likedSet = new Set(likedRaw.map(String));
    const likeCounts = readJSON(LS_LIKES, {}) || {};
    /* 수정된 글도 다시 그리도록 id 뿐 아니라 내용도 서명에 넣어요 */
    const sig = entries.map((e) => [e.id, e.name, e.message, e.created_at].join('|')).join(',');
    if (sig === lastWallSig) return;
    lastWallSig = sig;

    if (!entries.length) {
      grid.innerHTML = '<p class="gb-empty"><span>🩷</span>아직 메시지가 없어요. 첫 번째 축하를 남겨 주세요!</p>';
      return;
    }
    grid.innerHTML = entries.map((e) => {
      const id = String(e.id);
      const liked = likedSet.has(id);
      const n = likeCounts[id] || 0;
      return `
      <article class="note-card${mine.has(e.id) ? ' is-mine' : ''}">
        <div class="n-who">
          <span aria-hidden="true">${mine.has(e.id) ? '🩷' : '💌'}</span>
          <span class="n-name">${esc(e.name || '익명의 스테이')}</span>
          <span class="n-time">${esc(timeLabel(e.created_at))}</span>
        </div>
        <p class="n-text" style="font-family:${fontCss(e.font)}">${esc(e.message)}</p>
        <div class="n-foot">
          <button class="n-like${liked ? ' is-on' : ''}" type="button" data-like="${esc(id)}"
                  aria-pressed="${liked ? 'true' : 'false'}" aria-label="이 메시지에 하트">
            <span class="n-heart" aria-hidden="true">${liked ? '♥' : '♡'}</span><b class="n-like-n">${n}</b>
          </button>
          <button class="n-report" type="button" data-report="gb" data-id="${esc(id)}" data-name="${esc(e.name || '익명의 스테이')}" aria-label="이 메시지 신고">🚨 신고</button>
          ${mine.has(String(id)) ? `<button class="n-own" type="button" data-gb-edit="${esc(id)}" aria-label="내 글 수정">✏️ 수정</button>
          <button class="n-own n-own-del" type="button" data-gb-del="${esc(id)}" aria-label="내 글 삭제">🗑 삭제</button>` : ''}
        </div>
      </article>`;
    }).join('');
  }

  /* ── 내가 쓴 방명록 글 수정 / 삭제 ─────────────────────── */
  function gbToast(msg, kind) {
    if (window.PickApp && window.PickApp.toast) window.PickApp.toast(msg, kind || 'good');
  }

  function startEntryEdit(btn) {
    const id = btn && btn.dataset ? btn.dataset.gbEdit : '';
    const card = btn.closest('article') || btn.closest('.note-card');
    if (!id || !card) return;
    if (card.querySelector('.gb-edit')) return;
    const textEl = card.querySelector('.n-text');
    if (!textEl) return;
    if (window.SKZGB && window.SKZGB.injectStyle) window.SKZGB.injectStyle();

    const before = textEl.textContent;
    const ta = document.createElement('textarea');
    ta.className = 'gb-edit';
    ta.maxLength = 140;
    ta.value = before;
    const acts = document.createElement('div');
    acts.className = 'gb-edit-acts';
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'gb-save'; save.textContent = '저장';
    const cancel = document.createElement('button');
    cancel.type = 'button'; cancel.className = 'gb-cancel'; cancel.textContent = '취소';
    acts.appendChild(save); acts.appendChild(cancel);

    textEl.style.display = 'none';
    textEl.parentNode.insertBefore(ta, textEl.nextSibling);
    ta.parentNode.insertBefore(acts, ta.nextSibling);
    ta.focus();
    try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}

    function close() { ta.remove(); acts.remove(); textEl.style.display = ''; }
    cancel.addEventListener('click', close);
    save.addEventListener('click', async function () {
      const v = ta.value.trim();
      if (!v) { ta.focus(); gbToast('내용을 적어 주세요.', 'warn'); return; }
      save.disabled = true;
      const res = await window.PickStore.editEntry(id, v);
      save.disabled = false;
      if (!res || !res.ok) {
        gbToast(res && res.error === 'not_mine' ? '내가 쓴 글만 수정할 수 있어요.' : '수정이 안 됐어요. 잠시 뒤 다시 해 주세요.', 'warn');
        return;
      }
      close();
      gbToast('글을 수정했어요.');
    });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save.click();
    });
  }

  async function removeEntry(btn) {
    const id = btn && btn.dataset ? btn.dataset.gbDel : '';
    if (!id) return;
    if (!confirm('정말 삭제할까요?\n삭제한 글은 되돌릴 수 없어요.')) return;
    btn.disabled = true;
    const res = await window.PickStore.deleteEntry(id);
    if (!res || !res.ok) {
      btn.disabled = false;
      gbToast(res && res.error === 'not_mine' ? '내가 쓴 글만 삭제할 수 있어요.' : '삭제가 안 됐어요. 잠시 뒤 다시 해 주세요.', 'warn');
      return;
    }
    gbToast('글을 삭제했어요.');
  }

  /* ── 하트 토글 (내가 누른 메시지 ID · 좋아요 수를 브라우저에 저장) ── */
  function toggleLike(btn) {
    const id = btn && btn.dataset ? btn.dataset.like : '';
    if (!id) return;
    let liked = readJSON(LS_LIKED, []);
    if (!Array.isArray(liked)) liked = [];
    const counts = readJSON(LS_LIKES, {});
    const store = (counts && typeof counts === 'object') ? counts : {};
    const i = liked.indexOf(id);
    const turningOn = i < 0;
    if (turningOn) liked.push(id); else liked.splice(i, 1);
    store[id] = Math.max(0, (Number(store[id]) || 0) + (turningOn ? 1 : -1));
    writeJSON(LS_LIKED, liked);
    writeJSON(LS_LIKES, store);

    btn.classList.toggle('is-on', turningOn);
    btn.setAttribute('aria-pressed', turningOn ? 'true' : 'false');
    btn.querySelector('.n-heart').textContent = turningOn ? '♥' : '♡';
    btn.querySelector('.n-like-n').textContent = store[id];
    btn.classList.remove('pop');
    void btn.offsetWidth;
    btn.classList.add('pop');
  }

  /* ── 뷰 전환 ──────────────────────────────────────────── */
  let current = 'menu';
  let onSwitch = null;

  /* 첫 화면은 다른 7개 방과 똑같이 전체 메뉴(격자 허브).
     인형뽑기는 메뉴에서 눌러 들어가고, #play·?view=play 로 바로 열 수도 있어요. */
  function normalize(name) {
    return VIEWS.indexOf(name) >= 0 ? name : 'menu';
  }

  /* 카드 화면은 '만들기'라는 점이 늘 드러나게 (관리자가 이름을 바꿔도 유지) */
  function menuLabelOf(m) {
    const label = (m && m.label) || viewLabel(m && m.view);
    if (m && m.view === 'card' && !/만들기|꾸미기/.test(label)) return label + ' 만들기';
    return label;
  }
  function menuDescOf(m) {
    const desc = (m && m.desc) || '';
    if (m && m.view === 'card' && !/만들기|꾸미기/.test(desc)) {
      return desc ? desc + ' · 사진·스티커로 직접 꾸미기' : '사진·스티커로 직접 꾸미기';
    }
    return desc;
  }

  /* 뷰 이름표 (모바일 상단 바 · 각 화면 우측) */
  function viewLabel(name) {
    if (name === 'menu') return '전체 메뉴';
    if (name === 'play') return '인형뽑기';
    /* 사진 퍼즐은 허브·사이드 메뉴에서 빠지고 🎮 미니게임방으로 들어가지만,
       주소로 바로 열었을 때도 이름표는 그대로 보입니다. */
    if (name === 'puzzle') return '사진 퍼즐';
    const m = (D().menu || []).find((x) => x && x.view === name);
    return (m && m.label) || name;
  }

  /* 전체 메뉴(허브)에 올릴지 — 사진 퍼즐은 미니게임방 안으로 옮겼어요 */
  function inMenu(view) {
    return view !== 'puzzle';
  }

  /* ── 전체 메뉴 (격자 허브) ────────────────────────────── */
  function hubItems() {
    const home = D().home || {};
    const list = [{
      view: 'play',
      icon: home.hubIcon || '🕹️',
      label: '인형뽑기',
      desc: home.desc || '토큰으로 인형 뽑기'
    }];
    (D().menu || []).forEach((m) => {
      if (!m || !m.view || !inMenu(m.view)) return;
      list.push({ view: m.view, icon: m.icon || '✨', label: menuLabelOf(m), desc: menuDescOf(m) });
    });
    return list;
  }

  /* ── 🎮 미니게임방 · 허브 두 번째 칸 ──────────────────────
     관리자 메뉴 글씨·4개국어와 부딪히지 않게, 방 메뉴 데이터는 건드리지 않고
     허브를 그린 뒤 두 번째 칸에 전용 카드만 끼워 넣습니다.
     카드를 누르면 이 방의 미니게임방으로 가고, 그 안에서 생일 숫자 멈추기·스키주 무한 점프를 해요.
     (게임이 늘면 cards 숫자와 아래 설명 문구도 같이 바꿔 주세요.) */
  const MINIGAME = { room: 'hj', cards: 4 };

  function mountMinigameCard(grid) {
    if (!grid || grid.querySelector('.is-minigame') || !grid.firstElementChild) return;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'hub-cell is-minigame';
    card.setAttribute('aria-label', '미니게임방 열기');
    card.innerHTML =
      '<span class="bt-new" aria-hidden="true">NEW</span>' +
      '<span class="hub-ico" aria-hidden="true">🎮</span>' +
      '<span class="hub-label">미니게임방</span>' +
      '<span class="hub-desc">게임 ' + MINIGAME.cards + '개</span>';
    card.addEventListener('click', () => { location.href = '../games/minigame-room/?m=' + MINIGAME.room + '&v=20261216a'; });
    grid.firstElementChild.insertAdjacentElement('afterend', card);
  }

  /* ── 🎮 미니게임방 · 오른쪽 사이드 메뉴(#menuList) 맨 앞 ────────────────
     전체 메뉴 그리드의 두 번째 칸(인형뽑기 다음)과 같은 자리에, 같은 모양(.menu-item)으로 넣습니다.
     카드를 누르면 이 방의 미니게임방으로 가요. (게임이 늘면 cards 숫자를 같이 바꿔 주세요.) */
  function mountMinigameMenu() {
    const list = el('menuList');
    if (!list || list.querySelector('.menu-item.is-minigame')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-item is-minigame';
    btn.setAttribute('aria-label', '미니게임방 열기');
    btn.setAttribute('title', '미니게임방');
    btn.innerHTML =
      '<span class="mi-ico" aria-hidden="true">🎮</span>' +
      '<span class="mi-body"><b>미니게임방</b><small>게임 ' + MINIGAME.cards + '개</small></span>';
    btn.addEventListener('click', () => { location.href = MINI_HREF; });
    list.insertBefore(btn, list.firstChild);
  }

  function renderHub() {
    const grid = el('hubGrid');
    if (!grid) return;
    grid.innerHTML = hubItems().map((it) => `
      <button class="hub-cell${it.view === 'play' ? ' is-play' : ''}${it.view === 'card' ? ' is-card' : ''}" type="button" data-hub="${esc(it.view)}" aria-label="${esc(it.label)} 열기">
        <span class="hub-ico" aria-hidden="true">${esc(it.icon)}</span>
        <span class="hub-label">${esc(it.label)}</span>
        <span class="hub-desc">${esc(it.desc)}</span>
      </button>`).join('');
    mountMinigameCard(grid);
    paintActive(current);
  }

  /* 각 화면 맨 위에 🏠 홈 버튼 + 지금 위치 */
  function buildViewBars() {
    VIEWS.forEach((v) => {
      if (v === 'menu') return;
      const node = el('view-' + v);
      if (!node) return;
      if (node.querySelector('[' + 'data-viewbar]')) return;
      const bar = document.createElement('div');
      bar.className = 'view-bar';
      bar.setAttribute('data-viewbar', v);
      /* 미니게임방에서 퍼즐로 들어온 경우엔 뒤로가기가 그 게임방으로 돌아가요 */
      const fromMini = FROM_MINI && v === 'puzzle';
      bar.innerHTML =
        '<button class="view-back" type="button" data-back="1" aria-label="' + (fromMini ? '미니게임방으로 돌아가기' : '직전 화면으로 돌아가기') + '">' +
        (fromMini ? '← 🎮 미니게임방' : '← 뒤로가기') + '</button>' +
        '<button class="view-home" type="button" data-view="menu" aria-label="전체 메뉴 홈으로 돌아가기">' +
        '<span aria-hidden="true">🏠</span> 홈</button>' +
        '<span class="view-now">' + esc(viewLabel(v)) + '</span>';
      node.insertBefore(bar, node.firstChild);
    });
  }

  /* 모바일 상단 바 · 허브 카드의 현재 위치 표시 */
  function paintActive(name) {
    document.querySelectorAll('.menu-item, .menu-home, .hub-cell, .menu-hub-btn').forEach((btn) => {
      const active = btn.dataset.view === name || btn.dataset.hub === name;
      btn.classList.toggle('is-active', active);
      if (btn.dataset.view) btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    const now = el('menuNow');
    if (now) now.textContent = name === 'menu' ? '' : viewLabel(name);
  }

  /* 화면을 실제로 바꾸는 부분 (히스토리는 show 가 담당) */
  function applyView(target, opts) {
    current = target;
    VIEWS.forEach((v) => {
      const node = el('view-' + v);
      if (node) node.hidden = v !== target;
    });
    paintActive(target);
    if (onSwitch) onSwitch(target);
    try { document.dispatchEvent(new CustomEvent('pick:view', { detail: target })); } catch (e) { /* 구형 브라우저 */ }
    if (!opts || !opts.silent) {
      const top = el('stage').getBoundingClientRect().top + window.scrollY - 74;
      if (Math.abs(window.scrollY - top) > 60) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  /* 뒤로가기 기록 — show 로 화면을 옮길 때마다 하나씩 쌓여요. */
  const trail = [];

  function show(name, opts) {
    const target = normalize(name);
    const o = opts || {};
    const prev = current;
    if (!o.fromHistory && target !== prev) {
      let pushed = false;
      try {
        if (location.hash !== '#admin') {
          history.pushState({ view: target }, '', '#' + target);
          pushed = true;
        }
      } catch (e) { /* file:// 등 */ }
      if (pushed) trail.push({ view: prev });
    } else if (!o.fromHistory) {
      if (location.hash !== '#admin' && location.hash !== '#' + target) {
        try { history.replaceState({ view: target }, '', '#' + target); } catch (e) { /* 무시 */ }
      }
    }
    applyView(target, o);
  }

  /** ← 뒤로가기 · 모바일 뒤로가기 · Backspace — 직전 화면으로 (없으면 허브/뽑기) */
  function back() {
    /* 🎮 미니게임방에서 온 퍼즐이면 기록이 비어 있을 때 그 방으로 되돌아가요 */
    if (FROM_MINI && current === 'puzzle' && !trail.length) { location.href = MINI_HREF; return; }
    if (trail.length) {
      try { history.back(); return; } catch (e) { /* 아래로 */ }
    }
    show(current === 'menu' ? 'play' : 'menu');
  }

  /* ── 메뉴 (관리자에서 글씨 수정 가능) ─────────────────── */
  function renderHome() {
    const home = D().home || {};
    const label = el('homeLabel');
    const desc = el('homeDesc');
    const ico = document.getElementById('homeIco');
    if (label && home.label != null) label.textContent = home.label;
    if (desc && home.desc != null) desc.textContent = home.desc;
    if (ico && home.icon) ico.textContent = home.icon;
  }

  function buildMenu() {
    const list = el('menuList');
    if (!list) return;
    renderHome();
    list.innerHTML = (D().menu || []).filter((m) => m && inMenu(m.view)).map((m) => `
      <button class="menu-item" type="button" data-view="${esc(m.view)}" title="${esc(menuLabelOf(m))}">
        <span class="mi-ico" aria-hidden="true">${esc(m.icon)}</span>
        <span class="mi-body"><b>${esc(menuLabelOf(m))}</b><small>${esc(menuDescOf(m))}</small></span>
      </button>`).join('');
    mountMinigameMenu();
  }

  function bindMenuNav() {
    const nav = document.querySelector('.menu-card');
    if (!nav) return;
    nav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view]');
      if (!btn) return;
      show(btn.dataset.view);
    });
  }

  /* 격자 허브 · 각 화면의 🏠 홈 버튼 */
  function bindHubNav() {
    const hub = el('hubGrid');
    if (hub) hub.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hub]');
      if (btn) show(btn.dataset.hub);
    });
    const stage = el('stage');
    if (stage) stage.addEventListener('click', (e) => {
      const backBtn = e.target.closest('[data-back]');
      if (backBtn) { back(); return; }
      const btn = e.target.closest('.view-home[data-view]');
      if (btn) show(btn.dataset.view);
    });
    const hubBtn = el('btnHub');
    if (hubBtn) hubBtn.addEventListener('click', () => show('menu'));
  }

  /** 관리자 저장 후 화면 전체 갱신 */
  function refreshContent() {
    buildMenu();
    renderHub();
    renderViewNames();
    renderHeads();
    renderGallery();
    renderCams();
    renderPlaylist();
    renderPerks(perkKind);
    renderArt();
    lastWallSig = null;
    if (window.PickStore && window.PickStore.state) renderWall(window.PickStore.state);
    if (window.PickShare && typeof window.PickShare.render === 'function') window.PickShare.render();
    /* 관리자에서 퍼즐 사진을 바꾸면 바로 반영 */
    if (window.PickPuzzle && typeof window.PickPuzzle.refresh === 'function') window.PickPuzzle.refresh();
    if (window.PickAdmin && typeof window.PickAdmin.onContentChanged === 'function') {
      window.PickAdmin.onContentChanged();
    }
  }

  /* 각 화면 우측 위치 이름표 갱신 (관리자에서 메뉴 이름을 바꿔도 따라가게) */
  function renderViewNames() {
    VIEWS.forEach((v) => {
      const bar = document.querySelector('[data-viewbar="' + v + '"] .view-now');
      if (bar) bar.textContent = viewLabel(v);
    });
    paintActive(current);
  }

  function init() {
    bindMenuNav();
    bindHubNav();
    buildMenu();
    buildViewBars();
    renderHub();
    renderHeads();
    renderGallery();
    renderCams();
    renderPlaylist();
    renderPerks('phone');
    bindPerkTabs();
    renderArt();

    el('lbPrev').addEventListener('click', () => LB.step(-1));
    el('lbNext').addEventListener('click', () => LB.step(1));
    document.querySelectorAll('[data-close="lightbox"]').forEach((n) => n.addEventListener('click', () => LB.close()));
    const lbSave = el('lbSave');
    if (lbSave) lbSave.addEventListener('click', () => {
      downloadImage(lbSave.dataset.src, lbSave.dataset.dl || 'pick0320.png');
    });
    const wallGrid = el('wallGrid');
    if (wallGrid) wallGrid.addEventListener('click', (ev) => {
      const rep = ev.target.closest('[data-report]');
      if (rep) {
        if (window.PickReports) window.PickReports.open({ type: 'gb', id: rep.dataset.id, name: rep.dataset.name, from: '축하메세지 (방명록)' });
        return;
      }
      const edit = ev.target.closest('[data-gb-edit]');
      if (edit) { startEntryEdit(edit); return; }
      const del = ev.target.closest('[data-gb-del]');
      if (del) { removeEntry(del); return; }
      const btn = ev.target.closest('[data-like]');
      if (btn) toggleLike(btn);
    });
    document.addEventListener('keydown', (e) => {
      if (el('lightbox').hidden) return;
      if (e.key === 'Escape') LB.close();
      if (e.key === 'ArrowLeft') LB.step(-1);
      if (e.key === 'ArrowRight') LB.step(1);
    });

    const writeBtn = el('wallWrite');
    if (writeBtn) writeBtn.addEventListener('click', () => {
      /* 같은 축하메세지 화면 안의 글쓰기 폼으로 — 다른 화면으로 보내지 않아요 */
      const gb = el('guestbookCard');
      if (gb) gb.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const msg = el('gbMsg');
      if (msg) setTimeout(() => msg.focus({ preventScroll: true }), 240);
    });

    const fromQuery = Q('view');
    const initial = normalize(fromQuery || (location.hash || '').replace('#', ''));
    try { history.replaceState({ view: initial }, '', '#' + initial); } catch (e) { /* 무시 */ }
    applyView(initial, { silent: true });

    /* 브라우저·모바일 뒤로가기 → 직전 화면 */
    window.addEventListener('popstate', (e) => {
      const st = e.state && e.state.view;
      let target = '';
      if (trail.length) target = trail.pop().view;
      else if (st) target = st;
      else target = (location.hash || '').replace('#', '');
      target = normalize(target);
      const opts = { fromHistory: true, silent: false };
      applyView(target, opts);
      if (location.hash !== '#admin') {
        try { history.replaceState({ view: target }, '', '#' + target); } catch (err) { /* 무시 */ }
      }
    });

    window.addEventListener('hashchange', () => {
      if (location.hash === '#admin') return;
      const name = normalize((location.hash || '').replace('#', ''));
      if (name !== current) applyView(name, { silent: true, fromHistory: true });
    });

    /* 키보드 Backspace — 글씨 입력 중이 아니고 어떤 창도 열려 있지 않을 때만 */
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Backspace' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = document.activeElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const modals = ['resultModal', 'lightbox', 'adminModal', 'inviteModal', 'polaBookModal', 'cardUpModal', 'cardPwModal', 'reportModal', 'shareModal', 'shareCloseModal', 'tokenModal'];
      if (modals.some((id) => { const m = el(id); return m && !m.hidden; })) return;
      e.preventDefault();
      back();
    });
  }

  window.PickViews = {
    init,
    show,
    back,
    current: () => current,
    viewLabel,
    renderHub,
    renderWall,
    renderHeads,
    renderPerks,
    refreshContent,
    onSwitch(fn) { onSwitch = fn; },
    openLightbox(items, index, opts) { LB.open(items, index, opts); },
    downloadImage,
    timeLabel,
    fontCss,
    esc,
    safeUrl,
    mediaSrc,
    resolveMedia,
    wireMediaImages,
    yt: YT,
    wireThumbs
  };
})();
