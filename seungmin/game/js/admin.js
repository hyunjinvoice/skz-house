/* ─────────────────────────────────────────────────────────────
   ADMIN · 3311 · 승민 사진 풀(그리드용 / 스트립용) · 자랑존 관리
   ───────────────────────────────────────────────────────────── */
(function () {
  const A = { unlocked: false, photos: { grid: [], strip: [] }, busy: { grid: false, strip: false } };
  const urls = new Map();

  function el(id) { return document.getElementById(id); }
  function suffix(pool) { return pool === 'strip' ? 'Strip' : 'Grid'; }
  function poolOf(v) { return v === 'strip' ? 'strip' : 'grid'; }

  function thumb(photo) {
    if (!urls.has(photo.id)) urls.set(photo.id, URL.createObjectURL(photo.blob));
    return urls.get(photo.id);
  }

  const Admin = {
    open() {
      SM.layers.open('adminSheet');
      el('adminLock').hidden = A.unlocked;
      el('adminMain').hidden = !A.unlocked;
      el('adminPw').value = '';
      if (A.unlocked) this.refresh();
      SM.audio.tap();
    },
    close() { SM.layers.close('adminSheet'); },

    unlock() {
      const pw = el('adminPw').value.trim();
      if (pw !== SM.ADMIN_PW) {
        SM.app.toast('비밀번호가 맞지 않아요');
        el('adminPw').value = '';
        return;
      }
      A.unlocked = true;
      el('adminLock').hidden = true;
      el('adminMain').hidden = false;
      this.refresh();
      SM.app.toast('관리자 모드로 들어왔어요');
    },

    async refresh() {
      await this.loadPhotos();
      await this.renderPosts();
      el('useSamples').checked = SM.state.useSamples !== false;
    },

    /* ---------- 사진 풀 (그리드용 / 스트립용) ---------- */
    async loadPhotos() {
      const lists = await Promise.all([SM.Store.photos('grid'), SM.Store.photos('strip')]);
      A.photos.grid = lists[0];
      A.photos.strip = lists[1];
      this.renderPool('grid');
      this.renderPool('strip');
    },

    renderPool(pool) {
      const P = SM.POOLS[pool];
      const list = A.photos[pool] || [];
      el('photoCount' + suffix(pool)).textContent = list.length;
      const wrap = el('adminPhotos' + suffix(pool));
      wrap.innerHTML = list.length ? list.map(p => `
        <div class="admin-photo" data-id="${p.id}">
          <img src="${thumb(p)}" alt="${p.name || P.name + ' 사진'}">
          <button data-del="${p.id}" data-pool="${pool}" aria-label="삭제">✕</button>
        </div>`).join('') : `<p class="pool-empty">아직 ${P.name} 사진이 없어요. ${P.shape} 촬영은 샘플 사진으로 진행돼요.</p>`;
      const clearBtn = el('clearPool' + suffix(pool));
      if (clearBtn) clearBtn.disabled = !list.length;
    },

    async upload(files, poolArg) {
      const pool = poolOf(poolArg);
      const P = SM.POOLS[pool];
      if (A.busy[pool]) return;
      const list = [...files].filter(f => f.type.startsWith('image/'));
      if (!list.length) return;
      const current = await SM.Store.photos(pool);
      const room = SM.MAX_ADMIN_PHOTOS - current.length;
      if (room <= 0) return SM.app.toast(`${P.name} 사진은 최대 ${SM.MAX_ADMIN_PHOTOS}장까지 올릴 수 있어요`);
      const take = list.slice(0, room);
      A.busy[pool] = true;
      SM.app.toast(`${P.name} ${take.length}장 올리는 중…`);
      for (const file of take) {
        try {
          const { blob, w, h } = await SM.util.compress(file, 1280, 0.86);
          await SM.Store.addPhoto({ id: SM.util.uid('ph'), pool, blob, w, h, name: file.name, ts: Date.now() });
        } catch (e) { console.warn(e); }
      }
      A.busy[pool] = false;
      await this.loadPhotos();
      await SM.app.reloadAdminPhotos();
      SM.app.toast(`${P.name} ${take.length}장 업로드 완료! ${P.shape} 촬영 때 이 사진이 나와요`);
      if (list.length > room) SM.app.toast(`한 칸에 ${SM.MAX_ADMIN_PHOTOS}장까지만 올라갔어요`);
    },

    async delPhoto(id, poolArg) {
      const pool = poolOf(poolArg);
      await SM.Store.delPhoto(id);
      const u = urls.get(id); if (u) { URL.revokeObjectURL(u); urls.delete(id); }
      await this.loadPhotos();
      await SM.app.reloadAdminPhotos();
      SM.app.toast('사진을 지웠어요');
    },

    async clearPool(poolArg) {
      const pool = poolOf(poolArg);
      const P = SM.POOLS[pool];
      const n = (A.photos[pool] || []).length;
      if (!n) return;
      if (!confirm(`${P.name} 사진 ${n}장을 모두 지울까요?\n${P.shape} 촬영은 샘플 사진으로 돌아가요. 다른 칸 사진은 그대로 남아요.`)) return;
      await SM.Store.clearPhotos(pool);
      (A.photos[pool] || []).forEach(p => { const u = urls.get(p.id); if (u) { URL.revokeObjectURL(u); urls.delete(p.id); } });
      await this.loadPhotos();
      await SM.app.reloadAdminPhotos();
      SM.app.toast(`${P.name} 사진을 모두 지웠어요`);
    },

    /* ---------- 자랑존 ---------- */
    async renderPosts() {
      const posts = await SM.Store.posts();
      el('postCount').textContent = posts.length;
      el('reportCount').textContent = SM.boast.reports().length;
      el('adminPosts').innerHTML = posts.map(p => {
        const rep = SM.boast.reports().filter(r => r.postId === p.id).length;
        return `<div class="admin-post" data-id="${p.id}">
          <img src="${p.src || (p.blob ? thumb(p) : '')}" alt="">
          <div class="ap-body"><b>${p.nick || '익명'}</b><span>${(p.comment || '').slice(0, 30)}</span>
          ${rep ? `<em>신고 ${rep}건</em>` : ''}</div>
          <button class="ghost-btn sm" data-delpost="${p.id}">삭제</button>
        </div>`;
      }).join('') || '<p class="admin-note">아직 게시물이 없어요.</p>';
    },

    async delPost(id) {
      await SM.Store.delPost(id);
      await this.renderPosts();
      await SM.boast.refresh();
      SM.app.toast('게시물을 삭제했어요');
    },

    async resetPosts() {
      if (!confirm('자랑존 게시물을 모두 지우고 예시 3개로 되돌릴까요?')) return;
      await SM.Store.clearPosts();
      await SM.Store.setMeta('seeded', false);
      SM.LS.del('mine'); SM.LS.del('liked'); SM.LS.del('reports');
      await SM.boast.refresh();
      await this.renderPosts();
      SM.app.toast('자랑존을 초기화했어요');
    },

    async resetAll() {
      if (!confirm('사진 풀(그리드용·스트립용)·자랑존·설정을 모두 초기화할까요? 되돌릴 수 없어요.')) return;
      await SM.Store.clearPhotos();
      await SM.Store.clearPosts();
      await SM.Store.setMeta('seeded', false);
      SM.LS.del('mine'); SM.LS.del('liked'); SM.LS.del('reports');
      urls.forEach(u => URL.revokeObjectURL(u));
      urls.clear();
      await SM.app.reloadAdminPhotos();
      await SM.boast.refresh();
      await this.refresh();
      SM.app.toast('전체 초기화가 끝났어요');
    },

    setUseSamples(v) {
      SM.state.useSamples = v;
      SM.LS.set('useSamples', v);
      SM.app.updatePoolNote();
      SM.app.toast(v ? '샘플 사진도 함께 나와요' : '관리자 사진만 나와요');
    }
  };

  window.SM.admin = Admin;
})();
