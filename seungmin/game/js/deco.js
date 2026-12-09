/* ─────────────────────────────────────────────────────────────
   DECO · 스티커 · 글씨 · 저장
   ───────────────────────────────────────────────────────────── */
(function () {
  const D = {
    objects: [],
    selectedId: null,
    history: [],
    redoStack: [],
    drag: null,
    pointers: new Map()
  };

  function uid() { return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function theme() { return SM.themeOf(SM.state.theme); }
  function layout() { return SM.state.layout; }

  function snapshot() { return JSON.stringify(D.objects); }

  function commit() {
    D.history.push(snapshot());
    if (D.history.length > 40) D.history.shift();
    D.redoStack.length = 0;
    SM.decoChanged && SM.decoChanged();
  }

  function applySnapshot(str) {
    D.objects = JSON.parse(str);
    if (!D.objects.find(o => o.id === D.selectedId)) D.selectedId = null;
    SM.decoChanged && SM.decoChanged();
  }

  const Deco = {
    get objects() { return D.objects; },
    get selectedId() { return D.selectedId; },

    reset() {
      D.objects = [];
      D.selectedId = null;
      D.history = [];
      D.redoStack = [];
      D.drag = null;
    },

    commit,

    undo() {
      if (!D.history.length) return false;
      D.redoStack.push(snapshot());
      applySnapshot(D.history.pop());
      return true;
    },
    redo() {
      if (!D.redoStack.length) return false;
      D.history.push(snapshot());
      applySnapshot(D.redoStack.pop());
      return true;
    },

    addSticker(sid) {
      const L = layout();
      const st = SM.STICKERS.find(s => s.id === sid);
      const base = L.w * (sid.startsWith('puppy') ? 0.24 : 0.12);
      commit();
      const obj = {
        id: uid(), kind: 'sticker', sid,
        x: L.w * (0.5 + (Math.random() - 0.5) * 0.16),
        y: L.h * (0.46 + (Math.random() - 0.5) * 0.12),
        size: base, rot: (Math.random() - 0.5) * 0.5,
        color: st ? st.color : '#FF8FAE', alpha: 1
      };
      D.objects.push(obj);
      D.selectedId = obj.id;
      SM.audio.pop();
      SM.decoChanged && SM.decoChanged();
      return obj;
    },

    addText(text, opts) {
      if (!text || !text.trim()) return null;
      const L = layout();
      opts = opts || {};
      commit();
      const obj = {
        id: uid(), kind: 'text', text: text.trim(),
        x: L.w / 2, y: L.h * 0.52,
        size: opts.size || L.w * 0.055,
        rot: 0, color: opts.color || '#FFFFFF', font: opts.font || 'round'
      };
      D.objects.push(obj);
      D.selectedId = obj.id;
      SM.decoChanged && SM.decoChanged();
      return obj;
    },

    selected() { return D.objects.find(o => o.id === D.selectedId) || null; },

    select(id) { D.selectedId = id; SM.decoChanged && SM.decoChanged(); },

    updateSelected(patch) {
      const o = this.selected();
      if (!o) return;
      Object.assign(o, patch);
      SM.decoChanged && SM.decoChanged();
    },

    action(act) {
      const o = this.selected();
      if (!o) return;
      commit();
      switch (act) {
        case 'scaleUp': o.size = Math.min(o.size * 1.16, layout().w * 0.95); break;
        case 'scaleDown': o.size = Math.max(o.size / 1.16, layout().w * 0.03); break;
        case 'rotL': o.rot -= Math.PI / 18; break;
        case 'rotR': o.rot += Math.PI / 18; break;
        case 'front': {
          const i = D.objects.indexOf(o);
          D.objects.splice(i, 1); D.objects.push(o); break;
        }
        case 'back': {
          const i = D.objects.indexOf(o);
          D.objects.splice(i, 1); D.objects.unshift(o); break;
        }
        case 'dup': {
          const copy = Object.assign({}, o, { id: uid(), x: o.x + layout().w * 0.04, y: o.y + layout().w * 0.04 });
          D.objects.push(copy); D.selectedId = copy.id; break;
        }
        case 'del': {
          const i = D.objects.indexOf(o);
          D.objects.splice(i, 1); D.selectedId = null; break;
        }
        default: break;
      }
      SM.audio.tap();
      SM.decoChanged && SM.decoChanged();
    },

    /* ── 그리기 ── */
    draw(ctx, view) {
      const L = layout();
      const cuts = SM.state.cuts.map(c => c && c.canvas);
      SM.frame.drawFrame(ctx, L, theme(), cuts, {});
      D.objects.forEach(o => SM.frame.drawObject(ctx, o));

      if (SM.state.mode !== 'deco') return;

      // 선택 표시 (화면 좌표)
      const o = this.selected();
      if (!o) return;
      const dpr = SM.state.dpr;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = (o._w || o.size) / 2, h = (o._h || o.size) / 2;
      const cos = Math.cos(o.rot || 0), sin = Math.sin(o.rot || 0);
      const pts = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([lx, ly]) => {
        const wx = o.x + lx * cos - ly * sin;
        const wy = o.y + lx * sin + ly * cos;
        return { x: view.ox + wx * view.scale, y: view.oy + wy * view.scale };
      });
      ctx.strokeStyle = '#2FB58E';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);

      const drawHandle = (p, filled) => {
        ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = filled ? '#2FB58E' : '#fff';
        ctx.fill(); ctx.strokeStyle = '#2FB58E'; ctx.lineWidth = 2; ctx.stroke();
      };
      drawHandle(pts[2], true);
      const top = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const cx = (pts[0].x + pts[2].x) / 2, cy = (pts[0].y + pts[2].y) / 2;
      const dx = top.x - cx, dy = top.y - cy;
      const len = Math.max(1, Math.hypot(dx, dy));
      const rp = { x: top.x + dx / len * 30, y: top.y + dy / len * 30 };
      ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(rp.x, rp.y); ctx.strokeStyle = '#2FB58E'; ctx.stroke();
      drawHandle(rp, false);
      // 삭제 버튼
      const dp = { x: pts[1].x + 12, y: pts[1].y - 12 };
      ctx.beginPath(); ctx.arc(dp.x, dp.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#D9576F'; ctx.stroke();
      ctx.strokeStyle = '#D9576F'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(dp.x - 3.5, dp.y - 3.5); ctx.lineTo(dp.x + 3.5, dp.y + 3.5);
      ctx.moveTo(dp.x + 3.5, dp.y - 3.5); ctx.lineTo(dp.x - 3.5, dp.y + 3.5); ctx.stroke();
      ctx.restore();
      D._handles = { scale: pts[2], rotate: rp, del: dp, pts };
    },

    /* ── 포인터 ── */
    pointerDown(e) {
      const view = SM.state.view;
      if (!view) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      const world = { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
      D.pointers.set(e.pointerId, { px, py });

      if (D.pointers.size === 2) {
        const [a, b] = [...D.pointers.values()];
        const o = this.selected();
        if (o) {
          D.drag = {
            mode: 'pinch', obj: o,
            dist: Math.hypot(a.px - b.px, a.py - b.py) || 1,
            ang: Math.atan2(b.py - a.py, b.px - a.px),
            startSize: o.size, startRot: o.rot,
            snap: snapshot()
          };
        }
        return;
      }

      const h = D._handles;
      const near = (p) => p && Math.hypot(p.x - px, p.y - py) < 20;
      if (h && this.selected()) {
        if (near(h.del)) { this.action('del'); return; }
        if (near(h.rotate)) {
          const o = this.selected();
          D.drag = { mode: 'rotate', obj: o, snap: snapshot(), startRot: o.rot, startAng: Math.atan2(world.y - o.y, world.x - o.x) };
          return;
        }
        if (near(h.scale)) {
          const o = this.selected();
          const d0 = Math.hypot(world.x - o.x, world.y - o.y) || 1;
          D.drag = { mode: 'scale', obj: o, snap: snapshot(), startSize: o.size, d0 };
          return;
        }
      }

      // 오브젝트 히트 테스트 (위에 있는 것부터)
      let hit = null;
      for (let i = D.objects.length - 1; i >= 0; i--) {
        if (SM.frame.hitObject(D.objects[i], world.x, world.y)) { hit = D.objects[i]; break; }
      }
      if (hit) {
        D.selectedId = hit.id;
        D.drag = { mode: 'move', obj: hit, snap: snapshot(), dx: world.x - hit.x, dy: world.y - hit.y, moved: false };
        SM.audio.tap();
        SM.decoChanged && SM.decoChanged();
      } else {
        D.selectedId = null;
        D.drag = null;
        SM.decoChanged && SM.decoChanged();
      }
    },

    pointerMove(e) {
      if (!D.pointers.has(e.pointerId)) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      D.pointers.set(e.pointerId, { px, py });
      const view = SM.state.view;
      if (!view) return;
      const world = { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };

      if (!D.drag) return;
      const d = D.drag;
      if (d.mode === 'pinch' && D.pointers.size === 2) {
        const [a, b] = [...D.pointers.values()];
        const dist = Math.hypot(a.px - b.px, a.py - b.py) || 1;
        const ang = Math.atan2(b.py - a.py, b.px - a.px);
        d.obj.size = Math.max(24, Math.min(layout().w, d.startSize * (dist / d.dist)));
        d.obj.rot = d.startRot + (ang - d.ang);
        SM.decoChanged && SM.decoChanged();
        return;
      }
      if (d.mode === 'move') {
        d.obj.x = world.x - d.dx;
        d.obj.y = world.y - d.dy;
        d.moved = true;
        SM.decoChanged && SM.decoChanged();
      } else if (d.mode === 'rotate') {
        const ang = Math.atan2(world.y - d.obj.y, world.x - d.obj.x);
        d.obj.rot = d.startRot + (ang - d.startAng);
        SM.decoChanged && SM.decoChanged();
      } else if (d.mode === 'scale') {
        const dist = Math.hypot(world.x - d.obj.x, world.y - d.obj.y) || 1;
        d.obj.size = Math.max(24, Math.min(layout().w, d.startSize * (dist / d.d0)));
        SM.decoChanged && SM.decoChanged();
      }
    },

    pointerUp(e) {
      D.pointers.delete(e.pointerId);
      if (D.drag) {
        if (D.drag.mode !== 'pinch' && D.drag.snap) {
          D.history.push(D.drag.snap);
          if (D.history.length > 40) D.history.shift();
          D.redoStack.length = 0;
        }
        D.drag = null;
        SM.decoChanged && SM.decoChanged();
      }
    },

    async exportBlob(scale) {
      scale = scale || 2;
      const L = layout();
      const c = document.createElement('canvas');
      c.width = Math.round(L.w * scale);
      c.height = Math.round(L.h * scale);
      const ctx = c.getContext('2d');
      ctx.scale(scale, scale);
      const cuts = SM.state.cuts.map(x => x && x.canvas);
      SM.frame.drawFrame(ctx, L, theme(), cuts, {});
      D.objects.forEach(o => SM.frame.drawObject(ctx, o));
      return new Promise(res => c.toBlob(res, 'image/png'));
    }
  };

  window.SM.deco = Deco;
})();
