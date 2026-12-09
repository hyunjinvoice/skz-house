/* ─────────────────────────────────────────────────────────────
   BOAST · 자랑존 (올리기 · 하트 · 저장 · 신고)
   ───────────────────────────────────────────────────────────── */
(function () {
  const B = {
    posts: [],
    loaded: false,
    renderToken: 0
  };
  const urlCache = new Map();

  const SEED = [
    { id: 'seed_1', nick: '현진이목소리감별사', comment: '0922 승민아, 오늘도 목소리가 제일 좋아 🐶', likes: 12, isExample: true, src: 'assets/examples/ex1.jpg', ts: Date.now() - 1000 * 60 * 60 * 30 },
    { id: 'seed_2', nick: '현진이목소리감별사', comment: '우리 강아지 생일 진심으로 축하해!', likes: 9, isExample: true, src: 'assets/examples/ex2.jpg', ts: Date.now() - 1000 * 60 * 60 * 18 },
    { id: 'seed_3', nick: '현진이목소리감별사', comment: '네컷 찍으러 왔어요 · 0922 💚', likes: 7, isExample: true, src: 'assets/examples/ex3.jpg', ts: Date.now() - 1000 * 60 * 60 * 5 }
  ];

  function srcOf(post) {
    if (post.src) return post.src;
    if (!post.blob) return '';
    if (urlCache.has(post.id)) return urlCache.get(post.id);
    const url = URL.createObjectURL(post.blob);
    urlCache.set(post.id, url);
    return url;
  }

  function likedSet() {
    const arr = SM.LS.get('liked', []);
    return new Set(Array.isArray(arr) ? arr : []);
  }
  function setLiked(set) { SM.LS.set('liked', [...set]); }
  function mineSet() {
    const arr = SM.LS.get('mine', []);
    return new Set(Array.isArray(arr) ? arr : []);
  }
  function reports() {
    const arr = SM.LS.get('reports', []);
    return Array.isArray(arr) ? arr : [];
  }

  async function load(force) {
    if (B.loaded && !force) return B.posts;
    let posts = await SM.Store.posts();
    const seeded = await SM.Store.getMeta('seeded', false);
    if (!seeded) {
      for (const s of SEED) {
        if (!posts.find(p => p.id === s.id)) await SM.Store.addPost(s);
      }
      await SM.Store.setMeta('seeded', true);
      posts = await SM.Store.posts();
    }
    B.posts = posts;
    B.loaded = true;
    return posts;
  }

  function cardHTML(post) {
    const liked = likedSet().has(post.id);
    const likes = (post.likes || 0) + (liked ? 1 : 0);
    const mine = mineSet().has(post.id);
    const reported = reports().some(r => r.postId === post.id);
    const src = srcOf(post);
    return `
      <article class="post-card" data-id="${post.id}">
        <div class="post-shot" data-act="zoom">
          <img src="${src}" alt="${escapeAttr(post.nick)}님의 네컷" loading="lazy">
          ${post.isExample ? '<span class="post-badge">예시</span>' : ''}
        </div>
        <div class="post-meta">
          <b>${escapeHtml(post.nick)}</b>
          <p>${escapeHtml(post.comment || '')}</p>
        </div>
        <div class="post-actions">
          <button class="pa ${liked ? 'liked' : ''}" data-act="like" aria-pressed="${liked}">❤ <b>${likes}</b></button>
          <button class="pa" data-act="download">⬇ 저장</button>
        </div>
        <div class="small-actions">
          ${mine ? '<button data-act="del">삭제</button>' : ''}
          <button data-act="report">${reported ? '신고됨' : '신고'}</button>
        </div>
      </article>`;
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escapeAttr(s) { return escapeHtml(s); }

  const Boast = {
    async refresh() {
      await load(true);
      this.render();
      SM.app && SM.app.renderMiniPosts && SM.app.renderMiniPosts();
    },

    render() {
      const grid = document.getElementById('galleryGrid');
      const empty = document.getElementById('galleryEmpty');
      if (!grid) return;
      grid.innerHTML = B.posts.map(cardHTML).join('');
      empty.hidden = B.posts.length > 0;
    },

    latest(n) {
      return B.posts.slice(0, n || 3);
    },

    async openGallery() {
      await load();
      this.render();
      SM.layers.open('gallerySheet');
      SM.audio.tap();
    },
    closeGallery(opts) { SM.layers.close('gallerySheet', opts); },

    async openUpload() {
      if (!SM.app.hasCompleteCuts()) {
        SM.app.toast('네컷을 먼저 완성해 주세요!');
        return;
      }
      const preview = document.getElementById('uploadPreview');
      preview.innerHTML = '';
      const img = new Image();
      img.src = SM.state.cuts[0] ? SM.state.cuts[0].url : '';
      preview.appendChild(img);
      SM.layers.open('uploadModal');
    },

    async submitUpload() {
      const nick = document.getElementById('postNick').value.trim();
      const comment = document.getElementById('postComment').value.trim();
      const pw = document.getElementById('postPw').value.trim();
      if (!nick) return SM.app.toast('닉네임을 적어 주세요');
      if (!/^\d{4}$/.test(pw)) return SM.app.toast('4자리 숫자 비밀번호를 정해 주세요');
      if (!SM.app.hasCompleteCuts()) return SM.app.toast('네컷이 아직 완성되지 않았어요');

      const png = await SM.deco.exportBlob(1.6);
      const { blob } = await SM.util.compress(await SM.util.blobToImage(png), 1400, 0.9);
      const id = SM.util.uid('post');
      const post = { id, nick: nick.slice(0, 12), comment: comment.slice(0, 40), pw, blob, likes: 0, ts: Date.now() };
      await SM.Store.addPost(post);
      const mine = mineSet(); mine.add(id); SM.LS.set('mine', [...mine]);
      SM.layers.close('uploadModal');
      document.getElementById('postNick').value = '';
      document.getElementById('postComment').value = '';
      document.getElementById('postPw').value = '';
      await this.refresh();
      SM.app.toast('자랑존에 올라갔어요! 💚');
      SM.audio.done();
      this.openGallery();
    },

    toggleLike(id) {
      const liked = likedSet();
      const post = B.posts.find(p => p.id === id);
      if (!post) return;
      if (liked.has(id)) liked.delete(id); else liked.add(id);
      setLiked(liked);
      this.render();
      if (liked.has(id)) SM.audio.heart();
      const lb = document.getElementById('lightbox');
      if (!lb.hidden && lb.dataset.id === id) this.updateLightboxLike(id);
    },

    async downloadPost(id) {
      const post = B.posts.find(p => p.id === id);
      if (!post) return;
      let blob = post.blob;
      if (!blob && post.src) {
        try { blob = await (await fetch(post.src)).blob(); } catch (e) {}
      }
      if (!blob) return SM.app.toast('저장할 이미지를 찾지 못했어요');
      SM.util.download(blob, `SEUNGMIN_LIFE4CUT_${post.nick || 'STAY'}.png`);
      SM.app.toast('PNG로 저장했어요');
    },

    openLightbox(id) {
      const post = B.posts.find(p => p.id === id);
      if (!post) return;
      const lb = document.getElementById('lightbox');
      lb.dataset.id = id;
      document.getElementById('lbImg').src = srcOf(post);
      document.getElementById('lbCap').textContent = `${post.nick} · ${post.comment || ''}`;
      this.updateLightboxLike(id);
      SM.layers.open('lightbox');
    },
    updateLightboxLike(id) {
      const post = B.posts.find(p => p.id === id);
      if (!post) return;
      const liked = likedSet().has(id);
      document.getElementById('lbHearts').textContent = (post.likes || 0) + (liked ? 1 : 0);
      document.getElementById('lbHeart').classList.toggle('liked', liked);
    },

    report(id) {
      const r = SM.boast.pendingReport = id;
      SM.layers.open('reportModal');
    },

    submitReport(reason) {
      const id = this.pendingReport;
      if (!id) return;
      const list = reports();
      if (!list.some(r => r.postId === id)) {
        list.push({ postId: id, reason, ts: Date.now() });
        SM.LS.set('reports', list);
      }
      this.render();
      SM.app.toast('신고가 접수됐어요. 관리자가 확인할게요.');
      SM.layers.close('reportModal');
    },

    askDelete(id) {
      const post = B.posts.find(p => p.id === id);
      if (!post) return;
      if (post.isExample) return SM.app.toast('예시 게시물은 관리자만 지울 수 있어요');
      SM.app.askPassword('삭제하려면 글을 올릴 때 정한 4자리 비밀번호를 입력해 주세요.', pw => {
        if (pw !== post.pw) { SM.app.toast('비밀번호가 맞지 않아요'); return false; }
        return true;
      }, async () => {
        await SM.Store.delPost(id);
        urlCache.delete(id);
        await this.refresh();
        SM.app.toast('게시물을 삭제했어요');
      });
    },

    reports,
    all: () => B.posts
  };

  window.SM.boast = Boast;
})();
