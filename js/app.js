// Bloom Studio: screens, tray, history, photography and gallery.
import { css, canvas, rng, petal, light } from './paint.js';
import { FLOWERS, GREENS, EXTRAS, LIB, sprite, isBack } from './flowers.js';
import { SHAPES, arrange } from './shapes.js';
import { lean } from './lean.js';
import { WRAPS, SILHOUETTES, RIBBONS, SATINS, CHARMS, SCENES, STANDS, CARDS, blank, renderPhoto, thumb, drawCard } from './bouquet.js';
import { HOUSE } from './house.js';
import { createStage, findSpot, isNight } from './stage.js';
import { draft, gallery } from './store.js';
import { phone } from './phone.js';
import { note, soundOn, toggleSound } from './sound.js';

const $ = (id) => document.getElementById(id);
const copy = (o) => JSON.parse(JSON.stringify(o));
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d.split('|').map((p) => `<path d="${p}"/>`).join('')}</svg>`;
const ICON = {
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', undo: 'M8 5L4 9l4 4|M4 9h10a5.5 5.5 0 0 1 0 11h-3', redo: 'M16 5l4 4-4 4|M20 9H10a5.5 5.5 0 0 0 0 11h3',
  reset: 'M5 7h14|M10 7V4.5h4V7|M7 7l1 12.5h8L17 7|M10.5 11v5|M13.5 11v5', on: 'M4 10v4h3l5 4V6L7 10z|M15.5 9a4 4 0 0 1 0 6|M18 6.5a8 8 0 0 1 0 11', off: 'M4 10v4h3l5 4V6L7 10z|M16 9.5l5 5|M21 9.5l-5 5',
  down: 'M4 8l8-4 8 4-8 4z|M12 14v6|M9 17.5l3 3 3-3', up: 'M4 16l8-4 8 4-8 4z|M12 10V4|M9 6.5l3-3 3 3', flip: 'M12 4v16|M9 7L4 17h5z|M15 7l5 10h-5z', copy: 'M9 9h10v10H9z|M15 9V5H5v10h4', bin: 'M5 7h14|M10 7V4.5h4V7|M7 7l1 12.5h8L17 7',
  turn: 'M19 12a7 7 0 1 1-2.2-5.1|M19 4v4h-4',
};
for (const [id, i] of Object.entries({ prev: 'back', next: 'next', back: 'back', photoBack: 'back', galleryBack: 'back', undo: 'undo', redo: 'redo', reset: 'reset', grip: 'turn' })) $(id).innerHTML = svg(ICON[i]);

// ---- state and history -----------------------------------------------------
let uid = 1, state = blank(), saved = JSON.stringify(state), past = [], future = [], screen = 'home', viewing = null;
const fresh = (s) => { const o = { ...blank(), ...copy(s) }; o.items = o.items.filter((i) => LIB[i.k]); o.items.forEach((i) => { i.i = 'f' + uid++; }); return o; };
function commit() {
  const now = JSON.stringify(state); if (now === saved) return buttons();
  past.push(saved); if (past.length > 120) past.shift(); future = []; saved = now; draft.set(state); buttons();
}
function travel(from, to) { if (!from.length) return; to.push(saved); saved = from.pop(); state = JSON.parse(saved); draft.set(state); stage.select(null); syncTray(); stage.draw(); buttons(); }
function load(s) { state = fresh(s); saved = JSON.stringify(state); past = []; future = []; draft.set(state); stage.select(null); buttons(); }
function buttons() { $('undo').disabled = !past.length; $('redo').disabled = !future.length; $('reset').disabled = $('finish').disabled = !state.items.length; }

const stage = createStage({ getState: () => state, onChange: commit, onSelect });

function show(name) { screen = document.body.dataset.screen = name; for (const s of ['home', 'studio', 'photo', 'gallery']) $(s).hidden = s !== name; if (name === 'studio') { syncTray(); stage.resize(); } if (name === 'home') { $('resume').hidden = !draft.get()?.items?.length; hero(0); } if (name === 'gallery') fillGallery(); }
let toastTimer; function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200); }
function ask(title, text, yes) { return new Promise((ok) => { $('askTitle').textContent = title; $('askText').textContent = text; $('askYes').textContent = yes; const d = $('ask'); d.returnValue = ''; d.onclose = () => ok(d.returnValue === 'yes'); d.showModal(); }); }

// ---- home ------------------------------------------------------------------
let shown = 0, heroKey = '';
function hero(step) {
  shown = (shown + step + HOUSE.length) % HOUSE.length;
  const h = HOUSE[shown], box = $('hero'), W = innerWidth, H = innerHeight, key = `${shown}/${W}/${H}`; if (key === heroKey || !W) return; heroKey = key;
  const q = Math.min(devicePixelRatio || 1, 2), head = Math.min(150, H * 0.17), foot = 150, s = Math.min(W / 1000 * 1.06, (H - head - foot) / 1150);
  const fit = s / Math.min(W / 1000, H / 1250), cy = (head - 30 * s * 2) / Math.max(1, H - 1250 * s), c = renderPhoto(W * q, H * q, h, { fit, cy: Math.max(0, cy) });
  const old = [...box.children]; c.classList.add('out'); box.append(c); c.getBoundingClientRect(); c.classList.remove('out'); setTimeout(() => old.forEach((o) => o.remove()), old.length ? 950 : 0);
  $('heroName').textContent = h.name; $('home').classList.toggle('night', isNight(h.scene));
}
$('prev').onclick = () => hero(-1); $('next').onclick = () => hero(1);
let sx = null; $('hero').addEventListener('pointerdown', (e) => { sx = e.clientX; }); addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) hero(e.clientX < sx ? 1 : -1); sx = null; });
const keepDraft = async () => !draft.get()?.items?.length || !past.length || ask('Start something new?', 'The bouquet on your table hasn’t been saved to the gallery.', 'Start new');
$('new').onclick = async () => { if (!(await keepDraft())) return; load(blank()); tab = 'flowers'; show('studio'); };
$('remix').onclick = async () => { if (!(await keepDraft())) return; load({ ...HOUSE[shown], name: '' }); show('studio'); };
$('resume').onclick = () => { if (!state.items.length) load(draft.get()); show('studio'); };
$('toGallery').onclick = () => show('gallery');
const speaker = () => { $('sound').innerHTML = svg(soundOn() ? ICON.on : ICON.off); $('sound').setAttribute('aria-pressed', soundOn()); };
$('sound').onclick = () => { toggleSound(); speaker(); }; speaker();
addEventListener('resize', () => { if (screen === 'home') hero(0); });

// ---- tray ------------------------------------------------------------------
const TABS = { flowers: 'Flowers', greens: 'Greens', extras: 'Extras', shape: 'Shape', wrap: 'Wrap', ribbon: 'Ribbon', scene: 'Scene', card: 'Card' };
let tab = 'flowers'; const chosen = { flowers: 'rose', greens: 'eucalyptus', extras: 'butterfly' }, look = Object.fromEntries(Object.keys(LIB).map((k) => [k, { c: { rose: 1, hydrangea: 1, orchid: 2 }[k] || 0, f: 0 }]));
const LISTS = { flowers: FLOWERS, greens: GREENS, extras: EXTRAS };
for (const [id, name] of Object.entries(TABS)) { const b = make('button', '', name); b.setAttribute('role', 'tab'); b.dataset.tab = id; b.onclick = () => { tab = id; $('cards').scrollLeft = 0; if (!LISTS[id] && stage.sel) stage.select(null); syncTray(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }; $('tabs').append(b); }

const work = []; let working = false;                 // paint thumbnails a few at a time so the tray never stutters
function later(fn) { work.push(fn); if (!working) { working = true; requestAnimationFrame(function go() { const t = performance.now(); while (work.length && performance.now() - t < 10) work.shift()(); if (work.length) requestAnimationFrame(go); else working = false; }); } }
const pics = new Map();
function pic(key, fn) { const c = make('canvas'); c.width = c.height = 180; const put = () => { if (!pics.has(key)) pics.set(key, fn()); c.width = 180; c.height = 172; c.getContext('2d').drawImage(pics.get(key), 0, 4, 180, 180, 4, 0, 172, 172); }; pics.has(key) ? put() : later(put); return c; }
function flowerPic(k) { const { c, f } = look[k]; return pic(`${k}${c}${f}`, () => { const a = canvas(180), g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(sprite(k, c, f, 1).img, 6, 6, 168, 168); return a; }); }

function tile(name, pict, on, click, cls = '') { const b = make('button', `card ${cls}${on ? ' on' : ''}`); b.append(pict, name); if (click) b.onclick = click; b.setAttribute('aria-pressed', on); return b; }
function dots(list, cur, paint, set) { return list.map((o, i) => { const b = make('button', 'dot' + (i === cur ? ' on' : '')), d = make('i'); d.style.background = paint(o); b.append(d); b.setAttribute('aria-label', o.name); b.setAttribute('aria-pressed', i === cur); b.onclick = () => { set(i); toast(o.name); }; return b; }); }
function segment(list, cur, set) { const s = make('div', 'seg'); list.forEach((n, i) => { const b = make('button', i === cur ? 'on' : '', n); b.setAttribute('aria-pressed', i === cur); b.onclick = () => set(i); s.append(b); }); return s; }
const change = (fn) => { fn(); commit(); syncTray(); stage.draw(); };

let trayKey = '';
function syncTray() {
  for (const b of $('tabs').children) b.setAttribute('aria-selected', b.dataset.tab === tab);
  const cards = [], opts = [], st = state;
  if (LISTS[tab]) {
    const list = LISTS[tab], cur = chosen[tab], L = LIB[cur], lk = look[cur], sel = stage.selected(), live = sel && sel.k === cur ? sel : null;
    for (const f of list) { const b = tile(f.name, flowerPic(f.id), f.id === cur); grab(b, f.id); cards.push(b); }
    if (tab === 'flowers') { const i = make('i', '', String(FLOWERS.length)); cards.unshift(tile('See all', i, false, openBook)); }
    const set = (p) => (i) => { look[cur][p] = i; if (live) { live[p] = i; stage.settle(live, 0.4); note(); } change(() => {}); };
    opts.push(...dots(L.colors, lk.c, (o) => `radial-gradient(circle at 35% 30%,${css(o.c[2])},${css(o.c[1])} 55%,${css(o.c[0])})`, set('c')));
    if (L.forms.length > 1) opts.push(segment(L.forms, lk.f, set('f')));
  } else if (tab === 'shape') {
    for (const s of SHAPES) cards.push(tile(s.name, pic(`z${s.id}`, () => thumb('shape', arrange(s.id, [], () => 0), 180)), false, () => { stage.select(null); state.items = arrange(s.id, state.items, () => 'f' + uid++, st.wrap.m); commit(); stage.bloomAll(); note('finish'); }));
    opts.push(make('span', 'tip', 'Tap a shape. Your flowers fill it.'));
  } else if (tab === 'wrap') {
    for (const w of WRAPS) { const on = st.wrap.m === w.id, ci = on ? st.wrap.c : 0, sh = w.vessel ? 'cone' : st.wrap.sh || 'cone'; cards.push(tile(w.name, pic(`w${w.id}${ci}${sh}`, () => thumb('wrap', w.id, 180, ci, sh)), on, () => change(() => { if (!on) st.wrap = { m: w.id, c: 0, sh: st.wrap.sh || 'cone' }; note(); }))); }
    const L = WRAPS.find((w) => w.id === st.wrap.m); if (!L.vessel && L.id !== 'none') opts.push(segment(SILHOUETTES.map((s) => s.name), Math.max(0, SILHOUETTES.findIndex((s) => s.id === st.wrap.sh)), (i) => change(() => { st.wrap.sh = SILHOUETTES[i].id; note(); }))); if (L.colors.length > 1) opts.push(...dots(L.colors, st.wrap.c, (o) => `linear-gradient(135deg,${o.v[0]} 50%,${o.v[1] || css(light(o.v[0], 0.3))} 50%)`, (i) => change(() => { st.wrap.c = i; }))); else opts.push(make('span', 'tip', 'Bare stems, bound with ribbon'));
  } else if (tab === 'ribbon') {
    for (const r of RIBBONS) cards.push(tile(r.name, r.id === 'off' ? make('i', '', '—') : pic(`r${r.id}${st.ribbon.c}`, () => thumb('ribbon', r.id, 180, st.ribbon.c)), st.ribbon.st === r.id, () => change(() => { st.ribbon.st = r.id; note(); })));
    for (const h of CHARMS.slice(1)) cards.push(tile(h.name, pic(`h${h.id}${st.ribbon.c}`, () => thumb('charm', h.id, 180, st.ribbon.c)), st.charm === h.id, () => change(() => { st.charm = st.charm === h.id ? 'none' : h.id; note(); })));
    opts.push(...dots(SATINS, st.ribbon.c, (o) => `linear-gradient(120deg,${css(o.v[0])} 20%,${css(light(o.v[0], 0.45))} 45%,${css(o.v[0])} 70%)`, (i) => change(() => { st.ribbon.c = i; })));
  } else if (tab === 'scene') {
    for (const s of SCENES) cards.push(tile(s.name, pic(`s${s.id}`, () => thumb('scene', s.id, 180)), st.scene === s.id, () => change(() => { st.scene = s.id; }), 'scene'));
    opts.push(segment(STANDS.map((s) => s.name), STANDS.findIndex((s) => s.id === st.stand), (i) => change(() => { st.stand = STANDS[i].id; })));
  } else {
    cards.push(tile('No card', make('i', '', '—'), !st.card.on, () => change(() => { st.card.on = false; if (stage.sel === 'card') stage.select(null); })));
    for (const k of CARDS) cards.push(tile(k.name, pic(`k${k.id}`, () => thumb('card', k.id, 180)), st.card.on && st.card.st === k.id, () => { change(() => { st.card.on = true; st.card.st = k.id; note(); }); if (!st.card.msg) writeCard(); }));
    const b = make('button', 'soft', st.card.msg ? 'Edit your message' : 'Write a message'); b.onclick = writeCard; opts.push(b);
  }
  if (dragging) return $('opts').replaceChildren(...opts);
  const keep = trayKey === tab ? $('cards').scrollLeft : 0; trayKey = tab;
  $('cards').replaceChildren(...cards); $('opts').replaceChildren(...opts); $('cards').scrollLeft = keep;
  const on = $('cards').querySelector('.on'); if (on) { const a = on.offsetLeft - $('cards').offsetLeft, box = $('cards'); if (a < box.scrollLeft || a + 90 > box.scrollLeft + box.clientWidth) box.scrollLeft = a - 40; }
}

// Tap a flower to let the studio place it, or pull it up onto the canvas.
const newItem = (k) => ({ i: 'f' + uid++, k, ...look[k], s: Math.random() * 3 | 0, x: 500, y: 450, r: 0, z: 1, flip: false });
function pickKind(k) { chosen[tab] = k; for (const c of $('cards').children) c.classList.toggle('on', c.dataset.k === k); syncTray(); }
let dragging = false;                                  // the tray must not redraw under a finger
function grab(b, k) {
  b.dataset.k = k; let from = null, it = null;
  b.onclick = (e) => { if (b._dragged) { b._dragged = false; return; } const n = newItem(k), p = findSpot(k, state.items); n.x = p.x; n.y = p.y; n.r = lean(n); chosen[tab] = k; if (p.back) state.items.splice(state.items.filter((o) => isBack(o.k)).length, 0, n); else state.items.push(n); placed(n); e.preventDefault(); };
  b.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, id: e.pointerId }; b._dragged = false; });
  b.addEventListener('pointermove', (e) => {
    if (!from || e.pointerId !== from.id) return; const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (!it) { if (e.pointerType === 'touch' ? dy > -9 || -dy < Math.abs(dx) * 0.8 : Math.hypot(dx, dy) < 7) return; it = newItem(k); dragging = true; pickKind(k); b.setPointerCapture(e.pointerId); stage.arrive.start(it); }
    stage.arrive.move(it, e);
  });
  const end = (e) => { dragging = false; if (it) { b._dragged = true; setTimeout(() => { b._dragged = false; }, 60); const ok = stage.arrive.end(it, e.type === 'pointerup'); const n = it; it = null; if (ok) placed(n); else syncTray(); } from = null; };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
}
function placed(n) { note(); stage.select(n.i); stage.settle(n); commit(); }

// ---- the flower book: every bloom on one page ------------------------------
function openBook() {
  const d = $('book'); $('bookGrid').replaceChildren(...FLOWERS.map((f) => tile(f.name, flowerPic(f.id), f.id === chosen.flowers, () => { d.close(); tab = 'flowers'; $('cards').querySelector(`[data-k=${f.id}]`)?.click(); })));
  d.showModal(); d.scrollTop = 0;
}
$('bookClose').onclick = () => $('book').close();

// ---- selected flower -------------------------------------------------------
function onSelect(id, o) {
  $('tools').hidden = !id; if (!id) { if (!dragging && screen === 'studio' && LISTS[tab]) syncTray(); return; }
  const card = id === 'card', tools = card
    ? [['copy', 'Edit', () => writeCard()], ['bin', 'Remove', () => { state.card.on = false; stage.select(null); change(() => {}); }]]
    : [['down', 'Back', () => layer(-1)], ['up', 'Front', () => layer(1)], ['flip', 'Flip', () => { o.flip = !o.flip; stage.settle(o, 0.4); commit(); }], ['copy', 'Copy', () => { const n = { ...copy(o), i: 'f' + uid++, x: Math.min(940, o.x + 70), y: o.y + 34, s: (o.s + 1) % 3 }; state.items.push(n); placed(n); }], ['bin', 'Remove', remove]];
  $('tools').replaceChildren(...tools.map(([i, n, fn]) => { const b = make('button'); b.innerHTML = svg(ICON[i]); b.append(n); b.onclick = fn; return b; }));
  if (!card) { look[o.k] = { c: o.c, f: o.f }; tab = LIB[o.k].green ? 'greens' : LIB[o.k].extra ? 'extras' : 'flowers'; chosen[tab] = o.k; syncTray(); }
}
function remove() { const o = stage.selected(); if (!o || stage.sel === 'card') return; state.items.splice(state.items.indexOf(o), 1); stage.select(null); note('remove'); commit(); stage.draw(); }
/** Move past the next flower that actually overlaps, so every tap is visible. */
function layer(dir) {
  const o = stage.selected(), l = state.items, at = l.indexOf(o), R = (a) => LIB[a.k].size * a.z * 0.42; let to = at + dir;
  while (l[to] && Math.hypot(l[to].x - o.x, l[to].y - o.y) > R(o) + R(l[to])) to += dir;
  if (!l[to]) return toast(dir > 0 ? 'Already at the front' : 'Already at the back');
  l.splice(at, 1); l.splice(to, 0, o); stage.settle(o, 0.4); commit();
}
$('undo').onclick = () => travel(past, future); $('redo').onclick = () => travel(future, past);
$('reset').onclick = async () => { if (await ask('Clear the table?', 'All flowers come off. You can still undo.', 'Clear')) { stage.select(null); state = { ...blank(), id: state.id, name: state.name }; commit(); syncTray(); stage.draw(); } };
$('back').onclick = () => { stage.select(null); show('home'); };
addEventListener('keydown', (e) => { if (screen !== 'studio' || document.querySelector('dialog[open]')) return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? travel(future, past) : travel(past, future); } else if (e.key === 'Delete' || e.key === 'Backspace') remove(); });

// ---- greeting card ---------------------------------------------------------
const fields = { cTo: 'to', cMsg: 'msg', cFrom: 'from' };
function previewCard() { const c = $('cardPreview'), g = c.getContext('2d'); c.width = 960; c.height = 600; g.translate(480, 300); g.scale(3.2, 3.2); drawCard(g, { st: state.card.st, ...Object.fromEntries(Object.entries(fields).map(([i, k]) => [k, $(i).value.trim()])) }); }
function writeCard() { for (const [i, k] of Object.entries(fields)) { $(i).value = state.card[k]; $(i).oninput = previewCard; } previewCard(); const d = $('cardDialog'); d.returnValue = ''; d.onclose = () => { if (d.returnValue !== 'ok') return; for (const [i, k] of Object.entries(fields)) state.card[k] = $(i).value.trim(); state.card.on = true; note(); change(() => {}); }; d.showModal(); }
$('cardDialog').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

// ---- photograph ------------------------------------------------------------
function recipe(s) { const n = {}; s.items.forEach((i) => { n[i.k] = (n[i.k] || 0) + 1; }); const top = Object.entries(n).filter(([k]) => LIB[k].many).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${v > 1 ? LIB[k].many : LIB[k].name.toLowerCase()}`), w = WRAPS.find((e) => e.id === s.wrap.m).name.toLowerCase(); const rest = top.length - 4, list = rest > 0 ? [...top.slice(0, 4), 'and more'] : top; return (list.join(', ') || 'Greenery') + (s.wrap.m === 'none' ? ', hand-tied' : `, in ${WRAPS.find((e) => e.id === s.wrap.m).vessel ? 'a ' + w : w === 'transparent' ? 'transparent wrap' : w}`); }
function develop(s, entry = null) {
  viewing = entry; show('photo'); const c = renderPhoto(1080, 1350, s); $('print').replaceChildren(c); $('title').value = s.name || ''; $('recipe').textContent = recipe(s);
  $('save').textContent = entry ? 'Update gallery' : 'Save to gallery'; $('save').hidden = !!entry; $('edit').textContent = entry ? 'Rearrange' : 'Keep arranging'; $('title').readOnly = false; photo = { c, s };
}
let photo = null;
$('finish').onclick = () => { stage.select(null); develop(state); note('finish'); drift(); };
$('photoBack').onclick = () => show(viewing ? 'gallery' : 'studio');
$('edit').onclick = async () => { if (viewing) { if (!(await keepDraft())) return; load({ ...viewing.state, id: viewing.id }); } show('studio'); };
$('title').oninput = () => { if (viewing) $('save').hidden = false; };
$('title').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
$('save').onclick = () => {
  const s = photo.s, t = canvas(400, 500), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(photo.c, 0, 0, 400, 500);
  s.name = $('title').value.trim(); s.id ||= 'b' + Date.now();
  const ok = gallery.save({ id: s.id, name: s.name, date: viewing?.date || Date.now(), state: copy(s), thumb: t.toDataURL('image/jpeg', 0.84) });
  if (!viewing) { saved = JSON.stringify(state); past = []; draft.set(null); state = blank(); saved = JSON.stringify(state); buttons(); }
  show('gallery'); toast(ok ? 'Saved to your gallery' : 'Kept for this visit only: this browser’s storage is full or off');
};
let downloads = null; if (window.claude?.use) window.claude.use('downloads').then((d) => { downloads = d; }, () => {});
$('export').onclick = async () => {
  const name = (($('title').value.trim() || 'Bloom Studio bouquet').replace(/[^\p{L}\p{N} _-]/gu, '') || 'bouquet') + '.png';
  const url = photo.c.toDataURL('image/png'), bin = atob(url.split(',')[1]), blob = new Blob([Uint8Array.from(bin, (c) => c.charCodeAt(0))], { type: 'image/png' });
  try {
    if (phone) { const ok = await phone.save(url.split(',')[1]); return toast(ok ? 'Saved to Photos' : 'Allow Photos access in Settings to save images'); }
    if (downloads) { await downloads.save({ filename: name, data: blob }); return toast('Image saved'); }
    const file = new File([blob], name, { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    if (window.claude) return toast('Press and hold the photo to save it');
    const a = make('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Image saved');
  } catch (e) { if (e?.name !== 'AbortError') toast('The image wasn’t saved. Try again.'); }
};
/** Petals drift across the finished photograph. */
function drift() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = $('petals'), g = c.getContext('2d'), q = Math.min(devicePixelRatio || 1, 2); c.width = c.clientWidth * q; c.height = c.clientHeight * q;
  const kinds = state.items.filter((i) => LIB[i.k].many), r = rng(Date.now() % 9999), art = Array.from({ length: 6 }, (_, i) => { const a = canvas(90), h = a.getContext('2d'); h.translate(45, 78); petal(h, { L: 62, W: 25, p: 1.8, q: 0.5, col: (kinds[i % (kinds.length || 1)] ? LIB[kinds[i % kinds.length].k].colors[kinds[i % kinds.length].c].c : LIB.rose.colors[1].c).slice(0, 3), r, shadow: 0.2, veins: 5 }); return a; });
  const ps = Array.from({ length: 22 }, (_, i) => ({ a: art[i % 6], x: r() * c.width, y: -r() * c.height * 0.9 - 60, v: (60 + r() * 70) * q, s: (0.2 + r() * 0.3) * q, r: r() * 6, w: r() * 6 }));
  let t0 = performance.now(); requestAnimationFrame(function go(t) { const dt = Math.min(0.04, (t - t0) / 1000); t0 = t; g.clearRect(0, 0, c.width, c.height); let live = 0; for (const p of ps) { p.y += p.v * dt; p.w += dt * 1.6; p.x += Math.sin(p.w) * 26 * q * dt; p.r += dt * 0.7; if (p.y < c.height + 60) live++; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(p.s, p.s * (0.45 + 0.55 * Math.abs(Math.cos(p.w)))); g.drawImage(p.a, -45, -45); g.restore(); } if (live && screen === 'photo') requestAnimationFrame(go); else g.clearRect(0, 0, c.width, c.height); });
}

// ---- gallery ---------------------------------------------------------------
function fillGallery() {
  const list = gallery.all();
  $('grid').replaceChildren(...(list.length ? list.map((e) => {
    const a = make('article'), o = make('button', 'open'), im = make('img'), n = make('strong', '', e.name || 'Untitled'), d = make('span', '', new Date(e.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })), b = make('button', 'bin icon');
    im.src = e.thumb; im.alt = ''; n.dir = 'auto'; o.append(im, n, d); o.onclick = () => develop({ ...fresh(e.state), name: e.name, id: e.id }, e); b.innerHTML = svg(ICON.bin); b.setAttribute('aria-label', 'Delete ' + (e.name || 'Untitled'));
    b.onclick = async () => { if (await ask('Delete this bouquet?', 'It will be gone from your gallery for good.', 'Delete')) { gallery.remove(e.id); fillGallery(); } }; a.append(o, b); return a;
  }) : [(() => { const v = make('div', 'empty'), b = make('button', 'solid', 'Arrange your first'); v.append(flowerPic('peony'), make('p', '', 'Bouquets you finish and save will hang here.'), b); b.onclick = () => $('new').click(); return v; })()]));
}
$('galleryBack').onclick = () => show('home');

// ---- start -----------------------------------------------------------------
for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, (e) => e.preventDefault());
$('stage').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
/** Android's back gesture steps back through the screens; false means leave the app. */
window.bloomBack = () => {
  const open = document.querySelector('dialog[open]'), way = { studio: 'back', photo: 'photoBack', gallery: 'galleryBack' }[screen];
  if (open) open.close(); else if (way) $(way).click(); else return false;
  return true;
};
const hot = window.claude?.hot;
function start(d) { if (d?.state?.items) { load(d.state); if (d.screen === 'studio') return show('studio'); } show('home'); }
hot?.snapshot?.(() => ({ state, screen }));
document.fonts?.load('20px "La Belle Aurore"'); document.fonts?.load('20px "Aref Ruqaa"', 'ش'); document.fonts?.ready.then(() => { pics.forEach((_, k) => k[0] === 'k' && pics.delete(k)); stage.draw(); });
hot?.ready ? hot.ready(start) : start(hot?.data);
if ('serviceWorker' in navigator && !window.claude && !phone && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
