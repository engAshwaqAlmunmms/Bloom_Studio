// The wider garden: more blooms, greenery and decorative picks, painted like those in flowers.js.
import { TAU, css, mix, dark, light, petal, at, ball, stroke, smooth } from './paint.js';

const R = 236;
const pal = (name, ...c) => ({ name, c });
const ring = (g, n, spin, r, jit, fn) => { for (let i = 0; i < n; i++) { const a = spin + (i / n) * TAU + (r() - 0.5) * jit; at(g, 0, 0, a, () => fn(a, i)); } };
const spiral = (n, rad, pow, fn) => { for (let i = 0; i < n; i++) { const t = i / n; fn(t, i * 2.39996, rad * (1 - t) ** pow); } };
const stamens = (g, r, n, inner, outer, line, tip, size) => { for (let i = 0; i < n; i++) { const a = r() * TAU, d = inner + (outer - inner) * Math.sqrt(r()), x = Math.cos(a) * d, y = Math.sin(a) * d; g.beginPath(); g.moveTo(x * 0.2, y * 0.2); g.lineTo(x, y); g.strokeStyle = css(line, 0.7); g.lineWidth = 1.6; g.stroke(); ball(g, x, y, size * (0.7 + r() * 0.6), tip, 0.4); } };
function star(g, x, y, s, c, r, n = 5, o = {}) { const a0 = r() * TAU; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU; at(g, x, y, a, () => petal(g, { L: s, W: s * 0.4, p: 1.5, q: 0.5, col: [c[0], c[1], c[2]], a, r, veins: 4, vein: 0.16, crease: 0.12, rim: 0.4, shadow: 0.4, blur: 5, ...o })); } }
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * 0.92); g.bezierCurveTo(-s * 0.35, s * 0.55, -s, s * 0.15, -s, -s * 0.32); g.bezierCurveTo(-s, -s * 0.98, -s * 0.18, -s * 0.98, 0, -s * 0.4); g.bezierCurveTo(s * 0.18, -s * 0.98, s, -s * 0.98, s, -s * 0.32); g.bezierCurveTo(s, s * 0.15, s * 0.35, s * 0.55, 0, s * 0.92); g.closePath(); }

export const GARDEN = {
  ranunculus(g, c, r, f) {
    const rings = f ? 8 : 13; let spin = r() * TAU;
    for (let k = 0; k < rings; k++) { const d = k / (rings - 1), L = R * (0.95 - d * (f ? 0.5 : 0.76)), n = Math.round(9 - d * 4); spin += 0.45; ring(g, n, spin, r, 0.2, (a) => petal(g, { L, W: L * 0.62, p: 2.5, q: 0.4, col: [dark(c[0], 0.1), mix(c[1], c[0], d * 0.4), mix(c[2], c[1], d * 0.55)], a, r, veins: 7, vein: 0.07, crease: 0, rim: 0.65, shadow: 0.5, blur: 11, taper: 0.5, ruffle: 0.02 })); }
    if (f) { stamens(g, r, 120, R * 0.12, R * 0.32, '#3b2a22', '#54382b', 4.5); ball(g, 0, 0, R * 0.12, '#6f8446', 0.5); }
    else { ball(g, 0, 0, R * 0.1, '#93a35a', 0.5); ring(g, 5, 0, r, 0.3, (a) => petal(g, { L: R * 0.14, W: R * 0.07, p: 2, q: 0.45, col: ['#7c8f49', '#a3b168', '#c9d294'], a, r, veins: 2, blur: 5 })); }
  },
  dahlia(g, c, r, f) {
    const n = f ? 190 : 118, w = f ? 0.085 : 0.15;
    const h = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.78); h.addColorStop(0, css(dark(c[0], 0.2))); h.addColorStop(1, css(dark(c[0], 0.35))); g.fillStyle = h; g.beginPath(); g.arc(0, 0, R * 0.74, 0, TAU); g.fill();
    spiral(n, R * 0.7, 0.62, (t, a, d) => { const b = a + Math.PI / 2, L = R * (f ? 0.2 : 0.34) * (1.05 - t * 0.62); at(g, Math.cos(a) * d * (f ? 1.08 : 0.9), Math.sin(a) * d * (f ? 1.08 : 0.9), b, () => petal(g, { L, W: R * w * (1 - t * 0.6), p: f ? 1.7 : 1.25, q: f ? 0.45 : 0.68, col: [dark(c[0], 0.22), mix(c[0], c[1], 0.65 - t * 0.2), mix(c[2], c[1], t * 0.6)], a: b, r, veins: 5, vein: 0.16, crease: 0.28, rim: 0.45, shadow: 0.5, blur: 8 })); });
    ring(g, 6, 0.3, r, 0.2, (a) => petal(g, { L: R * 0.15, W: R * 0.055, p: 1.3, q: 0.6, col: [dark(c[0], 0.3), c[0], mix(c[0], c[1], 0.7)], a, r, veins: 3, blur: 6 }));
  },
  anemone(g, c, r, f) {
    const rows = f ? [[10, 0.97, 0.3], [9, 0.8, 0.27], [8, 0.62, 0.22]] : [[6, 0.97, 0.46], [5, 0.86, 0.42]];
    rows.forEach(([n, l, w], k) => ring(g, n, k * 0.5 + r(), r, 0.2, (a) => petal(g, { L: R * l, W: R * w, p: 1.75, q: 0.46, col: [c[0], c[1], c[2]], a, r, veins: 13, vein: 0.15, crease: 0.08, rim: 0.5, shadow: 0.42, blur: 16, ruffle: 0.035 })));
    const h = g.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 0.34); h.addColorStop(0, css(c[3], 0.5)); h.addColorStop(1, css(c[3], 0)); g.fillStyle = h; g.beginPath(); g.arc(0, 0, R * 0.34, 0, TAU); g.fill();
    stamens(g, r, 110, R * 0.17, R * 0.31, c[3], dark(c[3], 0.2), 5); ball(g, 0, 0, R * 0.13, c[3], 0.6);
    for (let i = 0; i < 60; i++) { const d = R * 0.12 * Math.sqrt(i / 60), a = i * 2.4; ball(g, Math.cos(a) * d, Math.sin(a) * d, 3, light(c[3], 0.16), 0.2); }
  },
  carnation(g, c, r, f) {
    const n = f ? 56 : 88;
    ring(g, 11, r(), r, 0.3, (a) => petal(g, { L: R * 0.96, W: R * 0.36, p: 2.3, q: 0.42, N: 40, fringe: 0.09, col: [c[0], c[1], c[2]], a, r, veins: 13, vein: 0.18, crease: 0, ruffle: 0.07, shadow: 0.45, blur: 14 }));
    spiral(n, R * 0.56, 0.6, (t, a, d) => { const b = a + Math.PI / 2 + (r() - 0.5) * 0.9, L = R * (0.46 - t * 0.2); at(g, Math.cos(a) * d * 0.8, Math.sin(a) * d * 0.8, b, () => petal(g, { L, W: L * 0.6, p: 2.2, q: 0.42, N: 34, fringe: 0.14, col: [dark(c[0], 0.25), mix(c[0], c[1], 0.4 + r() * 0.5), f && r() < 0.6 ? light(c[2], 0.5) : mix(c[1], c[2], r())], a: b, r, veins: 7, vein: 0.16, crease: 0, ruffle: 0.14, rim: 0.5, shadow: 0.5, blur: 8 })); });
  },
  calla(g, c, r, f) {
    const y = R * 0.92, P = (a, L, W, o) => at(g, 0, y, a, () => petal(g, { L: R * L, W: R * W, p: 1.25, q: 0.6, col: [mix(c[0], '#8fa065', 0.45), c[1], c[2]], a, r, veins: 15, vein: 0.14, crease: 0, rim: 0.75, shadow: 0.5, blur: 18, taper: 0.28, ...o }));
    P(f ? 0.06 : 0.1, 1.8, 0.58, { q: 0.66, bend: 0.1, col: [dark(c[0], 0.3), mix(c[0], c[1], 0.6), c[2]], tone: -0.06 });
    g.save(); stroke(g, [[6, y - R * 0.5], [10, y - R * 0.95], [22, y - R * 1.3]], 27, c[3]); for (let i = 0; i < 170; i++) { const t = r(); ball(g, 8 + t * 14 + (r() - 0.5) * 22, y - R * (0.6 + t * 0.7), 2.6, light(c[3], r() * 0.4), 0.2); } g.restore();
    P(-0.2, 1.12, 0.4, { bend: -0.24, taper: 0.4 }); P(0.17, 0.98, 0.38, { bend: 0.22, taper: 0.45 });
  },
  iris(g, c, r) {
    const P = (a, L, W, o = {}) => at(g, 0, R * 0.06, a, () => petal(g, { L: R * L, W: R * W, p: 1.8, q: 0.48, col: [c[0], c[1], c[2]], a, r, veins: 15, vein: 0.26, crease: 0.1, ruffle: 0.06, rim: 0.5, shadow: 0.5, blur: 16, ...o }));
    P(-0.5, 0.95, 0.4, { tone: 0.05 }); P(0.5, 0.95, 0.4, { tone: 0.02 }); P(0, 1, 0.44, { tone: 0.08 });
    const low = { col: [dark(c[0], 0.1), mix(c[0], c[1], 0.5), c[1]] };
    for (const [a, L, W] of [[2.05, 0.95, 0.4], [-2.05, 0.95, 0.4], [Math.PI, 0.92, 0.46]]) { P(a, L, W, low); at(g, 0, R * 0.06, a, () => { petal(g, { L: R * 0.6, W: R * 0.13, p: 1.1, q: 0.7, col: [c[3], mix(c[3], '#fff6dc', 0.5), '#fff8e6'], a, r, veins: 9, vein: 0.4, shadow: 0, rim: 0 }); for (let i = 0; i < 46; i++) { const t = i / 46; ball(g, (r() - 0.5) * 18, -R * 0.42 * t, 4 - t * 2, c[3], 0.25); } }); }
    for (const a of [0, 2.1, -2.1]) P(a, 0.3, 0.1, { col: [c[1], c[2], c[2]], veins: 3 });
  },
  poppy(g, c, r, f) {
    const P = (a, l, w) => petal(g, { L: R * l, W: R * w, p: 2.3, q: 0.4, col: [dark(c[0], 0.2), c[1], c[2]], a, r, veins: 19, vein: 0.2, crease: 0, ruffle: 0.075, rim: 0.55, shadow: 0.5, blur: 18, taper: 0.4, N: 26 });
    if (f) ring(g, 8, 0.2, r, 0.3, (a) => P(a, 0.95, 0.5));
    for (const b of [0, Math.PI / 2]) for (const s of [0, Math.PI]) at(g, 0, 0, b + s + 0.2, (a) => P(a, f ? 0.78 : 0.96, f ? 0.6 : 0.78));
    ring(g, 6, 0, r, 0.1, (a) => petal(g, { L: R * 0.3, W: R * 0.12, col: [c[3], c[3], dark(c[0], 0.2)], a, r, veins: 3, shadow: 0, rim: 0 }));
    stamens(g, r, 130, R * 0.13, R * 0.31, dark(c[3], 0.1), c[3] === '#2a1820' ? '#3a2430' : '#dbac3f', 4.4);
    ball(g, 0, 0, R * 0.12, '#a5b277', 0.6); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 0.1, Math.sin(a) * R * 0.1); g.strokeStyle = css('#56663a', 0.85); g.lineWidth = 3; g.stroke(); }
  },
  camellia(g, c, r, f) {
    const rings = f ? 5 : 9;
    for (let k = 0; k < rings; k++) { const d = k / (f ? 9 : rings), L = R * (0.96 - d * 0.82); ring(g, k > 6 ? 5 : 8, k * Math.PI / 8, r, 0.04, (a) => petal(g, { L, W: L * 0.44, p: 1.8, q: 0.46, col: [c[0], mix(c[1], c[0], d * 0.3), f && k % 2 ? light(c[2], 0.5) : c[2]], a, r, veins: 9, vein: 0.1, crease: 0.1, rim: 0.6, shadow: 0.42, blur: 10, notch: 0.05 })); }
    if (f) stamens(g, r, 120, 0, R * 0.27, '#e5c877', '#e9bd4b', 5);
  },
  magnolia(g, c, r) {
    [[6, 0.98, 0.34], [5, 0.86, 0.32], [3, 0.58, 0.27]].forEach(([n, l, w], k) => ring(g, n, 0.5 * k + 0.2, r, 0.18, (a) => petal(g, { L: R * l, W: R * w, p: 1.55, q: 0.55, col: [c[0], c[1], c[2]], a, r, veins: 11, vein: 0.13, crease: 0.18, rim: 0.55, shadow: 0.46, blur: 17, bend: (r() - 0.5) * 0.12 })));
    ring(g, 26, 0, r, 0.1, (a) => petal(g, { L: R * 0.2, W: R * 0.022, col: ['#a8475a', '#cf7c7f', '#e9b9ab'], a, r, veins: 1, blur: 4 }));
    spiral(46, R * 0.1, 0.5, (t, a, d) => ball(g, Math.cos(a) * d, Math.sin(a) * d - t * 18, 6.5, mix('#8fa05a', '#cfd493', t), 0.4));
  },
  lotus(g, c, r, f) {
    g.scale(0.84, 0.94); const y = R * 0.66, P = (a, L, W, o = {}) => at(g, 0, y, a, () => petal(g, { L: R * L, W: R * W, p: 1.25, q: 0.7, col: [mix(c[0], '#e9dfae', 0.5), c[1], c[2]], a, r, veins: 13, vein: 0.2, crease: 0.12, rim: 0.6, shadow: 0.48, blur: 15, taper: 0.35, ...o }));
    const back = { tone: -0.08, col: [c[1], c[1], mix(c[2], c[0], 0.25)] };
    for (const a of [-0.2, 0.2, -0.58, 0.58]) P(a, 1.5, 0.28, back);
    for (const a of [-0.95, 0.95, -0.38, 0.38, 0]) P(a, 1.4, 0.3, { tone: -0.02 });
    if (f) { stamens(g, r, 0, 0, 0, c[0], c[0], 1); g.save(); g.translate(0, y - R * 0.62); for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * R * 0.5; stroke(g, [[x * 0.4, 40], [x, -10 - r() * 34]], 4, '#e3bd55'); } ball(g, 0, -8, R * 0.13, '#b4b55a', 0.5); g.restore(); }
    for (const a of [-1.36, 1.36]) P(a, 1.12, 0.22, { bend: a < 0 ? 0.16 : -0.16 });
    for (const [a, l] of f ? [[-1.05, 1], [1.05, 1], [-0.55, 0.78], [0.55, 0.78], [0, 0.66]] : [[-1.05, 1.06], [1.05, 1.06], [-0.6, 1.12], [0.6, 1.12], [-0.22, 1.16], [0.24, 1.16], [0, 1]]) P(a, l, 0.27);
  },
  protea(g, c, r) {
    for (const [n, l, w] of [[16, 0.98, 0.15], [15, 0.88, 0.15], [14, 0.76, 0.14], [13, 0.64, 0.13]]) ring(g, n, r() * 3, r, 0.12, (a) => petal(g, { L: R * l, W: R * w, p: 1.35, q: 0.72, col: [dark(c[0], 0.1), c[1], c[2]], a, r, veins: 7, vein: 0.18, crease: 0.26, rim: 0.6, shadow: 0.5, blur: 11 }));
    ball(g, 0, 0, R * 0.36, mix(c[3], c[0], 0.3), 0.6);
    for (let i = 900; i > 0; i--) { const t = i / 900, d = R * 0.42 * Math.sqrt(t), a = i * 2.39996, x = Math.cos(a), y = Math.sin(a), l = 16 + t * 16; g.beginPath(); g.moveTo(x * d, y * d); g.lineTo(x * (d + l * t) + 2, y * (d + l * t) - 5); g.strokeStyle = css(mix(c[3], r() < 0.5 ? '#fffaf0' : c[0], r() * 0.55), 0.8); g.lineWidth = 2; g.stroke(); }
    ball(g, 0, -4, R * 0.07, mix(c[0], c[3], 0.4), 0.3);
  },
  daffodil(g, c, r, f) {
    const rows = f ? [[6, 1, 0.3], [6, 0.82, 0.28], [6, 0.64, 0.24]] : [[3, 0.98, 0.34], [3, 0.98, 0.36]];
    rows.forEach(([n, l, w], k) => ring(g, n, k * Math.PI / 3, r, 0.1, (a) => petal(g, { L: R * l, W: R * w, p: 1.35, q: 0.6, col: [c[0], c[1], c[2]], a, r, veins: 11, vein: 0.16, crease: 0.24, rim: 0.5, shadow: 0.42, blur: 16, ruffle: 0.02 })));
    ring(g, 14, 0, r, 0.1, (a) => petal(g, { L: R * 0.42, W: R * 0.14, p: 2.6, q: 0.4, N: 26, fringe: 0.05, col: [dark(c[3], 0.35), c[3], light(c[3], 0.3)], a, r, veins: 5, vein: 0.2, crease: 0, ruffle: 0.1, rim: 0.7, shadow: 0.5, blur: 9 }));
    const h = g.createRadialGradient(0, 0, 4, 0, 0, R * 0.27); h.addColorStop(0, css(dark(c[3], 0.6))); h.addColorStop(1, css(dark(c[3], 0.4), 0)); g.fillStyle = h; g.beginPath(); g.arc(0, 0, R * 0.27, 0, TAU); g.fill(); stamens(g, r, 6, R * 0.05, R * 0.1, '#e8d27a', '#f2dc86', 7);
  },
  hibiscus(g, c, r, f) {
    if (f) ring(g, 5, 0.5, r, 0.1, (a) => petal(g, { L: R * 0.98, W: R * 0.5, p: 1.9, q: 0.45, N: 28, col: [c[3], c[1], c[2]], a, r, veins: 15, vein: 0.2, ruffle: 0.08, blur: 18 }));
    ring(g, 5, 0, r, 0.06, (a) => petal(g, { L: R * (f ? 0.82 : 0.98), W: R * 0.55, p: 1.95, q: 0.44, N: 28, col: [c[3], c[1], c[2]], a, r, veins: 19, vein: 0.24, crease: 0.08, ruffle: 0.07, rim: 0.5, shadow: 0.48, blur: 20 }));
    const h = g.createRadialGradient(0, 0, 4, 0, 0, R * 0.42); h.addColorStop(0, css(dark(c[3], 0.25))); h.addColorStop(0.45, css(c[3], 0.75)); h.addColorStop(1, css(c[3], 0)); g.fillStyle = h; g.beginPath(); g.arc(0, 0, R * 0.42, 0, TAU); g.fill();
    const p = [[0, 0], [R * 0.18, -R * 0.2], [R * 0.4, -R * 0.52]]; g.save(); g.shadowColor = 'rgba(50,10,20,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 8; stroke(g, p, 15, light(c[1], 0.45)); g.restore();
    for (let i = 0; i < 70; i++) { const t = 0.35 + r() * 0.62, x = R * 0.4 * t ** 0.95, y = -R * 0.52 * t ** 1.15, a = r() * TAU, d = 9 + r() * 15; stroke(g, [[x, y], [x + Math.cos(a) * d, y + Math.sin(a) * d]], 2, '#f3d9a8'); ball(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 4.6, '#ecbd49', 0.35); }
    for (let i = 0; i < 5; i++) { const a = -1.6 + i * 0.42; ball(g, R * 0.4 + Math.cos(a) * 19, -R * 0.52 + Math.sin(a) * 19, 6, c[3], 0.4); }
  },
  spidermum(g, c, r) {
    [[44, 1, 0.034], [40, 0.88, 0.033], [34, 0.72, 0.032], [28, 0.55, 0.03], [20, 0.36, 0.028]].forEach(([n, l, w], k) => ring(g, n, k * 0.4, r, 0.16, (a) => petal(g, { L: R * l * (0.86 + r() * 0.14), W: R * w, p: 2.4, q: 0.42, col: [mix(c[0], c[1], 0.4), c[1], c[2]], a, r, veins: 1, vein: 0.2, crease: 0.3, rim: 0.5, shadow: 0.42, blur: 6, taper: 0.7, bend: (r() - 0.5) * 0.5 })));
    spiral(30, R * 0.12, 0.5, (t, a, d) => ball(g, Math.cos(a) * d, Math.sin(a) * d, 6, mix(c[3], c[1], t * 0.5), 0.35));
  },
  blossom(g, c, r, f) {
    const b = [[0, R * 0.95], [-R * 0.12, R * 0.45], [R * 0.06, -R * 0.05], [-R * 0.06, -R * 0.5], [R * 0.08, -R * 0.9]], w = '#6b4a3c'; stroke(g, b, 12, w);
    const ends = [[-0.02, 0.28, -0.42, -0.02], [0.03, 0, 0.46, -0.28], [-0.02, -0.36, -0.36, -0.66], [0.02, -0.48, 0.36, -0.76]].map(([x, y, X, Y]) => { stroke(g, [[x * R, y * R], [(x + X) / 2 * R, (y + Y) / 2 * R + 12], [X * R, Y * R]], 7, w); return [x, y, X, Y]; }), spots = [];
    for (const [x, y, X, Y] of ends) for (let i = 0; i < 5; i++) { const t = 0.35 + i * 0.16; spots.push([(x + (X - x) * t) * R + (r() - 0.5) * 34, (y + (Y - y) * t) * R + (r() - 0.5) * 34]); }
    for (let i = 0; i < 9; i++) spots.push([(r() - 0.5) * 40, R * (0.2 - i * 0.13)]);
    for (let i = 0; i < 9; i++) { const [x, y] = spots[r() * spots.length | 0], a = r() * TAU; at(g, x, y, a, () => petal(g, { L: 46, W: 15, p: 1.2, q: 0.8, col: f ? ['#6a4236', '#93604e', '#bb8a74'] : ['#62794a', '#8aa06a', '#b5c592'], a, r, blur: 5 })); }
    for (const [x, y] of spots) { if (r() < 0.16) { ball(g, x, y, 11, c[0], 0.4); continue; } const s = 34 + r() * 14; star(g, x, y, s, c, r, 5, { W: s * 0.5, p: 1.8, q: 0.46, notch: 0.12 }); if (f) star(g, x, y, s * 0.68, c, r, 5, { W: s * 0.36, p: 1.8, notch: 0.1 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; stroke(g, [[x, y], [x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36]], 1.5, c[0]); ball(g, x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36, 2.6, '#d9a441', 0.2); } }
  },
  jasmine(g, c, r, f) {
    const X = (t) => Math.sin(t * 3) * R * 0.13, Y = (t) => R * (0.95 - t * 1.75); stroke(g, [0, 0.25, 0.5, 0.75, 1].map((t) => [X(t), Y(t)]), 6, '#647a45');
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const t = 0.1 + i * 0.1, a = s * (1.05 - t * 0.4) + (r() - 0.5) * 0.3; at(g, X(t), Y(t), a, () => petal(g, { L: R * (0.42 - t * 0.14), W: R * (0.1 - t * 0.03), p: 1.05, q: 0.82, col: ['#3f5c34', '#648050', '#97ad7a'], a, r, crease: 0.45, blur: 8 })); }
    for (let i = 0; i < 21; i++) { const t = 0.2 + r() * 0.8, s = r() < 0.5 ? -1 : 1, x = X(t) + s * R * (0.08 + r() * (0.36 - t * 0.14)), y = Y(t) - r() * 26; stroke(g, [[X(t), Y(t) + 14], [(x + X(t)) / 2, y + 12], [x, y]], 3, '#7c9059'); if (r() < 0.22) { at(g, x, y, s * 0.5, (a) => petal(g, { L: 34, W: 8, p: 1.7, col: [c[0], c[1], c[2]], a, r, veins: 1, blur: 4 })); continue; } const z = 28 + r() * 10; star(g, x, y, z, c, r, 6, { W: z * 0.27, p: 1.25, q: 0.62 }); if (f) star(g, x, y, z * 0.66, c, r, 6, { W: z * 0.22 }); ball(g, x, y, 4.5, '#d9c668', 0.3); }
  },
  delphinium(g, c, r) {
    stroke(g, [[0, R * 0.95], [5, 0], [0, -R * 0.94]], 9, '#6d8350');
    for (const s of [-1, 1]) at(g, 0, R * 0.72, s * 0.9, (a) => petal(g, { L: R * 0.42, W: R * 0.09, p: 1, q: 0.85, col: ['#4f6a3d', '#74905a', '#a0b580'], a, r }));
    for (let i = 44; i > 0; i--) { const t = i / 44, y = R * 0.56 - (1 - t) * R * 1.5, w = 0.3 * Math.sin(Math.min(1, t * 1.25 + 0.12) * 1.8), x = Math.sin(i * 2.4) * R * w, s = R * (0.07 + 0.12 * t); if (t < 0.16) { ball(g, x * 0.4, y, s * 0.8, mix(c[1], '#8fa36a', 0.45), 0.4); continue; } star(g, x, y, s, [c[0], mix(c[1], c[0], r() * 0.35), c[2]], r, 5, { W: s * 0.52, p: 1.7, q: 0.5, tone: -x / R * 0.2 }); star(g, x, y, s * 0.36, ['#f8f3e4', c[3], '#fffaf0'], r, 4, { W: s * 0.18, shadow: 0.3 }); }
  },
  // greenery
  monstera(g, c, r) {
    stroke(g, [[0, R * 0.95], [0, R * 0.3]], 9, '#5f7a45');
    g.save(); g.translate(0, R * 0.42); const half = [[0, 0], [30, 44], [86, 52], [142, 18], [176, -42], [186, -110], [168, -184], [124, -254], [64, -304], [0, -330]], pts = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
    g.shadowColor = 'rgba(20,30,15,.4)'; g.shadowBlur = 14; g.shadowOffsetY = 5; smooth(g, pts); const f = g.createLinearGradient(-160, -300, 160, 40); f.addColorStop(0, css(c[2])); f.addColorStop(0.45, css(c[1])); f.addColorStop(1, css(c[0])); g.fillStyle = f; g.fill(); g.shadowColor = 'transparent'; g.save(); g.clip();
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const y = -10 - i * 37; for (const [d, k, w] of [[0, dark(c[0], 0.3), 4], [-2.5, c[2], 2]]) { g.beginPath(); g.moveTo(0, y + d); g.quadraticCurveTo(s * 90, y - 22 + d, s * 190, y - 2 - i * 7 + d); g.strokeStyle = css(k, 0.5); g.lineWidth = w; g.stroke(); } }
    g.restore(); stroke(g, [[0, 6], [0, -170], [0, -318]], 6, c[2]); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { g.save(); g.translate(s * 208, -2 - i * 47); g.rotate(s * (0.08 + i * 0.1)); g.beginPath(); g.ellipse(0, 0, 108 - Math.abs(i - 2) * 9, 10, 0, 0, TAU); g.fill(); g.restore(); if (i % 2) { g.beginPath(); g.ellipse(s * 52, -24 - i * 45, 17, 7, s * -0.3, 0, TAU); g.fill(); } } g.restore();
  },
  palm(g, c, r) {
    stroke(g, [[0, R * 0.95], [0, R * 0.4]], 10, c[0]);
    for (let i = 0; i < 25; i++) { const u = (i / 24 - 0.5) * 2, a = u * 1.25; at(g, 0, R * 0.46, a, () => petal(g, { L: R * (1.42 - Math.abs(u) * 0.5), W: R * 0.075, p: 1.5, q: 0.75, col: [c[0], i % 2 ? c[1] : mix(c[1], c[0], 0.3), c[2]], a, r, veins: 3, vein: 0.25, crease: 0.4, rim: 0.4, shadow: 0.35, blur: 7 })); }
  },
  cotton(g, c, r) {
    const arm = (x, y, X, Y) => { stroke(g, [[x, y], [(x + X) / 2 + 8, (y + Y) / 2], [X, Y]], 6, '#7a5a44'); return [X * 1, Y * 1]; };
    stroke(g, [[0, R * 0.95], [6, 0], [0, -R * 0.62]], 8, '#7a5a44');
    for (const [x, y] of [arm(3, R * 0.4, -R * 0.32, R * 0.12), arm(5, R * 0.1, R * 0.34, -R * 0.2), arm(4, -R * 0.2, -R * 0.28, -R * 0.45), [0, -R * 0.68]]) { for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.62; at(g, x, y + 8, a, () => petal(g, { L: 56, W: 17, p: 1, q: 0.85, col: ['#5e4030', '#8a6348', '#b8916e'], a, r, blur: 5 })); } for (const [dx, dy, s] of [[-22, 0, 31], [22, 2, 31], [0, -22, 33], [0, 10, 30]]) { const q = g.createRadialGradient(x + dx - 9, y + dy - 11, 3, x + dx, y + dy, s); q.addColorStop(0, css(c[2])); q.addColorStop(0.6, css(c[1])); q.addColorStop(1, css(c[0])); g.fillStyle = q; g.beginPath(); g.arc(x + dx, y + dy, s, 0, TAU); g.fill(); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(x + dx + (r() - 0.5) * 34, y + dy + (r() - 0.5) * 34, 5 + r() * 10, r() * 6, r() * 6 + 2); g.strokeStyle = css(r() < 0.6 ? c[2] : c[0], 0.35); g.lineWidth = 1.5; g.stroke(); } } }
  },
  bunnytail(g, c, r) {
    for (const [x, y, s] of [[-0.3, -0.36, 0.86], [0.3, -0.28, 0.82], [0.02, -0.62, 1], [-0.12, 0.02, 0.74]]) { stroke(g, [[0, R * 0.95], [x * R * 0.5, R * 0.3], [x * R, y * R + 30]], 4, '#a99a6c'); g.save(); g.translate(x * R, y * R); g.rotate(x * 0.7); g.scale(s, s); ball(g, 0, 0, 34, c[1], 0); for (let i = 0; i < 620; i++) { const t = r(), a = (r() - 0.5) * 2.6, w = Math.sin(Math.PI * (0.1 + t * 0.86)) * 36, X = (r() - 0.5) * 2 * w, Y = 58 - t * 122; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.sin(a) * 17 + X * 0.25, Y - 15 - r() * 13); g.strokeStyle = css(mix(X > 0 ? c[0] : c[2], c[1], r() * 0.8), 0.6); g.lineWidth = 1.5; g.stroke(); } g.restore(); }
  },
  wheat(g, c, r) {
    for (const [b, h] of [[-0.42, 0.88], [0.42, 0.84], [0.03, 1]]) { const X = (t) => b * R * t * t, Y = (t) => R * 0.95 - t * R * 1.5 * h; stroke(g, [0, 0.3, 0.6, 1].map((t) => [X(t), Y(t)]), 5, c[0]); for (let i = 0; i < 13; i++) for (const s of i === 12 ? [0] : [-1, 1]) { const t = 0.6 + i / 13 * 0.42, a = b * 0.8 + s * 0.5; g.beginPath(); g.moveTo(X(t), Y(t)); g.lineTo(X(t) + Math.sin(a * 0.75) * 125, Y(t) - Math.cos(a * 0.75) * 125); g.strokeStyle = css(c[2], 0.75); g.lineWidth = 1.5; g.stroke(); at(g, X(t), Y(t), a, () => petal(g, { L: 44, W: 11, p: 1.1, q: 0.75, col: c, a, r, veins: 3, crease: 0.35, blur: 5 })); } }
  },
  // decorative picks
  butterfly(g, c, r) {
    for (const s of [-1, 1]) { for (const [a, L, W, y] of [[2.05, 0.66, 0.27, 12], [0.95, 0.98, 0.37, -8]]) at(g, 0, y, s * a, () => { petal(g, { L: R * L, W: R * W, p: 1.75, q: 0.5, col: [c[0], c[1], c[2]], a: s * a, r, veins: 11, vein: 0.5, crease: 0.1, rim: 0.9, shadow: 0.45, blur: 16, bend: s * -0.08 }); for (let i = 0; i < 5; i++) ball(g, (i - 2) * R * W * 0.34, -R * L * (0.84 - Math.abs(i - 2) * 0.05), 6, light(c[2], 0.5), 0.2); }); stroke(g, [[0, -50], [s * 18, -96], [s * 44, -126]], 3, dark(c[0], 0.4)); ball(g, s * 44, -126, 5, dark(c[0], 0.3), 0.2); }
    for (let i = 0; i < 9; i++) ball(g, 0, -44 + i * 14, i < 3 ? 11 : 9 - i * 0.5, dark(c[0], 0.35), 0.3);
  },
  heart(g, c) {
    g.save(); g.translate(0, -R * 0.1); g.shadowColor = css(dark(c[0], 0.7), 0.5); g.shadowBlur = 20; g.shadowOffsetY = 10; heartPath(g, R * 0.8); const f = g.createRadialGradient(-R * 0.36, -R * 0.42, 8, 0, 0, R * 1.05); f.addColorStop(0, css(c[2])); f.addColorStop(0.4, css(c[1])); f.addColorStop(1, css(dark(c[0], 0.15))); g.fillStyle = f; g.fill(); g.shadowColor = 'transparent'; g.clip(); heartPath(g, R * 0.8); g.strokeStyle = css(light(c[2], 0.5), 0.5); g.lineWidth = 10; g.stroke();
    g.save(); g.translate(-R * 0.42, -R * 0.42); g.rotate(-0.7); g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.ellipse(0, 0, R * 0.17, R * 0.07, 0, 0, TAU); g.fill(); g.restore(); g.restore();
  },
  pearlspray(g, c, r) {
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, n = 6; let x = 0, y = R * 0.95; const X = (t) => u * R * 0.82 * t ** 1.5, Y = (t) => R * 0.95 - R * (1.72 - Math.abs(u) * 0.55) * t; g.beginPath(); for (let t = 0; t <= 1; t += 0.05) g.lineTo(X(t), Y(t)); g.strokeStyle = css(c[0]); g.lineWidth = 2; g.stroke(); for (let k = 0; k < n; k++) { const t = 0.5 + k * 0.1; x = X(t); y = Y(t); ball(g, x, y, 7 + k * 1.7 + r() * 2, c[1], 0.45); } }
  },
  crown(g, c) {
    const W = R * 0.82, f = g.createLinearGradient(-W, 0, W, 0); for (const [t, k] of [[0, c[0]], [0.18, c[2]], [0.36, c[1]], [0.6, c[0]], [0.8, c[2]], [1, c[0]]]) f.addColorStop(t, css(k));
    g.save(); g.shadowColor = 'rgba(50,25,0,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8; const tips = [[-1.08, -0.42], [-0.55, -0.62], [0, -0.78], [0.55, -0.62], [1.08, -0.42]]; g.beginPath(); g.moveTo(-W, R * 0.36); tips.forEach(([x, y], i) => { g.lineTo(x * W, y * R); if (i < 4) g.quadraticCurveTo((x + 0.2) * W, R * 0.02, (x + tips[i + 1][0]) / 2 * W, R * 0.04), g.quadraticCurveTo((tips[i + 1][0] - 0.2) * W, R * 0.02, tips[i + 1][0] * W, tips[i + 1][1] * R); }); g.lineTo(W, R * 0.36); g.quadraticCurveTo(0, R * 0.6, -W, R * 0.36); g.fillStyle = f; g.fill(); g.strokeStyle = css(light(c[2], 0.5), 0.8); g.lineWidth = 3; g.stroke(); g.restore();
    for (const d of [0, 46]) { g.beginPath(); g.moveTo(-W, R * 0.36 - d); g.quadraticCurveTo(0, R * 0.6 - d, W, R * 0.36 - d); g.strokeStyle = css(dark(c[0], 0.2), 0.7); g.lineWidth = 4; g.stroke(); }
    for (let i = 0; i < 9; i++) { const u = (i / 8 - 0.5) * 2; ball(g, u * W * 0.9, R * (0.36 - 0.1 + 0.12 * (1 - u * u)), i % 2 ? 9 : 14, i % 2 ? '#f3ece2' : c[3], 0.5); } tips.forEach(([x, y]) => ball(g, x * W, y * R, 15, '#f6efe5', 0.5)); ball(g, 0, -R * 0.16, 19, c[3], 0.5);
  },
  feather(g, c, r) {
    const X = (t) => Math.sin(t * 2.4) * R * 0.2 - R * 0.06, Y = (t) => R * 0.95 - t * R * 1.85;
    for (let i = 0; i < 520; i++) { const t = 0.2 + i / 520 * 0.79, s = i % 2 ? 1 : -1, l = R * 0.4 * Math.sin(Math.PI * Math.min(1, (t - 0.1) * 1.08)) ** 0.7 * (0.88 + r() * 0.16), a = s * (0.95 - t * 0.35); g.beginPath(); g.moveTo(X(t), Y(t)); g.quadraticCurveTo(X(t) + Math.sin(a) * l * 0.6, Y(t) - Math.cos(a) * l * 0.25, X(t) + Math.sin(a) * l, Y(t) - Math.cos(a) * l * 1.1); g.strokeStyle = css(mix(s < 0 ? c[2] : c[1], c[0], r() * 0.4), 0.72); g.lineWidth = 2.6; g.stroke(); }
    stroke(g, [0, 0.25, 0.5, 0.75, 1].map((t) => [X(t), Y(t)]), 5, light(c[1], 0.4));
  },
  strawberry(g, c, r) {
    const y = -R * 0.5; g.save(); g.shadowColor = css(dark(c[0], 0.7), 0.5); g.shadowBlur = 20; g.shadowOffsetY = 9; smooth(g, [[0, R * 0.82], [-R * 0.3, R * 0.55], [-R * 0.58, R * 0.05], [-R * 0.62, -R * 0.35], [-R * 0.34, -R * 0.58], [0, -R * 0.52], [R * 0.34, -R * 0.58], [R * 0.62, -R * 0.35], [R * 0.58, R * 0.05], [R * 0.3, R * 0.55]]); const f = g.createRadialGradient(-R * 0.24, -R * 0.26, 8, 0, 0, R); f.addColorStop(0, css(c[2])); f.addColorStop(0.35, css(c[1])); f.addColorStop(1, css(c[0])); g.fillStyle = f; g.fill(); g.restore();
    for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { const Y = -0.36 + j * 0.135, w = 0.52 * (1 - Math.max(0, Y + 0.1) ** 1.5 * 1.2), x = ((i + (j % 2) / 2) / 5.5 - 0.5) * 2 * w; g.fillStyle = css(dark(c[0], 0.3), 0.6); g.beginPath(); g.ellipse(x * R, Y * R, 5, 8, 0, 0, TAU); g.fill(); g.fillStyle = css('#f0cf83'); g.beginPath(); g.ellipse(x * R + 1, Y * R + 1.5, 3, 5.6, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + i / 8 * Math.PI; at(g, 0, y, a, () => petal(g, { L: R * 0.42, W: R * 0.09, p: 1, q: 0.85, col: ['#456032', '#6b8a4c', '#a2ba7a'], a, r, crease: 0.4, blur: 8, bend: (r() - 0.5) * 0.4 })); } stroke(g, [[0, y], [6, y - 40], [20, y - 70]], 9, '#6b8a4c');
  },
};

const WINE = ['#4d0a1c', '#861c33', '#b8475a'], ROSE = ['#a85a64', '#d49a9b', '#f0cfc8'], IVORY = ['#cdb28c', '#f1e3c9', '#fffaf0'], PEACH = ['#bf6f45', '#e8ac80', '#f9dcc0'], LILAC = ['#6b5590', '#a18fc2', '#d7cce6'], BLUE = ['#3d5387', '#7a90c2', '#bfcbe6'], HOT = ['#8a1846', '#cb4a78', '#eda0b8'], RED = ['#7a0c16', '#c02a30', '#e9706a'], GOLD = ['#b8700f', '#e6a820', '#f7d25e'];
const P = (name, base, ...more) => pal(name, ...base, ...more), bloom = (id, name, many, size, foot, forms, ...colors) => ({ id, name, many, size, foot, forms, colors });
export const MORE_FLOWERS = [
  bloom('ranunculus', 'Ranunculus', 'ranunculus', 210, [0, 0], ['Full', 'Open'], P('Peach', PEACH), P('Blush', ROSE), P('Ivory', IVORY), P('Wine', WINE), P('Butter', ['#cf9a3a', '#f1ce79', '#fdefc0'])),
  bloom('dahlia', 'Dahlia', 'dahlias', 265, [0, 0], ['Plate', 'Pompon'], pal('Café au lait', '#b98468', '#e3bd9f', '#f8e6d4'), P('Wine', WINE), P('Coral', ['#a83a2c', '#df7258', '#f8b999']), P('Mauve', LILAC), P('Magenta', HOT)),
  bloom('anemone', 'Anemone', 'anemones', 225, [0, 0], ['Single', 'Double'], pal('White', '#c9c4c4', '#f5f1ea', '#fffefb', '#241a2b'), P('Blue', BLUE, '#1d1c33'), P('Wine', WINE, '#1c0f18'), P('Blush', ROSE, '#2c1a2b')),
  bloom('carnation', 'Carnation', 'carnations', 205, [0, 0], ['Solid', 'Frosted'], P('Pink', HOT), P('Red', RED), P('White', ['#c4c6b2', '#f3f0e6', '#fffefa']), P('Peach', PEACH), P('Lilac', LILAC)),
  bloom('calla', 'Calla lily', 'calla lilies', 250, [0.92, 0.92], ['Elegant', 'Upright'], P('White', ['#b9c09a', '#f3efe2', '#fffef8'], '#e2ac37'), P('Plum', ['#3c1030', '#6d2450', '#a35a82'], '#c98e35'), P('Blush', ROSE, '#e0a83a'), P('Sunset', ['#b0481c', '#e8a04a', '#f9d98a'], '#c9741f')),
  bloom('iris', 'Iris', 'irises', 270, [0.4], ['Bearded'], P('Violet', ['#3b2a72', '#6f5bab', '#b1a1d8'], '#e5b23a'), P('Blue', BLUE, '#e8b93f'), P('Butter', ['#c99a3a', '#efd287', '#fdf2cb'], '#d98a24'), P('Plum', ['#3c1030', '#7a3262', '#bb80a6'], '#d9a03a')),
  bloom('poppy', 'Poppy', 'poppies', 235, [0, 0], ['Single', 'Double'], P('Red', ['#8a1410', '#cf3524', '#f07a55'], '#2a1820'), P('Iceland peach', PEACH, '#d9a53c'), P('White', IVORY, '#d6b04a'), P('Coral pink', ['#b24a58', '#ea8f90', '#fbd0c8'], '#d9a53c')),
  bloom('camellia', 'Camellia', 'camellias', 215, [0, 0], ['Formal', 'Golden heart'], P('Blush', ['#c8808a', '#efbfc0', '#fdebe6']), P('Red', RED), P('White', ['#cfcfb8', '#f7f4ea', '#fffefb']), P('Rose', HOT)),
  bloom('magnolia', 'Magnolia', 'magnolias', 265, [0, 0], ['Open'], pal('White', '#d7c6a4', '#f8f1e2', '#fffdf6'), pal('Pink', '#a8466e', '#e3a4b8', '#fbe8ea'), pal('Purple', '#5d2a58', '#a5699c', '#e3c4da')),
  bloom('lotus', 'Lotus', 'lotuses', 265, [0.66, 0.66], ['Closed', 'Open'], pal('Pink', '#b0446c', '#e9a3b8', '#f7cdd5'), pal('White', '#b9bf93', '#f6f0e2', '#fffdf5'), pal('Lilac', '#6b5590', '#b7a3d4', '#e6dcf0')),
  bloom('protea', 'King protea', 'king proteas', 300, [0], ['King'], pal('Pink', '#a1405c', '#dc8c98', '#f8d3cd', '#f3e2d8'), pal('Crimson', '#6d1024', '#b3314a', '#e2808a', '#f2d9cf'), pal('Cream', '#b99a6a', '#ecd9b4', '#fdf5e2', '#f7ead0')),
  bloom('daffodil', 'Daffodil', 'daffodils', 215, [0, 0], ['Trumpet', 'Double'], pal('Sunny', '#c99420', '#f2c843', '#fbe58f', '#dd8420'), pal('White', '#c9c9ac', '#f8f3e4', '#fffdf6', '#e9ae38'), pal('Apricot', '#d0a868', '#f7e6c2', '#fffaf0', '#e08a5c')),
  bloom('hibiscus', 'Hibiscus', 'hibiscus', 260, [0, 0], ['Single', 'Double'], pal('Red', '#7a0c16', '#cb2f35', '#ee7469', '#560816'), pal('Pink', '#a83a5c', '#ea8fa6', '#fbd2d6', '#8c173c'), pal('Sunset', '#c0641e', '#f0a24c', '#fbd792', '#9c1f30'), pal('White', '#cfc4b4', '#f9f3ea', '#fffefb', '#8c173c')),
  bloom('spidermum', 'Spider mum', 'spider mums', 250, [0], ['Spider'], pal('White', '#b9c39a', '#f4f2e4', '#fffefa', '#b9c46a'), pal('Golden', '#b8700f', '#e6b03a', '#f9dc83', '#b98c2c'), pal('Lilac', '#6b5590', '#ac98cb', '#e3d9ee', '#a9b56a'), pal('Bronze', '#7a3214', '#c06a35', '#eeac74', '#a37a2e')),
  { ...bloom('blossom', 'Cherry blossom', 'cherry blossom branches', 400, [0.95, 0.95], ['Single', 'Double'], pal('Pink', '#c96a86', '#f1b9c6', '#fdeaec'), pal('White', '#c9a5a0', '#f8eeea', '#fffdfb'), pal('Deep pink', '#a33a62', '#dd7d9c', '#f7c3ce')), tall: true },
  { ...bloom('jasmine', 'Jasmine', 'jasmine sprigs', 360, [0.95, 0.95], ['Single', 'Double'], pal('White', '#cdd0b4', '#faf7ee', '#fffffc'), pal('Pink', '#cf8f9c', '#f5d5d8', '#fff3f0')), tall: true },
  { ...bloom('delphinium', 'Delphinium', 'delphiniums', 420, [0.95], ['Spire'], pal('Blue', '#2f4690', '#6480c8', '#aebfe8', '#e8e6f2'), pal('Violet', '#4b3a85', '#8672bd', '#c2b4e2', '#efe9f6'), pal('White', '#b7bd9c', '#f3f1e6', '#fffffa', '#d9dcb0'), pal('Pink', '#a85a7c', '#dd9cb4', '#f7d6dd', '#fff0ee')), tall: true },
];
const green = (id, name, size, ...colors) => ({ id, name, size, foot: [0.95], forms: ['Natural'], green: true, colors });
export const MORE_GREENS = [
  green('monstera', 'Monstera', 360, pal('Green', '#24492f', '#437349', '#86ab74'), pal('Gold', '#8a6424', '#c79a45', '#f0d48c')),
  green('palm', 'Palm fan', 400, pal('Dried', '#a98a5c', '#d6bd92', '#f4e7cd'), pal('Dusty pink', '#a06a6c', '#d2a09d', '#f2d6cd'), pal('Green', '#3a5a35', '#62844f', '#a3bb84'), pal('White', '#c9bda6', '#f0e9da', '#fffdf6')),
  green('cotton', 'Cotton', 380, pal('White', '#cfc4b2', '#f6f0e6', '#fffffc')),
  green('bunnytail', 'Bunny tails', 340, pal('Natural', '#b59c74', '#e6d4b2', '#fcf4e2'), pal('Pink', '#b0727c', '#e2b0b2', '#f9e0db'), pal('Lilac', '#7d6a9a', '#b9a8d0', '#e6dcef')),
  green('wheat', 'Wheat', 400, pal('Golden', '#a57a32', '#d5ab58', '#f2d896'), pal('Pale', '#b79f72', '#e3d0a2', '#faf0d2')),
];
const extra = (id, name, size, foot, ...colors) => ({ id, name, size, foot: [foot], forms: ['One'], extra: true, colors });
export const EXTRAS = [
  extra('butterfly', 'Butterfly', 150, 0, pal('Gold', '#a8742c', '#dcb05e', '#f9e6ae'), pal('Rose', '#a8506a', '#e2a0ac', '#fbdcd8'), pal('Lilac', '#6b5590', '#b09cd0', '#e8def2'), pal('Blue', '#2f5590', '#79a2d0', '#cfe2f2'), pal('White', '#b9ad9c', '#f3ece0', '#fffefa')),
  extra('heart', 'Heart', 130, 0.4, pal('Red', '#7a0c16', '#c62f38', '#f2938c'), pal('Pink', '#b05468', '#eaa0ab', '#fde2e0'), pal('Gold', '#a8742c', '#dcb05e', '#fbebb8'), pal('Burgundy', '#4d0a1c', '#861c33', '#cf6d7e')),
  extra('pearlspray', 'Pearls', 330, 0.95, pal('Pearl', '#cbb894', '#f1e9de', '#ffffff'), pal('Blush', '#cf9f8f', '#f3d3cb', '#ffffff'), pal('Gold', '#a8742c', '#dfb566', '#fff0c0')),
  extra('crown', 'Crown', 190, 0.4, pal('Gold and ruby', '#a06c20', '#dcae52', '#fbeab0', '#a11d35'), pal('Rose gold', '#a8655a', '#dda595', '#fbe0d4', '#d98a9c'), pal('Silver', '#7f8088', '#c3c4cb', '#f9f9fb', '#7a8fc4')),
  extra('feather', 'Feather', 350, 0.95, pal('Cream', '#c9b693', '#efe3cb', '#fffaf0'), pal('Dusty pink', '#b07a80', '#dcb0b0', '#f7ddd8'), pal('Burgundy', '#4d0a1c', '#7d2238', '#ad5768')),
  extra('strawberry', 'Strawberry', 130, 0.7, pal('Ripe', '#8c0f18', '#cf2b2e', '#f4786a'), pal('Pink', '#c25a72', '#f0a3ae', '#fddad8'), pal('Chocolate', '#2c1510', '#5a3022', '#946048')),
];
