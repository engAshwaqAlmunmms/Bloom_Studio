// One-tap silhouettes: the flowers already chosen are laid out to fill a shape.
import { LIB, isBack } from './flowers.js';
import { lean } from './lean.js';
const inHeart = (x, y) => { const X = x * 1.16, Y = -y * 1.12 + 0.12; return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 < 0; };
const inStar = (x, y) => { const d = Math.hypot(x, y), a = ((Math.atan2(x, -y) + Math.PI * 4) % (Math.PI * 2 / 5)) / (Math.PI * 2 / 5), t = Math.abs(a - 0.5) * 2; return d < 0.5 + 0.58 * t ** 1.5; };
export const SHAPES = [
  { id: 'round', name: 'Round', min: 13, in: (x, y) => x * x + (y * 1.08) ** 2 < 1 },
  { id: 'heart', name: 'Heart', min: 24, in: inHeart },
  { id: 'crescent', name: 'Crescent', min: 15, in: (x, y) => x * x + y * y < 1.05 && (x - 0.42) ** 2 + (y + 0.3) ** 2 > 0.6 },
  { id: 'wreath', name: 'Wreath', min: 16, in: (x, y) => { const d = Math.hypot(x, y); return d < 1.02 && d > 0.62; } },
  { id: 'star', name: 'Star', min: 24, in: inStar },
  { id: 'peak', name: 'Peak', min: 15, in: (x, y) => y > -1.12 && y < 0.82 && Math.abs(x) < (y + 1.2) * 0.56 },
  { id: 'fan', name: 'Fan', min: 15, in: (x, y) => { const d = Math.hypot(x, y - 1.1), a = Math.abs(Math.atan2(x, 1.1 - y)); return d < 1.95 && d > 0.75 && a < 0.72; } },
];
function cells(test, gap) { const out = []; for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { const x = (i + (j & 1) / 2) * gap, y = j * gap * 0.866; if (test(x, y)) out.push([x, y]); } return out; }
/** Returns new items; `uid` makes ids for any flowers added to complete the outline. */
export function arrange(id, items, uid, wrap = 'kraft') {
  const dy = { hatbox: 72, basket: 84, glass: 30, ceramic: 30 }[wrap] || 0;
  const S = SHAPES.find((s) => s.id === id); let blooms = items.filter((i) => !isBack(i.k) && !LIB[i.k].extra), rest = items.filter((i) => !blooms.includes(i));
  if (!blooms.length) blooms = [['rose', 0], ['rose', 1], ['peony', 0], ['ranunculus', 2]].map(([k, c]) => ({ i: uid(), k, c, f: 0, s: 0, x: 0, y: 0, r: 0, z: 1, flip: false }));
  const want = Math.max(S.min, blooms.length); let lo = 0.12, hi = 1; for (let n = 0; n < 22; n++) { const m = (lo + hi) / 2; cells(S.in, m).length >= want ? lo = m : hi = m; }
  const spots = cells(S.in, lo), kinds = blooms.length; while (blooms.length < spots.length) { const b = blooms[(blooms.length * 7 + (blooms.length / kinds | 0)) % kinds]; blooms.push({ ...b, i: uid(), s: blooms.length % 3 }); }
  spots.sort((a, b) => Math.hypot(...b) - Math.hypot(...a));
  const d = lo * 285 * 1.42, list = blooms.slice(0, Math.max(spots.length, kinds)).map((b, n) => { const [x, y] = spots[n % spots.length], o = { ...b, x: 500 + x * 305, y: 425 + dy + y * 270, z: Math.min(1.3, d / LIB[b.k].size) }; o.r = lean(o) * 0.6; return o; });
  const back = rest.filter((i) => isBack(i.k)), top = rest.filter((i) => !isBack(i.k)); back.forEach((o, n) => { const a = back.length < 2 ? 0 : (n / (back.length - 1) - 0.5) * 1.9; o.x = 500 + Math.sin(a) * 350; o.y = 625 + dy - Math.cos(a) * 400; o.r = lean(o); });
  return [...back, ...list, ...top];
}
