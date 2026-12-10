/* ==========================================================================
   리노의 고양이 카페 1025 · 고양이 말풍선 방명록 (축하 메시지) + 관리자용 PNG
   ========================================================================== */
window.LK = window.LK || {};

(function () {
  const S = LK.Store, U = LK.U, CFG = LK.CFG;
  const el = (id) => document.getElementById(id);
  const MEOW = '🐱';

  /* ── 화면 ───────────────────────────────────────────── */
  function render() {
    const list = S.Guest.all();
    el('gbCount').textContent = list.length;
    el('wallCount').textContent = list.length;
    const box = el('wallList');
    if (!list.length) {
      box.innerHTML = `<li class="wall-empty"><div>첫 번째 축하를 남겨 주세요! ${MEOW}</div></li>`;
      return;
    }
    box.innerHTML = list.map((g) => `
      <li>
        <div class="bubble">
          <b class="wb-name">${U.esc(g.name)}</b>
          <p class="wb-text">${U.esc(g.text)}</p>
          <span class="wb-meta">${U.timeAgo(g.createdAt)}
            <button type="button" class="wb-report" data-report="${g.id}" aria-label="신고">🚨</button>
          </span>
        </div>
      </li>`).join('');
    box.querySelectorAll('[data-report]').forEach((b) => b.addEventListener('click', () => {
      const g = list.find((x) => x.id === b.dataset.report);
      if (!g) return;
      if (!confirm(`이 글을 신고할까요?\n\n${g.name}: ${g.text.slice(0, 40)}…`)) return;
      S.Reports.add({ type: 'wall', targetId: g.id, label: g.name + ' · ' + g.text.slice(0, 30), reason: '방명록 신고' });
      LK.App.toast('신고를 접수했어요. 관리자가 확인할게요.');
    }));
    if (window.SKZGB) SKZGB.attach(box, { store: S.Guest, after: render, toast: LK.App.toast, maxLen: CFG.LIMITS.WALL, allow: () => !window.SKZDB || SKZDB.canEditGuest() });
  }

  function submit(e) {
    e.preventDefault();
    const name = el('gbName').value.trim();
    const text = el('gbMsg').value.trim();
    if (!name || !text) { LK.App.toast('닉네임과 메시지를 모두 적어 주세요.'); return; }
    const added = S.Guest.add(name.slice(0, CFG.LIMITS.NAME), text.slice(0, CFG.LIMITS.WALL));
    if (window.SKZGB && added && added.id) SKZGB.remember(added.id);
    el('gbMsg').value = '';
    el('msgLen').textContent = '0';
    render();
    LK.App.toast('축하 메시지를 남겼어요 💌');
    el('gbCount').classList.remove('pop');
    void el('gbCount').offsetWidth;
    el('gbCount').classList.add('pop');
  }

  /* ── PNG 만들기 (관리자 전용) ────────────────────────── */
  function wrap(c, text, maxW) {
    const out = [];
    String(text || '').split('\n').forEach((line) => {
      let cur = '';
      for (const ch of line) {
        if (c.measureText(cur + ch).width > maxW && cur) { out.push(cur); cur = ch; }
        else cur += ch;
      }
      out.push(cur);
    });
    return out;
  }

  function round(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

  async function makeCardPng(entry) {
    const W = 1080, H = 1350;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = '#FBF6FF'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#F0E3FC'; c.beginPath(); c.arc(920, 200, 190, 0, 7); c.fill();
    c.fillStyle = '#E6D3FA'; c.beginPath(); c.arc(150, 1160, 150, 0, 7); c.fill();
    c.fillStyle = '#FFFFFF'; round(c, 70, 90, W - 140, H - 180, 48); c.fill();
    c.strokeStyle = '#DCC5F4'; c.lineWidth = 3; c.setLineDash([4, 14]); c.lineCap = 'round';
    round(c, 96, 116, W - 192, H - 232, 36); c.stroke(); c.setLineDash([]);
    c.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(MEOW, 150, 240);
    c.fillStyle = '#7A4FA8'; c.font = '700 30px "NanumRound", sans-serif';
    c.fillText('LEE KNOW ONLINE BIRTHDAY CAFE · 1025', 232, 232);
    c.fillStyle = '#3F2C57'; c.font = '700 62px "NanumRound", sans-serif';
    const lines = wrap(c, entry.name, W - 260);
    c.fillText(lines[0], 150, 350);
    /* 말풍선 한 칸 (길이에 맞춰 높이 조절) */
    c.fillStyle = '#6E5A8A'; c.font = '40px "NanumRound", sans-serif';
    const body = wrap(c, entry.text, W - 340);
    const shown = body.slice(0, 12);
    const lineH = 60;
    const boxH = Math.max(340, shown.length * lineH + 150);
    const boxY = 400 + (700 - boxH) / 2;
    c.fillStyle = '#F6ECFF'; round(c, 130, boxY, W - 260, boxH, 34); c.fill();
    c.strokeStyle = '#E0CCF7'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#F6ECFF';
    c.beginPath(); c.moveTo(176, boxY + 2); c.lineTo(238, boxY + 2); c.lineTo(188, boxY - 30); c.closePath(); c.fill();
    c.fillStyle = '#4A3566'; c.font = '40px "NanumRound", sans-serif';
    let y = boxY + 100;
    shown.forEach((ln) => { c.fillText(ln, 180, y); y += lineH; });
    /* 아래 여백 장식 */
    c.textAlign = 'center';
    c.fillStyle = '#C8A2E8'; c.font = '30px "NanumRound", sans-serif';
    c.fillText('🐱  HAPPY LEE KNOW DAY  🐱', W / 2, 1000);
    c.fillStyle = '#DCC5F4';
    [[500,1036],[540,1044],[580,1036]].forEach(([hx, hy]) => {
      c.beginPath(); c.moveTo(hx, hy + 8);
      c.bezierCurveTo(hx - 14, hy - 4, hx - 8, hy - 14, hx, hy - 6);
      c.bezierCurveTo(hx + 8, hy - 14, hx + 14, hy - 4, hx, hy + 8);
      c.fill();
    });
    c.textAlign = 'left';
    c.strokeStyle = '#DCC5F4'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(150, 1130); c.lineTo(W - 150, 1130); c.stroke();
    c.fillStyle = '#7A4FA8'; c.font = '26px "NanumRound", sans-serif';
    c.fillText(U.dateLabel(entry.createdAt), 150, 1176);
    c.textAlign = 'right';
    c.fillText('리노의 고양이 카페 1025 · made by hyunjinvoice', W - 150, 1176);
    return cv;
  }

  async function makeBoardPng(entries) {
    const W = 1080, pad = 80, head = 220;
    const tmp = document.createElement('canvas').getContext('2d');
    tmp.font = '36px "NanumRound", sans-serif';
    const blocks = entries.map((e) => {
      const lines = wrap(tmp, e.text, W - pad * 2 - 120);
      return { e, lines, h: Math.max(150, 120 + lines.length * 48) };
    });
    const H = Math.max(900, head + blocks.reduce((a, b) => a + b.h + 26, 0) + 120);
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = '#FBF6FF'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3F2C57'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 62px "NanumRound", sans-serif';
    c.fillText('💌 리노 생일 축하해주기', W / 2, 96);
    c.fillStyle = '#7A4FA8'; c.font = '30px "NanumRound", sans-serif';
    c.fillText(`리노의 고양이 카페 1025 · 축하 메시지 ${entries.length}개`, W / 2, 156);
    let y = head;
    blocks.forEach((b, i) => {
      c.fillStyle = i % 2 ? '#F6ECFF' : '#FFFFFF';
      round(c, pad, y, W - pad * 2, b.h, 28); c.fill();
      c.strokeStyle = '#DCC5F4'; c.lineWidth = 2; c.stroke();
      c.textAlign = 'left';
      c.font = '48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      c.fillText(MEOW, pad + 28, y + 54);
      c.fillStyle = '#7A4FA8'; c.font = '700 30px "NanumRound", sans-serif';
      c.fillText(b.e.name, pad + 96, y + 52);
      c.fillStyle = '#3F2C57'; c.font = '34px "NanumRound", sans-serif';
      b.lines.slice(0, 14).forEach((ln, k) => c.fillText(ln, pad + 96, y + 108 + k * 46));
      y += b.h + 26;
    });
    c.textAlign = 'center'; c.fillStyle = '#7A4FA8'; c.font = '26px "NanumRound", sans-serif';
    c.fillText('made by hyunjinvoice · 팬이 만든 비공식 생일 이벤트', W / 2, H - 56);
    return cv;
  }

  async function saveCard(entry) {
    const cv = await makeCardPng(entry);
    const blob = await U.canvasToBlob(cv, 'image/png');
    U.download(URL.createObjectURL(blob), `lk1025-message-${(entry.name || 'guest').replace(/[^\w가-힣]/g, '')}.png`);
  }

  async function saveBoard() {
    const list = S.Guest.all();
    if (!list.length) { alert('저장할 방명록이 없어요.'); return; }
    const cv = await makeBoardPng(list.slice().reverse());
    const blob = await U.canvasToBlob(cv, 'image/png');
    U.download(URL.createObjectURL(blob), `lk1025-message-board-${list.length}.png`);
  }

  function init() {
    el('gbForm').addEventListener('submit', submit);
    el('gbMsg').addEventListener('input', (e) => { el('msgLen').textContent = e.target.value.length; });
    el('gbName').addEventListener('input', (e) => { el('nameLen').textContent = e.target.value.length; });
    render();
  }

  LK.Wall = { init, render, saveCard, saveBoard, makeCardPng, makeBoardPng };
})();
