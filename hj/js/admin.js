/* ==========================================================================
   PICK! 0320 · 관리자 모드
   --------------------------------------------------------------------------
   ① 현황(재고/당첨 코드/리셋)  ② 방명록 삭제
   ③ 메뉴 글씨 수정              ④ 모든 메뉴 게시글 등록 · 수정 · 삭제
  ⑤ 올린 데이터 백업(내보내기) · 복원(불러오기)
   · 로컬 모드 → localStorage, Supabase 모드 → site_config / site_posts
   ========================================================================== */
window.PickAdmin = (function () {
  const CFG = window.PICK_CONFIG;
  const el = (id) => document.getElementById(id);
  const CMS = () => window.PickCMS;
  const STORE = () => window.PickStore;
  const VIEWS = () => window.PickViews;

  let pw = '';
  let tab = 'stats';
  let gbEntries = [];
  const gbChecked = new Set();
  let section = 'gallery';
  let editing = null;          // { index, id }
  const postChecked = new Set();   // 게시글 다중 선택(id 기준)
  let logoClicks = 0;
  let logoTimer = null;
  let booted = false;

  /* 백업 · 복원 */
  const LS_PREFIX = 'pick0320.';
  const LS_BACKUP_META = 'pick0320.backupMeta.v1';
  /* 백업 대상 키 분리 (2026-12-02)
     · 기본값은 '게시글·사진만' = 콘텐츠 키만 담고, 복원도 콘텐츠 키만 되돌려요.
     · 아래 CONTENT_KEYS 밖의 pick0320.* 값(토큰·뽑기·방명록·도감·하트·닉네임·소리)은
       백업 파일에 담지 않고, 복원할 때도 절대 건드리지 않습니다. */
  const CONTENT_KEYS = [
    'pick0320.content.v1',        // 게시글 · 메뉴 글씨 · 보기 제목
    'pick0320.share.v1',          // 나눔존 글
    'pick0320.puzzle.v1',         // 퍼즐 8칸 사진
    'pick0320.cardbgs.v1',        // 생일축하카드 기본 배경 사진
    'pick0320.cards.v1',          // 스테이가 만든 축하카드(포토존)
    'pick0320.carduserbgs.v1',    // 스테이가 올린 카드 배경 사진
    'pick0320.cardsHidden.v1',    // 카드 숨김(관리자 정리) 설정
    'pick0320.dropMedia.v1'       // 드롭 미디어 목록(있으면) · 실제 영상/이미지는 IndexedDB
  ];
  /* 드롭 미디어(영상·이미지)는 사진과 같은 IndexedDB 계열이라 아래 helper 로 함께 담아요. */
  const DROP = () => window.PickDropMedia;
  let preRestore = null;      // 복원 직전 상태(되돌리기용) — { snapshot, mode }
  let backupBusy = false;      // 진행 중 표시

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg, kind) {
    if (window.PickApp) window.PickApp.toast(msg, kind);
  }
  function timeLabel(iso) {
    return (VIEWS() && VIEWS().timeLabel) ? VIEWS().timeLabel(iso) : '';
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }
  function confirmDo(msg) { return window.confirm(msg); }

  /* ── 열기 / 닫기 ──────────────────────────────────────── */
  function open() {
    updateReportBadge();
    updateCardBadge();
    el('adminModal').hidden = false;
    document.body.style.overflow = 'hidden';
    el('adminErr').hidden = true;
    if (pw) {
      el('adminLogin').style.display = 'none';
      el('adminPanel').hidden = false;
      setTab(tab, true);
    } else {
      el('adminLogin').style.display = '';
      el('adminPanel').hidden = true;
      setTimeout(() => el('adminPw').focus(), 80);
    }
  }
  function close() {
    el('adminModal').hidden = true;
    document.body.style.overflow = '';
  }

  function setTab(name, silent) {
    tab = name;
    document.querySelectorAll('.admin-tab').forEach((b) => {
      const on = b.dataset.tab === name;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['stats', 'guestbook', 'menu', 'posts', 'share', 'cards', 'reports', 'puzzle', 'rank0', 'tokens', 'backup'].forEach((k) => {
      const pane = el('pane' + k.charAt(0).toUpperCase() + k.slice(1));
      if (pane) pane.hidden = k !== name;
    });
    if (name === 'stats') reloadStats(silent);
    if (name === 'guestbook') loadGuestbook();
    if (name === 'menu') renderMenuEditor();
    if (name === 'posts') { renderSecTabs(); renderPostList(); }
    if (name === 'share' && window.PickShare) window.PickShare.adminRender();
    if (name === 'cards') renderCardsPane();
    if (name === 'reports') renderReportsPane();
    if (name === 'puzzle') renderPuzzlePane();
    if (name === 'rank0') renderRank0Pane();
    if (name === 'tokens') renderTokenPane();
    if (name === 'backup') renderBackupPane();
  }

  /* ── 로그인 ───────────────────────────────────────────── */
  async function doLogin(e) {
    if (e) e.preventDefault();
    const val = el('adminPw').value.trim();
    if (!val) return;
    const res = await STORE().adminState(val);
    if (!res || !res.ok) {
      el('adminErr').hidden = false;
      el('adminPw').value = '';
      el('adminPw').focus();
      return;
    }
    pw = val;
    el('adminErr').hidden = true;
    el('adminLogin').style.display = 'none';
    el('adminPanel').hidden = false;
    el('adminPw').value = '';
    el('admGbInfo').textContent = '';
    setTab('stats', true);
  }

  /* ── ① 현황 ───────────────────────────────────────────── */
  async function reloadStats(silent) {
    const res = await STORE().adminState(pw);
    if (!res || !res.ok) {
      if (!silent) toast('관리자 정보를 불러오지 못했어요', 'warn');
      return null;
    }
    const total = (res.stock[1] || 0) + (res.stock[0] || 0);
    const prizeTotal = (CFG.PRIZE_COUNT || 20);
    const prizeLeft = res.stock[1] || 0;
    const prizeGiven = Math.max(0, prizeTotal - prizeLeft);
    el('admPrizeBox').innerHTML =
      '<div class="apb-head">🧸 인형 100개 중 <b>' + total + '개</b> 남음</div>' +
      '<div class="apb-bars">' +
        '<div class="apb-row"><span>🎁 상품 당첨</span><div class="apb-bar"><i style="width:' + (prizeTotal ? (prizeLeft / prizeTotal) * 100 : 0) + '%"></i></div><b>' + prizeLeft + ' / ' + prizeTotal + '</b></div>' +
        '<div class="apb-row"><span>🎀 참여상</span><div class="apb-bar is-soft"><i style="width:' + (80 ? (res.stock[0] || 0) / 80 * 100 : 0) + '%"></i></div><b>' + (res.stock[0] || 0) + ' / 80</b></div>' +
      '</div>' +
      '<p class="apb-sub">상품 수령 대상 <b>' + prizeGiven + '명</b> / 20명 · 당첨 20개 + 참여상 80개 = 인형 100개</p>';
    el('adminStats').innerHTML =
      '<div><span>상품 당첨 남음</span><b>' + prizeLeft + '</b></div>' +
      '<div><span>참여상 남음</span><b>' + (res.stock[0] || 0) + '</b></div>' +
      '<div><span>남은 인형 합계</span><b>' + total + '</b></div>' +
      '<div><span>참여자</span><b>' + (res.guests || 0) + '</b></div>';

    const wins = (res.wins || []).filter((w) => Number(w.rank) >= 1);
    const table = el('adminWins');
    if (!wins.length) {
      table.innerHTML = '<tr><td class="empty">아직 상품 당첨 기록이 없어요.</td></tr>';
    } else {
      table.innerHTML = '<thead><tr><th>결과</th><th>코드</th><th>닉네임</th><th>시각</th></tr></thead><tbody>' +
        wins.map((w) => `<tr>
          <td>${esc((CFG.RANKS[Number(w.rank)] || CFG.RANKS[1] || CFG.RANKS[0]).label)}</td>
          <td class="code">${esc(w.code)}</td>
          <td>${esc(w.name || '')}</td>
          <td>${esc(timeLabel(w.created_at))}</td>
        </tr>`).join('') + '</tbody>';
    }
    return res;
  }

  async function resetStock() {
    if (!confirmDo('재고를 인형 100개(상품 당첨 20 · 참여상 80)로 리셋할까요?\n지금까지의 당첨 코드는 보관함으로 옮겨져요.')) return;
    const res = await STORE().adminReset(pw);
    if (res && res.ok) {
      toast('재고를 100개(상품 당첨 20)로 리셋했어요!', 'good');
      await STORE().refresh();
      reloadStats();
    } else {
      toast('리셋에 실패했어요. 비밀번호를 확인해 주세요.', 'warn');
    }
  }

  async function copyCodes() {
    const st = await STORE().adminState(pw);
    if (!st || !st.ok) return;
    const text = (st.wins || []).filter((w) => Number(w.rank) >= 1).map((w) => '상품당첨 ' + w.code + ' ' + (w.name || '')).join('\n');
    try {
      await navigator.clipboard.writeText(text || '아직 당첨 코드가 없어요');
      toast('당첨 코드를 복사했어요', 'good');
    } catch (e) { toast('복사하지 못했어요', 'warn'); }
  }

  /* ── ② 방명록 관리 ────────────────────────────────────── */
  async function loadGuestbook() {
    el('admGbInfo').textContent = '불러오는 중…';
    const res = await STORE().adminEntries(pw);
    if (!res || !res.ok) {
      el('admGbInfo').textContent = '불러오지 못했어요.';
      return;
    }
    gbEntries = res.entries || [];
    gbChecked.clear();
    el('gbCheckAll').checked = false;
    renderGuestbook();
  }

  function renderGuestbook() {
    const list = el('admGbList');
    el('admGbInfo').textContent = '방명록 ' + gbEntries.length + '개 · 선택 ' + gbChecked.size + '개';
    if (!gbEntries.length) {
      list.innerHTML = '<li class="adm-empty">아직 등록된 방명록이 없어요.</li>';
      return;
    }
    list.innerHTML = gbEntries.map((e) => `
      <li class="adm-gb-item${gbChecked.has(String(e.id)) ? ' is-checked' : ''}" data-id="${esc(e.id)}">
        <input type="checkbox" class="adm-gb-check" data-id="${esc(e.id)}" ${gbChecked.has(String(e.id)) ? 'checked' : ''} aria-label="선택" />
        <div class="adm-gb-body">
          <div class="adm-gb-top">
            <b>${esc(e.name || '익명의 스테이')}</b>
            <span>${esc(timeLabel(e.created_at))}</span>
          </div>
          <p>${esc(e.message)}</p>
        </div>
        <button class="adm-img-btn" type="button" data-img-one="${esc(e.id)}" title="이미지로 저장" aria-label="이 방명록 이미지로 저장">🖼️</button>
        <button class="adm-del-btn" type="button" data-del-one="${esc(e.id)}" title="삭제" aria-label="이 방명록 삭제">🗑</button>
      </li>`).join('');
  }

  async function deleteEntries(ids, label) {
    if (!confirmDo(label + '\n삭제한 메시지는 되돌릴 수 없어요.')) return;
    const res = await STORE().adminDeleteEntries(pw, ids);
    if (res && res.ok) {
      toast('방명록 ' + (res.deleted != null ? res.deleted : ids.length) + '개를 삭제했어요', 'good');
      await STORE().refresh();
      await loadGuestbook();
    } else {
      toast('삭제에 실패했어요', 'warn');
    }
  }

  function bindGuestbookPane() {
    el('admGbList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-one]');
      if (del) {
        const id = del.dataset.delOne;
        const item = gbEntries.find((x) => String(x.id) === String(id));
        deleteEntries([id], '"' + ((item && item.name) || '익명') + '" 님의 방명록을 삭제할까요?');
        return;
      }
    });
    el('admGbList').addEventListener('change', (e) => {
      const cb = e.target.closest('.adm-gb-check');
      if (!cb) return;
      const id = String(cb.dataset.id);
      if (cb.checked) gbChecked.add(id); else gbChecked.delete(id);
      const li = cb.closest('.adm-gb-item');
      if (li) li.classList.toggle('is-checked', cb.checked);
      el('gbCheckAll').checked = gbEntries.length > 0 && gbChecked.size === gbEntries.length;
      el('admGbInfo').textContent = '방명록 ' + gbEntries.length + '개 · 선택 ' + gbChecked.size + '개';
    });
    el('gbCheckAll').addEventListener('change', (e) => {
      gbChecked.clear();
      if (e.target.checked) gbEntries.forEach((x) => gbChecked.add(String(x.id)));
      renderGuestbook();
      el('gbCheckAll').checked = e.target.checked;
    });
    el('admGbList').addEventListener('click', (e) => {
      const img = e.target.closest('[data-img-one]');
      if (!img) return;
      const id = img.dataset.imgOne;
      const idx = gbEntries.findIndex((x) => String(x.id) === String(id));
      const entry = gbEntries[idx];
      if (!entry) return;
      if (!window.PickGBImage) { toast('이미지 기능을 불러오지 못했어요', 'warn'); return; }
      window.PickGBImage.saveOne(entry, idx).then((ok) => {
        toast(ok ? '방명록 한 건을 이미지로 저장했어요 🖼️' : '이미지를 만들지 못했어요', ok ? 'good' : 'warn');
      });
    });
    el('btnGbImageAll').addEventListener('click', async () => {
      if (!gbEntries.length) { toast('저장할 방명록이 없어요', 'warn'); return; }
      if (!window.PickGBImage) { toast('이미지 기능을 불러오지 못했어요', 'warn'); return; }
      el('btnGbImageAll').disabled = true;
      try {
        const n = await window.PickGBImage.saveBoard(gbEntries);
        toast('방명록 전체를 보드 이미지 ' + n + '장으로 저장했어요 🖼️', 'good');
      } finally { el('btnGbImageAll').disabled = false; }
    });
    el('btnGbReload').addEventListener('click', loadGuestbook);
    el('btnGbDelSel').addEventListener('click', () => {
      if (!gbChecked.size) { toast('삭제할 방명록을 먼저 선택해 주세요', 'warn'); return; }
      deleteEntries(Array.from(gbChecked), '선택한 방명록 ' + gbChecked.size + '개를 삭제할까요?');
    });
    el('btnGbDelAll').addEventListener('click', () => {
      if (!gbEntries.length) { toast('삭제할 방명록이 없어요', 'warn'); return; }
      deleteEntries(null, '방명록 ' + gbEntries.length + '개를 전부 삭제할까요?');
    });
  }

  /* ── ③ 메뉴 글씨 ──────────────────────────────────────── */
  function renderMenuEditor() {
    const data = CMS().data;
    const home = data.home || {};
    const menu = data.menu || [];
    el('admMenuRows').innerHTML =
      `<div class="adm-menu-row adm-menu-home" data-menu-idx="home">
        <input class="adm-in adm-in-ico" data-home="icon" value="${esc(home.icon || '')}" maxlength="4" aria-label="아이콘" />
        <input class="adm-in" data-home="label" value="${esc(home.label || '')}" maxlength="24" aria-label="메뉴명" />
        <input class="adm-in" data-home="desc" value="${esc(home.desc || '')}" maxlength="40" aria-label="부제" />
      </div>` +
      menu.map((m, i) => `
      <div class="adm-menu-row" data-menu-idx="${i}">
        <input class="adm-in adm-in-ico" data-f="icon" value="${esc(m.icon || '')}" maxlength="4" aria-label="아이콘" />
        <input class="adm-in" data-f="label" value="${esc(m.label || '')}" maxlength="24" aria-label="메뉴명" />
        <input class="adm-in" data-f="desc" value="${esc(m.desc || '')}" maxlength="40" aria-label="부제" />
      </div>`).join('');

    const views = data.views || {};
    el('admViewRows').innerHTML = Object.keys(views).filter((v) => v !== '__empty' && !/^__/.test(v)).map((v) => `
      <div class="adm-view-row" data-view-key="${esc(v)}">
        <p class="adm-view-name">#${esc(v)}</p>
        <div class="adm-view-grid">
          <input class="adm-in adm-in-ico" data-v="icon" value="${esc(views[v].icon || '')}" maxlength="4" aria-label="아이콘" />
          <input class="adm-in" data-v="eyebrow" value="${esc(views[v].eyebrow || '')}" maxlength="30" aria-label="영문 소제목" />
          <input class="adm-in" data-v="title" value="${esc(views[v].title || '')}" maxlength="30" aria-label="보기 제목" />
          <input class="adm-in adm-in-wide" data-v="desc" value="${esc(views[v].desc || '')}" maxlength="120" aria-label="보기 설명" />
        </div>
      </div>`).join('');
  }

  async function saveMenuText() {
    const data = CMS().data;
    const homeRow = el('admMenuRows').querySelector('[data-menu-idx="home"]');
    if (homeRow) {
      data.home = {
        icon: homeRow.querySelector('[data-home="icon"]').value.trim(),
        label: homeRow.querySelector('[data-home="label"]').value.trim() || '인형뽑기로 돌아가기',
        desc: homeRow.querySelector('[data-home="desc"]').value.trim()
      };
    }
    el('admMenuRows').querySelectorAll('[data-menu-idx]').forEach((row) => {
      if (row.dataset.menuIdx === 'home') return;
      const i = Number(row.dataset.menuIdx);
      if (!data.menu[i]) return;
      data.menu[i].icon = row.querySelector('[data-f="icon"]').value.trim();
      data.menu[i].label = row.querySelector('[data-f="label"]').value.trim() || data.menu[i].label;
      data.menu[i].desc = row.querySelector('[data-f="desc"]').value.trim();
    });
    el('admViewRows').querySelectorAll('[data-view-key]').forEach((row) => {
      const key = row.dataset.viewKey;
      if (!data.views[key]) return;
      row.querySelectorAll('[data-v]').forEach((inp) => {
        data.views[key][inp.dataset.v] = inp.value.trim();
      });
    });
    try {
      await CMS().saveMeta(pw);
      VIEWS().refreshContent();
      toast('메뉴 글씨를 저장했어요 ✏️', 'good');
    } catch (err) {
      console.error(err);
      toast('저장에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    }
  }

  async function resetMenuText() {
    if (!confirmDo('메뉴 글씨와 보기 제목을 기본값으로 되돌릴까요?')) return;
    CMS().resetMeta();
    try {
      await CMS().saveMeta(pw);
      VIEWS().refreshContent();
      renderMenuEditor();
      toast('기본 글씨로 되돌렸어요', 'good');
    } catch (err) { toast('저장에 실패했어요', 'warn'); }
  }

  /* ── ④ 게시글 관리 ────────────────────────────────────── */
  function secIds() { return CMS().sectionIds(); }

  function renderSecTabs() {
    el('admSecTabs').innerHTML = secIds().map((id) => {
      const meta = CMS().sectionMeta(id);
      return `<button class="adm-sec-tab${id === section ? ' is-on' : ''}" type="button" data-sec="${id}">${esc(meta.label)} <b>${CMS().list(id).length}</b></button>`;
    }).join('');
  }

  function renderPostList() {
    const meta = CMS().sectionMeta(section);
    const list = CMS().list(section);
    el('admPostInfo').textContent = meta.short + ' · ' + list.length + '개';
    const box = el('admPostList');
    // 목록에 없는 id(다른 카테고리·삭제된 글)는 선택에서 정리
    const alive = new Set(list.map((it) => String(it.id || '')));
    Array.from(postChecked).forEach((id) => { if (!alive.has(id)) postChecked.delete(id); });
    if (!list.length) {
      box.innerHTML = '<li class="adm-empty">아직 등록된 항목이 없어요. 위의 <b>새 글 등록</b>을 눌러 추가해 보세요.</li>';
      updatePostSel();
      return;
    }
    box.innerHTML = list.map((it, i) => {
      const th = meta.thumb ? meta.thumb(it) : '';
      const safeTh = th ? (VIEWS().mediaSrc ? VIEWS().mediaSrc(th) : (VIEWS().safeUrl ? VIEWS().safeUrl(th) : th)) : '';
      const on = postChecked.has(String(it.id || ''));
      return `<li class="adm-post${on ? ' is-checked' : ''}" data-idx="${i}" data-id="${esc(it.id || '')}">
        <label class="adm-post-check"><input type="checkbox" data-check="${i}" ${on ? 'checked' : ''} aria-label="선택" /></label>
        <span class="adm-post-thumb" data-pickrow="${i}">${th ? `<img src="${esc(safeTh)}" alt="" loading="lazy" data-m="${esc(th)}" />` : '<i>📄</i>'}</span>
        <span class="adm-post-body" data-pickrow="${i}">
          <b>${esc(meta.title(it))}</b>
          <small>${esc(meta.meta(it) || '')}</small>
        </span>
        <span class="adm-post-btns">
          <button class="adm-mini" type="button" data-move="${i}" data-dir="-1" title="위로" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="adm-mini" type="button" data-move="${i}" data-dir="1" title="아래로" ${i === list.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="adm-mini" type="button" data-edit="${i}" title="수정">✏️</button>
          <button class="adm-mini del" type="button" data-del="${i}" title="삭제">🗑</button>
        </span>
      </li>`;
    }).join('');
    if (VIEWS().wireMediaImages) VIEWS().wireMediaImages(box);
    updatePostSel();
  }

  /* ── 다중 선택 · 일괄 삭제 ─────────────────────────────── */
  function updatePostSel() {
    const list = CMS().list(section);
    const n = list.filter((it) => postChecked.has(String(it.id || ''))).length;
    const btn = el('btnPostDelSel');
    if (btn) {
      btn.textContent = '선택한 ' + n + '개 삭제';
      btn.disabled = n === 0;
    }
    const all = el('postCheckAll');
    if (all) all.checked = list.length > 0 && n === list.length;
    const info = el('admPostSelInfo');
    if (info) info.textContent = n ? n + '개 선택됨' : '';
  }

  function updatePostRow(i) {
    const it = CMS().list(section)[i];
    if (!it) return;
    const on = postChecked.has(String(it.id || ''));
    const box = el('admPostList');
    const cb = box.querySelector('[data-check="' + i + '"]');
    if (cb) cb.checked = on;
    const li = box.querySelector('.adm-post[data-idx="' + i + '"]');
    if (li) li.classList.toggle('is-checked', on);
    updatePostSel();
  }

  function togglePostRow(i) {
    const it = CMS().list(section)[i];
    if (!it) return;
    const id = String(it.id || '');
    if (postChecked.has(id)) postChecked.delete(id); else postChecked.add(id);
    updatePostRow(i);
  }

  /** 항목 안의 idb:// 이미지(하위 중첩 포함)까지 IndexedDB에서 정리 */
  function cleanMedia(item) {
    if (!item || !window.PickMedia) return;
    const walk = (v) => {
      if (typeof v === 'string') {
        if (window.PickMedia.isRef(v)) window.PickMedia.del(v);
        return;
      }
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k]));
    };
    walk(item);
  }

  async function deleteSelectedPosts() {
    const meta = CMS().sectionMeta(section);
    const list = CMS().list(section).slice();
    const targets = list.filter((it) => postChecked.has(String(it.id || '')));
    if (!targets.length) { toast('삭제할 항목을 먼저 선택해 주세요', 'warn'); return; }
    if (!confirmDo('선택한 ' + targets.length + '개를 삭제할까요?\n"' + meta.short + '" 목록에서 한 번에 지워지고, 되돌릴 수 없어요.')) return;
    const ids = new Set(targets.map((it) => String(it.id || '')));
    targets.forEach(cleanMedia);
    CMS().setList(section, list.filter((it) => !ids.has(String(it.id || ''))));
    postChecked.clear();
    try {
      await CMS().saveSection(section, pw);
      closeEditor();
      VIEWS().refreshContent();
      renderSecTabs();
      renderPostList();
      toast(targets.length + '개를 한 번에 삭제했어요', 'good');
    } catch (err) {
      console.error(err);
      toast('삭제에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    }
  }

  function openEditor(index) {
    const meta = CMS().sectionMeta(section);
    const item = index == null ? CMS().blankItem(section) : Object.assign({}, CMS().list(section)[index]);
    editing = { index: index == null ? -1 : index, id: item.id || uuid() };
    const box = el('admPostEditor');
    const hasImg = meta.fields.some((f) => f.t === 'image');
    const bulkHtml = hasImg
      ? '<div class="adm-bulk">' +
        '<button class="btn-ghost btn-sm" type="button" id="btnBulkPick">📁 여러 장 한 번에 올리기 (50장 이상도 OK)</button>' +
        '<input type="file" accept="image/*" multiple id="admBulkInput" hidden />' +
        '<span class="adm-bulk-hint">고른 사진이 모두 새 글로 등록돼요 · 최대변 1400px로 자동 압축해 저장해요</span>' +
        '<p class="adm-bulk-prog" id="admBulkProg"></p>' +
        '</div>'
      : '';
    box.hidden = false;
    box.innerHTML = `
      <div class="adm-editor-head">
        <b>${index == null ? '➕ 새 글 등록' : '✏️ 글 수정'} · ${esc(meta.short)}</b>
        <button class="adm-mini" type="button" id="btnEditorClose" title="닫기">✕</button>
      </div>
      ${bulkHtml}
      <div class="adm-fields">
        ${meta.fields.map((f) => fieldHtml(f, item)).join('')}
      </div>
      <div class="adm-editor-actions">
        <button class="btn-primary btn-sm" type="button" id="btnPostSave">💾 저장</button>
        <button class="btn-ghost btn-sm" type="button" id="btnEditorCancel">취소</button>
      </div>
      <p class="admin-note">이미지는 주소(URL)를 붙여넣거나 <b>📁 파일</b>로 업로드하면 자동으로 사이트에 저장돼요. 여러 장을 한 번에 골라도 전부 등록돼요.</p>`;
    bindEditor();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function fieldHtml(f, item) {
    const v = item[f.k];
    if (f.t === 'image') {
      return `<label class="adm-field adm-field-img">
        <span class="adm-label">${esc(f.l)}${f.req ? ' <em>*</em>' : ''}</span>
        <span class="adm-img-row">
          <input class="adm-in" type="text" data-k="${esc(f.k)}" value="${esc(v || '')}" placeholder="${esc(f.ph || '주소를 붙여넣거나 파일을 올려 주세요')}" />
          <button class="btn-ghost btn-sm" type="button" data-upload="${esc(f.k)}">📁 파일</button>
          <input type="file" accept="image/*" data-file="${esc(f.k)}" multiple hidden />
        </span>
        <span class="adm-img-preview" data-preview="${esc(f.k)}">${v ? `<img src="${esc(VIEWS().mediaSrc ? VIEWS().mediaSrc(v) : v)}" alt="" data-m="${esc(v)}" />` : '<i>이미지 미리보기</i>'}</span>
      </label>`;
    }
    if (f.t === 'textarea') {
      return `<label class="adm-field">
        <span class="adm-label">${esc(f.l)}${f.req ? ' <em>*</em>' : ''}</span>
        <textarea class="adm-in" rows="2" data-k="${esc(f.k)}" placeholder="${esc(f.ph || '')}">${esc(v || '')}</textarea>
      </label>`;
    }
    if (f.t === 'links') {
      const text = (Array.isArray(v) ? v : []).map((l) => (l.label || '') + ' | ' + (l.url || '')).join('\n');
      return `<label class="adm-field">
        <span class="adm-label">${esc(f.l)}</span>
        <textarea class="adm-in" rows="3" data-k="${esc(f.k)}" placeholder="${esc(f.ph || '')}">${esc(text)}</textarea>
      </label>`;
    }
    if (f.t === 'youtube') {
      const YT = VIEWS().yt;
      const yid = YT ? YT.idOf(v) : '';
      return `<label class="adm-field adm-field-img">
        <span class="adm-label">${esc(f.l)}${f.req ? ' <em>*</em>' : ''}</span>
        <span class="adm-img-row">
          <input class="adm-in" type="text" data-k="${esc(f.k)}" data-yt-input="1" value="${esc(v || '')}" placeholder="${esc(f.ph || '유튜브 링크 또는 영상 ID')}" />
        </span>
        <span class="adm-img-preview adm-yt-preview" data-yt-preview="${esc(f.k)}">${yid ? `<img src="${esc(YT.thumb(yid))}" alt="" data-yt="1" data-fallback="${esc(YT.thumb(yid, 'mqdefault'))}" />` : '<i>유튜브 링크를 넣으면 썸네일이 자동으로 뜬어요</i>'}</span>
      </label>`;
    }
    return `<label class="adm-field">
      <span class="adm-label">${esc(f.l)}${f.req ? ' <em>*</em>' : ''}</span>
      <input class="adm-in" type="text" data-k="${esc(f.k)}" value="${esc(v || '')}" placeholder="${esc(f.ph || '')}" />
    </label>`;
  }

  function bindEditor() {
    const box = el('admPostEditor');
    box.querySelectorAll('[data-upload]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = box.querySelector('[data-file="' + btn.dataset.upload + '"]');
        if (input) input.click();
      });
    });
    box.querySelectorAll('[data-file]').forEach((input) => {
      input.addEventListener('change', async () => {
        const files = Array.from(input.files || []);
        if (!files.length) return;
        // 여러 장을 한 번에 골랐으면 → 전부 새 글로 일괄 등록
        if (files.length > 1) {
          await bulkAddFiles(files);
          input.value = '';
          return;
        }
        const file = files[0];
        try {
          const dataUrl = await compressImage(file, 1400, 0.82);
          const stored = await storeUploaded(dataUrl);
          const key = input.dataset.file;
          const text = box.querySelector('[data-k="' + key + '"]');
          if (text) text.value = stored;
          const prev = box.querySelector('[data-preview="' + key + '"]');
          if (prev) prev.innerHTML = `<img src="${dataUrl}" alt="" />`;
          toast('이미지를 불러왔어요 (' + Math.round(dataUrl.length / 1024) + 'KB)', 'good');
        } catch (err) {
          console.error(err);
          toast('이미지를 읽지 못했어요', 'warn');
        }
      });
    });
    const bulkPick = el('btnBulkPick');
    const bulkInput = el('admBulkInput');
    if (bulkPick && bulkInput) {
      bulkPick.addEventListener('click', () => bulkInput.click());
      bulkInput.addEventListener('change', async () => {
        const files = Array.from(bulkInput.files || []);
        bulkInput.value = '';
        if (files.length) await bulkAddFiles(files);
      });
    }
    box.querySelectorAll('[data-k]').forEach((inp) => {
      inp.addEventListener('input', () => {
        if (inp.type !== 'text') return;
        const prev = box.querySelector('[data-preview="' + inp.dataset.k + '"]');
        if (!prev) return;
        const url = VIEWS().safeUrl ? VIEWS().safeUrl(inp.value) : inp.value;
        prev.innerHTML = url ? `<img src="${esc(url)}" alt="" />` : '<i>이미지 미리보기</i>';
      });
    });
    /* 유튜브 링크·ID 입력 즉시 썸네일 미리보기 */
    box.querySelectorAll('[data-yt-input]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const prev = box.querySelector('[data-yt-preview="' + inp.dataset.k + '"]');
        if (!prev) return;
        const YT = VIEWS().yt;
        const yid = YT ? YT.idOf(inp.value) : '';
        prev.innerHTML = yid
          ? `<img src="${esc(YT.thumb(yid))}" alt="" data-yt="1" data-fallback="${esc(YT.thumb(yid, 'mqdefault'))}" />`
          : '<i>유튜브 링크를 넣으면 썸네일이 자동으로 떠요</i>';
        if (VIEWS().wireThumbs) VIEWS().wireThumbs(prev);
      });
    });
    if (VIEWS().wireThumbs) VIEWS().wireThumbs(box);
    el('btnEditorClose').addEventListener('click', closeEditor);
    el('btnEditorCancel').addEventListener('click', closeEditor);
    el('btnPostSave').addEventListener('click', savePost);
  }

  function closeEditor() {
    el('admPostEditor').hidden = true;
    el('admPostEditor').innerHTML = '';
    editing = null;
  }

  async function readImage(file) {
    const dataUrl = await new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });
    // 너무 큰 원본은 줄여서 저장 (localStorage 용량 보호)
    return await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const max = 1400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        if (scale >= 1 && dataUrl.length < 700 * 1024) { resolve(dataUrl); return; }
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        const png = /png/i.test(file.type);
        resolve(c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.86));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  /* ── 이미지 압축 · 저장 · 여러 장 일괄 등록 ───────────── */
  function fileBase(name) {
    return String(name || '').replace(/\.[^.]+$/, '').trim().slice(0, 40) || '사진';
  }

  /** 파일 → 최대변 maxSide · JPEG 품질 quality 의 dataURL */
  function compressImage(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = () => reject(fr.error);
      fr.onload = () => {
        const raw = String(fr.result || '');
        const img = new Image();
        img.onload = () => {
          const max = maxSide || 1400;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          // 원본이 작고 PNG(투명)면 그대로 씁니다
          if (scale >= 1 && raw.length < 250 * 1024 && /png/i.test(file.type)) { resolve(raw); return; }
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const g = c.getContext('2d');
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, w, h);
          g.drawImage(img, 0, 0, w, h);
          try { resolve(c.toDataURL('image/jpeg', quality || 0.82)); }
          catch (e) { resolve(raw); }
        };
        img.onerror = () => resolve(raw);
        img.src = raw;
      };
      fr.readAsDataURL(file);
    });
  }

  /** dataURL 을 저장하고 게시글에 넣을 주소를 돌려줍니다.
      로컬 모드에서는 IndexedDB(idb://…) — 50장도 localStorage 5MB 를 쓰지 않아요. */
  async function storeUploaded(dataUrl) {
    if (CMS().mode === 'supabase' || !window.PickMedia) return dataUrl;
    try {
      const id = 'img-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      return await window.PickMedia.put(id, dataUrl);
    } catch (err) {
      console.warn('[PICK] IndexedDB 저장 실패 → dataURL 로 대체:', err);
      return dataUrl;
    }
  }

  /** 여러 장을 한 번에 새 글로 등록 */
  async function bulkAddFiles(files) {
    const meta = CMS().sectionMeta(section);
    const imgField = meta.fields.find((f) => f.t === 'image' && f.req) || meta.fields.find((f) => f.t === 'image');
    if (!imgField) { toast('이 섹션은 이미지 일괄 등록을 지원하지 않아요', 'warn'); return; }

    const prog = el('admBulkProg');
    const list = CMS().list(section).slice();
    let done = 0, failed = 0;
    if (prog) prog.textContent = '0 / ' + files.length + '장 처리 중…';

    for (const file of files) {
      done++;
      if (prog) prog.textContent = done + ' / ' + files.length + '장 처리 중…';
      try {
        const dataUrl = await compressImage(file, 1400, 0.82);
        const src = await storeUploaded(dataUrl);
        const item = CMS().blankItem(section);
        item[imgField.k] = src;
        if ('title' in item) item.title = fileBase(file.name);
        if (section.indexOf('perks') === 0 && 'file' in item) item.file = src;
        list.push(item);
      } catch (err) {
        console.warn('[PICK] 이미지 처리 실패:', file && file.name, err);
        failed++;
      }
    }

    CMS().setList(section, list);
    try {
      await CMS().saveSection(section, pw);
      VIEWS().refreshContent();
      const okCount = files.length - failed;
      if (prog) prog.textContent = okCount + '장을 한 번에 등록했어요 ✅';
      toast(okCount + '장을 한 번에 등록했어요 ✅' + (failed ? ' (' + failed + '장 실패)' : ''), 'good');
      closeEditor();
      renderSecTabs();
      renderPostList();
    } catch (err) {
      console.error(err);
      toast('저장에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    }
  }

  function parseLinks(text) {
    return String(text || '').split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const i = line.indexOf('|');
      if (i < 0) return { label: line, url: line };
      return { label: line.slice(0, i).trim(), url: line.slice(i + 1).trim() };
    });
  }

  async function savePost() {
    const meta = CMS().sectionMeta(section);
    const box = el('admPostEditor');
    const item = {};
    let missing = null;
    meta.fields.forEach((f) => {
      const node = box.querySelector('[data-k="' + f.k + '"]');
      let val = node ? node.value.trim() : '';
      if (f.t === 'links') val = parseLinks(node ? node.value : '');
      item[f.k] = val;
      if (f.req && !val) missing = f.l;
    });
    if (missing) { toast('"' + missing + '" 을(를) 채워 주세요', 'warn'); return; }
    if (section.indexOf('perks') === 0 && !item.file) item.file = item.img;
    if (section.indexOf('perks') === 0 && !item.img) item.img = item.file;

    const list = CMS().list(section).slice();
    if (editing && editing.index >= 0) {
      list[editing.index] = Object.assign({}, item, { id: editing.id });
    } else {
      list.push(Object.assign({}, item, { id: (editing && editing.id) || uuid() }));
    }
    CMS().setList(section, list);
    try {
      await CMS().saveSection(section, pw);
      closeEditor();
      VIEWS().refreshContent();
      toast('저장했어요! 사이트에 바로 반영됐어요 ✅', 'good');
    } catch (err) {
      console.error(err);
      toast('저장에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    }
  }

  async function deletePost(index) {
    const meta = CMS().sectionMeta(section);
    const item = CMS().list(section)[index];
    if (!item) return;
    if (!confirmDo('"' + meta.title(item) + '" 글을 삭제할까요?\n삭제하면 되돌릴 수 없어요.')) return;
    const list = CMS().list(section).slice();
    list.splice(index, 1);
    CMS().setList(section, list);
    ['src', 'img', 'thumb', 'file'].forEach((k) => {
      const v = item[k];
      if (v && window.PickMedia && window.PickMedia.isRef(v)) window.PickMedia.del(v);
    });
    try {
      await CMS().saveSection(section, pw);
      closeEditor();
      VIEWS().refreshContent();
      toast('삭제했어요', 'good');
    } catch (err) {
      toast('삭제에 실패했어요', 'warn');
    }
  }

  async function movePost(index, dir) {
    const list = CMS().list(section).slice();
    const to = index + dir;
    if (to < 0 || to >= list.length) return;
    const t = list[index];
    list[index] = list[to];
    list[to] = t;
    CMS().setList(section, list);
    try {
      await CMS().saveSection(section, pw);
      VIEWS().refreshContent();
    } catch (err) { toast('순서를 저장하지 못했어요', 'warn'); }
  }

  async function resetSection() {
    const meta = CMS().sectionMeta(section);
    if (!confirmDo('"' + meta.short + '" 목록을 처음 기본값으로 되돌릴까요?')) return;
    CMS().resetSection(section);
    try {
      await CMS().saveSection(section, pw);
      closeEditor();
      VIEWS().refreshContent();
      toast('기본값으로 되돌렸어요', 'good');
    } catch (err) { toast('저장에 실패했어요', 'warn'); }
  }

  function bindPostsPane() {
    el('admSecTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sec]');
      if (!btn) return;
      section = btn.dataset.sec;
      postChecked.clear();
      closeEditor();
      renderSecTabs();
      renderPostList();
    });
    el('btnPostNew').addEventListener('click', () => openEditor(null));
    el('btnSecReset').addEventListener('click', resetSection);
    el('admPostList').addEventListener('click', (e) => {
      const ed = e.target.closest('[data-edit]');
      if (ed) { openEditor(Number(ed.dataset.edit)); return; }
      const del = e.target.closest('[data-del]');
      if (del) { deletePost(Number(del.dataset.del)); return; }
      const mv = e.target.closest('[data-move]');
      if (mv && !mv.disabled) { movePost(Number(mv.dataset.move), Number(mv.dataset.dir)); return; }
      // 썸네일·제목(카드)을 탭하면 선택 토글
      const pick = e.target.closest('[data-pickrow]');
      if (pick) { togglePostRow(Number(pick.dataset.pickrow)); return; }
    });
    el('admPostList').addEventListener('change', (e) => {
      const cb = e.target.closest('[data-check]');
      if (!cb) return;
      const i = Number(cb.dataset.check);
      const it = CMS().list(section)[i];
      if (!it) return;
      const id = String(it.id || '');
      if (cb.checked) postChecked.add(id); else postChecked.delete(id);
      const li = cb.closest('.adm-post');
      if (li) li.classList.toggle('is-checked', cb.checked);
      updatePostSel();
    });
    const all = el('postCheckAll');
    if (all) all.addEventListener('change', (e) => {
      postChecked.clear();
      if (e.target.checked) CMS().list(section).forEach((it) => postChecked.add(String(it.id || '')));
      renderPostList();
    });
    const clear = el('btnPostSelClear');
    if (clear) clear.addEventListener('click', () => { postChecked.clear(); renderPostList(); });
    const delSel = el('btnPostDelSel');
    if (delSel) delSel.addEventListener('click', deleteSelectedPosts);
  }

  /* ── ⑤ 백업 · 복원 ──────────────────────────────
     · 백업: 관리자가 올린 사진(IndexedDB pick0320.media.v1)을 dataURL 로 펼치고,
             메뉴 글씨·게시글·방명록·하트 등 pick0320.* 저장값을 전부 모아
             파일 하나(pick0320-backup-YYYYMMDD.json)로 내려받아요.
     · 복원: 그 파일을 읽어 IndexedDB 와 localStorage 를 덮어쓰고 화면을 바로 갱신해요.
             복원 직전 상태는 메모리에 남겨 두어 [되돌리기] 로 되돌릴 수 있어요. */
  function parseMaybe(raw, fb) {
    if (typeof raw !== 'string') return raw == null ? fb : raw;
    try { return JSON.parse(raw); } catch (e) { return fb; }
  }

  function readStorageRaw() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LS_PREFIX) === 0 && k !== LS_BACKUP_META) out[k] = localStorage.getItem(k);
      }
    } catch (e) { /* 무시 */ }
    return out;
  }

  /** 콘텐츠 키(content·share)만 골라냅니다. */
  function pickContentStorage(src) {
    const out = {};
    CONTENT_KEYS.forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(src || {}, k)) out[k] = src[k];
    });
    return out;
  }

  function countCmsPosts(cms) {
    if (!cms || typeof cms !== 'object') return 0;
    let n = 0;
    ['gallery', 'cams', 'playlist', 'artworks'].forEach((k) => {
      if (Array.isArray(cms[k])) n += cms[k].length;
    });
    const perks = cms.perks || {};
    ['phone', 'tablet'].forEach((k) => { if (Array.isArray(perks[k])) n += perks[k].length; });
    return n;
  }

  function countSharePosts(share) {
    if (!share || typeof share !== 'object' || !Array.isArray(share.items)) return 0;
    return share.items.length;
  }

  /** 콘텐츠 안에서 참조하는 업로드 사진(idb://ID) 목록 — 배포 시뮬처럼 사진이 정적 묶음에 있어도 개수를 셀 수 있어요. */
  function countMediaRefs(cms) {
    const set = new Set();
    const walk = (v) => {
      if (typeof v === 'string') {
        if (/^idb:\/\//i.test(v)) set.add(v.slice(6));
        return;
      }
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k]));
    };
    walk(cms);
    return set;
  }

  /** 방문자 플레이 상태(토큰·뽑기·방명록·하트) — 화면에 ‘그대로 남는 값’을 보여 줄 때만 읽어요. */
  function playStats(storage) {
    const st = parseMaybe((storage || {})['pick0320.state.v1'], {}) || {};
    let tokens = 0;
    const guests = st.guests || {};
    Object.keys(guests).forEach((k) => {
      const g = guests[k] || {};
      tokens += Math.max(0, parseInt(g.tokens, 10) || 0);
    });
    const counts = parseMaybe((storage || {})['pick0320.likeCounts.v1'], {}) || {};
    let hearts = 0;
    Object.keys(counts).forEach((k) => { hearts += Math.max(0, parseInt(counts[k], 10) || 0); });
    return {
      tokens: tokens,
      wins: Array.isArray(st.wins) ? st.wins.length : 0,
      guestbook: Array.isArray(st.entries) ? st.entries.length : 0,
      hearts: hearts
    };
  }

  function dropItemsOf(data) {
    const raw = (data && data.dropMedia) || null;
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.items)) return raw.items;
    return [];
  }

  function countCards(storage) {
    const cards = parseMaybe((storage || {})['pick0320.cards.v1'], []);
    return Array.isArray(cards) ? cards.length : 0;
  }

  function backupStats(data) {
    const storage = (data && data.storage) || {};
    const cms = (data && data.cms) || parseMaybe(storage['pick0320.content.v1'], null);
    const share = (data && data.share) || parseMaybe(storage['pick0320.share.v1'], null);
    const ids = new Set(Object.keys((data && data.media) || {}).filter(Boolean));
    countMediaRefs(cms).forEach((id) => ids.add(id));
    /* 퍼즐 8칸 · 생일축하카드 기본·스테이 배경 사진의 업로드 이미지도 함께 셈 */
    CONTENT_KEYS.forEach(function (k) {
      if (k === 'pick0320.content.v1') return;
      countMediaRefs(parseMaybe(storage[k], null)).forEach((id) => ids.add(id));
    });
    const drop = dropItemsOf(data);
    let dropVideos = drop.filter(function (x) { return x && x.kind === 'video'; }).length;
    let dropImages = drop.filter(function (x) { return x && x.kind !== 'video'; }).length;
    if (data && data.dropStats) {
      dropVideos = Number(data.dropStats.videos) || 0;
      dropImages = Number(data.dropStats.images) || 0;
    }
    const play = playStats(storage);
    return {
      posts: countCmsPosts(cms),
      images: ids.size,
      share: countSharePosts(share),
      cards: countCards(storage),
      dropMedia: (data && data.dropStats) ? (Number(data.dropStats.total) || 0) : drop.length,
      dropVideos: dropVideos,
      dropImages: dropImages,
      guestbook: play.guestbook,
      wins: play.wins,
      hearts: play.hearts,
      tokens: play.tokens
    };
  }

  function fmtBytes(n) {
    const v = Number(n) || 0;
    if (v >= 1024 * 1024) return (v / 1024 / 1024).toFixed(1) + 'MB';
    if (v >= 1024) return Math.round(v / 1024) + 'KB';
    return v + 'B';
  }

  function dateStamp() {
    const d = new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  }

  /** 지금 브라우저의 데이터를 하나의 백업 객체로 모읍니다.
      mode: 'content'(기본 · 게시글·사진만) | 'all'(토큰·뽑기·방명록까지 전부) */
  async function collectBackup(mode) {
    const contentOnly = mode !== 'all';
    const allStorage = readStorageRaw();
    const storage = contentOnly ? pickContentStorage(allStorage) : allStorage;
    /* 이 브라우저에 content.v1 이 아직 없으면(처음 온 사람 · 기본값만 보이는 상태)
       지금 화면에 보이는 콘텐츠를 그대로 담아 둔다 — 빈 백업 파일이 되지 않게. */
    if (contentOnly && !storage['pick0320.content.v1'] && window.PickCMS && window.PickCMS.data) {
      try { storage['pick0320.content.v1'] = JSON.stringify(window.PickCMS.data); } catch (e) { /* 무시 */ }
    }
    let media = {};
    if (window.PickMedia && window.PickMedia.dump) {
      try { media = await window.PickMedia.dump(); }
      catch (err) { console.warn('[PICK] 업로드 이미지 백업 실패:', err); media = {}; }
    }
    /* 이 브라우저 IndexedDB에 없는 사진이라도, 콘텐츠가 참조하는 사진
       (배포본의 정적 묶음 등)은 dataURL 로 풀어서 함께 담아요.
       → '게시글·사진만' 백업 하나로 사진까지 온전히 옮길 수 있습니다. */
    if (window.PickMedia && window.PickMedia.resolve) {
      const refIds = new Set();
      CONTENT_KEYS.forEach(function (k) {
        countMediaRefs(parseMaybe(storage[k], null)).forEach(function (id) { refIds.add(id); });
      });
      for (const id of refIds) {
        if (media[id]) continue;
        try {
          const d = await window.PickMedia.resolve('idb://' + id);
          if (typeof d === 'string' && d.indexOf('data:') === 0) media[id] = d;
        } catch (e) { /* 무시 */ }
      }
    }
    /* 드롭 미디어(영상·이미지 최대 10개)도 함께 — '게시글·사진만' 백업에도 들어가요. */
    let dropMedia = [];
    if (DROP() && DROP().dump) {
      try { dropMedia = await DROP().dump(); }
      catch (err) { console.warn('[PICK] 드롭 미디어 백업 실패:', err); dropMedia = []; }
    }
    return {
      app: 'PICK! 0320',
      kind: 'pick0320-backup',
      version: 3,
      scope: contentOnly ? 'content' : 'all',
      createdAt: new Date().toISOString(),
      summary: backupStats({ storage: storage, media: media, dropMedia: dropMedia }),
      storage: storage,
      media: media,
      dropMedia: dropMedia
    };
  }

  function readFileText(file) {
    if (file && typeof file.text === 'function') return file.text();
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ''));
      fr.onerror = () => reject(fr.error || new Error('read_failed'));
      fr.readAsText(file);
    });
  }

  async function renderBackupPane() {
    const box = el('admBackupStat');
    if (!box) return;
    const raw = readStorageRaw();
    const liveCms = (window.PickCMS && window.PickCMS.data) ? window.PickCMS.data : null;
    let dropStats = { total: 0, videos: 0, images: 0 };
    if (DROP() && DROP().stats) {
      try { dropStats = await DROP().stats(); } catch (e) { /* 무시 */ }
    }
    const now = backupStats({ storage: raw, cms: liveCms, dropStats: dropStats });
    const play = playStats(raw);
    box.innerHTML =
      '<span class="adm-bk-chip">🖼️ 게시글 <b>' + now.posts + '</b>개</span>' +
      '<span class="adm-bk-chip">📁 업로드 사진 <b>' + now.images + '</b>장</span>' +
      '<span class="adm-bk-chip">🎁 나눔 글 <b>' + now.share + '</b>개</span>' +
      '<span class="adm-bk-chip">🎬 드롭 미디어 <b>' + now.dropMedia + '</b>개 <small>(영상 ' + now.dropVideos + ' · 이미지 ' + now.dropImages + ')</small></span>' +
      '<span class="adm-bk-chip">🎴 스테이 카드 <b>' + now.cards + '</b>장</span>';
    const playBox = el('admBackupPlay');
    if (playBox) {
      playBox.innerHTML = '🪙 토큰 <b>' + play.tokens + '</b>개 · 🎟️ 뽑기 기록 <b>' + play.wins +
        '</b>건 · 💌 방명록 <b>' + play.guestbook + '</b>개 · 🩷 하트 <b>' + play.hearts +
        '</b>개 → 백업에 담기지 않고, 복원해도 그대로 남아요.';
    }
    const meta = parseMaybe(localStorage.getItem(LS_BACKUP_META), null);
    const last = el('admBackupLast');
    if (last) {
      last.textContent = (meta && meta.at)
        ? '마지막 백업: ' + timeLabel(meta.at) + ' · ' + (meta.name || '파일') + ' (' + fmtBytes(meta.size) + ')'
        : '아직 백업한 기록이 없어요.';
    }
    const modeNote = el('admBackupMode');
    if (modeNote) {
      modeNote.textContent = STORE().mode === 'supabase'
        ? '지금은 공유(Supabase) 모드예요 · 백업 파일은 이 브라우저 화면 기준으로 만들고, 복원도 이 브라우저에 적용돼요.'
        : '';
      modeNote.hidden = !modeNote.textContent;
    }
    if (el('btnUndoRestore')) el('btnUndoRestore').hidden = !preRestore;
  }

  /** 체크박스 상태에 따라 버튼 글씨를 바꿉니다. */
  function syncBackupScopeUI() {
    const all = !!(el('bkIncludeAll') && el('bkIncludeAll').checked);
    const bk = el('btnBackup');
    const rs = el('btnRestore');
    if (bk) bk.textContent = all ? '📤 전체 백업하기 (토큰·뽑기·방명록 포함)' : '📤 게시글·사진만 백업하기';
    if (rs) rs.textContent = all ? '📥 전체 복원하기 (토큰·뽑기·방명록 포함)' : '📥 게시글·사진만 복원하기';
  }

  function backupScopeAll() {
    return !!(el('bkIncludeAll') && el('bkIncludeAll').checked);
  }

  async function doBackup() {
    if (backupBusy) return;
    backupBusy = true;
    const btn = el('btnBackup');
    if (btn) btn.disabled = true;
    const all = backupScopeAll();
    try {
      const data = await collectBackup(all ? 'all' : 'content');
      const json = JSON.stringify(data);
      const name = (all ? 'pick0320-backup-' : 'pick0320-content-') + dateStamp() + '.json';
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
      try {
        localStorage.setItem(LS_BACKUP_META, JSON.stringify({
          at: data.createdAt, name: name, size: json.length, scope: data.scope, summary: data.summary
        }));
      } catch (e) { /* 무시 */ }
      if (btn) btn.disabled = false;
      await renderBackupPane();
      const s = data.summary;
      toast((all ? '전체 백업 파일을 내려받았어요' : '게시글·사진만 백업했어요 · 토큰·뽑기 기록은 담지 않았어요')
        + ' · ' + name + ' (게시글 ' + s.posts + '개 · 사진 ' + s.images + '장 · 드롭 미디어 ' + s.dropMedia + '개 · ' + fmtBytes(json.length) + ')', 'good');
    } catch (err) {
      console.error(err);
      toast('백업에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    } finally {
      backupBusy = false;
      if (btn) btn.disabled = false;
    }
  }

  /** 백업 객체를 실제 저장소에 덮어쓰고 화면을 갱신합니다.
      mode: 'content' → 콘텐츠 키(content·share)와 사진만 반영 (토큰·뽑기·방명록은 그대로)
            'all'     → pick0320.* 전부 + 사진 전부 교체 (기존 동작) */
  async function applyBackup(data, mode) {
    const contentOnly = mode !== 'all';
    const src = (data && data.storage) || {};
    const media = (data && data.media && typeof data.media === 'object') ? data.media : {};
    const hasMedia = Object.keys(media).length > 0;
    let images = 0;

    if (contentOnly) {
      /* 콘텐츠 복원 — 기존 사진은 지우지 않고 백업 사진을 더하기만 해요.
         (다른 기기에서 만든 백업에 사진이 없으면 지금 사진을 그대로 둔다) */
      if (hasMedia && window.PickMedia && window.PickMedia.putAll) {
        images = await window.PickMedia.putAll(media);
      } else if (hasMedia && window.PickMedia && window.PickMedia.replaceAll) {
        images = await window.PickMedia.replaceAll(media);
      }
    } else if (window.PickMedia && window.PickMedia.replaceAll) {
      images = await window.PickMedia.replaceAll(media);
    }

    /* 드롭 미디어(영상·이미지)도 함께 복원 — 콘텐츠 복원은 기존 것을 지우지 않고 더해요. */
    let dropAdded = 0;
    if (DROP() && DROP().restore) {
      try { dropAdded = await DROP().restore((data && data.dropMedia) || [], contentOnly ? 'merge' : 'replace'); }
      catch (err) { console.warn('[PICK] 드롭 미디어 복원 실패:', err); }
    }

    let failed = 0;
    if (contentOnly) {
      /* 콘텐츠 키만 백업 시점으로 되돌려요.
         백업에 아예 없는 키는 지우지 않고 지금 값을 그대로 둡니다
         (예전 백업 파일로 복원할 때 새로 생긴 카드·퍼즐 사진이 사라지지 않게).
         그 밖의 pick0320.* (토큰·뽑기·방명록·도감·하트·닉네임·소리)는 손대지 않습니다. */
      CONTENT_KEYS.forEach((k) => {
        try {
          if (!Object.prototype.hasOwnProperty.call(src, k)) return;
          const v = src[k];
          if (v == null) localStorage.removeItem(k);
          else localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
        } catch (e) { failed++; console.warn('[PICK] 복원 실패:', k, e); }
      });
    } else {
      // 백업에 든 pick0320.* 값만 남기고 localStorage 를 덮어쓰기
      const keys = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf(LS_PREFIX) === 0 && k !== LS_BACKUP_META) keys.push(k);
        }
      } catch (e) { /* 무시 */ }
      keys.forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} });

      Object.keys(src).forEach((k) => {
        if (k.indexOf(LS_PREFIX) !== 0 || k === LS_BACKUP_META) return;
        const v = src[k];
        try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }
        catch (e) { failed++; console.warn('[PICK] 복원 실패:', k, e); }
      });
    }

    // 데이터 다시 읽어 화면 갱신
    if (STORE().refresh) await STORE().refresh();
    await CMS().load(STORE().mode);
    if (window.PickMedia && window.PickMedia.hydrate) await window.PickMedia.hydrate(CMS().data);
    VIEWS().refreshContent();
    if (window.PickShare) {
      try { window.PickShare.render(); if (window.PickShare.updateBadge) window.PickShare.updateBadge(); } catch (e) { /* 무시 */ }
    }
    reloadStats(true);
    renderSecTabs();
    renderPostList();
    renderMenuEditor();
    if (tab === 'rank0') renderRank0Pane();
    return { images: images, dropMedia: dropAdded, failed: failed, contentOnly: contentOnly };
  }

  async function doRestoreFile(file, mode) {
    if (!file) return;
    if (backupBusy) { toast('잠시만요, 다른 작업 중이에요', 'warn'); return; }
    const all = (mode === 'all') || (mode !== 'content' && backupScopeAll());
    let data = null;
    try {
      data = JSON.parse(await readFileText(file));
    } catch (err) {
      console.error(err);
      toast('백업 파일을 읽지 못했어요 · JSON 파일인지 확인해 주세요', 'warn');
      return;
    }
    if (!data || data.kind !== 'pick0320-backup' || !data.storage || typeof data.storage !== 'object') {
      toast('PICK! 0320 백업 파일이 아니에요', 'warn');
      return;
    }
    /* 예전(전체) 백업 파일이어도 기본은 콘텐츠만 복원. 체크한 경우에만 전체 복원. */
    const s = backupStats({ storage: data.storage, media: data.media || {}, dropMedia: data.dropMedia || [] });
    const lines = all
      ? [
        '“' + (file.name || '백업 파일') + '” 로 전체 복원할까요?',
        '',
        '· 백업 시각: ' + (data.createdAt ? timeLabel(data.createdAt) : '알 수 없음'),
        '· 게시글 ' + (s.posts || 0) + '개 · 업로드 사진 ' + (s.images || 0) + '장',
        '· 드롭 미디어 ' + (s.dropMedia || 0) + '개(영상 ' + (s.dropVideos || 0) + ' · 이미지 ' + (s.dropImages || 0) + ') · 스테이 카드 ' + (s.cards || 0) + '장',
        '· 방명록 ' + (s.guestbook || 0) + '개 · 하트 ' + (s.hearts || 0) + '개 · 토큰 ' + (s.tokens || 0) + '개',
        '',
        '지금 이 브라우저의 데이터(토큰·뽑기 기록·방명록 포함)는 백업 파일 내용으로 덮어써져요.',
        '(복원 직후 [직전 상태로 되돌리기] 로 되돌릴 수 있어요)'
      ]
      : [
        '“' + (file.name || '백업 파일') + '” 로 게시글·사진만 복원할까요?',
        '',
        '· 백업 시각: ' + (data.createdAt ? timeLabel(data.createdAt) : '알 수 없음'),
        '· 게시글 ' + (s.posts || 0) + '개 · 업로드 사진 ' + (s.images || 0) + '장 · 나눔 글 ' + (s.share || 0) + '개',
        '· 드롭 미디어 ' + (s.dropMedia || 0) + '개(영상 ' + (s.dropVideos || 0) + ' · 이미지 ' + (s.dropImages || 0) + ') · 스테이 카드 ' + (s.cards || 0) + '장',
        '',
        '토큰·뽑기 기록·도감·방명록·하트는 지금 그대로 남고,',
        '게시글·사진·메뉴 글씨·나눔 글만 백업 시점으로 돌아가요.',
        '(복원 직후 [직전 상태로 되돌리기] 로 되돌릴 수 있어요)'
      ];
    if (!confirmDo(lines.join('\n'))) return;

    backupBusy = true;
    ['btnBackup', 'btnRestore'].forEach((id) => { if (el(id)) el(id).disabled = true; });
    try {
      const before = await collectBackup(all ? 'all' : 'content');   // 되돌리기용 직전 상태
      const res = await applyBackup(data, all ? 'all' : 'content');
      preRestore = { snapshot: before, mode: all ? 'all' : 'content' };
      await renderBackupPane();
      if (el('btnUndoRestore')) el('btnUndoRestore').hidden = false;
      const what = all ? '백업 파일로 전체 복원했어요 ✅' : '게시글·사진만 복원했어요 ✅ (토큰·뽑기 기록은 그대로)';
      toast(what + ' 사진 ' + res.images + '장 · 드롭 미디어 ' + (res.dropMedia || 0) + '개 · 게시글 ' + (s.posts || 0) + '개'
        + (res.failed ? ' (저장 실패 ' + res.failed + '개)' : ''), res.failed ? 'warn' : 'good');
    } catch (err) {
      console.error(err);
      toast('복원에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    } finally {
      backupBusy = false;
      ['btnBackup', 'btnRestore'].forEach((id) => { if (el(id)) el(id).disabled = false; });
      if (el('admBackupFile')) el('admBackupFile').value = '';
    }
  }

  async function undoRestore() {
    if (!preRestore || backupBusy) return;
    if (!confirmDo('복원하기 직전 상태로 되돌릴까요?')) return;
    backupBusy = true;
    try {
      const target = preRestore.snapshot || preRestore;
      const mode = preRestore.mode || 'all';
      const res = await applyBackup(target, mode);
      preRestore = null;
      await renderBackupPane();
      toast('복원 직전 상태로 되돌렸어요 (사진 ' + res.images + '장)', 'good');
    } catch (err) {
      console.error(err);
      toast('되돌리기에 실패했어요: ' + (err && err.message ? err.message : err), 'warn');
    } finally {
      backupBusy = false;
    }
  }

  function bindBackupPane() {
    if (el('btnBackup')) el('btnBackup').addEventListener('click', doBackup);
    if (el('btnRestore')) el('btnRestore').addEventListener('click', () => el('admBackupFile').click());
    if (el('admBackupFile')) {
      el('admBackupFile').addEventListener('change', (e) => {
        const files = e.target.files || [];
        if (files.length) doRestoreFile(files[0]);
      });
    }
    if (el('bkIncludeAll')) el('bkIncludeAll').addEventListener('change', syncBackupScopeUI);
    if (el('btnUndoRestore')) el('btnUndoRestore').addEventListener('click', undoRestore);
    syncBackupScopeUI();
  }

  /* ── 🎴 축하카드 관리 ─────────────────────────────────── */
  let cardBusy = false;
  function renderCardsPane() {
    const list = el('admCardList');
    if (!list || !window.PickCard) return;
    const cards = window.PickCard.adminList();
    el('admCardCnt').textContent = cards.length;
    el('admCardInfo').textContent = '게시된 카드 ' + cards.length + '장 · 배경 사진 ' + window.PickCard.adminBgs().length + '장';
    if (!cards.length) {
      list.innerHTML = '<li class="adm-empty">아직 게시된 축하카드가 없어요.</li>';
    } else {
      list.innerHTML = cards.map((c) => `
        <li class="adm-card-item" data-id="${esc(c.id)}">
          <div class="adm-card-thumb"><img data-thumb="${esc(c.img)}" alt="" /></div>
          <div class="adm-card-body">
            <div class="adm-card-top"><b>${esc(c.nick || '익명')}</b><span>${esc(timeLabel(c.created_at))}${c.isSample ? ' · 예시' : ''}</span></div>
            <p>${esc(c.msg || '(한마디 없음)')}</p>
            <span class="adm-card-heart">❤️ ${Number(c.hearts || 0)}</span>
          </div>
          <button class="adm-del-btn" type="button" data-card-del="${esc(c.id)}" title="삭제" aria-label="이 카드 삭제">🗑</button>
        </li>`).join('');
      list.querySelectorAll('li[data-id]').forEach((li) => {
        const card = cards.filter((c) => String(c.id) === String(li.dataset.id))[0];
        const img = li.querySelector('img[data-thumb]');
        if (!card || !img) return;
        window.PickCard.ensureCardImage(card).then((u) => { if (u) img.src = u; });
      });
    }
    renderCardBgs();
    updateCardBadge();
  }

  function renderCardBgs() {
    const box = el('admCardBgList');
    if (!box || !window.PickCard) return;
    const list = window.PickCard.adminBgs();
    el('admCardBgInfo').textContent = list.length + '장';
    if (!list.length) {
      box.innerHTML = '<li class="adm-empty">등록한 배경 사진이 없어요. 기본 현진 사진 6장은 항상 보여요.</li>';
      return;
    }
    box.innerHTML = list.map((b) => `
      <li class="adm-cardbg-item" data-bgid="${esc(b.id)}">
        <div class="adm-cardbg-thumb"><img data-bg="${esc(b.src)}" alt="" /></div>
        <span>${esc(b.label || '배경')}</span>
        <button class="adm-del-btn" type="button" data-bg-del="${esc(b.id)}" title="삭제" aria-label="이 배경 삭제">🗑</button>
      </li>`).join('');
    box.querySelectorAll('img[data-bg]').forEach((img) => {
      const src = img.dataset.bg;
      if (window.PickViews) {
        const u = window.PickViews.mediaSrc(src);
        if (u) { img.src = u; return; }
      }
      if (window.PickMedia && /^idb:\/\//i.test(src)) window.PickMedia.resolve(src).then((u) => { if (u) img.src = u; });
      else if (src) img.src = src;
    });
  }

  function bindCardsPane() {
    if (el('admCardReload')) el('admCardReload').addEventListener('click', renderCardsPane);
    if (el('admCardList')) el('admCardList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-card-del]');
      if (!del) return;
      if (!confirmDo('이 축하카드를 삭제할까요?\n삭제하면 포토존에서 바로 사라져요.')) return;
      if (window.PickCard && window.PickCard.removeCard(del.dataset.cardDel)) {
        toast('축하카드를 삭제했어요', 'good');
        renderCardsPane();
        renderReportsPane();
      }
    });
    if (el('admCardBgAdd')) el('admCardBgAdd').addEventListener('click', () => el('admCardBgFile').click());
    if (el('admCardBgFile')) el('admCardBgFile').addEventListener('change', async (e) => {
      const files = e.target.files || [];
      if (!files.length || !window.PickCard) return;
      el('admCardBgInfo').textContent = '올리는 중…';
      const n = await window.PickCard.addBgFiles(files);
      toast(n ? '배경 사진 ' + n + '장을 등록했어요 🖼️' : '사진을 등록하지 못했어요', n ? 'good' : 'warn');
      renderCardBgs();
      e.target.value = '';
    });
    if (el('admCardBgList')) el('admCardBgList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-bg-del]');
      if (!del) return;
      window.PickCard.removeBg(del.dataset.bgDel);
      renderCardBgs();
    });
    if (el('admCardZip')) el('admCardZip').addEventListener('click', async () => {
      if (cardBusy || !window.PickCard) return;
      cardBusy = true;
      const btn = el('admCardZip');
      const old = btn.innerHTML;
      btn.disabled = true;
      try {
        const n = await window.PickCard.exportZip((i, total) => {
          btn.innerHTML = '📦 ' + i + ' / ' + total;
          el('admCardInfo').textContent = '카드 ' + i + ' / ' + total + ' 만드는 중…';
        });
        toast(n ? '축하카드 ' + n + '장을 ZIP 파일로 저장했어요 📦' : '저장할 카드가 없어요', n ? 'good' : 'warn');
      } catch (err) {
        console.error(err);
        toast('ZIP 저장에 실패했어요', 'warn');
      } finally {
        btn.disabled = false;
        btn.innerHTML = old;
        cardBusy = false;
        renderCardsPane();
      }
    });
    if (el('admCardPngAll')) el('admCardPngAll').addEventListener('click', async () => {
      if (cardBusy || !window.PickCard) return;
      cardBusy = true;
      el('admCardPngAll').disabled = true;
      try {
        const n = await window.PickCard.exportPngAll((i, total) => {
          el('admCardInfo').textContent = '카드 PNG ' + i + ' / ' + total + ' 저장 중…';
        });
        toast(n ? '축하카드 ' + n + '장을 PNG로 저장했어요 🖼️' : '저장할 카드가 없어요', n ? 'good' : 'warn');
      } catch (err) {
        console.error(err);
        toast('PNG 저장에 실패했어요', 'warn');
      } finally {
        el('admCardPngAll').disabled = false;
        cardBusy = false;
        renderCardsPane();
      }
    });
  }

  function updateCardBadge() {
    const b = el('admCardBadge');
    if (!b || !window.PickCard) return;
    const n = window.PickCard.adminList().filter(function (c) { return !c.isSample; }).length;
    b.textContent = String(n);
    b.hidden = n === 0;
  }

  /* ── 🚨 신고 관리 ─────────────────────────────────────── */
  async function renderReportsPane() {
    if (!window.PickReports) return;
    const open = window.PickReports.openList();
    const done = window.PickReports.doneList();
    el('admRepOpenCnt').textContent = open.length;
    el('admRepDoneCnt').textContent = done.length;
    el('admRepInfo').textContent = '신고 ' + (open.length + done.length) + '건 · 처리 대기 ' + open.length + '건';

    let gbMap = {};
    try {
      const res = await STORE().adminEntries(pw);
      if (res && res.ok) (res.entries || []).forEach((e) => { gbMap[String(e.id)] = e; });
    } catch (e) { /* 무시 */ }
    const cardMap = {};
    if (window.PickCard) window.PickCard.adminList().forEach((c) => { cardMap[String(c.id)] = c; });

    const itemHtml = (r, isDone) => {
      const isCard = r.type === 'card';
      const target = isCard ? cardMap[String(r.targetId)] : gbMap[String(r.targetId)];
      const gone = !target;
      const preview = gone
        ? '<span class="rp-gone">이미 삭제된 게시물이에요</span>'
        : (isCard
            ? '<b>' + esc(target.nick || '익명') + '</b> · ' + esc(target.msg || '(한마디 없음)')
            : '<b>' + esc(target.name || '익명') + '</b> · ' + esc(target.message || ''));
      return '<li class="adm-rep-item' + (isDone ? ' is-done' : '') + '" data-rep="' + esc(r.id) + '">' +
        '<div class="adm-rep-top">' +
          '<span class="adm-rep-type">' + (isCard ? '🎴 축하카드' : '💌 방명록') + '</span>' +
          '<span class="adm-rep-name">' + esc(r.targetName || '') + '</span>' +
          '<span class="adm-rep-time">' + esc(timeLabel(r.created_at)) + '</span>' +
        '</div>' +
        '<p class="adm-rep-reason">🚨 ' + esc(r.reason) + (r.note ? ' — ' + esc(r.note) : '') + '</p>' +
        '<p class="adm-rep-preview">' + preview + '</p>' +
        (isDone
          ? '<span class="adm-rep-status">' + (r.status === 'deleted' ? '삭제 완료' : '신고 해제') + '</span>'
          : '<div class="adm-rep-btns">' +
              (gone ? '' : '<button class="btn-danger btn-sm" type="button" data-rep-del="' + esc(r.id) + '">🗑 게시물 삭제</button>') +
              '<button class="btn-ghost btn-sm" type="button" data-rep-ok="' + esc(r.id) + '">신고 해제</button>' +
            '</div>') +
      '</li>';
    };
    el('admRepList').innerHTML = open.length ? open.map((r) => itemHtml(r, false)).join('') : '<li class="adm-empty">처리할 신고가 없어요 🩷</li>';
    el('admRepDoneList').innerHTML = done.length ? done.map((r) => itemHtml(r, true)).join('') : '<li class="adm-empty">아직 처리한 신고가 없어요.</li>';
    updateReportBadge();
  }

  function updateReportBadge() {
    const b = el('admReportBadge');
    if (!b || !window.PickReports) return;
    const n = window.PickReports.countOpen();
    b.textContent = String(n);
    b.hidden = n === 0;
  }

  async function deleteReported(repId, type, targetId) {
    if (!confirmDo('신고된 ' + (type === 'card' ? '축하카드' : '방명록') + '를 삭제할까요?\n삭제 후에는 되돌릴 수 없어요.')) return;
    let ok = false;
    if (type === 'card' && window.PickCard) {
      ok = window.PickCard.removeCard(targetId);
    } else {
      const res = await STORE().adminDeleteEntries(pw, [targetId]);
      ok = !!(res && res.ok);
      if (ok) await STORE().refresh();
    }
    if (ok) {
      window.PickReports.setStatus(repId, 'deleted');
      toast('신고된 게시물을 삭제했어요', 'good');
    } else {
      window.PickReports.setStatus(repId, 'deleted');
      toast('게시물을 찾지 못해 신고만 닫았어요', 'warn');
    }
    await loadGuestbook().catch(() => {});
    renderReportsPane();
    renderCardsPane();
  }

  function bindReportsPane() {
    if (el('admRepReload')) el('admRepReload').addEventListener('click', renderReportsPane);
    if (el('admRepList')) el('admRepList').addEventListener('click', async (e) => {
      const del = e.target.closest('[data-rep-del]');
      const ok = e.target.closest('[data-rep-ok]');
      if (del) {
        const rep = window.PickReports.all().filter((r) => String(r.id) === String(del.dataset.repDel))[0];
        if (rep) await deleteReported(rep.id, rep.type, rep.targetId);
      } else if (ok) {
        window.PickReports.setStatus(ok.dataset.repOk, 'dismissed');
        toast('신고를 해제했어요', 'good');
        renderReportsPane();
      }
    });
  }

  /* ── 🧩 퍼즐 사진 8칸 (2026-12-03) ─────────────────────
     현진이 버전 4 + 현진이 그림버전 4. 올린 사진은 IndexedDB(idb://)에 들어가고
     퍼즐 화면에는 정사각형으로 잘려서 바로 반영됩니다. */
  let pzTarget = null;
  function renderPuzzlePane() {
    if (!window.PickPuzzle) return;
    const list = window.PickPuzzle.designs();
    const info = el('admPzInfo');
    if (info) info.textContent = '퍼즐 8칸 · 현진이 4 · 그림 4 · 4×4부터 시작';
    [['photo', 'admPzPhoto'], ['art', 'admPzArt']].forEach(function (pair) {
      const group = pair[0];
      const box = el(pair[1]);
      if (!box) return;
      const mine = list.filter(function (d) { return d.group === group; });
      box.innerHTML = mine.map(function (d, i) {
        const url = (window.PickViews && window.PickViews.mediaSrc) ? window.PickViews.mediaSrc(d.src) : d.src;
        return '<div class="adm-pz-item" data-group="' + group + '" data-i="' + i + '">' +
          '<div class="adm-pz-thumb"><img ' + (url ? 'src="' + esc(url) + '"' : '') + ' data-src="' + esc(d.src) + '" alt="" /></div>' +
          '<b>' + esc(d.label || (group === 'art' ? '그림 ' : '사진 ') + (i + 1)) + '</b>' +
          '<div class="adm-pz-btns">' +
            '<button class="btn-ghost btn-sm" type="button" data-pz-upload="' + group + ':' + i + '">📁 ' + (d.src ? '교체' : '등록') + '</button>' +
            '<button class="btn-ghost btn-sm" type="button" data-pz-reset="' + group + ':' + i + '">↺ 초기화</button>' +
          '</div>' +
        '</div>';
      }).join('');
      box.querySelectorAll('img[data-src]').forEach(function (img) {
        const src = img.dataset.src;
        if (!src || img.getAttribute('src')) return;
        if (window.PickMedia && /^idb:\/\//i.test(src)) window.PickMedia.resolve(src).then(function (u) { if (u) img.src = u; });
        else img.src = src;
      });
    });
  }

  function bindPuzzlePane() {
    ['admPzPhoto', 'admPzArt'].forEach(function (id) {
      const box = el(id);
      if (!box) return;
      box.addEventListener('click', function (e) {
        const up = e.target.closest('[data-pz-upload]');
        const rs = e.target.closest('[data-pz-reset]');
        if (up) {
          const parts = up.dataset.pzUpload.split(':');
          pzTarget = { group: parts[0], index: Number(parts[1]) };
          if (el('admPzFile')) el('admPzFile').click();
        } else if (rs) {
          const parts = rs.dataset.pzReset.split(':');
          if (!window.PickPuzzle) return;
          window.PickPuzzle.resetSlot(parts[0], Number(parts[1]));
          window.PickPuzzle.refresh();
          renderPuzzlePane();
          toast('기본 사진으로 되돌렸어요', 'good');
        }
      });
    });
    if (el('admPzReload')) el('admPzReload').addEventListener('click', renderPuzzlePane);
    if (el('admPzFile')) el('admPzFile').addEventListener('change', async function (e) {
      const file = (e.target.files || [])[0];
      e.target.value = '';
      if (!file || !pzTarget || !window.PickPuzzle) return;
      try {
        const dataUrl = await compressImage(file, 1200, 0.86);
        const ref = await storeUploaded(dataUrl);
        window.PickPuzzle.setSlot(pzTarget.group, pzTarget.index, ref, fileBase(file.name));
        window.PickPuzzle.refresh();
        renderPuzzlePane();
        toast('퍼즐 사진을 등록했어요 · 퍼즐 화면에 바로 반영됐어요 🧩', 'good');
      } catch (err) {
        console.error(err);
        toast('사진을 등록하지 못했어요', 'warn');
      }
    });
  }

  /* ── 🎬 드롭 미디어 (영상·이미지 최대 10개) ─────────────── */
  async function renderRank0Pane() {
    const box = el('admRvList');
    const info = el('admRvInfo');
    if (!box || !window.PickDropMedia) return;
    const list = await window.PickDropMedia.all();
    const st = await window.PickDropMedia.stats();
    if (info) {
      info.textContent = '드롭 미디어 ' + st.total + ' / ' + window.PickDropMedia.MAX +
        ' (영상 ' + st.videos + ' · 이미지 ' + st.images + ')' + (st.total ? '' : ' · 아직 등록된 미디어가 없어요');
    }
    const badge = el('admRvBadge');
    if (badge) { badge.textContent = String(st.total); badge.hidden = st.total === 0; }
    if (!list.length) {
      box.innerHTML = '<li class="adm-empty">등록된 미디어가 없어요. 인형뽑기 참여상 결과에는 안내 문구가 나와요.</li>';
      return;
    }
    box.innerHTML = list.map(function (v) {
      const url = window.PickDropMedia.urlOf(v);
      const kind = window.PickDropMedia.kindOf(v);
      const thumb = kind === 'image'
        ? '<img class="adm-rv-thumb" src="' + esc(url) + '" alt="" loading="lazy" />'
        : '<video class="adm-rv-thumb" src="' + esc(url) + '" controls playsinline preload="metadata"></video>';
      return '<li class="adm-rv-item" data-id="' + esc(v.id) + '">' +
        thumb +
        '<div class="adm-rv-body"><b>' + (kind === 'image' ? '🖼️ ' : '🎬 ') + esc(v.name) + '</b>' +
          '<span>' + (kind === 'image' ? '이미지' : '영상') + ' · ' + esc(window.PickDropMedia.fmtSize(v.size)) + ' · ' + esc(timeLabel(v.at)) + '</span></div>' +
        '<button class="adm-del-btn" type="button" data-rv-del="' + esc(v.id) + '" title="삭제" aria-label="이 미디어 삭제">🗑</button>' +
      '</li>';
    }).join('');
  }

  function bindRank0Pane() {
    if (el('admRvAdd')) el('admRvAdd').addEventListener('click', function () { if (el('admRvFile')) el('admRvFile').click(); });
    if (el('admRvFile')) el('admRvFile').addEventListener('change', async function (e) {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      if (!files.length || !window.PickDropMedia) return;
      if (el('admRvInfo')) el('admRvInfo').textContent = '미디어 올리는 중…';
      const res = await window.PickDropMedia.add(files);
      await renderRank0Pane();
      if (res.ok) toast('드롭 미디어 ' + res.added + '개를 등록했어요 🎬🖼️' + (res.skipped ? ' (' + res.skipped + '개 건너뜀)' : ''), 'good');
      else if (res.error === 'full') toast('드롭 미디어는 최대 10개까지 등록할 수 있어요', 'warn');
      else toast('등록하지 못했어요 (영상 MP4·WebM·MOV / 이미지 JPG·PNG·GIF·WEBP)', 'warn');
    });
    if (el('admRvList')) el('admRvList').addEventListener('click', async function (e) {
      const del = e.target.closest('[data-rv-del]');
      if (!del || !window.PickDropMedia) return;
      if (!confirmDo('이 드롭 미디어를 삭제할까요?')) return;
      await window.PickDropMedia.del(del.dataset.rvDel);
      await renderRank0Pane();
      toast('드롭 미디어를 삭제했어요', 'good');
    });
  }

  /* ── 🎟️ 기기별 토큰 지급 ──────────────────────────────── */
  let lastTokenCode = '';
  function renderTokenPane() {
    if (window.PickDeviceToken && el('admDeviceCode')) el('admDeviceCode').textContent = window.PickDeviceToken.deviceCode();
    if (el('admTkOut')) el('admTkOut').hidden = !lastTokenCode;
    if (el('admTkCode')) el('admTkCode').textContent = lastTokenCode || '';
  }

  function bindTokenPane() {
    if (el('admDeviceCopy')) el('admDeviceCopy').addEventListener('click', function () {
      if (window.PickDeviceToken) window.PickDeviceToken.copyText(window.PickDeviceToken.deviceCode(), '기기 ID를 복사했어요');
    });
    if (el('admTkMake')) el('admTkMake').addEventListener('click', function () {
      if (!window.PickDeviceToken) return;
      const device = el('admTkDevice') ? el('admTkDevice').value : '';
      const amount = el('admTkAmount') ? el('admTkAmount').value : '';
      const res = window.PickDeviceToken.makeCode(device, amount);
      if (!res.ok) {
        toast('기기 ID를 확인해 주세요 (예: P0320-AB12)', 'warn');
        if (el('admTkDevice')) el('admTkDevice').focus();
        return;
      }
      lastTokenCode = res.code;
      renderTokenPane();
      toast('충전 코드를 만들었어요 · ' + res.device + ' 전용', 'good');
    });
    if (el('admTkCopy')) el('admTkCopy').addEventListener('click', function () {
      if (window.PickDeviceToken) window.PickDeviceToken.copyText(lastTokenCode, '충전 코드를 복사했어요');
    });
    if (el('admTkSelfGo')) el('admTkSelfGo').addEventListener('click', async function () {
      const n = el('admTkSelf') ? parseInt(el('admTkSelf').value, 10) || 0 : 0;
      if (!n) { toast('충전할 토큰 수를 넣어 주세요', 'warn'); return; }
      let res = null;
      if (STORE().mode === 'supabase' && window.PickDeviceToken) {
        res = await STORE().adminGrantDevice(pw, window.PickDeviceToken.deviceCode(), n);
      } else {
        res = await STORE().adminGrant(pw, STORE().guestId(), n);
      }
      if (res && res.ok) {
        await STORE().refresh();
        if (window.PickDeviceToken) window.PickDeviceToken.paint();
        toast('내 기기에 토큰 ' + n + '개를 충전했어요 🎟️', 'good');
      } else {
        toast('충전하지 못했어요', 'warn');
      }
    });
  }

  /* ── 초기화 / 전역 이벤트 ─────────────────────────────── */
  function init() {
    if (booted) return;
    booted = true;
    el('adminForm').addEventListener('submit', doLogin);
    document.querySelectorAll('[data-close="admin"]').forEach((n) => n.addEventListener('click', close));
    document.querySelectorAll('.admin-tab').forEach((b) => {
      b.addEventListener('click', () => setTab(b.dataset.tab));
    });
    el('btnReset').addEventListener('click', resetStock);
    el('btnCopyCodes').addEventListener('click', copyCodes);
    el('btnMenuSave').addEventListener('click', saveMenuText);
    el('btnMenuReset').addEventListener('click', resetMenuText);
    bindGuestbookPane();
    bindPostsPane();
    bindBackupPane();
    bindCardsPane();
    bindReportsPane();
    bindPuzzlePane();
    bindRank0Pane();
    bindTokenPane();
    updateReportBadge();

    el('adminLink').addEventListener('click', (e) => { e.preventDefault(); open(); });
    el('logo').addEventListener('click', () => {
      logoClicks++;
      clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 1600);
      if (logoClicks >= 5) { logoClicks = 0; open(); }
    });
    if (location.hash === '#admin') open();
    window.addEventListener('hashchange', () => {
      if (location.hash === '#admin') open();
    });
  }

  /** 콘텐츠가 바뀐 뒤 (저장 · 되돌리기) 목록 다시 그리기 */
  function onContentChanged() {
    if (el('adminModal').hidden || !pw) return;
    if (tab === 'menu') renderMenuEditor();
    if (tab === 'posts') { renderSecTabs(); renderPostList(); }
  }

  function onCardChanged() {
    updateCardBadge();
    if (!el('adminModal').hidden && pw && tab === 'cards') renderCardsPane();
    if (!el('adminModal').hidden && pw && tab === 'reports') renderReportsPane();
  }

  return { init, open, close, setTab, onContentChanged, onCardChanged, updateReportBadge };
})();
