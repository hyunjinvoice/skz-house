/* ==========================================================================
   SKZ HOUSE · 방명록 «내가 쓴 글» 수정·삭제 (로그인 없는 사이트용)
   --------------------------------------------------------------------------
   · 글을 쓰면 그 글 id를 localStorage('my_guestbook_ids_<방>')에 남겨 두고,
     그 id의 글에만 [수정] [삭제] 버튼을 붙입니다.
   · 7개 방(로컬 저장)과 현진 방(로컬 데모 모드)이 함께 씁니다.
     현진 방의 Supabase 모드는 자체 코드(hj/js/views.js)에서 같은 키를 씁니다.
   ========================================================================== */
(function () {
  'use strict';

  function roomId() {
    var m = location.pathname.match(/\/(hj|in|cb|han|felix|seungmin|bangchan|leeknow)\/?$/);
    return m ? m[1] : 'house';
  }

  var ROOM = roomId();
  var KEY = 'my_guestbook_ids_' + ROOM;
  var LIMIT = 400;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v.map(String) : [];
    } catch (e) { return []; }
  }

  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, LIMIT))); } catch (e) {}
  }

  function mine() { return read(); }
  function has(id) { return read().indexOf(String(id)) >= 0; }

  function remember(id) {
    if (!id) return;
    var list = read();
    var sid = String(id);
    if (list[0] !== sid) {
      list = list.filter(function (x) { return x !== sid; });
      list.unshift(sid);
      write(list);
    }
  }

  function forget(id) {
    var sid = String(id);
    write(read().filter(function (x) { return x !== sid; }));
  }

  /* ── 최소한의 스타일 (각 방 색과 상관없이 무난하게) ────────── */
  function injectStyle() {
    if (document.getElementById('skz-gb-style')) return;
    var st = document.createElement('style');
    st.id = 'skz-gb-style';
    st.textContent = [
      '.gb-own{display:inline-flex;gap:4px;margin-left:6px;vertical-align:middle}',
      '.gb-own button{appearance:none;cursor:pointer;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.9);',
        'color:#5a5168;font:600 11px/1 system-ui,-apple-system,sans-serif;padding:4px 8px;border-radius:999px}',
      '.gb-own button:hover{border-color:currentColor}',
      '.gb-own button[data-gb-del]{color:#c0392b}',
      '.gb-edit{display:block;width:100%;box-sizing:border-box;min-height:64px;margin:4px 0 6px;padding:8px 10px;',
        'border:1.5px solid #d8cfe8;border-radius:10px;background:#fff;color:#2b2438;',
        'font:inherit;font-size:13px;line-height:1.5;resize:vertical}',
      '.gb-edit-acts{display:flex;gap:6px;justify-content:flex-end;margin:-2px 0 4px}',
      '.gb-edit-acts button{appearance:none;cursor:pointer;border:0;border-radius:999px;padding:6px 12px;',
        'font:700 11.5px/1 system-ui,-apple-system,sans-serif}',
      '.gb-edit-acts .gb-save{background:#2a1640;color:#fff}',
      '.gb-edit-acts .gb-cancel{background:rgba(0,0,0,.07);color:#4a4458}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ── 렌더된 방명록에 수정/삭제 버튼 붙이기 ──────────────────
     opts: { store, after, toast, maxLen, allow }                  */
  function attach(box, opts) {
    if (!box || !opts || !opts.store) return;
    /* 공유 서버 모드에서 서버가 수정·삭제를 아직 허용하지 않으면 버튼을 붙이지 않는다 */
    if (opts.allow && !opts.allow()) return;
    injectStyle();
    var store = opts.store;
    var after = opts.after || function () {};
    var toast = opts.toast || function () {};

    Array.prototype.forEach.call(box.querySelectorAll('[data-report]'), function (rep) {
      var id = rep.getAttribute('data-report');
      if (!id || !has(id)) return;
      var card = rep.closest('.bubble') || rep.closest('li') || rep.parentElement;
      if (!card || card.querySelector('.gb-own')) return;

      var wrap = document.createElement('span');
      wrap.className = 'gb-own';
      var edit = document.createElement('button');
      edit.type = 'button';
      edit.setAttribute('data-gb-edit', id);
      edit.textContent = '수정';
      var del = document.createElement('button');
      del.type = 'button';
      del.setAttribute('data-gb-del', id);
      del.textContent = '삭제';
      wrap.appendChild(edit);
      wrap.appendChild(del);
      (rep.parentElement || card).insertBefore(wrap, rep);

      edit.addEventListener('click', function () { startEdit(card, id); });
      del.addEventListener('click', function () {
        if (!confirm('정말 삭제할까요?\n삭제한 글은 되돌릴 수 없어요.')) return;
        var res = store.del(id);
        /* 서버 저장(비동기)이면 서버 응답을 받고 나서 화면을 갱신한다 */
        if (res && typeof res.then === 'function') {
          res.then(function (r) {
            if (r && r.ok === false) return;      /* 실패 안내는 저장소가 띄웁니다 */
            forget(id); after(); toast('글을 삭제했어요.');
          });
          return;
        }
        forget(id);
        after();
        toast('글을 삭제했어요.');
      });
    });

    function startEdit(card, id) {
      if (card.querySelector('.gb-edit')) return;
      var textEl = card.querySelector('.wb-text') || card.querySelector('p');
      if (!textEl) return;
      var list = store.all();
      var item = null;
      for (var i = 0; i < list.length; i++) { if (String(list[i].id) === String(id)) { item = list[i]; break; } }
      if (!item) return;
      var before = textEl.textContent;
      var max = opts.maxLen || 200;

      var ta = document.createElement('textarea');
      ta.className = 'gb-edit';
      ta.maxLength = max;
      ta.value = item.text || before;
      var acts = document.createElement('div');
      acts.className = 'gb-edit-acts';
      var save = document.createElement('button');
      save.type = 'button'; save.className = 'gb-save'; save.textContent = '저장';
      var cancel = document.createElement('button');
      cancel.type = 'button'; cancel.className = 'gb-cancel'; cancel.textContent = '취소';
      acts.appendChild(save); acts.appendChild(cancel);

      textEl.style.display = 'none';
      textEl.parentNode.insertBefore(ta, textEl.nextSibling);
      ta.parentNode.insertBefore(acts, ta.nextSibling);
      ta.focus();
      try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}

      function close() {
        ta.remove(); acts.remove();
        textEl.style.display = '';
      }
      cancel.addEventListener('click', close);
      save.addEventListener('click', function () {
        var v = ta.value.trim();
        if (!v) { ta.focus(); toast('내용을 적어 주세요.'); return; }
        var res = null;
        if (store.update) res = store.update(id, v);
        else {
          var arr = store.all().map(function (g) {
            return String(g.id) === String(id) ? Object.assign({}, g, { text: v }) : g;
          });
          if (store.save) res = store.save(arr);
        }
        if (res && typeof res.then === 'function') {
          res.then(function (r) {
            if (r && r.ok === false) return;      /* 실패 안내는 저장소가 띄웁니다 */
            close(); after(); toast('글을 수정했어요.');
          });
          return;
        }
        close();
        after();
        toast('글을 수정했어요.');
      });
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') close();
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save.click();
      });
    }
  }

  window.SKZGB = {
    room: ROOM,
    key: KEY,
    mine: mine,
    has: has,
    remember: remember,
    forget: forget,
    attach: attach,
    injectStyle: injectStyle
  };
})();
