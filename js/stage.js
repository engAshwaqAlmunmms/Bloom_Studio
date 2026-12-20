// The arranging canvas: rendering, springs, touch gestures and selection.
import { TAU } from './paint.js';
import { LIB, sprite, isBack } from './flowers.js';
import { lean } from './lean.js';
import { drawBouquet, drawCast, drawScene, CARD, NIGHT } from './bouquet.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createStage({ getState, onChange, onSelect }) {
  const el = $('stage'), bg = $('bg'), cast = $('cast'), fg = $('fg'), ring = $('ring'), grip = $('grip');
  let W = 0, H = 0, dpr = 1, T = { s: 1, x: 0, y: 0 }, sel = null, frame = 0, tick = 0, sceneKey = '', gripAngle = 0.8;
  const springs = new Map(), petals = [], touches = new Map();
  let act = null;

  const spring = (id) => { if (!springs.has(id)) springs.set(id, { z: 1, vz: 0, a: 0, va: 0, lift: 0, up: 0 }); return springs.get(id); };
  const pose = (it) => { const p = springs.get(it.i); return p ? { x: it.x, y: it.y, z: p.z + p.lift * 0.04, a: p.a, lift: p.lift } : { x: it.x, y: it.y, z: 1, a: 0 }; };
  const toWorld = (e) => { const b = el.getBoundingClientRect(); return { x: (e.clientX - b.left - T.x) / T.s, y: (e.clientY - b.top - T.y) / T.s }; };
  const selected = () => sel === 'card' ? getState().card : getState().items.find((i) => i.i === sel);

  function resize() {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) return;
    W = b.width; H = b.height; dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    for (const c of [bg, cast, fg]) { c.width = W * dpr; c.height = H * dpr; }
    const s = Math.min(W / 960, H / 1215); T = { s, x: (W - 1000 * s) / 2, y: (H - 1215 * s) / 2 - 12 * s };
    sceneKey = ''; draw();
  }
  function paint() {
    const st = getState(), P = { s: T.s * dpr, x: T.x * dpr, y: T.y * dpr }, key = st.scene + st.stand;
    if (key !== sceneKey) { sceneKey = key; drawScene(bg.getContext('2d'), bg.width, bg.height, P, st); el.classList.toggle('night', isNight(st.scene)); }
    const g = fg.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fg.width, fg.height); g.setTransform(P.s, 0, 0, P.s, P.x, P.y); drawBouquet(g, st, pose);
    if (tick++ % 3 === 0 || !busy()) { const c = cast.getContext('2d'); c.clearRect(0, 0, cast.width, cast.height); drawCast(c, fg, P, st, cast.width, cast.height); }
    for (const p of petals) { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.f)); g.globalAlpha = Math.min(1, p.life * 2); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, 13, 8, 0, 0, TAU); g.fill(); g.restore(); }
    placeRing(); $('hint').classList.toggle('gone', st.items.length > 0 || act?.kind === 'new');
  }
  const busy = () => act || petals.length || [...springs.values()].some((p) => Math.abs(p.vz) + Math.abs(p.va) + Math.abs(p.z - 1) + Math.abs(p.a) + Math.abs(p.lift - p.up) > 0.002);
  let last = 0;
  function loop(now) {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
    for (const p of springs.values()) {
      p.vz += (-210 * (p.z - 1) - 15 * p.vz) * dt; p.z += p.vz * dt; p.va += (-120 * p.a - 8 * p.va) * dt; p.a += p.va * dt; p.lift += (p.up - p.lift) * Math.min(1, dt * 14);
    }
    for (let i = petals.length; i--;) { const p = petals[i]; p.vy += 330 * dt; p.vx *= 0.985; p.x += (p.vx + Math.sin(p.f) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.f += 5 * dt; p.life -= dt * 0.8; if (p.life <= 0) petals.splice(i, 1); }
    paint(); frame = busy() ? requestAnimationFrame(loop) : 0;
    if (!frame) { springs.clear(); }
  }
  function draw() { if (!frame && W) { last = performance.now(); frame = requestAnimationFrame(loop); } }

  // --- selection ring and handle
  function radius(o) { return (sel === 'card' ? Math.hypot(CARD.w, CARD.h) * 0.52 : LIB[o.k].size * o.z * 0.5) * T.s; }
  function placeRing() {
    const o = selected(); ring.hidden = !o; if (!o) return;
    const r = Math.max(26, radius(o)), x = o.x * T.s + T.x, y = o.y * T.s + T.y;
    ring.style.cssText = `left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px`;
    grip.hidden = sel === 'card'; grip.style.left = r + Math.cos(gripAngle) * r - 1.5 + 'px'; grip.style.top = r + Math.sin(gripAngle) * r - 1.5 + 'px';
  }
  function select(id) {
    sel = id; const o = selected(); if (!o) sel = null;
    if (o) { const r = radius(o), x = o.x * T.s + T.x, y = o.y * T.s + T.y; gripAngle = [0.8, 2.35, -0.8, -2.35].find((a) => { const gx = x + Math.cos(a) * r, gy = y + Math.sin(a) * r; return gx > 18 && gx < W - 18 && gy > 18 && gy < H - 78; }) ?? 0.8; }
    placeRing(); onSelect(sel, o); draw();
  }

  // --- touch
  function hit(p) {
    const st = getState(), k = st.card;
    if (k.on) { const c = Math.cos(-k.r), s = Math.sin(-k.r), x = p.x - k.x, y = p.y - k.y; if (Math.abs(x * c - y * s) < CARD.w / 2 && Math.abs(x * s + y * c) < CARD.h / 2) return 'card'; }
    for (const loose of [false, true]) for (let i = st.items.length; i--;) {
      const it = st.items[i], d = LIB[it.k].size * it.z, c = Math.cos(-it.r), s = Math.sin(-it.r), x = p.x - it.x, y = p.y - it.y;
      let u = (x * c - y * s) / d, v = (x * s + y * c) / d; if (it.flip) u = -u;
      if (Math.abs(u) > 0.5 || Math.abs(v) > 0.5) continue;
      if (!loose) { const m = sprite(it.k, it.c, it.f, it.s).mask; if (m[(((v + 0.5) * 48 | 0) * 48 + ((u + 0.5) * 48 | 0)) * 4 + 3] > 60) return it.i; }
      else if (Math.hypot(u * 1.6, v) < 0.42) return it.i;
    }
    return null;
  }
  const pair = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  /** Judge by position, since browsers may hand a nearby touch to the handle. */
  const onGrip = (e) => { if (ring.hidden || grip.hidden) return false; const g = grip.getBoundingClientRect(), r = ring.getBoundingClientRect(), to = (b) => Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2); return to(g) < 26 && to(g) < to(r); };
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#tools')) return;
    const p = toWorld(e); touches.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    if (onGrip(e)) { const o = selected(), b = el.getBoundingClientRect(), cx = o.x * T.s + T.x + b.left, cy = o.y * T.s + T.y + b.top; act = { kind: 'grip', cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx), d0: Math.hypot(e.clientX - cx, e.clientY - cy), r: o.r, z: o.z }; return draw(); }
    if (touches.size === 2 && selected()) { const q = pair(), o = selected(); act = { kind: 'pinch', q, r: o.r, z: o.z, x: o.x, y: o.y }; return draw(); }
    if (touches.size > 1) return;
    const id = hit(p); if (id !== sel) select(id);
    if (id) { const o = selected(); act = { kind: 'move', dx: o.x - p.x, dy: o.y - p.y, moved: false, sx: e.clientX, sy: e.clientY }; }
    draw();
  });
  el.addEventListener('pointermove', (e) => {
    if (!touches.has(e.pointerId) || !act) return; const p = toWorld(e); touches.set(e.pointerId, p); const o = selected(); if (!o) return;
    if (act.kind === 'move') {
      if (!act.moved && Math.hypot(e.clientX - act.sx, e.clientY - act.sy) < 4) return;
      act.moved = true; if (sel !== 'card') { const s = spring(sel); s.up = 1; if (!calm.matches) s.va += clamp((p.x + act.dx - o.x) * 0.006, -0.25, 0.25); }
      o.x = clamp(p.x + act.dx, 40, 960); o.y = clamp(p.y + act.dy, 40, 1180);
    } else if (act.kind === 'grip') {
      const a = Math.atan2(e.clientY - act.cy, e.clientX - act.cx), d = Math.hypot(e.clientX - act.cx, e.clientY - act.cy);
      o.r = act.r + a - act.a0; gripAngle = a; o.z = clamp(act.z * d / act.d0, 0.35, 1.9);
    } else if (act.kind === 'pinch' && touches.size > 1) {
      const q = pair(); o.r = act.r + q.a - act.q.a; o.x = clamp(act.x + q.x - act.q.x, 40, 960); o.y = clamp(act.y + q.y - act.q.y, 40, 1180); if (sel !== 'card') o.z = clamp(act.z * q.d / act.q.d, 0.35, 1.9);
    }
    draw();
  });
  const end = (e) => {
    if (!touches.delete(e.pointerId)) return; const was = act;
    if (was?.kind === 'pinch' && touches.size) { const o = selected(), p = [...touches.values()][0]; act = { kind: 'move', dx: o.x - p.x, dy: o.y - p.y, moved: true }; return; }
    act = null; springs.forEach((s) => { s.up = 0; });
    if (was?.kind === 'move' && was.moved && sel !== 'card') settle(selected(), 0.35);
    if (was) onChange(); draw();
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('keydown', (e) => {
    const o = selected(); if (!o) return; const k = e.key, n = e.shiftKey ? 30 : 8;
    if (k === 'ArrowLeft') o.x -= n; else if (k === 'ArrowRight') o.x += n; else if (k === 'ArrowUp') o.y -= n; else if (k === 'ArrowDown') o.y += n;
    else if (k === '[') o.r -= 0.1; else if (k === ']') o.r += 0.1; else if ((k === '+' || k === '=') && o.z) o.z = Math.min(1.9, o.z * 1.06); else if (k === '-' && o.z) o.z = Math.max(0.35, o.z / 1.06); else if (k === 'Escape') return select(null); else return;
    e.preventDefault(); onChange(); draw();
  });

  // --- a bloom landing: it springs open, its neighbours stir, a few petals fall
  function settle(it, force = 1) {
    if (!it || calm.matches) return draw();
    const p = spring(it.i); p.lift = 1; p.up = 0; if (force === 1) { p.z = 0.72; p.vz = 2.4; } else p.vz -= 1.1;
    p.va += (Math.random() - 0.5) * 1.6 * force;
    for (const o of getState().items) { if (o === it) continue; const d = Math.hypot(o.x - it.x, o.y - it.y); if (d < 320) { const q = spring(o.i); q.va += Math.sign(o.x - it.x || 1) * (1 - d / 320) * 1.25 * force; q.vz -= (1 - d / 320) * 0.45 * force; } }
    if (force === 1 && !LIB[it.k].green && !LIB[it.k].extra) { const c = LIB[it.k].colors[it.c].c; for (let i = 0; i < 5; i++) petals.push({ x: it.x + (Math.random() - 0.5) * 120, y: it.y + (Math.random() - 0.5) * 60, vx: (Math.random() - 0.5) * 260, vy: -120 - Math.random() * 120, r: Math.random() * 6, vr: (Math.random() - 0.5) * 6, f: Math.random() * 6, life: 1 + Math.random() * 0.5, c: c[1 + (i % 2)] }); }
    draw();
  }

  // --- flowers arriving from the tray
  let ghost = null;
  const arrive = {
    start(it) { act = { kind: 'new' }; ghost = document.createElement('canvas'); ghost.id = 'ghost'; const d = LIB[it.k].size * it.z * T.s; ghost.width = ghost.height = d * dpr; ghost.getContext('2d').drawImage(sprite(it.k, it.c, it.f, it.s).img, 0, 0, ghost.width, ghost.height); ghost.style.width = ghost.style.height = d + 'px'; ghost._d = d; document.body.append(ghost); select(null); },
    move(it, e) {
      const b = el.getBoundingClientRect(), y = e.clientY - (e.pointerType === 'touch' ? 44 : 0), p = toWorld({ clientX: e.clientX, clientY: y }), inside = y > b.top && e.clientY < b.bottom, list = getState().items, at = list.indexOf(it);
      it.x = clamp(p.x, 40, 960); it.y = clamp(p.y, 40, 1180); it.r = lean(it);
      if (inside && at < 0) list.push(it); if (!inside && at >= 0) list.splice(at, 1);
      if (inside) { const s = spring(it.i); s.lift = s.up = 1; }
      ghost.style.visibility = inside ? 'hidden' : ''; ghost.style.transform = `translate(${e.clientX - ghost._d / 2}px,${y - ghost._d / 2}px)`; draw();
    },
    end(it, keep) { ghost?.remove(); ghost = null; act = null; const l = getState().items, at = l.indexOf(it); if (at >= 0 && !keep) l.splice(at, 1); springs.forEach((s) => { s.up = 0; }); draw(); return keep && at >= 0; },
  };

  new ResizeObserver(resize).observe(el);
  /** Let every flower spring into its new place after a one-tap layout. */
  function bloomAll() { if (!calm.matches) getState().items.forEach((o, n) => { const p = spring(o.i); p.z = 0.5; p.vz = 1 + (n % 5) * 0.35; p.va = (Math.random() - 0.5) * 1.4; }); draw(); }
  return { bloomAll, draw, select, selected, settle, arrive, resize, get sel() { return sel; } };
}

/** Find a natural place for a tapped flower: the widest gap in the arrangement. */
export function findSpot(k, items) {
  const back = isBack(k), spots = [];
  if (back) for (let a = 0; a <= 1.02; a += 0.17) for (const s of [-1, 1]) spots.push([500 + Math.sin(a * s) * 345, 655 - Math.cos(a) * 415]);
  else for (let i = 0; i < 46; i++) { const d = Math.sqrt(i / 46), a = i * 2.4; spots.push([500 + Math.cos(a) * d * 285, 450 + Math.sin(a) * d * 195]); }
  const near = items.filter((o) => back === isBack(o.k));
  let best = spots[0], score = -1;
  for (const s of spots) { let m = 400; for (const o of near) m = Math.min(m, Math.hypot(o.x - s[0], (o.y - s[1]) * 1.1)); m -= Math.hypot(s[0] - 500, s[1] - 450) * 0.12; if (m > score) { score = m; best = s; } }
  return { x: best[0] + (Math.random() - 0.5) * 18, y: best[1] + (Math.random() - 0.5) * 18, back };
}
export const isNight = (scene) => NIGHT.includes(scene);
