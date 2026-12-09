/* ==========================================================================
   PICK! 0320 · 방명록 이미지 저장 (관리자 전용)
   --------------------------------------------------------------------------
   · 일반 방문자 화면에는 저장 버튼이 없고, 관리자(3311) 페이지의
     '💌 방명록' 탭에서만 방명록을 PNG 로 저장합니다.
   · 한 건씩(포스트잇 카드) 저장하거나, 전체를 보드 이미지로 저장해요.
   · JYP 로 출력해 보낼 때 바로 쓸 수 있게 이름·날짜·메시지를 담습니다.
   ========================================================================== */
window.PickGBImage = (function () {
  const W = 1080;
  const PINK = '#d63f7c';
  const el = (id) => document.getElementById(id);

  function fontCss(id) {
    const list = (window.PICK_CONFIG && window.PICK_CONFIG.FONTS) || [];
    const hit = list.filter(function (f) { return f.id === id; })[0];
    return (hit && hit.id !== 'default') ? hit.css : "'Noto Sans KR', sans-serif";
  }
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
  function wrap(ctx, text, maxW, maxLines) {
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
    if (maxLines && lines.length > maxLines) {
      const out = lines.slice(0, maxLines);
      out[maxLines - 1] = out[maxLines - 1].slice(0, -1) + '…';
      return out;
    }
    return lines;
  }
  function dateText(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') +
      ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function paper(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w * 0.35, h);
    g.addColorStop(0, '#fff8fb');
    g.addColorStop(0.55, '#fffdf9');
    g.addColorStop(1, '#ffeef6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 176, 205, .28)';
    for (let y = 30; y < h; y += 42) {
      for (let x = 30; x < w; x += 42) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.strokeStyle = '#ffcfe1';
    ctx.lineWidth = 7;
    ctx.setLineDash([20, 15]);
    roundRect(ctx, 30, 30, w - 60, h - 60, 42);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function head(ctx, sub) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PINK;
    ctx.font = '700 66px "GmarketSans","Noto Sans KR",sans-serif';
    ctx.fillText('PICK! 0320', W / 2, 130);
    ctx.fillStyle = '#8b6474';
    ctx.font = '600 30px "Noto Sans KR",sans-serif';
    ctx.fillText('현진에게 온 생일 축하 방명록', W / 2, 180);
    if (sub) {
      ctx.fillStyle = 'rgba(214, 63, 124, .68)';
      ctx.font = '500 22px "Noto Sans KR",sans-serif';
      ctx.fillText(sub, W / 2, 218);
    }
  }
  function foot(ctx, h) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(214, 63, 124, .55)';
    ctx.font = '600 20px "Noto Sans KR",sans-serif';
    ctx.fillText('관리자 저장용 · PICK! 0320 (현진 인형 뽑기방) · made by 현진이목소리감별사 IG @hyunjinvoice', W / 2, h - 46);
  }

  /** 방명록 한 건 → 1080×1350 카드 */
  function renderOne(entry) {
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = 1350;
    const ctx = cv.getContext('2d');
    paper(ctx, W, cv.height);
    head(ctx, dateText(entry.created_at));

    const boxX = 84, boxY = 270, boxW = W - 168, boxH = 780;
    ctx.save();
    ctx.shadowColor = 'rgba(150, 80, 110, .20)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, boxX, boxY, boxW, boxH, 30);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#ffd9e8';
    ctx.lineWidth = 3;
    roundRect(ctx, boxX, boxY, boxW, boxH, 30);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = PINK;
    ctx.font = '700 40px "Noto Sans KR",sans-serif';
    ctx.fillText('💌 ' + (entry.name || '익명의 스테이'), W / 2, boxY + 90);
    ctx.fillStyle = '#b98ea0';
    ctx.font = '500 22px "Noto Sans KR",sans-serif';
    ctx.fillText(dateText(entry.created_at), W / 2, boxY + 128);

    const fam = fontCss(entry.font);
    let size = 40;
    let lines = [];
    for (; size >= 24; size -= 2) {
      ctx.font = '600 ' + size + 'px ' + fam;
      lines = wrap(ctx, entry.message, boxW - 140, 8);
      if (lines.length * size * 1.5 <= boxH - 210) break;
    }
    ctx.fillStyle = '#4b3a43';
    ctx.font = '600 ' + size + 'px ' + fam;
    const lh = size * 1.5;
    let y = boxY + 200 + (boxH - 240 - lines.length * lh) / 2 + lh * 0.7;
    lines.forEach(function (line) {
      ctx.fillText(line, W / 2, y);
      y += lh;
    });

    ctx.fillStyle = '#ff7fae';
    ctx.font = '700 30px "Noto Sans KR",sans-serif';
    ctx.fillText('🩷', W / 2, boxY + boxH - 46);
    foot(ctx, cv.height);
    return cv;
  }

  /** 전체 방명록 → 한 페이지에 6건씩 보드 이미지 */
  function renderBoard(entries, perPage) {
    const n = perPage || 6;
    const list = entries || [];
    const pages = Math.max(1, Math.ceil(list.length / n));
    const out = [];
    for (let p = 0; p < pages; p++) {
      const slice = list.slice(p * n, p * n + n);
      const rowH = 180;
      const H = 300 + Math.max(1, slice.length) * rowH + 110;
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');
      paper(ctx, W, H);
      head(ctx, '전체 ' + list.length + '건 · ' + (p + 1) + ' / ' + pages + ' 페이지');

      slice.forEach(function (e, i) {
        const y = 262 + i * rowH;
        ctx.save();
        ctx.shadowColor = 'rgba(150, 80, 110, .14)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, 66, y, W - 132, rowH - 22, 22);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ffe0ec';
        ctx.lineWidth = 2;
        roundRect(ctx, 66, y, W - 132, rowH - 22, 22);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = PINK;
        ctx.font = '700 28px "Noto Sans KR",sans-serif';
        ctx.fillText('🩷 ' + String(e.name || '익명의 스테이').slice(0, 20), 96, y + 46);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#b98ea0';
        ctx.font = '500 20px "Noto Sans KR",sans-serif';
        ctx.fillText(dateText(e.created_at), W - 96, y + 46);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#4b3a43';
        ctx.font = '500 25px ' + fontCss(e.font);
        const lines = wrap(ctx, e.message, W - 230, 3);
        let ty = y + 88;
        lines.forEach(function (line) { ctx.fillText(line, 96, ty); ty += 38; });
      });
      foot(ctx, H);
      out.push(cv);
    }
    return out;
  }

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

  async function saveOne(entry, index) {
    const cv = renderOne(entry);
    const name = 'PICK0320-방명록-' + String(entry.name || 'guest').replace(/[\\/:*?"<>|]/g, '-').slice(0, 16) + '-' + ((index || 0) + 1) + '.png';
    return downloadCanvas(cv, name);
  }
  async function saveBoard(entries) {
    const cvs = renderBoard(entries);
    for (let i = 0; i < cvs.length; i++) {
      await downloadCanvas(cvs[i], 'PICK0320-방명록-보드-' + (i + 1) + 'of' + cvs.length + '.png');
      await new Promise(function (r) { setTimeout(r, 380); });
    }
    return cvs.length;
  }

  return { renderOne: renderOne, renderBoard: renderBoard, saveOne: saveOne, saveBoard: saveBoard };
})();
