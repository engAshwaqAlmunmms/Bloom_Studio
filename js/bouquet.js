// Everything around the blooms: wrapping, ribbon, card, scene, and the compositor
// that layers them into one bouquet. World space is 1000 x 1250 units.
import { TAU, rng, css, mix, dark, light, canvas, smooth, ball, petal, at } from './paint.js';
import { LIB, sprite, stemColor, isBack } from './flowers.js';
import { VESSELS, vesselBack, vesselFront } from './vessels.js';

export const WORLD = { w: 1000, h: 1250 };
export const BIND = { x: 500, y: 930 };          // where the ribbon gathers the stems
const c = (name, ...v) => ({ name, v });

export const WRAPS = [
  { id: 'none', name: 'Hand-tied', colors: [c('Natural', '#7d9160')] },
  { id: 'kraft', name: 'Kraft paper', colors: [c('Natural', '#c49a6c', '#e3c8a0'), c('Bleached', '#e6dccb', '#faf5ea'), c('Espresso', '#5a4034', '#b08f74'), c('Terracotta', '#a9614a', '#e0ab92')] },
  { id: 'clear', name: 'Transparent', colors: [c('Crystal', '#ffffff', '#ffffff'), c('Blush', '#efb9bb', '#ffe9e6'), c('Champagne', '#e6c88d', '#fff5dc'), c('Lilac', '#c2addb', '#f2e9fb')] },
  { id: 'fabric', name: 'Fabric', soft: true, colors: [c('Ivory linen', '#e5d8c2', '#f8f0e0'), c('Dusty rose', '#c08a8c', '#e3bab5'), c('Sage', '#8d9b7c', '#bcc6a8'), c('Burgundy', '#641c2f', '#96404f')] },
  { id: 'pattern', name: 'Patterned', colors: [c('Botanical', '#5f1b2d', '#f0e2cf', 'sprig', '#c9898c'), c('Pinstripe', '#efe5d3', '#6b2035', 'stripe', '#8f4353'), c('Scallop', '#8b9a7b', '#f3ead8', 'scallop', '#dfe3c9'), c('Gilded', '#a99bbd', '#f6efe4', 'star', '#f0ddb0'), c('Hearts', '#c96f80', '#fbe6e2', 'heart', '#fbe3dc'), c('Gingham', '#f5ece0', '#a8384c', 'gingham', '#a8384c'), c('Polka dot', '#2c2430', '#f3e6d6', 'dot', '#f3e6d6'), c('Rose garden', '#f4ead9', '#b5677a', 'bloom', '#b5677a'), c('Blue tile', '#f6f2ea', '#3e5c94', 'tile', '#3e5c94')] },
  { id: 'tissue', name: 'Tissue', soft: true, alpha: 0.86, colors: [c('Blush', '#eec6c2', '#fbe6e1'), c('White', '#f3ede3', '#ffffff'), c('Lilac', '#c9bbdd', '#ece4f5'), c('Sage', '#bcc8ab', '#e3e9d6'), c('Sky', '#b5c9dc', '#e2ecf4'), c('Butter', '#f0dca6', '#fbf1d2')] },
  { id: 'velvet', name: 'Velvet', soft: true, sheen: true, colors: [c('Wine', '#4c0f20', '#7d2940'), c('Emerald', '#173f35', '#36705f'), c('Midnight', '#1d2442', '#46517e'), c('Plum', '#3d1c47', '#70447c'), c('Rose', '#a3546a', '#d38c9c'), c('Black', '#1b171b', '#4a4149')] },
  { id: 'foil', name: 'Foil', foil: true, colors: [c('Gold', '#c2913f', '#f6dd9a'), c('Rose gold', '#c98570', '#f8d5c6'), c('Silver', '#a3a6ae', '#f2f3f6'), c('Champagne', '#cbb48c', '#f7ecd2'), c('Lilac', '#9a86bd', '#e2d6f2')] },
  { id: 'lace', name: 'Lace', soft: true, alpha: 0.6, colors: [c('Ivory', '#f4ead8', '#fffaf0'), c('White', '#ffffff', '#ffffff'), c('Blush', '#f0c4c2', '#fde9e6'), c('Black', '#2a2226', '#4b4046')] },
  { id: 'hatbox', name: 'Hat box', vessel: true, colors: [c('Blush', '#dfa9a6', '#f2cfc9'), c('Ivory', '#ecdfca', '#faf3e6'), c('Burgundy', '#5f1a2d', '#7d2c42'), c('Black', '#241d20', '#3c3235'), c('Sage', '#93a182', '#b7c1a5'), c('Lilac', '#a697c2', '#cabfdd')] },
  { id: 'basket', name: 'Basket', vessel: true, colors: [c('Willow', '#b88a56', ''), c('White', '#e6dccb', ''), c('Walnut', '#754c30', '')] },
  { id: 'glass', name: 'Glass vase', vessel: true, colors: [c('Clear', '#eaf2f2', '#b9d0d2'), c('Rose', '#f3cfcf', '#d99a9e'), c('Amber', '#f0d3a0', '#cf9344'), c('Blue', '#cbdcec', '#7fa3c4')] },
  { id: 'ceramic', name: 'Ceramic vase', vessel: true, colors: [c('Stoneware', '#e6dac6', '#8a6c50'), c('Burgundy', '#6e1f35', '#c98f78'), c('Sage', '#94a286', '#50604a'), c('Ink blue', '#35456e', '#c9d2e8'), c('Terracotta', '#bd7253', '#7a3f2a')] },
];
export const SILHOUETTES = [{ id: 'cone', name: 'Cone' }, { id: 'round', name: 'Round' }, { id: 'heart', name: 'Heart' }, { id: 'fan', name: 'Fan' }];
export const RIBBONS = [
  { id: 'classic', name: 'Classic bow' }, { id: 'long', name: 'Long tails' }, { id: 'double', name: 'Double bow' }, { id: 'rosette', name: 'Rosette' }, { id: 'band', name: 'Simple band' }, { id: 'off', name: 'No ribbon' },
];
export const SATINS = [c('Burgundy', '#6e1a31'), c('Dusty pink', '#cf9496'), c('Ivory', '#eee2cc'), c('Sage', '#87977a'), c('Lavender', '#a391bf'), c('Champagne', '#cfa978'), c('Midnight', '#2b3046'), c('Gold', '#b98a3a'), c('Sky', '#9db8d0'), c('Cherry', '#b3232f'), c('Emerald', '#2f5c4c'), c('Black', '#231d21')];
export const CHARMS = [{ id: 'none', name: 'None' }, { id: 'pearls', name: 'Pearls' }, { id: 'seal', name: 'Wax seal' }, { id: 'sprig', name: 'Lavender' }, { id: 'butterfly', name: 'Butterfly' }, { id: 'heart', name: 'Gold heart' }];
export const SCENES = [
  { id: 'plaster', name: 'Plaster', wall: ['#f5ecdd', '#dccbb2'], top: ['#f3e8d6', '#cdb898'] },
  { id: 'rose', name: 'Rose clay', wall: ['#dcb0a9', '#b67f7d'], top: ['#e6c5bb', '#ab7270'] },
  { id: 'sage', name: 'Sage', wall: ['#b5bea2', '#87947a'], top: ['#d8d8c0', '#8f9a7d'] },
  { id: 'burgundy', name: 'Burgundy', wall: ['#6d2437', '#350d1b'], top: ['#7d3244', '#2d0a16'] },
  { id: 'lavender', name: 'Lavender', wall: ['#c5b9d2', '#93839f'], top: ['#ddd3e2', '#8b7b99'] },
  { id: 'marble', name: 'Marble', wall: ['#eeeae4', '#d2cbc2'], top: ['#f8f5f0', '#cfc6bb'], marble: true },
  { id: 'sky', name: 'Morning sky', wall: ['#c9d9e4', '#f1d9cf'], top: ['#f2e6da', '#c5aa9b'] },
  { id: 'emerald', name: 'Emerald', wall: ['#3d6a5a', '#173329'], top: ['#52796a', '#12271f'] },
  { id: 'blush', name: 'Blush', wall: ['#f6dcd6', '#e3b3ae'], top: ['#fbeae4', '#d8a39f'] },
  { id: 'midnight', name: 'Midnight', wall: ['#3a4468', '#161a30'], top: ['#4a5479', '#121527'] },
];
export const NIGHT = ['burgundy', 'emerald', 'midnight'];
export const STANDS = [{ id: 'table', name: 'On the table' }, { id: 'plinth', name: 'On a plinth' }, { id: 'flat', name: 'Flat lay' }];
export const CARDS = [
  { id: 'ivory', name: 'Ivory', bg: '#fdf8ee', ink: '#4a1a28', edge: '#c9a66f' },
  { id: 'burgundy', name: 'Burgundy', bg: '#641c2f', ink: '#f7e7d6', edge: '#d4ad75' },
  { id: 'sage', name: 'Sage', bg: '#dfe3cf', ink: '#33402a', edge: '#7f8f69' },
];
export const blank = () => ({
  id: null, name: '', items: [], wrap: { m: 'kraft', c: 0, sh: 'cone' }, ribbon: { st: 'classic', c: 0 }, charm: 'none',
  scene: 'plaster', stand: 'table', card: { on: false, to: '', msg: '', from: '', st: 'ivory', x: 735, y: 900, r: 0.12 },
});
const by = (list, id) => list.find((e) => e.id === id) || list[0];

// ---- materials -------------------------------------------------------------
const tiles = new Map();
function tile(m, i) {
  const key = m + i; if (tiles.has(key)) return tiles.get(key);
  const v = by(WRAPS, m).colors[i].v, t = canvas(240), g = t.getContext('2d'), r = rng(i + 5);
  if (m === 'kraft') {
    for (let k = 0; k < 900; k++) { g.strokeStyle = css(r() < 0.5 ? dark(v[0], 0.5) : light(v[0], 0.7), 0.05 + r() * 0.16); g.lineWidth = 0.6 + r(); const x = r() * 240, y = r() * 240, a = r() * TAU, l = 2 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  } else if (m === 'fabric') {
    for (let k = 0; k < 240; k += 3) { g.fillStyle = css(light(v[0], 0.8), 0.06 + r() * 0.14); g.fillRect(k, 0, 1.3, 240); g.fillStyle = css(dark(v[0], 0.6), 0.04 + r() * 0.13); g.fillRect(0, k, 240, 1.3); }
  } else if (m === 'velvet') {
    for (let k = 0; k < 2600; k++) { g.fillStyle = css(r() < 0.5 ? light(v[1], 0.3) : dark(v[0], 0.6), 0.1); g.fillRect(r() * 240, r() * 240, 1.6, 3); }
  } else if (m === 'tissue') {
    for (let k = 0; k < 70; k++) { let x = r() * 240, y = r() * 240; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.strokeStyle = css(r() < 0.5 ? '#ffffff' : dark(v[0], 0.4), 0.12); g.lineWidth = 1.5; g.stroke(); }
  } else if (m === 'foil') {
    for (let k = 0; k < 150; k++) { const x = r() * 240, y = r() * 240, d = 14 + r() * 40; g.beginPath(); for (let j = 0; j < 3; j++) { const a = r() * 2 + j * 2.1; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fillStyle = css(r() < 0.5 ? light(v[1], 0.6) : dark(v[0], 0.45), 0.06 + r() * 0.2); g.fill(); }
  } else if (m === 'lace') {
    g.strokeStyle = css(v[0], 0.95); g.fillStyle = css(v[0], 0.95); g.lineWidth = 1.3; for (let k = -240; k < 480; k += 12) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 240, 240); g.moveTo(k + 240, 0); g.lineTo(k, 240); g.stroke(); }
    for (const [X, Y] of [[60, 60], [180, 180]]) { for (let k = 0; k < 8; k++) { g.save(); g.translate(X, Y); g.rotate(k / 8 * TAU); g.beginPath(); g.ellipse(0, -25, 9, 17, 0, 0, TAU); g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1; g.lineWidth = 2; g.stroke(); g.restore(); } g.beginPath(); g.arc(X, Y, 8, 0, TAU); g.fill(); g.beginPath(); g.arc(X, Y, 48, 0, TAU); g.setLineDash([5, 5]); g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
  } else if (m === 'pattern') {
    const ink = v[3]; g.strokeStyle = css(ink, 0.85); g.fillStyle = css(ink, 0.8); g.lineWidth = 2;
    if (v[2] === 'stripe') for (let k = 6; k < 240; k += 24) { g.fillRect(k, 0, 2.4, 240); g.fillRect(k + 6, 0, 1, 240); }
    if (v[2] === 'scallop') for (let y = -1; y < 7; y++) for (let x = -1; x < 5; x++) for (let k = 1; k < 4; k++) { g.beginPath(); g.arc(x * 60 + (y % 2 ? 30 : 0), y * 40 + 40, k * 10, Math.PI, TAU); g.stroke(); }
    if (v[2] === 'star') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 60 + (y % 2 ? 45 : 15), Y = y * 60 + 30; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, l = k % 2 ? 5 : 11; g.beginPath(); g.moveTo(X + Math.cos(a) * 3, Y + Math.sin(a) * 3); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); } }
    if (v[2] === 'dot') for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(x * 40 + (y % 2 ? 30 : 10), y * 40 + 20, 6, 0, TAU); g.fill(); }
    if (v[2] === 'gingham') for (let k = 0; k < 240; k += 40) { g.fillStyle = css(ink, 0.36); g.fillRect(k, 0, 20, 240); g.fillRect(0, k, 240, 20); }
    if (v[2] === 'heart') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 60 + (y % 2 ? 45 : 15), Y = y * 60 + 24; g.beginPath(); g.moveTo(X, Y + 14); g.bezierCurveTo(X - 24, Y - 4, X - 10, Y - 18, X, Y - 5); g.bezierCurveTo(X + 10, Y - 18, X + 24, Y - 4, X, Y + 14); g.fill(); }
    if (v[2] === 'tile') for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const X = x * 80 + 40, Y = y * 80 + 40; g.strokeRect(X - 40, Y - 40, 80, 80); g.beginPath(); g.arc(X, Y, 30, 0, TAU); g.stroke(); for (let k = 0; k < 8; k++) { g.save(); g.translate(X, Y); g.rotate(k / 8 * TAU); g.beginPath(); g.ellipse(0, -16, 4.5, 11, 0, 0, TAU); g.fill(); g.restore(); } for (const [a, b] of [[-40, -40], [40, -40], [-40, 40], [40, 40]]) { g.beginPath(); g.arc(X + a, Y + b, 11, 0, TAU); g.stroke(); } }
    if (v[2] === 'bloom') for (const [X, Y, s] of [[50, 54, 1], [168, 110, 1.15], [72, 178, 0.9], [196, 214, 0.7]]) { for (let k = 0; k < 6; k++) { g.save(); g.translate(X, Y); g.rotate(k / 6 * TAU); g.globalAlpha = 0.42; g.beginPath(); g.ellipse(0, -16 * s, 11 * s, 16 * s, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.lineWidth = 1.3; g.stroke(); g.restore(); } g.beginPath(); g.arc(X, Y, 6 * s, 0, TAU); g.fill(); g.fillStyle = css('#7d8c6b', 0.8); for (const a of [0.6, 2.4]) { g.beginPath(); g.ellipse(X + Math.cos(a) * 38 * s, Y + Math.sin(a) * 38 * s, 15 * s, 6 * s, a, 0, TAU); g.fill(); } g.fillStyle = css(ink, 0.8); }
    if (v[2] === 'sprig') for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { g.save(); g.translate(x * 80 + 40, y * 80 + 40); g.rotate((x + y) % 2 ? 0.7 : -0.7); g.beginPath(); g.moveTo(0, 26); g.lineTo(0, -20); g.stroke(); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 8, 14 - k * 11, 8 - k, 3.2, s * -0.75, 0, TAU); g.fill(); } g.beginPath(); g.arc(0, -24, 4, 0, TAU); g.fill(); g.restore(); }
  }
  tiles.set(key, t); return t;
}

function outline(g, pts, wavy, seed, flow) {
  const n = pts.length;
  if (flow) return smooth(g, pts);
  if (!wavy) {
    g.beginPath();
    for (let i = 0; i <= n; i++) { const a = pts[i % n], b = pts[(i + 1) % n]; if (!i) g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); else g.arcTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 16); }
    return g.closePath();
  }
  const out = [];
  pts.forEach((a, i) => { const b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 46)); for (let j = 0; j < k; j++) { const t = j / k, d = Math.sin((i * 5 + j) * 1.9 + seed) * Math.min(11, L * 0.05); out.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * d, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * d]); } });
  smooth(g, out);
}

function sheet(g, pts, w, o = {}) {
  const { tone = 0, reverse = false, seed = 1, from = BIND, shadow = 0.35, folds = 9 } = o;
  const m = by(WRAPS, w.m), v = m.colors[w.c].v, clear = w.m === 'clear', wavy = !!m.soft || o.wavy, lace = w.m === 'lace', r = rng(seed * 11 + 3);
  const body = reverse ? v[1] : v[0], path = () => outline(g, pts, wavy, seed, o.flow);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  g.save();
  if (shadow && !clear && !lace) { const k = g.getTransform().a; g.shadowColor = `rgba(45,15,20,${shadow})`; g.shadowBlur = 26 * k; g.shadowOffsetY = 7 * k; g.shadowOffsetX = 5 * k; }
  const f = g.createLinearGradient(x0, y0, x1, y1);
  if (clear) { f.addColorStop(0, css(v[1], 0.34)); f.addColorStop(0.5, css(v[0], 0.14)); f.addColorStop(1, css(v[0], 0.26)); }
  else { f.addColorStop(0, css(light(body, 0.2 + tone))); f.addColorStop(0.5, css(tone < 0 ? dark(body, -tone) : body)); f.addColorStop(1, css(dark(body, 0.2 - tone))); }
  if (m.foil) { const q = reverse ? 0.2 : 0; for (const [t, d] of [[0.12, 0.55], [0.26, -0.22], [0.4, 0.72], [0.62, -0.18], [0.76, 0.5], [0.9, -0.25]]) f.addColorStop(t, css(d < 0 ? dark(v[0], -d - q) : mix(v[0], light(v[1], 0.3), d + q))); }
  g.globalAlpha = lace ? 0.28 : m.alpha || 1; g.fillStyle = f; path(); g.fill(); g.restore();
  g.save(); path(); g.clip();
  if (!clear && !(reverse && w.m === 'pattern')) { g.save(); g.translate(from.x, from.y); g.rotate(o.turn || 0); g.scale(0.8, 0.8); g.fillStyle = g.createPattern(tile(w.m, w.c), 'repeat'); g.fillRect(-1600, -1600, 3200, 3200); g.restore(); }
  // pleats fan out from the binding point
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, base = o.axis ?? Math.atan2(cy - from.y, cx - from.x), span = o.span || 1.5;
  for (let i = 0; i < folds; i++) {
    const a = base + ((i + 0.5) / folds - 0.5) * span + (r() - 0.5) * 0.1, wd = (0.025 + r() * 0.05) * (wavy ? 1.6 : 1), L = 1300;
    for (const [da, col, al] of clear ? [[0, '#ffffff', 0.16 + r() * 0.3], [wd, v[0] === '#ffffff' ? '#8d8a90' : v[0], 0.16]] : [[0, light(body, 0.75), 0.1 + r() * 0.14], [wd, dark(body, 0.65), 0.12 + r() * 0.16]]) {
      const p = from.x + Math.cos(a + da) * 400, q = from.y + Math.sin(a + da) * 400, nx = -Math.sin(a + da), ny = Math.cos(a + da), h = wd * 400 * (clear ? 0.35 : 1);
      const k = g.createLinearGradient(p - nx * h, q - ny * h, p + nx * h, q + ny * h); k.addColorStop(0, css(col, 0)); k.addColorStop(0.5, css(col, al)); k.addColorStop(1, css(col, 0));
      g.fillStyle = k; g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(from.x + Math.cos(a + da - wd) * L, from.y + Math.sin(a + da - wd) * L); g.lineTo(from.x + Math.cos(a + da + wd) * L, from.y + Math.sin(a + da + wd) * L); g.fill();
    }
  }
  if (!o.noDeep) { const d = g.createRadialGradient(from.x, from.y, 20, from.x, from.y, 420); d.addColorStop(0, css(dark(body, 0.8), clear ? 0.1 : 0.42)); d.addColorStop(1, css(dark(body, 0.8), 0)); g.fillStyle = d; g.fillRect(0, 0, 1000, 1250); }
  path(); g.strokeStyle = clear ? 'rgba(255,255,255,.95)' : css(light(reverse ? v[1] : v[0], m.sheen ? 0.3 : 0.7), 0.6); g.lineWidth = clear ? 5 : wavy ? 5 : 3.5; g.stroke();
  g.restore();
}


const ringPts = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n * TAU, i));
const heartPts = (k, dy) => ringPts(46, (t) => [500 + 16 * Math.sin(t) ** 3 * k, 470 + dy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k * 1.02]);
const frill = (k, turn) => ringPts(64, (t, i) => { const q = k * (1 + 0.04 * Math.sin(i * 2.36 + turn)); return [500 + Math.sin(t) * 408 * q, 462 - Math.cos(t) * 350 * q]; });
const fanPts = (rx, ry, span, n) => [[500, 930], ...Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * 2 * span, q = i % 2 ? 0.94 : 1; return [500 + Math.sin(a) * rx * q, 930 - Math.cos(a) * ry * q]; })];
const BOWL = [[96, 470], [210, 610], [345, 692], [500, 722], [655, 692], [790, 610], [904, 470], [836, 700], [700, 850], [552, 945], [448, 945], [300, 850], [164, 700]];
const BOWL_LIP = [[96, 470], [210, 610], [345, 692], [500, 722], [655, 692], [790, 610], [904, 470], [872, 590], [800, 700], [665, 778], [500, 806], [335, 778], [200, 700], [128, 590]];
function wrapBack(g, w) {
  const M = by(WRAPS, w.m), rev = w.m !== 'clear'; if (w.m === 'none') return;
  if (M.vessel) return vesselBack(g, w.m, M.colors[w.c].v);
  if (w.sh === 'heart') { sheet(g, heartPts(28, 0), w, { tone: -0.1, seed: 1, flow: true, span: 2.2, folds: 12 }); return sheet(g, heartPts(24.5, 20), w, { seed: 2, flow: true, reverse: rev, span: 2.2, folds: 11, shadow: 0.28 }); }
  if (w.sh === 'round') { sheet(g, frill(1.05, 0), w, { tone: -0.12, seed: 1, flow: true, span: 2.6, folds: 20 }); sheet(g, frill(0.97, 2), w, { tone: -0.04, seed: 2, flow: true, reverse: rev, span: 2.6, folds: 20 }); return sheet(g, frill(0.88, 4), w, { tone: -0.02, seed: 3, flow: true, span: 2.6, folds: 18, shadow: 0.28 }); }
  if (w.sh === 'fan') { sheet(g, fanPts(452, 800, 1.36, 27), w, { tone: -0.1, seed: 1, span: 2.7, folds: 26 }); return sheet(g, fanPts(400, 715, 1.3, 25), w, { seed: 2, reverse: rev, span: 2.6, folds: 24, shadow: 0.28 }); }
  sheet(g, [[500, 930], [400, 810], [92, 470], [128, 330], [318, 205], [590, 300], [600, 720]], w, { tone: -0.1, seed: 1, turn: -0.5 });
  sheet(g, [[500, 930], [600, 810], [912, 455], [858, 300], [700, 215], [430, 300], [420, 720]], w, { tone: -0.06, seed: 2, turn: 0.5 });
  sheet(g, [[500, 930], [230, 480], [268, 262], [408, 178], [500, 232], [612, 160], [748, 270], [772, 480]], w, { tone: -0.02, seed: 3, reverse: w.m !== 'clear', shadow: 0.25 });
}
function wrapFront(g, w) {
  const M = by(WRAPS, w.m); if (w.m === 'none') return;
  if (M.vessel) return vesselFront(g, w.m, M.colors[w.c].v);
  sheet(g, [[455, 915], [545, 915], [604, 1035], [694, 1172], [592, 1148], [508, 1188], [412, 1150], [308, 1174], [396, 1035]], w, { seed: 4, span: 1.2, axis: Math.PI / 2, folds: 8 });
  if (w.sh === 'fan') { sheet(g, fanPts(404, 330, 1.42, 23), w, { seed: 5, span: 2.8, folds: 22 }); return; }
  if (w.sh === 'round' || w.sh === 'heart') { sheet(g, BOWL, w, { seed: 5, wavy: w.sh === 'round', flow: w.sh === 'heart', span: 2.5, folds: 15 }); if (w.m !== 'clear') sheet(g, BOWL_LIP, w, { seed: 6, reverse: true, noDeep: true, wavy: w.sh === 'round', flow: w.sh === 'heart', shadow: 0.3, folds: 14, span: 2.7 }); return; }
  sheet(g, [[98, 492], [228, 590], [400, 692], [640, 852], [556, 945], [448, 945], [250, 742]], w, { seed: 5, tone: 0.02, turn: -0.5, span: 1.7 });
  if (w.m !== 'clear') sheet(g, [[98, 492], [228, 590], [400, 692], [640, 852], [574, 862], [384, 748], [214, 668]], w, { seed: 6, reverse: true, noDeep: true, shadow: 0.3, folds: 6, span: 2 });
  sheet(g, [[905, 470], [768, 582], [588, 690], [352, 852], [444, 945], [552, 945], [752, 735]], w, { seed: 7, tone: 0.05, turn: 0.5, span: 1.7 });
  if (w.m !== 'clear') sheet(g, [[905, 470], [768, 582], [588, 690], [352, 852], [420, 862], [610, 748], [790, 658]], w, { seed: 8, reverse: true, noDeep: true, shadow: 0.3, folds: 6, span: 2 });
}

// ---- ribbon ----------------------------------------------------------------
function satin(g, x0, y0, x1, y1, k) {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  for (const [t, d] of [[0, -0.38], [0.16, 0.05], [0.3, 0.42], [0.42, 0.08], [0.6, -0.28], [0.76, 0.12], [0.86, 0.34], [1, -0.32]]) f.addColorStop(t, css(d < 0 ? dark(k, -d) : light(k, d)));
  return f;
}
function ribbon(g, rb, charm, m) {
  const V = VESSELS[m], hw = V?.hw || 60;
  const k = SATINS[rb.c].v[0], z = g.getTransform().a;
  const shade = (b = 14) => { g.shadowColor = 'rgba(35,8,16,.45)'; g.shadowBlur = b * z; g.shadowOffsetY = b * 0.4 * z; g.shadowOffsetX = b * 0.25 * z; };
  g.save(); g.translate(BIND.x, V?.bow || BIND.y);
  const sag = hw > 200 ? 58 : hw > 80 ? 16 : 12, off = rb.st === 'off';
  if (V && !off) g.translate(0, -sag / 2);
  if (!off) { g.save(); shade(); g.beginPath(); g.moveTo(-hw - 2, -24); g.quadraticCurveTo(0, -24 + sag * 1.4, hw + 2, -24); g.lineTo(hw, 24); g.quadraticCurveTo(0, 24 + sag * 1.4, -hw, 24); g.closePath(); g.fillStyle = satin(g, -hw, 0, hw, 0, k); g.fill(); g.restore(); }
  if (!off) for (const y of [-6, 8]) { g.beginPath(); g.moveTo(-hw, y - 4); g.quadraticCurveTo(0, y - 4 + sag * 1.4, hw, y - 4); g.strokeStyle = css(dark(k, 0.5), 0.22); g.lineWidth = 2.5; g.stroke(); }
  const tail = (s, len, sw) => {
    g.save(); g.scale(s, 1); shade();
    const x = sw, w = 27; g.beginPath(); g.moveTo(-4, 4);
    g.bezierCurveTo(-34, len * 0.3, -x * 1.35, len * 0.45, -x, len); g.lineTo(-x + w * 0.9, len - 20); g.lineTo(-x + w * 2.1, len + 5);
    g.bezierCurveTo(-x * 0.62 + w, len * 0.52, 8, len * 0.36, 22, 4); g.closePath(); g.fillStyle = satin(g, -x, 0, 40, len * 1.05, k); g.fill(); g.restore();
  };
  const loop = (s, sc, rot) => {
    g.save(); g.scale(s, 1); g.rotate(rot); g.scale(sc, sc);
    g.save(); shade(); g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(-58, -88, -178, -128, -210, -62); g.bezierCurveTo(-232, -8, -150, 52, 0, 16); g.closePath(); g.fillStyle = satin(g, -60, -110, -120, 50, k); g.fill(); g.restore();
    g.beginPath(); g.moveTo(-34, -14); g.bezierCurveTo(-84, -62, -170, -92, -192, -56); g.bezierCurveTo(-196, -34, -116, -18, -34, -10); g.closePath(); const f = g.createLinearGradient(-190, -80, -40, -10); f.addColorStop(0, css(dark(k, 0.2))); f.addColorStop(1, css(dark(k, 0.68))); g.fillStyle = f; g.fill();
    g.lineCap = 'round';
    for (const [a, b, d] of [[-110, 20, 12], [-130, 6, 5], [-84, 24, 16]]) { g.beginPath(); g.moveTo(-14, d * 0.3); g.quadraticCurveTo(a * 0.5, b * 0.9, a, b); g.strokeStyle = css(dark(k, 0.55), 0.26); g.lineWidth = 3; g.stroke(); }
    g.beginPath(); g.moveTo(-34, -14); g.bezierCurveTo(-84, -62, -170, -92, -192, -56); g.strokeStyle = css(light(k, 0.65), 0.6); g.lineWidth = 2.5; g.stroke(); g.restore();
  };
  if (V && !off) g.translate(0, sag * 0.62);
  if (rb.st !== 'band' && !off) {
    const L = rb.st === 'long' ? [300, 285, 88, 100] : [196, 178, 84, 98];
    tail(1, L[0], L[2]); tail(-1, L[1], L[3]);
    if (rb.st === 'rosette') { for (let i = 0; i < 9; i++) { g.save(); g.rotate(i / 9 * TAU + 0.3); loop(1, 0.6, 0); g.restore(); } for (let i = 0; i < 7; i++) { g.save(); g.rotate(i / 7 * TAU); loop(1, 0.4, 0); g.restore(); } }
    else { loop(1, 1, 0); loop(-1, 0.97, 0.03); }
    if (rb.st === 'double') { loop(1, 0.7, 0.5); loop(-1, 0.7, 0.46); }
    g.save(); shade(10); g.beginPath(); g.roundRect(-27, -30, 54, 60, 17); g.fillStyle = satin(g, -30, -20, 34, 24, k); g.fill(); g.restore();
    for (const x of [-9, 7]) { g.beginPath(); g.moveTo(x, -24); g.quadraticCurveTo(x * 0.3, 0, x * 1.1, 25); g.strokeStyle = css(dark(k, 0.5), 0.3); g.lineWidth = 2.5; g.stroke(); }
  }
  if (charm === 'pearls') for (const [n, dy] of [[11, 30], [9, 52]]) for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; ball(g, t * 124, dy * (1 - 4 * t * t) + 2, 7.5, '#efe6da', 0.5); }
  if (charm === 'seal') {
    const w = '#7c1b30'; g.save(); shade(12); const p = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, d = 43 + Math.sin(i * 2.3) * 3.5; p.push([Math.cos(a) * d, Math.sin(a) * d + 4]); } smooth(g, p); const f = g.createRadialGradient(-16, -14, 4, 0, 4, 48); f.addColorStop(0, css(light(w, 0.35))); f.addColorStop(0.5, css(w)); f.addColorStop(1, css(dark(w, 0.4))); g.fillStyle = f; g.fill(); g.restore();
    g.beginPath(); g.arc(0, 4, 31, 0, TAU); g.strokeStyle = css(dark(w, 0.5), 0.8); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(1, 5.5, 31, 0, TAU); g.strokeStyle = css(light(w, 0.45), 0.5); g.lineWidth = 1.5; g.stroke();
    for (let i = 0; i < 6; i++) at(g, 0, 4, i / 6 * TAU, (a) => petal(g, { L: 24, W: 8, col: [w, light(w, 0.1), light(w, 0.25)], a, r: rng(i), veins: 1, shadow: 0.6, blur: 3 }));
  }
  if (charm === 'butterfly' || charm === 'heart') { const s = sprite(charm, charm === 'heart' ? 2 : 0, 0, 0), d = charm === 'heart' ? 92 : 150; g.save(); shade(9); g.rotate(charm === 'heart' ? 0.1 : -0.22); g.drawImage(s.img, -d / 2, -d / 2, d, d); g.restore(); }
  if (charm === 'sprig') { const s = sprite('lavender', 0, 0, 2); g.save(); shade(8); g.rotate(1.15); g.drawImage(s.img, -110, -150, 220, 220); g.restore(); }
  g.restore();
}

// ---- card ------------------------------------------------------------------
export const CARD = { w: 250, h: 172 };
const HAND = '"La Belle Aurore","Aref Ruqaa",cursive';
function lines(g, text, width) {
  const out = [];
  for (const para of text.split('\n')) { let row = ''; for (const w of para.split(/\s+/)) { if (row && g.measureText(row + ' ' + w).width > width) { out.push(row); row = w; } else row = row ? row + ' ' + w : w; } out.push(row); }
  return out;
}
export function drawCard(g, k) {
  const s = by(CARDS, k.st), { w, h } = CARD, z = g.getTransform(), zz = Math.hypot(z.a, z.b);
  g.save(); g.shadowColor = 'rgba(35,8,16,.42)'; g.shadowBlur = 20 * zz; g.shadowOffsetY = 8 * zz; g.shadowOffsetX = 4 * zz;
  const f = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); f.addColorStop(0, css(light(s.bg, 0.25))); f.addColorStop(1, css(dark(s.bg, 0.06)));
  g.fillStyle = f; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 5); g.fill(); g.restore();
  g.strokeStyle = s.edge; g.lineWidth = 1.6; g.strokeRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18);
  g.fillStyle = s.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const msg = k.msg || 'With love', head = k.to ? 1 : 0, foot = k.from ? 1 : 0, room = h - 34 - (head + foot) * 26;
  let size = 36, ls; do { g.font = `${size}px ${HAND}`; ls = lines(g, msg, w - 40); size -= 2; } while (size > 13 && (ls.length * size * 1.12 > room || ls.some((l) => g.measureText(l).width > w - 34)));
  const lh = (size + 2) * 1.08, mid = (head - foot) * 13;
  ls.forEach((l, i) => g.fillText(l, 0, mid + (i - (ls.length - 1) / 2) * lh + 2));
  g.font = `21px ${HAND}`;
  if (head) g.fillText(k.to, 0, -h / 2 + 29, w - 40);
  if (foot) g.fillText('— ' + k.from, 0, h / 2 - 27, w - 40);
}

// ---- scene -----------------------------------------------------------------
function softly(g, W, H, q, paint) {               // cheap wide blur that works in every browser
  const a = canvas(W / q, H / q), h = a.getContext('2d'); h.scale(1 / q, 1 / q); paint(h);
  const b = canvas(a.width / 2, a.height / 2); b.getContext('2d').drawImage(a, 0, 0, b.width, b.height);
  g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, W, H);
}
let grain;
function noise() {
  if (grain) return grain; grain = canvas(220); const g = grain.getContext('2d'), d = g.createImageData(220, 220), r = rng(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 7; }
  g.putImageData(d, 0, 0); return grain;
}
/** Paint backdrop and surface across a W x H canvas; T maps world to pixels. */
export function drawScene(g, W, H, T, st) {
  const s = by(SCENES, st.scene), flat = st.stand === 'flat', Y = (y) => T.y + y * T.s, r = rng(4);
  const f = g.createLinearGradient(0, 0, W * 0.5, H); f.addColorStop(0, s.wall[0]); f.addColorStop(1, s.wall[1]); g.fillStyle = f; g.fillRect(0, 0, W, H);
  softly(g, W, H, 16, (h) => { for (let i = 0; i < 26; i++) { h.fillStyle = css(r() < 0.5 ? '#ffffff' : s.wall[1], 0.12); h.beginPath(); h.ellipse(r() * W, r() * H, W * (0.08 + r() * 0.2), H * (0.03 + r() * 0.08), r(), 0, TAU); h.fill(); } });
  if (s.marble) softly(g, W, H, 2, (h) => { for (let i = 0; i < 13; i++) { let x = r() * W * 1.3 - W * 0.2, y = -20; h.beginPath(); h.moveTo(x, y); while (y < H) { x += (r() - 0.3) * W * 0.09; y += H * 0.05 * r() + 8; h.lineTo(x, y); } h.strokeStyle = css('#8b8580', 0.1 + r() * 0.2); h.lineWidth = (1 + r() * 6) * T.s * 2; h.stroke(); } });
  const hz = Y(1075), table = () => {
    const t = g.createLinearGradient(0, hz, 0, H); t.addColorStop(0, s.top[0]); t.addColorStop(1, s.top[1]); g.fillStyle = t; g.fillRect(0, hz, W, H - hz);
    softly(g, W, H, 10, (h) => { h.fillStyle = css(dark(s.wall[1], 0.6), 0.3); h.fillRect(0, hz - 14 * T.s, W, 14 * T.s); });
    const e = g.createLinearGradient(0, hz, 0, hz + 60 * T.s); e.addColorStop(0, 'rgba(255,250,240,.4)'); e.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = e; g.fillRect(0, hz, W, 60 * T.s);
  };
  if (st.stand === 'table') table();
  // window light and the shadow of leaves beside it
  softly(g, W, H, 8, (h) => {
    const u = Math.max(W, H * 0.8);
    h.save(); h.translate(W * 0.1, H * 0.02); h.transform(1, 0.16, -0.34, 1, 0, 0); h.fillStyle = css([255, 246, 224], flat ? 0.3 : 0.36);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) h.fillRect(u * (0.12 + i * 0.4), u * (0.02 + j * 0.31), u * 0.36, u * 0.275); h.restore();
    h.globalAlpha = 0.34; const a = sprite('olive', 0, 0, 1).shade, b = sprite('eucalyptus', 0, 0, 1).shade;
    for (const [im, x, y, z, q] of [[a, 1.02, 0.12, 0.85, -2.2], [b, 0.98, 0.34, 0.75, -1.7], [a, -0.02, 0.02, 0.7, 2.3]]) { h.save(); h.translate(W * x, H * y); h.rotate(q); h.drawImage(im, -u * z / 2, -u * z / 2, u * z, u * z); h.restore(); }
  });
  if (st.stand === 'plinth') {
    const cx = T.x + 500 * T.s, rx = 350 * T.s, ry = 46 * T.s, y = Y(1158), p = s.top;
    softly(g, W, H, 10, (h) => { h.fillStyle = css(dark(s.wall[1], 0.7), 0.4); h.beginPath(); h.ellipse(cx + 60 * T.s, y + 60 * T.s, rx * 1.12, ry * 2.2, 0, 0, TAU); h.fill(); h.fillRect(cx, y, rx * 1.2, H - y); });
    const b = g.createLinearGradient(cx - rx, 0, cx + rx, 0); b.addColorStop(0, css(p[0])); b.addColorStop(0.25, css(light(p[0], 0.4))); b.addColorStop(0.7, css(p[1])); b.addColorStop(1, css(dark(p[1], 0.35)));
    g.fillStyle = b; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, Math.PI); g.lineTo(cx - rx, H + 5); g.lineTo(cx + rx, H + 5); g.lineTo(cx + rx, y); g.fill();
    const t = g.createLinearGradient(cx - rx, y - ry, cx + rx, y + ry); t.addColorStop(0, css(light(p[0], 0.55))); t.addColorStop(1, css(mix(p[0], p[1], 0.45))); g.fillStyle = t; g.beginPath(); g.ellipse(cx, y, rx, ry, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,252,244,.5)'; g.lineWidth = 2.5 * T.s; g.stroke();
  }
  g.fillStyle = g.createPattern(noise(), 'repeat'); g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W * 0.45, H * 0.42, Math.min(W, H) * 0.35, W * 0.5, H * 0.5, Math.hypot(W, H) * 0.62); v.addColorStop(0, 'rgba(40,10,15,0)'); v.addColorStop(1, 'rgba(40,10,15,.24)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---- compositor ------------------------------------------------------------
/** Pre-rendered wrap layers, rebuilt only when material or resolution change. */
let wrapCache = {};
function wrapLayers(w, px) {
  const key = `${w.m}${w.c}${w.sh}/${px}`; if (wrapCache.key === key) return wrapCache;
  const mk = (fn) => { const a = canvas(px, px * 1.25), g = a.getContext('2d'); g.scale(px / 1000, px / 1000); fn(g, w); return a; };
  return (wrapCache = { key, back: mk(wrapBack), front: mk(wrapFront) });
}

function stems(g, st, pose) {
  g.lineCap = 'round'; const V = VESSELS[st.wrap?.m], hold = V?.hold || BIND.y;
  st.items.forEach((it, i) => {
    const L = LIB[it.k], p = pose(it), foot = (L.foot[it.f] ?? L.foot[0]) * 0.46 * L.size * it.z, x = p.x - Math.sin(it.r) * foot, y = p.y + Math.cos(it.r) * foot;
    const off = Math.max(-40, Math.min(40, (x - BIND.x) * 0.1)), bx = BIND.x + off, d = Math.max(40, Math.hypot(x - bx, y - hold)), end = (V ? 1112 : 1172) + ((i * 37) % 23);
    const draw = () => { g.beginPath(); g.moveTo(x, y); if (y < hold - 30) g.bezierCurveTo(x - Math.sin(it.r) * d * 0.35, y + Math.cos(it.r) * d * 0.35, bx + off * 2.2, hold - d * 0.35, bx, hold); g.quadraticCurveTo(bx - off * 0.9, hold + 90, BIND.x - off * 2.5, end); };
    const c0 = mix(stemColor, i % 3 ? '#5c7048' : '#8a9a66', 0.5), w = L.extra ? 3 : isBack(it.k) ? 8 : 12;
    for (const [k, col] of [[1, dark(c0, 0.4)], [0.68, c0], [0.2, light(c0, 0.35)]]) { draw(); g.strokeStyle = css(col); g.lineWidth = w * k; g.stroke(); }
  });
}

const still = (it) => ({ x: it.x, y: it.y, z: 1, a: 0 });
/** Draw the whole bouquet on a transparent layer that is already in world space. */
export function drawBouquet(g, st, pose = still, dim = null) {
  const w = wrapLayers(st.wrap, Math.round(Math.min(1400, 1000 * Math.hypot(g.getTransform().a, g.getTransform().b))));
  g.drawImage(w.back, 0, 0, 1000, 1250);
  stems(g, st, pose);
  for (const it of st.items) {
    const L = LIB[it.k], s = sprite(it.k, it.c, it.f, it.s), p = pose(it), d = L.size * it.z * p.z, q = d * 160 / 140;
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = isBack(it.k) ? 0.26 : 0.5; g.translate(p.x + 9 + (p.lift || 0) * 14, p.y + 15 + (p.lift || 0) * 24); g.rotate(it.r + p.a); if (it.flip) g.scale(-1, 1); g.drawImage(s.shade, -q / 2, -q / 2, q, q); g.restore();
    g.save(); g.translate(p.x, p.y); g.rotate(it.r + p.a); if (it.flip) g.scale(-1, 1); g.drawImage(s.img, -d / 2, -d / 2, d, d); g.restore();
  }
  g.drawImage(w.front, 0, 0, 1000, 1250);
  if (st.items.length || st.wrap.m !== 'none') ribbon(g, st.ribbon, st.charm, st.wrap.m);
  if (st.card.on) { g.save(); g.translate(st.card.x, st.card.y); g.rotate(st.card.r); drawCard(g, st.card); g.restore(); }
}

/** Soft shadow the bouquet throws on its surroundings. */
export function drawCast(g, layer, T, st, W, H) {
  const flat = st.stand === 'flat', q = 12, a = canvas(W / q, H / q), h = a.getContext('2d');
  h.drawImage(layer, 0, 0, a.width, a.height); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#2c0b14'; h.fillRect(0, 0, a.width, a.height);
  const b = canvas(a.width / (flat ? 1 : 2), a.height / (flat ? 1 : 2)); b.getContext('2d').drawImage(a, 0, 0, b.width, b.height);
  g.save(); g.imageSmoothingQuality = 'high';
  if (flat) { g.globalAlpha = 0.4; g.drawImage(b, 20 * T.s, 26 * T.s, W, H); }
  else { g.globalAlpha = 0.2; g.drawImage(b, 74 * T.s, 34 * T.s, W, H); }
  g.restore();
  if (!flat && (st.items.length || st.wrap.m !== 'none')) softly(g, W, H, 8, (k) => { k.fillStyle = 'rgba(44,11,20,.5)'; k.beginPath(); k.ellipse(T.x + 515 * T.s, T.y + 1172 * T.s, (VESSELS[st.wrap.m]?.base || (st.wrap.m === 'none' ? 130 : 215)) * T.s, 20 * T.s, 0, 0, TAU); k.fill(); });
}

/** Finished product photograph. */
export function renderPhoto(W, H, st, { fit = 0.94, cy = 0.45 } = {}) {
  const out = canvas(W, H), g = out.getContext('2d'), s = Math.min(W / 1000, H / 1250) * fit, T = { s, x: (W - 1000 * s) / 2, y: (H - 1250 * s) * cy };
  drawScene(g, W, H, T, st);
  const layer = canvas(W, H), l = layer.getContext('2d'); l.translate(T.x, T.y); l.scale(s, s);
  if (st.stand === 'flat') { l.translate(500, 620); l.rotate(-0.16); l.translate(-500, -640); }
  drawBouquet(l, st); drawCast(g, layer, T, st, W, H); g.drawImage(layer, 0, 0);
  // lens finish: a wash of window light, a falling edge, film grain
  const a = g.createLinearGradient(0, 0, W, H); a.addColorStop(0, 'rgba(255,240,208,.2)'); a.addColorStop(0.45, 'rgba(255,240,208,0)'); a.addColorStop(1, 'rgba(45,10,25,.18)'); g.fillStyle = a; g.fillRect(0, 0, W, H);
  return out;
}

// ---- tray thumbnails -------------------------------------------------------
export function thumb(kind, id, px, ci = 0, sh = 'cone') {
  const a = canvas(px), g = a.getContext('2d');
  if (kind === 'wrap') {
    g.scale(px / 1000, px / 1000); g.translate(0, -175); const w = { m: id, c: ci, sh };
    if (id === 'none') { stems(g, { items: [-210, -130, -60, 0, 70, 140, 215].map((d) => ({ k: 'daisy', f: 0, x: 500 + d, y: 330 + Math.abs(d) * 0.5, r: d / 600, z: 1 })) }, still); ribbon(g, { st: 'band', c: 2 }, 'none'); }
    else { if (VESSELS[id]) { const z = id === 'basket' ? 1.2 : 1.6; g.translate(500, 940); g.scale(z, z); g.translate(-500, id === 'basket' ? -830 : -985); } wrapBack(g, w); wrapFront(g, w); }
  } else if (kind === 'ribbon') { if (id === 'off') return a; const s = id === 'band' ? px / 260 : px / 560; g.scale(s, s); g.translate(id === 'band' ? -370 : -220, id === 'band' ? -800 : id === 'long' ? -760 : -725); ribbon(g, { st: id, c: ci }, 'none'); }
  else if (kind === 'charm') { g.scale(px / 250, px / 250); g.translate(-375, -815); ribbon(g, { st: 'band', c: ci }, id); }
  else if (kind === 'scene') { const b = canvas(720); drawScene(b.getContext('2d'), 720, 720, { s: 0.5, x: 110, y: -30 }, { scene: id, stand: 'table' }); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, px, px); }
  else if (kind === 'card') { g.translate(px / 2, px / 2); g.rotate(-0.06); g.scale(px / 300, px / 300); drawCard(g, { st: id, msg: 'With love' }); }
  else if (kind === 'shape') { g.scale(px / 820, px / 820); g.translate(-90, -18); for (const it of id) { const d = LIB[it.k].size * it.z; g.save(); g.translate(it.x, it.y); g.rotate(it.r); g.drawImage(sprite(it.k, it.c, it.f, it.s).img, -d / 2, -d / 2, d, d); g.restore(); } }
  return a;
}
