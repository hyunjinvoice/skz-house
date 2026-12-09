/* ==========================================================================
   빵집 정인 0208 · 템플릿 자랑존 (하트 · 크게 보기 · 저장 · 수정/삭제 · 신고)
   ========================================================================== */
window.IN = window.IN || {};

(function () {
  const S = IN.Store, U = IN.U, CFG = IN.CFG;
  const el = (id) => document.getElementById(id);

  /* ── 예시 카드 3장 (다꾸 스타일 · 1080×1920) ────────── */
  const SAMPLE_DEFS = [
    { id: 'sample-1', nick: '현진이목소리감별사', comment: '정인아 생일 축하해! 빵처럼 포근한 한 해 보내 🍞', likes: 14, img: 'assets/sample/zone-1.jpg' },
    { id: 'sample-2', nick: '현진이목소리감별사', comment: '사막여우 정인 0208 🦊 오늘 하루가 제일 반짝이길', likes: 9, img: 'assets/sample/zone-2.jpg' },
    { id: 'sample-3', nick: '현진이목소리감별사', comment: '내 영원한 아기빵, 태어나줘서 고마워 💌', likes: 6, img: 'assets/sample/zone-3.jpg' }
  ];
  let sampleCache = null;

  function samples() {
    if (!sampleCache) sampleCache = SAMPLE_DEFS.map((d) => Object.assign({}, d, { sample: true }));
    return sampleCache;
  }

  function allEntries() {
    const local = S.Zone.all().filter((z) => !z.hidden);
    return { samples: samples().filter((s) => !S.Zone.get(s.id)), local };
  }

  function cardHtml(e) {
    const liked = S.Likes.liked(e.id);
    const base = e.likes || 0;
    const count = base + S.Likes.count(e.id);
    return `<article class="zone-card" data-zone="${e.id}">
      <button class="zc-open" type="button" data-open="${e.id}" aria-label="${U.esc(e.nick)}님의 템플릿 크게 보기">
        <img alt="" data-img="${e.id}" />
      </button>
      <div class="zc-body">
        <b class="zc-nick">${U.esc(e.nick)}</b>
        <p class="zc-comment">${U.esc(e.comment || '')}</p>
        <div class="zc-foot">
          <button class="zc-like${liked ? ' is-on' : ''}" type="button" data-like="${e.id}">${liked ? '❤️' : '🤍'} <b>${count}</b></button>
          <button class="zc-big" type="button" data-open="${e.id}">크게 보기</button>
        </div>
      </div>
    </article>`;
  }

  let renderSeq = 0;
  async function render() {
    const my = ++renderSeq;
    const { samples: sm, local } = allEntries();
    const list = local.concat(sm);
    if (IN.Views && IN.Views.counters) IN.Views.counters();
    el('zoneCount').textContent = list.length;
    const grid = el('zoneGrid');
    if (!list.length) {
      grid.innerHTML = `<div class="empty">🏆<b>아직 자랑할 템플릿이 없어요</b><span>🎨 템플릿 만들기에서 첫 작품을 만들어 보세요!</span></div>`;
      return;
    }
    grid.innerHTML = list.map(cardHtml).join('');
    /* 이미지 비동기 채우기 */
    for (const e of list) {
      const img = grid.querySelector(`[data-img="${e.id}"]`);
      if (!img) continue;
      img.src = e.sample ? e.img : await S.Media.resolve(e.thumb || e.img);
    }
    if (my !== renderSeq) return;
    grid.querySelectorAll('[data-like]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.like;
      const on = S.Likes.toggle(id);
      const e = list.find((x) => x.id === id);
      const n = (e.likes || 0) + S.Likes.count(id);
      b.classList.toggle('is-on', on);
      b.innerHTML = `${on ? '❤️' : '🤍'} <b>${n}</b>`;
      if (on) IN.App.toast('하트를 눌렀어요 ❤️');
    }));
    grid.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => open(list.find((x) => x.id === b.dataset.open))));
  }

  /* ── 크게 보기 ───────────────────────────────────────── */
  let current = null;
  async function open(e) {
    if (!e) return;
    current = e;
    await paint(e);
    IN.App.openModal('zoneView');
  }

  async function paint(e) {
    if (!e) return;
    const src = e.sample ? e.img : await S.Media.resolve(e.img);
    el('zvImage').src = src;
    el('zvNick').textContent = e.nick;
    el('zvComment').textContent = e.comment || '';
    el('zvMeta').textContent = e.sample ? '자랑존 예시 작품' : U.dateLabel(e.createdAt);
    const liked = S.Likes.liked(e.id);
    el('zvLike').innerHTML = `${liked ? '❤️' : '🤍'} <b>${(e.likes || 0) + S.Likes.count(e.id)}</b>`;
    el('zvLike').classList.toggle('is-on', liked);
    el('zvDownload').onclick = async () => {
      const url = e.sample ? e.img : await S.Media.resolve(e.img);
      const a = document.createElement('a');
      a.href = url;
      a.download = `in0208-template-${e.nick}.png`;
      document.body.appendChild(a); a.click(); a.remove();
    };
    el('zvEdit').hidden = !!e.sample;
    el('zvDelete').hidden = !!e.sample;
    el('zvReport').hidden = false;
  }
  function close() { IN.App.closeModal('zoneView'); }

  async function editCurrent() {
    const e = current;
    if (!e) return;
    const pw = prompt('수정하려면 등록할 때 정한 4자리 비밀번호를 입력해 주세요.');
    if (!pw) return;
    if (U.hash(pw) !== e.pw) { alert('비밀번호가 맞지 않아요.'); return; }
    const next = prompt('한 줄 코멘트를 고쳐 주세요. (60자까지)', e.comment || '');
    if (next == null) return;
    S.Zone.update(e.id, { comment: next.slice(0, CFG.LIMITS.ZONE_COMMENT) });
    close(); render();
    IN.App.toast('코멘트를 고쳤어요');
  }

  async function deleteCurrent() {
    const e = current;
    if (!e) return;
    const pw = prompt('삭제하려면 등록할 때 정한 4자리 비밀번호를 입력해 주세요.');
    if (!pw) return;
    if (U.hash(pw) !== e.pw) { alert('비밀번호가 맞지 않아요.'); return; }
    if (!confirm('이 템플릿을 자랑존에서 삭제할까요?')) return;
    S.Zone.del(e.id);
    if (e.img && e.img.startsWith('idb://')) S.Media.del(e.img.slice(6));
    if (e.thumb && e.thumb.startsWith('idb://')) S.Media.del(e.thumb.slice(6));
    close(); render();
    IN.App.toast('템플릿을 삭제했어요');
  }

  function reportCurrent() {
    const e = current;
    if (!e) return;
    if (!confirm('이 템플릿을 신고할까요? 관리자가 확인할게요.')) return;
    S.Reports.add({ type: 'zone', targetId: e.id, label: e.nick + ' · ' + (e.comment || '').slice(0, 30), reason: '자랑존 신고' });
    IN.App.toast('신고를 접수했어요.');
  }

  function bind() {
    /* 뒤로가기·앞으로가기로 이 모달 칸에 돌아오면 내용을 다시 그린다 */
    if (IN.App && IN.App.registerModal) IN.App.registerModal('zoneView', () => { if (current) paint(current); });
    el('zoneView').querySelectorAll('[data-close="zone"]').forEach((b) => b.addEventListener('click', close));
    el('zvEdit').addEventListener('click', editCurrent);
    el('zvDelete').addEventListener('click', deleteCurrent);
    el('zvReport').addEventListener('click', reportCurrent);
    el('zvLike').addEventListener('click', () => {
      if (!current) return;
      const on = S.Likes.toggle(current.id);
      el('zvLike').innerHTML = `${on ? '❤️' : '🤍'} <b>${(current.likes || 0) + S.Likes.count(current.id)}</b>`;
      el('zvLike').classList.toggle('is-on', on);
      render();
    });
    el('zoneMake').addEventListener('click', () => IN.App.go('make'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el('zoneView').hidden) close(); });
  }

  IN.Zone = { init: bind, render, open, samples };
})();
