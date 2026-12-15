/* ==========================================================================
   빵집 정인 0208 · 메뉴 허브 · 갤러리 · 직캠 · 플리 · 특전 · 나눔존 · 라이트박스
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const S = IN.Store, U = IN.U, CFG = IN.CFG;
  const el = (id) => document.getElementById(id);

  /* ── 허브 · 메뉴 ─────────────────────────────────────── */
  function hubTiles() {
    const c = S.content();
    return Object.keys(c.menu).map((id) => ({ id, ...c.menu[id] }));
  }

  /* ── 🎮 미니게임방 · 허브 두 번째 칸 ──────────────────────
     관리자 메뉴 글씨·4개국어와 부딪히지 않게, 방 메뉴 데이터는 건드리지 않고
     허브를 그린 뒤 두 번째 칸에 전용 카드만 끼워 넣습니다.
     카드를 누르면 이 방의 미니게임방으로 가고, 그 안에서 생일 숫자 멈추기·스키주 무한 점프를 해요.
     (게임이 늘면 cards 숫자와 아래 설명 문구도 같이 바꿔 주세요.) */
  const MINIGAME = { room: 'cb', cards: 4 };

  function mountMinigameCard() {
    const grid = el('hubGrid');
    if (!grid || grid.querySelector('.is-minigame') || !grid.firstElementChild) return;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'hub-tile is-minigame';
    card.setAttribute('aria-label', '미니게임방 열기');
    card.innerHTML =
      '<span class="bt-new" aria-hidden="true">NEW</span>' +
      '<span class="ht-ico" aria-hidden="true">🎮</span>' +
      '<b class="ht-label">미니게임방</b>' +
      '<span class="ht-desc">게임 ' + MINIGAME.cards + '개</span>' +
      '<span class="ht-sub" aria-hidden="true"></span>';
    card.addEventListener('click', () => { location.href = '../games/minigame-room/?m=' + MINIGAME.room + '&v=20261215c'; });
    grid.firstElementChild.insertAdjacentElement('afterend', card);
  }

  /* ── 🎮 미니게임방 · 오른쪽 사이드 메뉴(#menuList) 맨 앞 ────────────────
     전체 메뉴 그리드의 두 번째 칸(홈 다음)과 같은 자리에, 같은 모양(.menu-item)으로 넣습니다.
     카드를 누르면 이 방의 미니게임방으로 가요. (게임이 늘면 cards 숫자를 같이 바꿔 주세요.) */
  function mountMinigameMenu() {
    const list = el('menuList');
    if (!list || list.querySelector('.menu-item.is-minigame')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-item is-minigame';
    btn.setAttribute('aria-label', '미니게임방 열기');
    btn.innerHTML =
      '<span class="mi-ico" aria-hidden="true">🎮</span>' +
      '<span class="mi-body"><b>미니게임방</b><small>게임 ' + MINIGAME.cards + '개</small></span>';
    btn.addEventListener('click', () => { location.href = '../games/minigame-room/?m=' + MINIGAME.room + '&v=20261215c'; });
    list.insertBefore(btn, list.firstChild);
  }

  function renderHub() {
    const tiles = hubTiles();
    el('hubGrid').innerHTML = tiles.map((t) => `
      <button type="button" class="hub-tile" data-go="${t.id}">
        <span class="ht-ico" aria-hidden="true">${t.icon}</span>
        <b class="ht-label">${U.esc(t.label)}</b>
        <span class="ht-desc">${U.esc(t.desc || '')}</span>
        <span class="ht-sub">${U.esc(t.sub || '')}</span>
      </button>`).join('');
    el('hubGrid').querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => IN.App.go(b.dataset.go)));
    mountMinigameCard();
  }

  function renderMenu() {
    const c = S.content();
    const ids = Object.keys(c.menu).filter((id) => id !== 'game');
    el('menuList').innerHTML = ids.map((id) => {
      const m = c.menu[id];
      return `<button class="menu-item" type="button" data-go="${id}">
        <span class="mi-ico" aria-hidden="true">${m.icon}</span>
        <span class="mi-body"><b>${U.esc(m.label)}</b><small>${U.esc(m.desc || '')}</small></span>
      </button>`;
    }).join('');
    el('menuList').querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => IN.App.go(b.dataset.go)));
    el('menuHomeLabel').innerHTML = `<span aria-hidden="true">${c.menu.game.icon}</span> ${U.esc(c.menu.game.label)}`;
    el('menuHomeDesc').textContent = c.menu.game.desc || '';
    mountMinigameMenu();
  }

  function renderViewText(id) {
    const v = S.content().views[id];
    const head = document.querySelector(`#view-${id} .view-head`);
    if (!head || !v) return;
    const e = head.querySelector('.view-eyebrow');
    const t = head.querySelector('h2');
    const d = head.querySelector('.view-desc');
    if (e) e.textContent = v.eyebrow;
    if (t) t.textContent = v.title;
    if (d) d.textContent = v.desc;
  }

  /* ── 라이트박스 ──────────────────────────────────────── */
  let lbList = [], lbIndex = 0;
  function openLightbox(list, i) {
    lbList = list;
    lbIndex = i;
    el('lightbox').hidden = false;
    document.body.classList.add('modal-open');
    paintLightbox();
    IN.App.pushModal('lightbox');       /* 뒤로가기로 닫을 수 있게 히스토리 기록 */
  }
  async function paintLightbox() {
    const it = lbList[lbIndex];
    if (!it) return;
    const src = await S.Media.resolve(it.src);
    el('lbImage').src = src;
    el('lbImage').alt = it.title || '사진';
    el('lbCount').textContent = `${lbIndex + 1} / ${lbList.length}`;
    const info = el('lbInfo');
    info.innerHTML = it.caption ? `<b>${U.esc(it.caption)}</b>` : '';
    el('lbSave').onclick = async () => {
      const url = await S.Media.resolve(it.file || it.src);
      const name = it.name || (it.file || it.src || 'in0208').split('/').pop().split('?')[0] || 'in0208.jpg';
      U.download(url, name);
    };
    el('lbPrev').hidden = lbList.length < 2;
    el('lbNext').hidden = lbList.length < 2;
  }
  function hideLightbox() {
    el('lightbox').hidden = true;
    const anyModal = Array.prototype.some.call(document.querySelectorAll('.modal, .lightbox'), (m) => !m.hidden);
    if (!anyModal) document.body.classList.remove('modal-open');
  }
  function closeLightbox() { IN.App.closeModal('lightbox'); }
  function stepLightbox(d) {
    if (lbList.length < 2) return;
    lbIndex = (lbIndex + d + lbList.length) % lbList.length;
    paintLightbox();
  }

  /* ── 갤러리 ──────────────────────────────────────────── */
  function renderGallery() {
    const posts = S.content().posts.gallery;
    const grid = el('galleryGrid');
    if (!posts.length) {
      grid.innerHTML = `<div class="empty">📷<b>아직 사진이 없어요</b><span>관리자 → 🖼️ 게시글에서 창빈 사진을 올리면 여기에 보여요.</span></div>`;
      return;
    }
    grid.innerHTML = posts.map((p, i) => `
      <button class="ph-card" type="button" data-i="${i}" aria-label="사진 크게 보기">
        <img alt="" loading="lazy" data-src="${U.esc(p.src)}" />
        <span class="ph-save" data-save="${i}" role="button" tabindex="0" aria-label="이미지 저장">⤓</span>
      </button>`).join('');
    grid.querySelectorAll('img[data-src]').forEach(async (im) => { im.src = await S.Media.resolve(im.dataset.src); });
    grid.querySelectorAll('.ph-card').forEach((b) => b.addEventListener('click', (e) => {
      if (e.target.closest('[data-save]')) return;
      openLightbox(posts.map((p) => ({ src: p.src, title: p.title, caption: '' })), +b.dataset.i);
    }));
    grid.querySelectorAll('[data-save]').forEach((b) => {
      const save = async (e) => {
        e.stopPropagation();
        const p = posts[+b.dataset.save];
        const url = await S.Media.resolve(p.src);
        U.download(url, (p.src.split('/').pop() || 'in0208.jpg'));
      };
      b.addEventListener('click', save);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(e); });
    });
  }

  /* ── 무대 직캠 · 보컬/플리 ──────────────────────────── */
  function ytCard(p, i, kind) {
    const id = U.ytId(p.youtubeId || p.youtube || '');
    const href = id ? `https://www.youtube.com/watch?v=${id}` : (p.search || 'https://www.youtube.com/');
    const thumb = id ? U.ytThumb(id) : '';
    return `<a class="yt-card${thumb ? '' : ' is-empty'}" href="${U.esc(href)}" target="_blank" rel="noopener" data-kind="${kind}">
      <span class="yt-thumb">
        ${thumb ? `<img src="${thumb}" alt="" loading="lazy" onerror="this.style.display='none';this.parentNode.classList.add('no-thumb')" />` : ''}
        <i class="yt-play" aria-hidden="true">▶</i>
        ${p.placeholder ? '<em class="yt-note">준비 중</em>' : ''}
      </span>
      <b class="yt-title">${U.esc(p.title || '제목 없음')}</b>
    </a>`;
  }

  function renderYt(section, targetId, kind) {
    const posts = S.content().posts[section] || [];
    const box = el(targetId);
    if (!posts.length) {
      box.innerHTML = `<div class="empty">🎬<b>아직 영상이 없어요</b><span>관리자 → 🖼️ 게시글에서 유튜브 링크를 붙이면 자동으로 썸네일이 나와요.</span></div>`;
      return;
    }
    box.innerHTML = posts.map((p, i) => ytCard(p, i, kind)).join('');
  }

  /* ── 디지털 특전 ─────────────────────────────────────── */
  let perkTab = 'phone';
  function renderPerks() {
    const sec = perkTab === 'phone' ? 'perksPhone' : 'perksTablet';
    const posts = S.content().posts[sec] || [];
    const grid = el('perkGrid');
    if (grid) grid.classList.toggle('is-tablet', perkTab === 'tablet');
    const count = el('perkCount');
    if (count) count.textContent = posts.length ? posts.length + '종' : '';
    if (!posts.length) {
      el('perkGrid').innerHTML = `<div class="empty">🎁<b>아직 특전이 없어요</b><span>관리자 → 🖼️ 게시글에서 배경화면을 올리면 여기에 보여요.</span></div>`;
      return;
    }
    el('perkGrid').innerHTML = posts.map((p, i) => `
      <figure class="perk-card">
        <button class="perk-view" type="button" data-i="${i}" aria-label="${U.esc(p.title || '배경화면')} 크게 보기">
          <img alt="" loading="lazy" data-src="${U.esc(p.thumb || p.img || p.file)}" />
        </button>
        <button class="perk-save" type="button" data-save="${i}">⤓ 배경화면 저장</button>
      </figure>`).join('');
    el('perkGrid').querySelectorAll('img[data-src]').forEach(async (im) => { im.src = await S.Media.resolve(im.dataset.src); });
    el('perkGrid').querySelectorAll('.perk-view').forEach((b) => b.addEventListener('click', () => {
      openLightbox(posts.map((p) => ({ src: p.img || p.file, file: p.file || p.img, title: p.title })), +b.dataset.i);
    }));
    el('perkGrid').querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', async () => {
      const p = posts[+b.dataset.save];
      const url = await S.Media.resolve(p.file || p.img);
      U.download(url, ((p.file || p.img || 'in0208').split('/').pop() || 'in0208.png'));
    }));
  }

  function bindPerkTabs() {
    document.querySelectorAll('.perk-tab').forEach((b) => b.addEventListener('click', () => {
      perkTab = b.dataset.perk;
      document.querySelectorAll('.perk-tab').forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
      renderPerks();
    }));
  }

  /* ── 나눔존 ──────────────────────────────────────────── */
  const SHARE_PHOTO_MAX = (CFG.LIMITS && CFG.LIMITS.SHARE_PHOTOS) || 3;
  let shareDraftPhotos = [];   /* 등록 폼에 담긴 사진 주소(idb://) */
  let sharePhotoBusy = false;
  let sharePhotoSeq = 0;       /* 폼을 다시 열면 올리던 사진이 섞이지 않게 하는 번호 */
  let shareViewId = '';

  function sharePhotos(s) {
    const raw = Array.isArray(s.photos) ? s.photos : (Array.isArray(s.images) ? s.images : []);
    return raw.filter((p) => typeof p === 'string' && p).slice(0, SHARE_PHOTO_MAX);
  }

  function hydratePhotos(root) {
    root.querySelectorAll('img[data-src]').forEach(async (im) => {
      const src = await S.Media.resolve(im.dataset.src);
      if (src) { im.src = src; im.removeAttribute('data-src'); }
    });
  }

  function copyContact(v) {
    navigator.clipboard?.writeText(v)
      .then(() => IN.App.toast('아이디를 복사했어요 ✂️'))
      .catch(() => IN.App.toast('복사가 안 되면 직접 적어 주세요: ' + v));
  }

  function contactButtons(s) {
    const c = s.contact || {};
    return [
      c.instagram ? `<button type="button" class="sh-c-btn" data-copy="${U.esc(c.instagram)}">📷 인스타 복사</button>` : '',
      c.x ? `<button type="button" class="sh-c-btn" data-copy="${U.esc(c.x)}">✖ X 복사</button>` : '',
      c.threads ? `<button type="button" class="sh-c-btn" data-copy="${U.esc(c.threads)}">🧵 스레드 복사</button>` : ''
    ].join('');
  }

  function shareLightboxList(s) {
    return sharePhotos(s).map((p, i) => ({
      src: p, file: p, title: s.title, caption: s.title, name: `나눔사진-${i + 1}.jpg`
    }));
  }

  function renderShare() {
    const list = S.Share.approved();
    el('shCount').textContent = list.length;
    const grid = el('shareGrid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty">🤝<b>아직 나눔 글이 없어요</b><span>첫 나눔을 등록해 보세요! 관리자 확인 뒤 게시돼요.</span></div>`;
      return;
    }
    grid.innerHTML = list.map((s) => {
      const closed = s.status === 'closed';
      const pics = sharePhotos(s);
      const picsHtml = pics.length ? `
        <div class="sh-photos" data-count="${pics.length}">
          ${pics.map((p, i) => `<button type="button" class="sh-photo" data-share-pic="${s.id}" data-pic-i="${i}" aria-label="${U.esc(s.title)} 사진 ${i + 1} 크게 보기">
            <img alt="" loading="lazy" data-src="${U.esc(p)}" />
          </button>`).join('')}
        </div>` : '';
      return `<article class="sh-card${closed ? ' is-closed' : ''}">
        ${picsHtml}
        <div class="sh-card-top">
          <span class="sh-give">${U.esc(s.give || '나눔')}</span>
          ${s.sample ? '<span class="sh-flag">예시</span>' : ''}
          <span class="sh-state">${closed ? '나눔 마감' : '나눔 중'}</span>
        </div>
        <h3>${U.esc(s.title)}</h3>
        <p class="sh-body">${U.esc(s.body || '')}</p>
        <p class="sh-nick">by <b>${U.esc(s.nick)}</b> · ${U.timeAgo(s.createdAt)}</p>
        <div class="sh-actions">${contactButtons(s)}
          <button type="button" class="sh-c-btn ghost" data-open-share="${s.id}">${pics.length ? '👀 사진 · 자세히 보기' : '👀 자세히 보기'}</button>
          ${closed ? '' : `<button type="button" class="sh-c-btn ghost" data-close-share="${s.id}">🔒 마감</button>`}
        </div>
      </article>`;
    }).join('');
    hydratePhotos(grid);
    grid.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyContact(b.dataset.copy)));
    grid.querySelectorAll('[data-share-pic]').forEach((b) => b.addEventListener('click', () => {
      const s = S.Share.all().find((x) => x.id === b.dataset.sharePic);
      if (!s) return;
      openLightbox(shareLightboxList(s), +b.dataset.picI || 0);
    }));
    grid.querySelectorAll('[data-open-share]').forEach((b) => b.addEventListener('click', () => openShareView(b.dataset.openShare)));
    grid.querySelectorAll('[data-close-share]').forEach((b) => b.addEventListener('click', () => {
      const item = S.Share.all().find((x) => x.id === b.dataset.closeShare);
      if (item) closeShareWithPw(item);
    }));
  }

  /* ── 나눔 상세 보기 (사진 · 연락 · 마감) ─────────────── */
  function openShareView(id) {
    const s = S.Share.all().find((x) => x.id === id);
    if (!s) return;
    shareViewId = id;
    const pics = sharePhotos(s);
    const box = el('shvPhotos');
    box.hidden = !pics.length;
    box.dataset.count = String(pics.length);
    box.innerHTML = pics.map((p, i) => `<button type="button" class="shv-photo" data-shv-pic="${i}" aria-label="사진 ${i + 1} 크게 보기">
        <img alt="" data-src="${U.esc(p)}" />
      </button>`).join('');
    hydratePhotos(box);
    el('shvGive').textContent = s.give || '나눔';
    el('shvState').textContent = s.status === 'closed' ? '나눔 마감' : '나눔 중';
    el('shvTitle').textContent = s.title;
    el('shvBody').textContent = s.body || '';
    el('shvBody').hidden = !s.body;
    el('shvNick').innerHTML = `by <b>${U.esc(s.nick)}</b> · ${U.timeAgo(s.createdAt)}${s.sample ? ' · 예시' : ''}`;
    el('shvActions').innerHTML = `${contactButtons(s)}${s.status === 'closed' ? '' : `<button type="button" class="sh-c-btn ghost" data-shv-close="${s.id}">🔒 마감</button>`}`;
    el('shvActions').querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyContact(b.dataset.copy)));
    const closeBtn = el('shvActions').querySelector('[data-shv-close]');
    if (closeBtn) closeBtn.addEventListener('click', () => closeShareWithPw(s));
    box.querySelectorAll('[data-shv-pic]').forEach((b) => b.addEventListener('click', () => {
      openLightbox(shareLightboxList(s), +b.dataset.shvPic || 0);
    }));
    el('shareView').hidden = false;
    document.body.classList.add('modal-open');
    IN.App.pushModal('shareView');
  }
  function hideShareView() {
    el('shareView').hidden = true;
    const anyModal = Array.prototype.some.call(document.querySelectorAll('.modal, .lightbox'), (m) => !m.hidden);
    if (!anyModal) document.body.classList.remove('modal-open');
  }
  function closeShareView() { IN.App.closeModal('shareView'); }
  /** 카드 · 상세 모달 공용: 4자리 비밀번호 확인 후 마감 */
  function closeShareWithPw(item) {
    const pw = prompt('나눔을 마감하려면 등록할 때 정한 4자리 비밀번호를 입력해 주세요.');
    if (!pw) return;
    if (U.hash(pw) !== item.password) { alert('비밀번호가 맞지 않아요.'); return; }
    S.Share.update(item.id, { status: 'closed' });
    renderShare();
    if (shareViewId === item.id && !el('shareView').hidden) openShareView(item.id);
    IN.App.toast('나눔을 마감했어요');
  }

  /* ── 나눔 등록 폼 · 사진 3장 ─────────────────────────── */
  function paintSharePhotos() {
    const box = el('shPhotoPreview');
    const cnt = el('shPhotoCount');
    if (cnt) cnt.textContent = `${shareDraftPhotos.length} / ${SHARE_PHOTO_MAX}장`;
    if (!box) return;
    box.hidden = !shareDraftPhotos.length;
    box.innerHTML = shareDraftPhotos.map((src, i) => `<div class="sh-pick-item">
        <img alt="첨부 사진 ${i + 1}" data-src="${U.esc(src)}" />
        <button type="button" class="sh-pick-x" data-drop-pic="${i}" aria-label="사진 ${i + 1} 빼기">✕</button>
      </div>`).join('');
    hydratePhotos(box);
    box.querySelectorAll('[data-drop-pic]').forEach((b) => b.addEventListener('click', () => {
      shareDraftPhotos.splice(+b.dataset.dropPic, 1);
      paintSharePhotos();
    }));
  }

  async function addSharePhotos(files) {
    const err = el('shFormErr');
    if (!files.length) return;
    const room = SHARE_PHOTO_MAX - shareDraftPhotos.length;
    if (room <= 0) {
      err.textContent = `사진은 최대 ${SHARE_PHOTO_MAX}장까지 올릴 수 있어요.`;
      err.hidden = false;
      return;
    }
    const take = files.slice(0, room);
    err.hidden = true;
    if (files.length > room) {
      err.textContent = `사진은 최대 ${SHARE_PHOTO_MAX}장까지예요. ${take.length}장만 담았어요.`;
      err.hidden = false;
    }
    const seq = sharePhotoSeq;
    sharePhotoBusy = true;
    if (el('shPhotoCount')) el('shPhotoCount').textContent = '사진 준비 중…';
    for (const f of take) {
      if (seq !== sharePhotoSeq) return;   /* 그 사이 폼을 닫았거나 다시 열었음 */
      if (!/^image\//.test(f.type || '')) {
        err.textContent = '사진 파일만 올릴 수 있어요.';
        err.hidden = false;
        continue;
      }
      if (f.size > 25 * 1024 * 1024) {
        err.textContent = '25MB가 넘는 사진은 올릴 수 없어요.';
        err.hidden = false;
        continue;
      }
      try {
        const m = await S.Media.putFileQ(f, CFG.LIMITS.SHARE_PHOTO_SIDE, CFG.LIMITS.SHARE_PHOTO_Q);
        if (seq !== sharePhotoSeq) return;
        shareDraftPhotos.push(m.url);
        paintSharePhotos();
      } catch (x) {
        err.textContent = '사진을 읽지 못했어요. 다른 사진으로 해 주세요.';
        err.hidden = false;
      }
    }
    sharePhotoBusy = false;
    paintSharePhotos();
  }

  function openShareForm() {
    el('shForm').reset();
    el('shFormErr').hidden = true;
    sharePhotoSeq += 1;
    sharePhotoBusy = false;
    shareDraftPhotos = [];
    paintSharePhotos();
    el('shareModal').hidden = false;
    document.body.classList.add('modal-open');
    IN.App.pushModal('share');
  }
  function hideShareForm() {
    el('shareModal').hidden = true;
    const anyModal = Array.prototype.some.call(document.querySelectorAll('.modal, .lightbox'), (m) => !m.hidden);
    if (!anyModal) document.body.classList.remove('modal-open');
  }
  function closeShareForm() { IN.App.closeModal('share'); }
  function submitShare(e) {
    e.preventDefault();
    const f = el('shForm');
    const nick = f.nick.value.trim();
    const title = f.title.value.trim();
    const pw = f.pw.value.trim();
    const err = el('shFormErr');
    if (sharePhotoBusy) { err.textContent = '사진을 준비하는 중이에요. 잠깐 뒤 다시 눌러 주세요.'; err.hidden = false; return; }
    if (!nick || !title) { err.textContent = '닉네임과 나눔 제목을 적어 주세요.'; err.hidden = false; return; }
    if (!/^\d{4}$/.test(pw)) { err.textContent = '4자리 숫자 비밀번호를 정해 주세요.'; err.hidden = false; return; }
    const contact = {};
    if (f.instagram.value.trim()) contact.instagram = f.instagram.value.trim().replace(/^@/, '');
    if (f.x.value.trim()) contact.x = f.x.value.trim().replace(/^@/, '');
    if (f.threads.value.trim()) contact.threads = f.threads.value.trim().replace(/^@/, '');
    if (!Object.keys(contact).length) { err.textContent = '연락받을 인스타 · X · 스레드 아이디를 하나 이상 적어 주세요.'; err.hidden = false; return; }

    S.Share.add({
      id: U.uid('share'),
      nick: nick.slice(0, CFG.LIMITS.NAME),
      title: title.slice(0, 60),
      give: f.give.value.trim().slice(0, 40),
      body: f.body.value.trim().slice(0, 400),
      photos: shareDraftPhotos.slice(0, SHARE_PHOTO_MAX),
      contact,
      password: U.hash(pw),
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    shareDraftPhotos = [];
    closeShareForm();
    alert('나눔 글이 등록됐어요! 관리자 확인 뒤 나눔존에 올라가요 🙌');
    renderShare();
  }

  /* ── 전체 렌더 ───────────────────────────────────────── */
  function counters() {
    const w = el('sideWall'), sh = el('sideShare');
    if (w) w.textContent = S.Guest.all().length;
    if (sh) sh.textContent = S.Share.approved().length;
  }

  function renderAll() {
    counters();
    renderHub();
    renderMenu();
    Object.keys(S.content().views).forEach(renderViewText);
    renderGallery();
    renderYt('cams', 'camGrid', 'cam');
    renderYt('playlist', 'playGrid', 'play');
    renderPerks();
    renderShare();
  }

  function bind() {
    IN.App.registerModal('lightbox', hideLightbox);
    IN.App.registerModal('share', hideShareForm);
    IN.App.registerModal('shareView', hideShareView);
    el('lbPrev').addEventListener('click', () => stepLightbox(-1));
    el('lbNext').addEventListener('click', () => stepLightbox(1));
    el('lightbox').querySelectorAll('[data-close="lightbox"]').forEach((b) => b.addEventListener('click', closeLightbox));
    document.addEventListener('keydown', (e) => {
      if (el('lightbox').hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
    el('shWrite').addEventListener('click', openShareForm);
    el('shareModal').querySelectorAll('[data-close="share"]').forEach((b) => b.addEventListener('click', closeShareForm));
    el('shForm').addEventListener('submit', submitShare);
    el('shPhotos').addEventListener('change', (ev) => {
      const files = Array.from(ev.target.files || []);
      ev.target.value = '';
      addSharePhotos(files);
    });
    const pickBtn = el('shPhotoBtn');
    if (pickBtn) {
      pickBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el('shPhotos').click(); }
      });
    }
    el('shareView').querySelectorAll('[data-close="shareView"]').forEach((b) => b.addEventListener('click', closeShareView));
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!el('lightbox').hidden) return;
      if (!el('shareView').hidden) closeShareView();
    });
    bindPerkTabs();
  }

  IN.Views = {
    counters, init: bind, renderAll, renderHub, renderMenu, renderGallery, renderPerks, renderShare, renderYt,
    openLightbox, closeLightbox, hideLightbox, renderViewText, openShareView, closeShareView, hideShareView,
    sharePhotos, hydratePhotos
  };
})();
