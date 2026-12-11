/* ==========================================================================
   빵집 정인 0208 · 관리자 모드 (비밀번호 3311)
   현황 · 방명록 · 자랑존 · 메뉴 글씨 · 게시글/사진 · 나눔존 · 신고 · 백업
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const CFG = IN.CFG, S = IN.Store, U = IN.U, V = IN.Views;
  const el = (id) => document.getElementById(id);
  let tab = 'stats';
  let section = 'gallery';
  let editing = null; // {index|null}
  let gbSel = new Set();
  let zoneSel = new Set();

  const SECTIONS = [
    { id: 'gallery', label: '📸 갤러리', kind: 'photo' },
    { id: 'cams', label: '🎬 무대 직캠', kind: 'video' },
    { id: 'playlist', label: '🎧 보컬 · 플리', kind: 'video' },
    { id: 'perksPhone', label: '📱 폰 특전', kind: 'perk' },
    { id: 'perksTablet', label: '🖥️ 태블릿 특전', kind: 'perk' }
  ];

  /* ── 탭 ──────────────────────────────────────────────── */
  function switchTab(id) {
    tab = id;
    document.querySelectorAll('.admin-tab').forEach((b) => {
      const on = b.dataset.tab === id;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.admin-pane').forEach((p) => { p.hidden = p.id !== 'pane-' + id; });
    renderTab();
  }

  function renderTab() {
    if (tab === 'stats') renderStats();
    if (tab === 'guestbook') renderGuestbook();
    if (tab === 'zone') renderZoneAdmin();
    if (tab === 'menu') renderMenuAdmin();
    if (tab === 'posts') renderPosts();
    if (tab === 'share') renderShareAdmin();
    if (tab === 'reports') renderReports();
    if (tab === 'backup') renderBackup();
  }

  /* ── 현황 ────────────────────────────────────────────── */
  function renderStats() {
    const c = S.content();
    const posts = Object.keys(c.posts).reduce((a, k) => a + c.posts[k].length, 0);
    const cards = [
      { k: '게시글', v: posts, s: '갤러리·직캠·플리·특전' },
      { k: '방명록', v: S.Guest.all().length, s: '정인 생일 축하 메시지' },
      { k: '자랑존', v: S.Zone.all().length, s: '올라온 템플릿' },
      { k: '나눔 대기', v: S.Share.pending().length, s: '승인 기다리는 글' },
      { k: '신고', v: S.Reports.all().length, s: '확인할 신고' }
    ];
    el('admStats').innerHTML = cards.map((x) => `<div class="adm-stat"><b>${x.v}</b><span>${x.k}</span><small>${x.s}</small></div>`).join('');

    const recent = S.Guest.all().slice(0, 5);
    const zone = S.Zone.all().slice(0, 5);
    el('admRecent').innerHTML = `
      <div class="adm-recent-col">
        <h3 class="admin-h3">최근 방명록</h3>
        ${recent.length ? recent.map((g) => `<p class="adm-line"><b>${U.esc(g.name)}</b> ${U.esc(g.text.slice(0, 40))}${g.text.length > 40 ? '…' : ''}</p>`).join('') : '<p class="admin-note no-top">아직 없어요.</p>'}
      </div>
      <div class="adm-recent-col">
        <h3 class="admin-h3">최근 자랑존</h3>
        ${zone.length ? zone.map((z) => `<p class="adm-line"><b>${U.esc(z.nick)}</b> ${U.esc((z.comment || '').slice(0, 30))}</p>`).join('') : '<p class="admin-note no-top">아직 없어요.</p>'}
      </div>`;
  }

  /* ── 방명록 관리 ─────────────────────────────────────── */
  function renderGuestbook() {
    const list = S.Guest.all();
    el('admGbInfo').textContent = `방명록 ${list.length}개 · 신고 ${S.Reports.all().filter((r) => r.type === 'wall').length}건`;
    if (!list.length) {
      el('admGbList').innerHTML = '<li class="admin-note">아직 방명록이 없어요.</li>';
      return;
    }
    el('admGbList').innerHTML = list.map((g) => `
      <li class="adm-gb-row">
        <label class="adm-chk"><input type="checkbox" data-gb="${g.id}" ${gbSel.has(g.id) ? 'checked' : ''} /></label>
        <div class="adm-gb-body">
          <b>${U.esc(g.name)}</b>
          <p>${U.esc(g.text)}</p>
          <small>${U.dateLabel(g.createdAt)}</small>
        </div>
        <div class="adm-gb-btns">
          <button class="btn-ghost btn-xs" type="button" data-gb-png="${g.id}">🖼️ PNG</button>
          <button class="btn-danger btn-xs" type="button" data-gb-del="${g.id}">삭제</button>
        </div>
      </li>`).join('');
    el('admGbList').querySelectorAll('[data-gb]').forEach((c) => c.addEventListener('change', () => {
      const id = c.dataset.gb;
      if (c.checked) gbSel.add(id); else gbSel.delete(id);
    }));
    el('admGbList').querySelectorAll('[data-gb-png]').forEach((b) => b.addEventListener('click', async () => {
      const g = list.find((x) => x.id === b.dataset.gbPng);
      if (g) IN.Wall.saveCard(g);
    }));
    el('admGbList').querySelectorAll('[data-gb-del]').forEach((b) => b.addEventListener('click', () => {
      if (!confirm('이 방명록을 삭제할까요?')) return;
      S.Guest.del(b.dataset.gbDel);
      gbSel.delete(b.dataset.gbDel);
      renderGuestbook(); IN.Wall.render(); renderStats();
    }));
    el('gbCheckAll').checked = list.length > 0 && gbSel.size === list.length;
  }

  function delSelectedGuest() {
    if (!gbSel.size) { alert('삭제할 방명록을 먼저 선택해 주세요.'); return; }
    if (!confirm(`선택한 ${gbSel.size}개를 삭제할까요?`)) return;
    S.Guest.delMany([...gbSel]);
    gbSel.clear();
    renderGuestbook(); IN.Wall.render(); renderStats();
  }

  /* ── 자랑존 관리 ─────────────────────────────────────── */
  function renderZoneAdmin() {
    const list = S.Zone.all();
    el('admZoneInfo').textContent = `자랑존 ${list.length}개`;
    if (!list.length) {
      el('admZoneList').innerHTML = '<li class="admin-note">아직 올라온 템플릿이 없어요.</li>';
      return;
    }
    el('admZoneList').innerHTML = list.map((z) => `
      <li class="adm-zone-row">
        <label class="adm-chk"><input type="checkbox" data-zone-sel="${z.id}" ${zoneSel.has(z.id) ? 'checked' : ''} /></label>
        <img class="adm-zone-thumb" alt="" data-zone-img="${z.id}" />
        <div class="adm-zone-body">
          <b>${U.esc(z.nick)}</b>
          <p>${U.esc(z.comment || '')}</p>
          <small>${U.dateLabel(z.createdAt)} · ❤️ ${(z.likes || 0) + S.Likes.count(z.id)}</small>
        </div>
        <div class="adm-gb-btns">
          <button class="btn-ghost btn-xs" type="button" data-zone-save="${z.id}">⬇ 저장</button>
          <button class="btn-danger btn-xs" type="button" data-zone-del="${z.id}">삭제</button>
        </div>
      </li>`).join('');
    list.forEach(async (z) => {
      const img = el('admZoneList').querySelector(`[data-zone-img="${z.id}"]`);
      if (img) img.src = await S.Media.resolve(z.thumb || z.img);
    });
    el('admZoneList').querySelectorAll('[data-zone-sel]').forEach((c) => c.addEventListener('change', () => {
      if (c.checked) zoneSel.add(c.dataset.zoneSel); else zoneSel.delete(c.dataset.zoneSel);
    }));
    el('admZoneList').querySelectorAll('[data-zone-save]').forEach((b) => b.addEventListener('click', async () => {
      const z = list.find((x) => x.id === b.dataset.zoneSave);
      const url = await S.Media.resolve(z.img);
      const a = document.createElement('a');
      a.href = url; a.download = `in0208-template-${z.nick}.png`;
      document.body.appendChild(a); a.click(); a.remove();
    }));
    el('admZoneList').querySelectorAll('[data-zone-del]').forEach((b) => b.addEventListener('click', () => {
      if (!confirm('이 템플릿을 삭제할까요?')) return;
      S.Zone.del(b.dataset.zoneDel);
      zoneSel.delete(b.dataset.zoneDel);
      renderZoneAdmin(); IN.Zone.render(); renderStats();
    }));
  }

  async function saveSelectedZones() {
    const ids = zoneSel.size ? [...zoneSel] : S.Zone.all().map((z) => z.id);
    if (!ids.length) { alert('저장할 템플릿이 없어요.'); return; }
    for (const id of ids) {
      const z = S.Zone.get(id);
      if (!z) continue;
      const url = await S.Media.resolve(z.img);
      const a = document.createElement('a');
      a.href = url; a.download = `in0208-template-${z.nick}-${id}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      await new Promise((r) => setTimeout(r, 320));
    }
    IN.App.toast(`${ids.length}장을 저장했어요`);
  }

  /* ── 메뉴 글씨 ───────────────────────────────────────── */
  function renderMenuAdmin() {
    const c = S.content();
    el('admMenuRows').innerHTML = Object.keys(c.menu).map((id) => {
      const m = c.menu[id];
      return `<div class="adm-row" data-menu="${id}">
        <label class="adm-field sm"><span>아이콘</span><input type="text" data-f="icon" value="${U.esc(m.icon)}" maxlength="4" /></label>
        <label class="adm-field"><span>메뉴 이름</span><input type="text" data-f="label" value="${U.esc(m.label)}" maxlength="24" /></label>
        <label class="adm-field"><span>부제</span><input type="text" data-f="desc" value="${U.esc(m.desc)}" maxlength="30" /></label>
        <label class="adm-field"><span>허브 설명</span><input type="text" data-f="sub" value="${U.esc(m.sub || '')}" maxlength="40" /></label>
      </div>`;
    }).join('');
    el('admViewRows').innerHTML = Object.keys(c.views).map((id) => {
      const v = c.views[id];
      return `<div class="adm-row col" data-view="${id}">
        <div class="adm-row-line">
          <label class="adm-field sm"><span>영문 소제목</span><input type="text" data-vf="eyebrow" value="${U.esc(v.eyebrow)}" maxlength="30" /></label>
          <label class="adm-field"><span>제목</span><input type="text" data-vf="title" value="${U.esc(v.title)}" maxlength="40" /></label>
        </div>
        <label class="adm-field"><span>설명</span><input type="text" data-vf="desc" value="${U.esc(v.desc)}" maxlength="160" /></label>
      </div>`;
    }).join('');
  }

  function saveMenu() {
    const menu = {}, views = {};
    el('admMenuRows').querySelectorAll('[data-menu]').forEach((row) => {
      const id = row.dataset.menu;
      menu[id] = {};
      row.querySelectorAll('[data-f]').forEach((inp) => { menu[id][inp.dataset.f] = inp.value.slice(0, 40); });
    });
    el('admViewRows').querySelectorAll('[data-view]').forEach((row) => {
      const id = row.dataset.view;
      views[id] = {};
      row.querySelectorAll('[data-vf]').forEach((inp) => { views[id][inp.dataset.vf] = inp.value; });
    });
    S.saveContent({ menu, views });
    V.renderAll();
    IN.App.toast('메뉴 글씨를 저장했어요 (새로고침해도 유지돼요)');
  }

  /* ── 게시글 ──────────────────────────────────────────── */
  function currentSection() { return SECTIONS.find((s) => s.id === section); }

  function renderPosts() {
    el('admSecTabs').innerHTML = SECTIONS.map((s) => `<button type="button" class="adm-sec${s.id === section ? ' is-on' : ''}" data-sec="${s.id}">${s.label}</button>`).join('');
    el('admSecTabs').querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', () => { section = b.dataset.sec; editing = null; el('admPostEditor').hidden = true; renderPosts(); }));

    const list = S.content().posts[section] || [];
    const sec = currentSection();
    el('admPostInfo').textContent = `${sec.label} · ${list.length}개`;
    if (!list.length) {
      el('admPostList').innerHTML = '<li class="admin-note">아직 글이 없어요. <b>➕ 새 글 등록</b>으로 추가해 주세요.</li>';
      bindPostSel(list);
      return;
    }
    el('admPostList').innerHTML = list.map((p, i) => `
      <li class="adm-post-row" data-idx="${i}">
        <label class="adm-post-check"><input type="checkbox" data-check="${i}" aria-label="선택" /></label>
        <div class="adm-post-thumb">${p.src || p.img ? `<img alt="" data-post-img="${i}" />` : `<span>${sec.kind === 'video' ? '🎬' : '🖼️'}</span>`}</div>
        <div class="adm-post-body">
          <b>${U.esc(p.title || '(제목 없음)')}</b>
          <small>${U.esc(p.note || p.desc || p.youtubeId || p.src || p.img || '')}</small>
          ${p.placeholder ? '<em class="adm-flag">안내용 자리</em>' : ''}
        </div>
        <div class="adm-post-btns">
          <button class="btn-ghost btn-xs" type="button" data-move="up" data-i="${i}">↑</button>
          <button class="btn-ghost btn-xs" type="button" data-move="down" data-i="${i}">↓</button>
          <button class="btn-ghost btn-xs" type="button" data-edit="${i}">수정</button>
          <button class="btn-danger btn-xs" type="button" data-del="${i}">삭제</button>
        </div>
      </li>`).join('');
    list.forEach(async (p, i) => {
      const img = el('admPostList').querySelector(`[data-post-img="${i}"]`);
      if (img) img.src = await S.Media.resolve(p.thumb || p.src || p.img);
    });
    el('admPostList').querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openEditor(+b.dataset.edit)));
    el('admPostList').querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      if (!confirm('이 글을 삭제할까요?')) return;
      const arr = (S.content().posts[section] || []).slice();
      arr.splice(+b.dataset.del, 1);
      S.setPosts(section, arr);
      renderPosts(); refreshViews();
    }));
    el('admPostList').querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => {
      const arr = (S.content().posts[section] || []).slice();
      const i = +b.dataset.i, j = b.dataset.move === 'up' ? i - 1 : i + 1;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      S.setPosts(section, arr);
      renderPosts(); refreshViews();
    }));
    bindPostSel(list);
  }


  /* ── 게시글 다중 선택 · 일괄 삭제 ─────────────────────── */
  const postChecked = new Set();
  let selSection = null;

  function bindPostSel(list) {
    if (selSection !== section) { postChecked.clear(); selSection = section; }
    list = list || (S.content().posts[section] || []);
    Array.from(postChecked).forEach((i) => { if (i >= list.length) postChecked.delete(i); });
    const all = el('postCheckAll');
    if (all && !all.dataset.bound) {
      all.dataset.bound = '1';
      all.addEventListener('change', () => {
        postChecked.clear();
        if (all.checked) (S.content().posts[section] || []).forEach((_, i) => postChecked.add(i));
        el('admPostList').querySelectorAll('[data-check]').forEach((cb) => {
          cb.checked = all.checked;
          const row = cb.closest('.adm-post-row');
          if (row) row.classList.toggle('is-checked', all.checked);
        });
        updateSelBar();
      });
    }
    const clear = el('btnPostSelClear');
    if (clear && !clear.dataset.bound) {
      clear.dataset.bound = '1';
      clear.addEventListener('click', () => { postChecked.clear(); renderPosts(); refreshViews(); });
    }
    const delSel = el('btnPostDelSel');
    if (delSel && !delSel.dataset.bound) {
      delSel.dataset.bound = '1';
      delSel.addEventListener('click', deleteSelectedPosts);
    }
    el('admPostList').querySelectorAll('[data-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const i = +cb.dataset.check;
        if (cb.checked) postChecked.add(i); else postChecked.delete(i);
        const row = cb.closest('.adm-post-row');
        if (row) row.classList.toggle('is-checked', cb.checked);
        updateSelBar();
      });
    });
    updateSelBar();
  }

  function updateSelBar() {
    const list = S.content().posts[section] || [];
    const n = Array.from(postChecked).filter((i) => i < list.length).length;
    const btn = el('btnPostDelSel');
    if (btn) {
      btn.textContent = n ? '선택한 ' + n + '개 삭제' : '선택 삭제';
      btn.disabled = n === 0;
    }
    const all = el('postCheckAll');
    if (all) all.checked = list.length > 0 && n === list.length;
    const info = el('admPostSelInfo');
    if (info) info.textContent = n ? n + '개 선택됨' : '';
  }

  function deleteSelectedPosts() {
    const list = S.content().posts[section] || [];
    const idxs = Array.from(postChecked).filter((i) => i < list.length).sort((a, b) => a - b);
    if (!idxs.length) { IN.App.toast('삭제할 항목을 먼저 선택해 주세요'); return; }
    if (!confirm('선택한 ' + idxs.length + '개를 삭제할까요?\n되돌릴 수 없어요.')) return;
    const arr = list.filter((_, i) => !postChecked.has(i));
    postChecked.clear();
    S.setPosts(section, arr);   /* 빈 목록이 되면 __empty 표식이 서버에 남아 예시 글이 되살아나지 않아요 */
    renderPosts(); refreshViews();
    IN.App.toast(idxs.length + '개를 삭제했어요');
  }

  function fieldHtml(label, name, value, opts) {
    opts = opts || {};
    if (opts.textarea) return `<label class="adm-field"><span>${label}</span><textarea data-e="${name}" rows="3" maxlength="${opts.max || 300}">${U.esc(value || '')}</textarea></label>`;
    return `<label class="adm-field"><span>${label}</span><input type="text" data-e="${name}" value="${U.esc(value || '')}" maxlength="${opts.max || 120}" placeholder="${U.esc(opts.ph || '')}" /></label>`;
  }

  function openEditor(index) {
    editing = { index: index == null ? null : index };
    const p = index == null ? {} : (S.content().posts[section] || [])[index];
    const sec = currentSection();
    let html = '';
    if (sec.kind === 'photo' || sec.kind === 'perk') {
      html += fieldHtml('제목 (관리용 · 화면엔 글씨 없이)', 'title', p.title, { max: 60 });
      html += fieldHtml('이미지 주소 (URL 또는 업로드)', 'src', (p.src || p.img || '').startsWith('idb://') ? '' : (p.src || p.img || ''), { ph: 'https://… 또는 아래에서 파일 선택' });
      html += `<div class="adm-upload-row">
        <label class="btn-ghost btn-sm upload">📁 사진 올리기<input type="file" data-upload accept="image/*" hidden /></label>
        <label class="btn-ghost btn-sm upload">📁 여러 장 올리기<input type="file" data-multi accept="image/*" multiple hidden /></label>
        <span class="adm-up-info" id="admUpInfo"></span>
      </div>`;
      html += `<div class="adm-preview" id="admPreview">${p.src || p.img ? '<img alt="미리보기" />' : ''}</div>`;
    }
    if (sec.kind === 'video') {
      html += fieldHtml('제목', 'title', p.title, { max: 60 });
      html += fieldHtml('유튜브 링크 또는 영상 ID', 'youtubeId', p.youtubeId, { ph: 'https://youtu.be/…' });
      html += fieldHtml('한 줄 설명 (관리용)', 'note', p.note, { max: 100 });
    }
    if (sec.kind === 'perk') {
      html += fieldHtml('설명 · 크기', 'desc', p.desc, { max: 60 });
    }
    html += `<div class="adm-editor-actions">
      <button class="btn-primary btn-sm" type="button" id="admSavePost">💾 저장</button>
      <button class="btn-ghost btn-sm" type="button" id="admCancelPost">취소</button>
    </div>`;
    const box = el('admPostEditor');
    box.innerHTML = html;
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    const srcInput = box.querySelector('[data-e="src"]');
    if (srcInput) srcInput.addEventListener('input', async () => {
      const pv = el('admPreview');
      const v = srcInput.value.trim();
      pv.innerHTML = v ? '<img alt="미리보기" />' : '';
      const im = pv.querySelector('img');
      if (im) im.src = await S.Media.resolve(v);
    });
    const file = box.querySelector('[data-upload]');
    if (file) file.addEventListener('change', async () => {
      const f = file.files[0];
      if (!f) return;
      const m = await S.Media.putFile(f);
      if (srcInput) { srcInput.value = m.url; srcInput.dispatchEvent(new Event('input')); }
      file.value = '';
    });
    const multi = box.querySelector('[data-multi]');
    if (multi) multi.addEventListener('change', async () => {
      const files = [...multi.files].slice(0, CFG.LIMITS.UPLOAD_MAX);
      const info = el('admUpInfo');
      const arr = (S.content().posts[section] || []).slice();
      let done = 0;
      for (const f of files) {
        info.textContent = `${done + 1} / ${files.length}장 처리 중…`;
        const m = await S.Media.putFile(f);
        arr.push({ src: m.url, title: '' });
        done += 1;
      }
      S.setPosts(section, arr);
      info.textContent = `${done}장을 등록했어요`;
      multi.value = '';
      renderPosts(); refreshViews();
    });

    box.querySelector('#admCancelPost').addEventListener('click', () => { box.hidden = true; editing = null; });
    box.querySelector('#admSavePost').addEventListener('click', () => {
      const data = {};
      box.querySelectorAll('[data-e]').forEach((inp) => { data[inp.dataset.e] = inp.value.trim(); });
      if (sec.kind === 'photo' || sec.kind === 'perk') {
        const src = data.src || p.src || p.img || '';
        if (!src) { alert('이미지 주소를 넣거나 사진을 올려 주세요.'); return; }
        data.src = src; data.img = src;
        if (!(p.src || '').startsWith('idb://')) data.file = src;
      }
      if (sec.kind === 'video' && !data.title) { alert('제목을 적어 주세요.'); return; }
      const arr = (S.content().posts[section] || []).slice();
      if (editing.index == null) arr.push(data);
      else arr[editing.index] = Object.assign({}, arr[editing.index], data);
      S.setPosts(section, arr);
      box.hidden = true; editing = null;
      renderPosts(); refreshViews();
      IN.App.toast('저장했어요');
    });
  }

  function refreshViews() {
    V.renderAll();
  }

  /* ── 나눔 승인 ───────────────────────────────────────── */
  function shareRow(s, actions) {
    const photos = V.sharePhotos(s);
    const pics = photos.length ? `<div class="adm-share-photos">${photos.map((p, i) => `<button type="button" class="adm-share-photo" data-adm-pic="${s.id}" data-pic-i="${i}" aria-label="나눔 사진 ${i + 1} 크게 보기"><img alt="" data-src="${U.esc(p)}" /></button>`).join('')}</div>` : '';
    return `<li class="adm-share-row">
      ${pics}
      <div class="adm-share-body">
        <b>${U.esc(s.title)}</b>
        <p>${U.esc(s.body || '')}</p>
        <small>${U.esc(s.nick)} · ${U.dateLabel(s.createdAt)} · ${U.esc(s.give || '')}${photos.length ? ` · 사진 ${photos.length}장` : ''}</small>
      </div>
      <div class="adm-gb-btns">${actions}</div>
    </li>`;
  }

  function renderShareAdmin() {
    const list = S.Share.all();
    const pending = list.filter((s) => s.status === 'pending');
    const approved = list.filter((s) => s.status === 'approved');
    const closed = list.filter((s) => s.status === 'closed');
    el('shAdminInfo').textContent = `대기 ${pending.length} · 게시 ${approved.length} · 마감 ${closed.length}`;
    el('shPendingCnt').textContent = pending.length;
    el('shApprovedCnt').textContent = approved.length;
    el('shClosedCnt').textContent = closed.length;
    el('shPendingList').innerHTML = pending.length ? pending.map((s) => shareRow(s,
      `<button class="btn-primary btn-xs" data-sh="approve" data-id="${s.id}">승인</button>
       <button class="btn-danger btn-xs" data-sh="reject" data-id="${s.id}">거절</button>`)).join('') : '<li class="admin-note">대기 중인 글이 없어요.</li>';
    el('shApprovedList').innerHTML = approved.length ? approved.map((s) => shareRow(s,
      `<button class="btn-ghost btn-xs" data-sh="close" data-id="${s.id}">마감</button>
       <button class="btn-danger btn-xs" data-sh="delete" data-id="${s.id}">삭제</button>`)).join('') : '<li class="admin-note">게시 중인 글이 없어요.</li>';
    el('shClosedList').innerHTML = closed.length ? closed.map((s) => shareRow(s,
      `<button class="btn-ghost btn-xs" data-sh="reopen" data-id="${s.id}">다시 열기</button>
       <button class="btn-danger btn-xs" data-sh="delete" data-id="${s.id}">삭제</button>`)).join('') : '<li class="admin-note">마감된 글이 없어요.</li>';

    V.hydratePhotos(el('pane-share'));
    el('pane-share').querySelectorAll('[data-adm-pic]').forEach((b) => b.addEventListener('click', () => {
      const s = S.Share.all().find((x) => x.id === b.dataset.admPic);
      if (!s) return;
      const photos = V.sharePhotos(s);
      V.openLightbox(photos.map((p, i) => ({ src: p, file: p, title: s.title, caption: s.title, name: `나눔사진-${i + 1}.jpg` })), +b.dataset.picI || 0);
    }));

    el('pane-share').querySelectorAll('[data-sh]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.id, act = b.dataset.sh;
      if (act === 'approve') S.Share.update(id, { status: 'approved' });
      if (act === 'reject') { if (!confirm('이 신청을 거절하고 삭제할까요?')) return; S.Share.del(id); }
      if (act === 'close') S.Share.update(id, { status: 'closed' });
      if (act === 'reopen') S.Share.update(id, { status: 'approved' });
      if (act === 'delete') { if (!confirm('이 글을 삭제할까요?')) return; S.Share.del(id); }
      renderShareAdmin(); V.renderShare(); renderStats();
    }));
  }

  /* ── 신고 ────────────────────────────────────────────── */
  function renderReports() {
    const list = S.Reports.all();
    el('admReportInfo').textContent = `신고 ${list.length}건`;
    if (!list.length) { el('admReportList').innerHTML = '<li class="admin-note">접수된 신고가 없어요.</li>'; return; }
    el('admReportList').innerHTML = list.map((r) => `
      <li class="adm-report-row">
        <div class="adm-report-body">
          <b>${r.type === 'wall' ? '💌 방명록' : '🏆 자랑존'} · ${U.esc(r.label || '')}</b>
          <small>${U.dateLabel(r.at)}</small>
        </div>
        <div class="adm-gb-btns">
          <button class="btn-ghost btn-xs" data-r-go="${r.id}">보기</button>
          <button class="btn-danger btn-xs" data-r-del="${r.id}">대상 삭제</button>
          <button class="btn-ghost btn-xs" data-r-ok="${r.id}">신고 무시</button>
        </div>
      </li>`).join('');
    list.forEach((r) => {
      el('admReportList').querySelectorAll(`[data-r-go="${r.id}"]`).forEach((b) => b.addEventListener('click', () => {
        if (r.type === 'wall') { IN.App.closeAdmin(); IN.App.go('wall'); }
        else { IN.App.closeAdmin(); IN.App.go('zone'); const z = S.Zone.get(r.targetId); if (z) IN.Zone.open(z); }
      }));
      el('admReportList').querySelectorAll(`[data-r-del="${r.id}"]`).forEach((b) => b.addEventListener('click', () => {
        if (!confirm('신고된 대상을 삭제할까요?')) return;
        if (r.type === 'wall') S.Guest.del(r.targetId);
        else S.Zone.del(r.targetId);
        S.Reports.del(r.id);
        renderReports(); IN.Wall.render(); IN.Zone.render(); renderStats();
      }));
      el('admReportList').querySelectorAll(`[data-r-ok="${r.id}"]`).forEach((b) => b.addEventListener('click', () => {
        S.Reports.del(r.id);
        renderReports();
      }));
    });
  }

  /* ── 백업 / 복원 ─────────────────────────────────────── */
  function renderBackup() {
    const c = S.content();
    const posts = Object.keys(c.posts).reduce((a, k) => a + c.posts[k].length, 0);
    el('admBackupSummary').innerHTML = `
      <span>게시글 <b>${posts}</b>개</span><span>방명록 <b>${S.Guest.all().length}</b>개</span>
      <span>자랑존 <b>${S.Zone.all().length}</b>개</span><span>나눔 <b>${S.Share.all().length}</b>개</span>`;
  }

  async function doBackup(scope) {
    const data = await S.backup(scope);
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    U.download(URL.createObjectURL(blob), `${scope === 'full' ? 'in0208-backup' : 'in0208-content'}-${stamp}.json`);
    IN.App.toast(scope === 'full' ? '전체 백업 파일을 저장했어요' : '게시글·사진만 백업했어요');
  }

  function doRestore(file, scopeWanted) {
    const r = new FileReader();
    r.onload = async () => {
      try {
        const data = JSON.parse(r.result);
        if (!data || data.kind !== 'in0208-backup') { alert('빵집 정인 0208 백업 파일이 아니에요.'); return; }
        const full = data.scope === 'full' && scopeWanted === 'full';
        if (!confirm(`${full ? '전체' : '게시글·사진만'} 복원할까요?\n\n백업 시각: ${U.dateLabel(data.at)}\n게시글 ${data.summary ? data.summary.posts : '?'} · 사진 ${data.summary ? data.summary.media : '?'}장`)) return;
        await S.restore(full ? data : Object.assign({}, data, { scope: 'content', storage: pickContent(data.storage) }));
        V.renderAll(); IN.Wall.render(); IN.Zone.render(); renderTab();
        IN.App.toast('복원했어요');
        alert('복원이 끝났어요. 화면을 한 번 새로고침하면 가장 확실해요.');
      } catch (e) {
        console.error(e);
        alert('복원하지 못했어요. 파일을 다시 확인해 주세요.');
      }
    };
    r.readAsText(file);
  }

  function pickContent(storage) {
    const out = {};
    [CFG.KEYS.content, CFG.KEYS.share, CFG.KEYS.zone].forEach((k) => { if (storage && k in storage) out[k] = storage[k]; });
    return out;
  }

  /* ── 열기 · 바인딩 ───────────────────────────────────── */
  function open() {
    document.querySelectorAll('.admin-tab').forEach((b) => {
      if (!b.dataset.bound) {
        b.dataset.bound = '1';
        b.addEventListener('click', () => switchTab(b.dataset.tab));
      }
    });
    /* 한 번만 묶는 버튼들 */
    if (!el('adminPanel').dataset.bound) {
      el('adminPanel').dataset.bound = '1';
      el('btnGbReload').addEventListener('click', renderGuestbook);
      el('btnGbDelSel').addEventListener('click', delSelectedGuest);
      el('btnGbDelAll').addEventListener('click', () => {
        if (!confirm('방명록을 전부 삭제할까요? 되돌릴 수 없어요.')) return;
        S.Guest.clear(); gbSel.clear(); renderGuestbook(); IN.Wall.render(); renderStats();
      });
      el('btnGbImageAll').addEventListener('click', () => IN.Wall.saveBoard());
      el('gbCheckAll').addEventListener('change', (e) => {
        const list = S.Guest.all();
        gbSel = e.target.checked ? new Set(list.map((g) => g.id)) : new Set();
        renderGuestbook();
      });
      el('btnZoneSaveAll').addEventListener('click', saveSelectedZones);
      el('btnMenuSave').addEventListener('click', saveMenu);
      el('btnMenuReset').addEventListener('click', () => {
        if (!confirm('메뉴 글씨를 기본값으로 되돌릴까요?')) return;
        const c = S.read(CFG.KEYS.content, {}) || {};
        delete c.menu; delete c.views;
        S.write(CFG.KEYS.content, c);
        V.renderAll(); renderMenuAdmin();
      });
      el('btnPostNew').addEventListener('click', () => openEditor(null));
      el('btnBackupContent').addEventListener('click', () => doBackup('content'));
      el('btnBackupFull').addEventListener('click', () => doBackup('full'));
      el('fileRestoreContent').addEventListener('change', (e) => { if (e.target.files[0]) doRestore(e.target.files[0], 'content'); e.target.value = ''; });
      el('fileRestoreFull').addEventListener('change', (e) => { if (e.target.files[0]) doRestore(e.target.files[0], 'full'); e.target.value = ''; });
    }
    switchTab(tab);
  }

  IN.Admin = { open, switchTab, renderTab, renderStats, renderGuestbook, renderZoneAdmin };
})();
