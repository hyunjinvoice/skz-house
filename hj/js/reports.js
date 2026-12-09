/* ==========================================================================
   PICK! 0320 · 신고 접수 (방명록 · 생일 축하카드 공용)
   --------------------------------------------------------------------------
   · 방문자가 🚨 신고를 누르면 이유를 골라 접수합니다.
   · 신고는 관리자(3311) 페이지의 '🚨 신고 관리' 탭에 모입니다.
   · 지금은 브라우저(localStorage)에 쌓이고, 정식 오픈 때 Supabase 연결하면
     같은 신고 표를 서버에 쌓도록 바꿀 수 있게 한 곳에 모아 두었어요.
   ========================================================================== */
window.PickReports = (function () {
  const KEY = 'pick0320.reports.v1';
  const DEV = 'pick0320.device.v1';
  let target = null;

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'rep-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }
  function deviceId() {
    let id = '';
    try { id = localStorage.getItem(DEV) || ''; } catch (e) {}
    if (!id) {
      id = uuid();
      try { localStorage.setItem(DEV, id); } catch (e) {}
    }
    return id;
  }
  function toast(msg, kind) {
    if (window.PickApp) window.PickApp.toast(msg, kind);
  }
  const el = (id) => document.getElementById(id);

  function open(info) {
    target = info || null;
    if (!target || !target.id) return;
    const box = el('reportModal');
    if (!box) return;
    el('rpTarget').textContent = (target.type === 'card' ? '🎴 축하카드 · ' : '💌 방명록 · ') + (target.name || '익명의 스테이');
    const first = box.querySelector('input[name="rpReason"]');
    if (first) first.checked = true;
    const note = el('rpNote');
    if (note) note.value = '';
    box.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function close() {
    const box = el('reportModal');
    if (!box) return;
    box.hidden = true;
    if (el('resultModal').hidden && el('adminModal').hidden) document.body.style.overflow = '';
  }

  function add(type, id, name, reason, note) {
    const list = read();
    const dev = deviceId();
    const dup = list.some(function (r) {
      return r.type === type && String(r.targetId) === String(id) && r.device === dev && r.status === 'open';
    });
    if (dup) return { ok: false, error: 'dup' };
    const rec = {
      id: uuid(),
      type: type,
      targetId: String(id),
      targetName: String(name || '익명의 스테이'),
      reason: String(reason || '기타'),
      note: String(note || '').slice(0, 120),
      device: dev,
      status: 'open',
      created_at: new Date().toISOString()
    };
    list.unshift(rec);
    write(list.slice(0, 400));
    return { ok: true, report: rec };
  }

  function all() { return read(); }
  function openList() { return read().filter(function (r) { return r.status === 'open'; }); }
  function doneList() { return read().filter(function (r) { return r.status !== 'open'; }); }

  function setStatus(id, status) {
    const list = read();
    let hit = null;
    list.forEach(function (r) {
      if (String(r.id) === String(id)) { if (status === 'deleted') r.deleted = true; r.status = status; r.resolved_at = new Date().toISOString(); hit = r; }
    });
    write(list);
    return hit;
  }
  /** 신고된 글이 지워졌을 때(관리자 삭제 등) 연결된 신고도 함께 닫아요. */
  function closeByTarget(type, targetId) {
    const list = read();
    list.forEach(function (r) {
      if (r.type === type && String(r.targetId) === String(targetId) && r.status === 'open') {
        r.status = 'deleted'; r.deleted = true; r.resolved_at = new Date().toISOString();
      }
    });
    write(list);
  }
  function countOpen() { return openList().length; }

  function init() {
    const form = el('reportForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!target) return;
        const picked = form.querySelector('input[name="rpReason"]:checked');
        const res = add(target.type, target.id, target.name, picked ? picked.value : '기타', el('rpNote') ? el('rpNote').value : '');
        if (res.ok) {
          toast('신고가 접수됐어요. 관리자가 확인할게요 🚨', 'good');
          close();
        } else if (res.error === 'dup') {
          toast('이미 신고한 게시물이에요', 'warn');
        } else {
          toast('신고를 접수하지 못했어요', 'warn');
        }
        target = null;
      });
    }
    document.querySelectorAll('[data-close="report"]').forEach(function (n) {
      n.addEventListener('click', close);
    });
    document.addEventListener('keydown', function (e) {
      const box = el('reportModal');
      if (e.key === 'Escape' && box && !box.hidden) close();
    });
  }

  return {
    init: init,
    open: open,
    close: close,
    add: add,
    all: all,
    openList: openList,
    doneList: doneList,
    setStatus: setStatus,
    closeByTarget: closeByTarget,
    countOpen: countOpen,
    deviceId: deviceId
  };
})();
