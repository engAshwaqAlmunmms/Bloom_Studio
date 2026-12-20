// The flower library. Every bloom is painted petal by petal onto a sprite at run time.
import { GARDEN, MORE_FLOWERS, MORE_GREENS, EXTRAS } from './garden.js';
import { TAU, rng, css, mix, dark, light, petal, at, ball, stroke, canvas } from './paint.js';

export const SIZE = 512;
const R = 236;                       // bloom radius inside a sprite
const STEM = '#6f8456';

function sepals(g, y, n, len, r) {
  for (let i = 0; i < n; i++) {
    const a = ((i / (n - 1)) - 0.5) * 2.3;
    at(g, 0, y, a, () => petal(g, { L: len * (0.85 + r() * 0.3), W: len * 0.17, p: 0.8, q: 1, col: ['#56693f', '#6d8350', '#93a572'], a, r, veins: 3 }));
  }
}

function roseHead(g, rad, c, r, full = true) {
  const rings = full
    ? [[7, 1], [6, 0.9], [6, 0.78], [6, 0.66], [5, 0.54], [5, 0.43], [4, 0.33], [3, 0.24], [3, 0.16]]
    : [[5, 1], [5, 0.84], [4, 0.66], [4, 0.5], [3, 0.35], [3, 0.22]];
  let spin = r() * TAU;
  rings.forEach(([n, k], i) => {
    const d = i / (rings.length - 1);
    spin += TAU / n * 0.5 + 0.22;
    for (let j = 0; j < n; j++) {
      const a = spin + (j / n) * TAU + (r() - 0.5) * 0.28, L = rad * k * (0.95 + r() * 0.1);
      const tip = mix(c[2], c[1], d * 0.75 + r() * 0.1), mid = mix(c[1], c[0], d * 0.55), base = dark(c[0], 0.18 + d * 0.25);
      at(g, -rad * 0.03 * d, -rad * 0.05 * d, a, () => petal(g, {
        L, W: L * (0.66 + r() * 0.1), p: 2.3, q: 0.42, col: [base, mid, tip], a, r, veins: 9, vein: 0.07, crease: 0,
        rim: 0.55 - d * 0.15, shadow: 0.55, blur: rad * 0.085, ruffle: 0.035, form: 0.9, taper: 0.5, notch: i < 3 ? -0.05 : 0,
      }));
    }
  });
  // the tightly furled heart
  g.save(); g.translate(-rad * 0.03, -rad * 0.05); g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const q = rad * (0.105 - i * 0.02), s = spin + i * 2.1;
    g.beginPath(); g.arc(0, 0, q, s, s + 3.6); g.strokeStyle = css(dark(c[0], 0.5), 0.75); g.lineWidth = rad * 0.018; g.stroke();
    g.beginPath(); g.arc(-rad * 0.006, -rad * 0.01, q, s, s + 3.2); g.strokeStyle = css(mix(c[1], c[2], 0.5), 0.85); g.lineWidth = rad * 0.012; g.stroke();
  }
  g.restore();
}

function florets(g, x, y, s, c, r, tone) {
  const a0 = r() * TAU;
  for (let j = 0; j < 4; j++) {
    const a = a0 + (j / 4) * TAU + (r() - 0.5) * 0.15;
    at(g, x, y, a, () => petal(g, { L: s, W: s * 0.56, p: 1.7, q: 0.5, col: [mix(c[0], c[1], 0.3), c[1], c[2]], a, r, veins: 5, vein: 0.16, crease: 0.12, rim: 0.4, shadow: 0.4, blur: 5, tone, ruffle: 0.03, notch: 0.04 }));
  }
  ball(g, x, y, s * 0.1, mix(c[2], '#e6dca0', 0.5), 0.4);
}

function phal(g, s, c, r, turn = 0) {
  g.save(); g.rotate(turn);
  const P = (a, L, W, p, q, extra = {}) => at(g, 0, 0, a, () => petal(g, {
    L: L * s, W: W * s, p, q, col: [mix(c[0], c[1], 0.35), c[1], c[2]], a: a + turn, r, veins: 13, vein: 0.2, crease: 0.12, blur: s * 0.07, shadow: 0.4, rim: 0.5, ...extra }));
  P(2.45, 0.86, 0.3, 1.15, 0.62); P(-2.45, 0.86, 0.3, 1.15, 0.62); P(0, 0.9, 0.34, 1.2, 0.6);
  P(1.36, 0.97, 0.6, 1.5, 0.5, { taper: 0.1, ruffle: 0.02 }); P(-1.36, 0.97, 0.6, 1.5, 0.5, { taper: 0.1, ruffle: 0.02 });
  const lip = [dark(c[3], 0.25), c[3], light(c[3], 0.22)];
  for (const a of [2.05, -2.05]) at(g, 0, s * 0.06, a, () => petal(g, { L: s * 0.3, W: s * 0.14, col: lip, a, r, veins: 5, blur: 6 }));
  at(g, 0, s * 0.06, Math.PI, () => petal(g, { L: s * 0.42, W: s * 0.15, p: 1.1, q: 0.7, col: ['#e2b64a', c[3], light(c[3], 0.15)], a: Math.PI, r, veins: 7, vein: 0.3, blur: 8, notch: 0.12 }));
  for (let i = 0; i < 9; i++) { g.fillStyle = css(dark(c[3], 0.4), 0.7); g.beginPath(); g.arc((r() - 0.5) * s * 0.12, s * (0.1 + r() * 0.12), s * 0.009, 0, TAU); g.fill(); }
  ball(g, 0, s * 0.02, s * 0.075, light(c[1], 0.35), 0.5);
  ball(g, 0, s * 0.1, s * 0.045, '#e8be55', 0.4);
  g.restore();
}

// c = [deep, body, light, accent]
const PAINT = {
  rose(g, c, r, f) {
    if (f === 0) return roseHead(g, R * 0.93, c, r);
    sepals(g, R * 0.72, 5, R * 0.5, r);
    const cols = (d) => [dark(c[0], d), mix(c[0], c[1], 0.8), c[2]];
    for (const [a, k] of [[-0.14, 1.4], [0.16, 1.42], [0, 1.46]]) at(g, 0, R * 0.78, a, () => petal(g, { L: R * k, W: R * 0.5, p: 1.1, q: 0.5, col: cols(0.35), a, r, crease: 0, vein: 0.08, shadow: 0.5, taper: 0.6, tone: -0.12 }));
    g.save(); g.translate(0, -R * 0.36); g.scale(1, 0.62); roseHead(g, R * 0.42, c, r, false); g.restore();
    for (const [a, k, w, b] of [[-0.3, 1.22, 0.5, 0.08], [0.32, 1.18, 0.5, -0.08], [-0.02, 1.02, 0.58, 0.05]]) at(g, 0, R * 0.8, a, () => petal(g, { L: R * k, W: R * w, p: 1.35, q: 0.42, col: cols(0.15), a, r, crease: 0, vein: 0.1, rim: 0.7, shadow: 0.6, blur: 20, taper: 0.6, bend: b, ruffle: 0.02 }));
    sepals(g, R * 0.8, 4, R * 0.34, r);
  },
  tulip(g, c, r, f) {
    const y = R * 0.86, open = f === 1;
    const P = (a, L, W, o = {}) => at(g, 0, y, a, () => petal(g, { L: R * L, W: R * W, p: open ? 1.15 : 1.02, q: 0.62, col: [mix(c[0], c[3], 0.35), c[1], c[2]], a, r, veins: 15, vein: 0.2, crease: 0.24, rim: 0.55, shadow: 0.5, blur: 18, taper: 0.55, ...o }));
    const inside = { col: [dark(c[3], 0.35), dark(c[0], 0.08), c[1]], tone: -0.12 };
    if (open) {
      P(0, 1.62, 0.5, inside); P(-0.34, 1.62, 0.46, inside); P(0.34, 1.62, 0.46, inside);
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.16; stroke(g, [[a * 60, y - R * 0.55], [a * 130, y - R * 0.9], [a * 190, y - R * 1.12]], 5, '#c8b25e'); at(g, a * 190, y - R * 1.12, a, () => petal(g, { L: 36, W: 8, col: ['#2d1a26', '#46283a', '#6b4456'], a, r, veins: 1 })); }
      P(-0.48, 1.46, 0.44, { bend: -0.04 }); P(0.48, 1.46, 0.44, { bend: 0.04 });
      P(-0.2, 1.2, 0.5, { bend: -0.06 }); P(0.24, 1.16, 0.5, { bend: 0.06 });
    } else {
      P(0.02, 1.74, 0.46, inside); P(-0.2, 1.7, 0.46, { tone: -0.05, bend: 0.1 }); P(0.2, 1.7, 0.46, { tone: -0.08, bend: -0.1 });
      P(-0.26, 1.58, 0.45, { bend: 0.17 }); P(0.27, 1.56, 0.45, { bend: -0.17 }); P(0, 1.56, 0.5, { bend: (r() - 0.5) * 0.06 });
    }
  },
  peony(g, c, r, f) {
    const P = (a, L, W, d, o = {}) => at(g, 0, 0, a, () => petal(g, { L, W, p: 1.9, q: 0.45, col: [dark(c[0], 0.1 + d * 0.15), mix(c[1], c[0], d * 0.4), mix(c[2], c[1], d * 0.3 + r() * 0.25)], a, r, veins: 11, vein: 0.12, crease: 0, ruffle: 0.1, rim: 0.5, shadow: 0.45, blur: 15, taper: 0.45, notch: r() * 0.1, ...o }));
    for (let i = 0; i < 9; i++) P((i / 9) * TAU + r() * 0.2, R * (0.9 + r() * 0.06), R * 0.5, 0);
    for (let i = 0; i < 8; i++) P((i / 8) * TAU + 0.3 + r() * 0.2, R * (0.8 + r() * 0.06), R * 0.44, 0.15);
    if (f === 1) {
      for (let i = 0; i < 7; i++) P((i / 7) * TAU + r() * 0.2, R * (0.6 + r() * 0.06), R * 0.38, 0.4);
      for (let i = 0; i < 130; i++) { const a = r() * TAU, d = R * 0.3 * Math.sqrt(r()); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); g.strokeStyle = css('#dba94a', 0.5); g.lineWidth = 1.5; g.stroke(); ball(g, Math.cos(a) * d, Math.sin(a) * d, 4 + r() * 3.5, mix('#e9b949', '#f6dc8e', r()), 0.45); }
      for (let i = 0; i < 4; i++) ball(g, (r() - 0.5) * 26, (r() - 0.5) * 26, 11, '#a9b06a', 0.4);
      return;
    }
    const n = 74;                     // the dense ruffled crown
    for (let i = 0; i < n; i++) {
      const t = i / n, d = R * 0.5 * (1 - t) ** 0.75, a = i * 2.39996 + r() * 0.5, L = R * (0.34 - t * 0.12) * (0.85 + r() * 0.4);
      at(g, Math.cos(a) * d * 0.72, Math.sin(a) * d * 0.72 - t * R * 0.03, a + Math.PI / 2 + (r() - 0.5) * 0.8, () => petal(g, {
        L, W: L * (0.5 + r() * 0.2), p: 1.9, q: 0.45, col: [dark(c[0], 0.2), mix(c[0], c[1], 0.45 + r() * 0.4), mix(c[1], c[2], 0.4 + r() * 0.6)], a: a + Math.PI / 2, r, veins: 6, vein: 0.12, crease: 0, ruffle: 0.16, rim: 0.55, shadow: 0.5, blur: 9, taper: 0.5, notch: r() * 0.16, tone: -t * 0.04 }));
    }
  },
  sunflower(g, c, r, f) {
    const disc = f === 1 ? 0.12 : 0.43;
    for (const [n, k, o] of [[21, 1, 0], [21, 0.95, 0.15], [17, 0.86, 0.08]]) for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + o + (r() - 0.5) * 0.1;
      at(g, 0, 0, a, () => petal(g, { L: R * k * (0.94 + r() * 0.07), W: R * 0.13, p: 1.25, q: 0.8, col: [c[0], c[1], c[2]], a, r, veins: 7, vein: 0.26, crease: 0.22, rim: 0.3, shadow: 0.45, blur: 10, bend: (r() - 0.5) * 0.12 }));
    }
    if (f === 1) {
      for (let i = 0; i < 190; i++) { const t = i / 190, d = R * 0.6 * (1 - t) ** 0.6, a = i * 2.39996; at(g, Math.cos(a) * d * 0.75, Math.sin(a) * d * 0.75, a + Math.PI / 2, () => petal(g, { L: R * (0.3 - t * 0.14), W: R * (0.05 - t * 0.015), p: 1.2, q: 0.75, col: [dark(c[0], 0.12), mix(c[0], c[1], 0.7), c[2]], a: a + Math.PI / 2, r, veins: 3, crease: 0.15, shadow: 0.45, blur: 6 })); }
      return;
    }
    g.save(); g.shadowColor = 'rgba(50,20,0,.6)'; g.shadowBlur = 24; g.shadowOffsetY = 6;
    const b = g.createRadialGradient(-20, -26, 8, 0, 0, R * disc); b.addColorStop(0, css(mix(c[3], '#8a9a4a', 0.3))); b.addColorStop(0.35, css(c[3])); b.addColorStop(0.75, css(dark(c[3], 0.45))); b.addColorStop(1, css(dark(c[3], 0.2)));
    g.fillStyle = b; g.beginPath(); g.arc(0, 0, R * disc, 0, TAU); g.fill(); g.restore();
    for (let i = 620; i > 0; i--) {
      const t = i / 620, d = R * disc * 1.03 * Math.sqrt(t), a = i * 2.39996, k = t > 0.72 ? mix(c[3], '#d39a3c', (t - 0.72) * 2.4) : t < 0.12 ? mix(c[3], '#a3a552', 0.5) : mix(dark(c[3], 0.3), c[3], r());
      ball(g, Math.cos(a) * d, Math.sin(a) * d, 2.2 + t * 2.2, k, 0.3);
    }
  },
  lily(g, c, r, f) {
    const speck = (L, W) => { for (let i = 0; i < 26; i++) { const t = 0.18 + r() * 0.42; g.fillStyle = css(dark(c[0], 0.3), 0.55); g.beginPath(); g.ellipse((r() - 0.5) * W * 1.1 * Math.sin(t * Math.PI), -t * L, 2.2, 3.6, 0, 0, TAU); g.fill(); } };
    const P = (a, L, W, o = {}) => at(g, 0, o.y || 0, a, () => { petal(g, { L, W, p: 0.95, q: 0.85, col: [c[0], c[1], c[2]], a, r, veins: 9, vein: 0.16, crease: 0.42, rim: 0.65, shadow: 0.45, blur: 18, ruffle: 0.03, ...o }); if (c[4] !== 0) speck(L, W); });
    const stamens = (y, spread, len) => {
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * spread, x = Math.sin(a) * len, yy = y - Math.cos(a) * len; stroke(g, [[0, y], [x * 0.4, y - Math.cos(a) * len * 0.62], [x, yy]], 5, '#c3cf95'); at(g, x, yy, a + 1.35, () => { g.translate(0, 20); petal(g, { L: 40, W: 8, p: 1, q: 0.6, col: ['#6d2f16', '#a5512a', '#c9783f'], a, r, veins: 1, blur: 6, rim: 0.2 }); }); }
      stroke(g, [[0, y], [4, y - len * 0.6], [-3, y - len * 1.12]], 7, '#b9c98a'); ball(g, -3, y - len * 1.12, 9, '#8c6a75');
    };
    if (f === 0) {
      const o = (r() - 0.5) * 0.3;
      for (const i of [0, 1, 2]) P(o + (i / 3) * TAU + Math.PI / 3, R * 0.98, R * 0.25, { bend: 0.06 });
      for (const i of [0, 1, 2]) P(o + (i / 3) * TAU, R, R * 0.33, { bend: -0.05 });
      const h = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.2); h.addColorStop(0, css('#a9bb6c', 0.9)); h.addColorStop(1, css('#a9bb6c', 0)); g.fillStyle = h; g.beginPath(); g.arc(0, 0, R * 0.2, 0, TAU); g.fill();
      stamens(0, 0.42, R * 0.46);
    } else {
      const y = R * 0.9;
      P(0, R * 1.5, R * 0.3, { y, tone: -0.1 }); P(-0.5, R * 1.62, R * 0.27, { y, bend: -0.16 }); P(0.5, R * 1.62, R * 0.27, { y, bend: 0.16 });
      stamens(y - R * 0.7, 0.17, R * 0.62);
      P(-0.28, R * 1.5, R * 0.3, { y, bend: -0.3, taper: 0.5 }); P(0.28, R * 1.5, R * 0.3, { y, bend: 0.3, taper: 0.5 }); P(0, R * 1.12, R * 0.3, { y, taper: 0.5 });
    }
  },
  hydrangea(g, c, r, f) {
    const list = [], n = f === 1 ? 17 : 92;
    if (f === 1) {
      for (let i = 0; i < 330; i++) { const t = i / 330, d = R * 0.66 * Math.sqrt(1 - t), a = i * 2.39996; ball(g, Math.cos(a) * d, Math.sin(a) * d * 0.92, 8 + r() * 5, mix(mix(c[0], c[1], r()), '#a9b68a', r() * 0.45), 0.5); }
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r() * 0.2, d = R * (0.72 + (i % 2) * 0.06); list.push([Math.cos(a) * d, Math.sin(a) * d * 0.94, R * (0.2 + r() * 0.04)]); }
    } else for (let i = n; i > 0; i--) { const t = i / n, d = R * 0.84 * t ** 0.56, a = i * 2.39996 + r() * 0.4; list.push([Math.cos(a) * d, Math.sin(a) * d * 0.95, R * (0.215 - t * 0.045) * (0.9 + r() * 0.2)]); }
    if (f === 0) { const b = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.8); b.addColorStop(0, css(dark(c[0], 0.5))); b.addColorStop(1, css(dark(c[0], 0.35))); g.fillStyle = b; g.beginPath(); g.arc(0, 0, R * 0.76, 0, TAU); g.fill(); }
    for (const [x, y, s] of list) {
      const tone = (-x * 0.55 - y * 0.83) / R * 0.3, k = r(), alt = mix(c[1], c[3], k * 0.6);
      florets(g, x, y, s, [c[0], alt, mix(c[2], alt, r() * 0.4)], r, f === 1 ? 0.02 : tone);
    }
  },
  daisy(g, c, r, f) {
    const rows = f === 1 ? [[26, 1, 0.1], [26, 0.9, 0.1], [24, 0.76, 0.09], [22, 0.6, 0.075], [20, 0.47, 0.06]] : [[20, 1, 0.115], [17, 0.93, 0.115]];
    rows.forEach(([n, k, w], j) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU + j * 0.13 + (r() - 0.5) * 0.09; at(g, 0, 0, a, () => petal(g, { L: R * k * (0.93 + r() * 0.08), W: R * w, p: 1.6, q: 0.42, col: [mix(c[0], c[1], 0.2), c[1], c[2]], a, r, veins: 5, vein: 0.22, crease: 0.14, rim: 0.4, shadow: 0.36, blur: 9, notch: 0.02, bend: (r() - 0.5) * 0.07 })); } });
    const d = R * (f === 1 ? 0.24 : 0.28);
    ball(g, 0, 0, d, c[3], 0.6);
    for (let i = 260; i > 0; i--) { const t = i / 260, q = d * Math.sqrt(t) * 0.98, a = i * 2.39996, x = Math.cos(a) * q, y = Math.sin(a) * q; ball(g, x, y, 4.4, mix(mix(c[3], '#fff0a8', r() * 0.45), dark(c[3], 0.4), Math.max(0, (x + y) / d * 0.45 + 0.1)), 0.25); }
  },
  babysbreath(g, c, r, f) {
    const tips = [], grow = (x, y, a, len, d) => {
      const nx = x + Math.sin(a) * len, ny = y - Math.cos(a) * len;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a * 0.7) * len * 0.5, y - Math.cos(a * 0.7) * len * 0.5, nx, ny);
      g.strokeStyle = css(mix('#7f9166', '#a5b48b', r())); g.lineWidth = 1.5 + d * 0.9; g.lineCap = 'round'; g.stroke();
      if (d === 0) return tips.push([nx, ny]);
      const n = d > 2 ? 3 : 2 + (r() < (f ? 0.75 : 0.3));
      for (let i = 0; i < n; i++) grow(nx, ny, a + ((i / (n - 1)) - 0.5) * (0.86 + r() * 0.3) + (r() - 0.5) * 0.2, len * (0.66 + r() * 0.14), d - 1);
    };
    g.translate(0, R * 0.92); g.scale(0.78, 0.94); g.translate(0, -R * 0.92);
    for (const a of [-0.24, 0.02, 0.26]) grow(0, R * 0.92, a, R * 0.6, 4);
    tips.filter(() => r() < (f ? 0.97 : 0.88)).forEach(([x, y]) => {
      const s = (f ? 11 : 10) + r() * 8;
      if (r() < 0.16) return ball(g, x, y, s * 0.42, mix(c[1], '#b9c79c', 0.4), 0.3);
      const o = r() * TAU;
      for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const a = o + (i / 7) * TAU + k * 0.4; at(g, x, y, a, () => petal(g, { L: s * (1 - k * 0.35), W: s * 0.34, col: [c[0], c[1], c[2]], p: 1.7, q: 0.5, a, r, veins: 1, vein: 0.15, crease: 0, rim: 0.3, shadow: 0.35, blur: 3, ruffle: 0.06 })); }
      ball(g, x, y, s * 0.14, mix(c[0], '#cdd6a0', 0.5), 0.2);
    });
  },
  orchid(g, c, r, f) {
    if (f === 0) return phal(g, R, c, r);
    stroke(g, [[-R * 0.1, R * 0.95], [-R * 0.3, R * 0.3], [-R * 0.1, -R * 0.45], [R * 0.45, -R * 0.82], [R * 0.82, -R * 0.66]], 8, '#76804f');
    for (const [x, y, s] of [[0.84, -0.6, 17], [0.66, -0.74, 23]]) { g.save(); g.translate(R * x, R * y); g.rotate(0.7); g.scale(0.8, 1.15); ball(g, 0, 0, s * 1.2, mix(c[1], '#a9b07c', 0.35), 0.4); g.restore(); }
    for (const [x, y, s, t] of [[0.34, -0.55, 0.36, 0.35], [-0.16, -0.36, 0.44, -0.1], [0.06, 0.1, 0.47, 0.18], [-0.42, 0.3, 0.46, -0.22]]) { g.save(); g.translate(R * x, R * y); phal(g, R * s, c, r, t); g.restore(); }
  },
};

// ---- greenery and fillers --------------------------------------------------
function branch(g, r, { n, len, wid, p = 1.2, q = 0.7, c, stem = '#7c7a5a', spread = 1, taper = 0.45, pair = true, end = true, vein = 0.2, bow = 0.16 }) {
  const b = (r() - 0.5) * 2 * bow, X = (t) => b * R * Math.sin(t * Math.PI) * 1.4 - b * R * 0.4, Y = (t) => R * 0.95 - t * R * 1.72;
  const sp = []; for (let t = 0; t <= 1.001; t += 0.1) sp.push([X(t), Y(t)]);
  const one = (t, s) => { const a = s * (spread * (1.05 - t * 0.5) + (r() - 0.5) * 0.3), k = 1 - t * taper, j = mix(c[0], c[2], r() * 0.35); at(g, X(t), Y(t), a, () => petal(g, { L: R * len * k * (0.85 + r() * 0.3), W: R * wid * k, p, q, col: [j, mix(c[1], j, r() * 0.4), c[2]], a, r, veins: 7, vein, crease: 0.4, rim: 0.35, shadow: 0.35, blur: 9, bend: s * (r() * 0.16), tone: (r() - 0.5) * 0.12 })); };
  stroke(g, sp, 7, stem);
  for (let i = 0; i < n; i++) { const t = 0.16 + (i / n) * 0.82; if (pair) { one(t, -1); one(t + 0.025, 1); } else one(t, i % 2 ? 1 : -1); }
  if (end) one(0.985, r() < 0.5 ? 0.12 : -0.12);
}
Object.assign(PAINT, {
  eucalyptus: (g, c, r) => branch(g, r, { n: 7, len: 0.4, wid: 0.165, p: 1.35, q: 0.5, c, stem: '#8d7a66', taper: 0.5, spread: 1.15 }),
  olive: (g, c, r) => { branch(g, r, { n: 11, len: 0.46, wid: 0.075, p: 1, q: 0.75, c, stem: '#7d7560', spread: 0.95, taper: 0.35 }); for (let i = 0; i < 6; i++) ball(g, (r() - 0.5) * R * 0.5, R * (0.5 - r() * 1.1), 11 + r() * 4, mix('#5e6a3c', '#4a2e40', r()), 0.4); },
  ruscus: (g, c, r) => branch(g, r, { n: 9, len: 0.44, wid: 0.13, p: 0.9, q: 0.9, c, stem: '#5d6f43', pair: false, spread: 0.95, taper: 0.35, n2: 1 }),
  fern: (g, c, r) => {
    const b = (r() - 0.5) * 0.5; stroke(g, [[0, R * 0.95], [b * R * 0.3, 0], [b * R, -R * 0.9]], 6, '#6b7a49');
    for (let i = 0; i < 17; i++) for (const s of [-1, 1]) {
      const t = i / 17, y = R * 0.72 - t * R * 1.6, x = b * R * 0.55 * t + b * R * 0.4 * t * t, a = s * (1.25 - t * 0.5), k = Math.sin(Math.PI * (0.16 + t * 0.82)) * 0.62 + 0.04;
      at(g, x, y, a, () => { for (let j = 0; j < 11; j++) for (const z of [-1, 1]) { const u = j / 11; at(g, 0, -u * R * k, z * 0.95, () => petal(g, { L: R * 0.095 * (1.15 - u) * (0.6 + k), W: R * 0.026, p: 1, q: 0.8, col: c, a: a + z, r, veins: 1, crease: 0.2, rim: 0.2, shadow: 0.25, blur: 4 })); } });
    }
  },
  lavender(g, c, r) {
    for (const [x, b, h] of [[-0.12, -0.5, 0.86], [0.12, 0.48, 0.8], [0, 0.06, 1]]) {
      const X = (t) => x * R * t * 0.6 + b * R * t * t * 0.62, Y = (t) => R * 0.95 - t * R * 1.85 * h;
      stroke(g, [0, 0.25, 0.5, 0.75, 1].map((t) => [X(t), Y(t)]), 4.5, '#7f8f6a');
      for (let i = 0; i < 12; i++) { const t = 0.5 + (i / 12) * 0.5, w = 1 - Math.abs(i / 12 - 0.35) * 0.8; for (let j = 0; j < 7; j++) { const a = (j / 6 - 0.5) * 2.4 + (r() - 0.5) * 0.3; at(g, X(t), Y(t), a, () => petal(g, { L: R * 0.13 * w, W: R * 0.034, p: 1.4, q: 0.5, col: [c[0], mix(c[0], c[1], r()), mix(c[1], c[2], r())], a, r, veins: 1, crease: 0.1, rim: 0.35, shadow: 0.4, blur: 4 })); } }
    }
  },
  pampas(g, c, r) {
    stroke(g, [[0, R * 0.95], [6, 0], [10, -R * 0.4]], 6, '#b29a72');
    for (let i = 0; i < 1500; i++) {
      const t = r() ** 0.85, s = r() < 0.5 ? -1 : 1, y = R * 0.42 - t * R * 1.26, x = t * t * R * 0.16, l = R * (0.1 + 0.24 * Math.sin(Math.PI * (0.12 + t * 0.8))) * (0.5 + r() * 0.6), a = s * (0.25 + r() * 0.75);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * l * 0.5, y - Math.cos(a) * l * 0.8, x + Math.sin(a) * l, y - Math.cos(a) * l * 0.75 + l * 0.12);
      g.strokeStyle = css(mix(mix(c[0], c[2], r()), c[1], 0.35), 0.5 + r() * 0.35); g.lineWidth = 0.8 + r() * 1.7; g.stroke();
    }
  },
  berries(g, c, r) {
    const arm = (x, y, a, l) => { const nx = x + Math.sin(a) * l, ny = y - Math.cos(a) * l; stroke(g, [[x, y], [(x + nx) / 2 + 4, (y + ny) / 2], [nx, ny]], 5, '#75704a'); return [nx, ny]; };
    const m = arm(0, R * 0.95, 0.03, R * 0.8), hub = arm(...m, -0.06, R * 0.4), ends = [];
    for (const [p, as, l] of [[m, [-0.85, 0.8], 0.5], [hub, [-0.75, -0.25, 0.3, 0.85], 0.42]]) for (const a of as) { const e = arm(...p, a, R * l); ends.push(e); for (const d of [-0.6, 0.6]) ends.push(arm(...e, a + d, R * 0.17)); }
    for (const s of [-1, 1]) at(g, ...m, s * 1.2, () => petal(g, { L: R * 0.5, W: R * 0.13, p: 1, q: 0.85, col: ['#4f6440', '#6b8054', '#93a577'], a: s * 1.2, r, crease: 0.4 }));
    ends.forEach(([x, y]) => { for (let i = 0; i < 4; i++) at(g, x, y + 8, (i - 1.5) * 0.9, () => petal(g, { L: 40, W: 8, p: 0.8, q: 1, col: ['#5c7045', '#7b8f5c', '#9fb07e'], r, veins: 1, blur: 4 })); g.save(); g.translate(x, y); g.scale(0.88, 1.12); ball(g, 0, 0, 23 + r() * 4, mix(c[1], c[0], r() * 0.5), 0.45); g.fillStyle = css(dark(c[0], 0.5), 0.8); g.beginPath(); g.arc(0, -22, 3, 0, TAU); g.fill(); g.restore(); });
  },
});

Object.assign(PAINT, GARDEN);

const pal = (name, ...c) => ({ name, c });
/** size: world-unit diameter · foot: where the stem joins (sprite units) */
export const FLOWERS = [
  { id: 'rose', name: 'Rose', size: 235, foot: [0, 0.9], forms: ['Garden', 'Bud'], colors: [pal('Burgundy', '#4d0a1c', '#861c33', '#b8475a'), pal('Dusty pink', '#a85a64', '#d49a9b', '#f0cfc8'), pal('Ivory', '#cdb28c', '#f1e3c9', '#fffaf0'), pal('Apricot', '#bf6f45', '#e8ac80', '#f9dcc0'), pal('Mauve', '#73506f', '#a987a5', '#d8c2d4')] },
  { id: 'tulip', name: 'Tulip', size: 225, foot: [0.86, 0.86], forms: ['Closed', 'Open'], colors: [pal('Plum', '#3c1030', '#6d2450', '#a35a82', '#d8c48a'), pal('Blush', '#b8626c', '#e2a3a2', '#f8dcd2', '#e5d8a0'), pal('Cream', '#d6bd84', '#f3e6c2', '#fffaea', '#c9cf8e'), pal('Coral', '#ad3d2c', '#dc7558', '#f5b494', '#e8c766'), pal('Lilac', '#7a5f93', '#ad95c2', '#ddd0e6', '#dcd8a8')] },
  { id: 'peony', name: 'Peony', size: 270, foot: [0, 0], forms: ['Ruffled', 'Open cup'], colors: [pal('Blush', '#bd6f7d', '#e6aeb1', '#f9dfda'), pal('Raspberry', '#7a173d', '#b53e66', '#e08ba3'), pal('Cream', '#d4b48e', '#f4e4ce', '#fffaf2'), pal('Coral', '#b94f43', '#e88d78', '#fbcdb8')] },
  { id: 'sunflower', name: 'Sunflower', size: 275, foot: [0, 0], forms: ['Classic', 'Teddy'], colors: [pal('Golden', '#b8700f', '#e6a820', '#f7d25e', '#4b2a17'), pal('Russet', '#54170e', '#963a1b', '#d07e3c', '#2c1712'), pal('Lemon', '#c9a33c', '#eed67a', '#fbf0b8', '#53381f')] },
  { id: 'lily', name: 'Lily', size: 285, foot: [0, 0.9], forms: ['Star', 'Trumpet'], colors: [pal('Stargazer', '#a3244f', '#d8698a', '#f9e0e2'), { name: 'White', c: ['#b9c48a', '#f2efe0', '#fffdf6', 0, 0] }, pal('Tiger', '#a83f12', '#e0803a', '#f6b673'), pal('Wine', '#3d0b1d', '#7a2139', '#b25a6b')] },
  { id: 'hydrangea', name: 'Hydrangea', size: 290, foot: [0, 0], forms: ['Mophead', 'Lacecap'], colors: [pal('Dusk blue', '#4b5f8e', '#8799c4', '#c5cfe6', '#a590c4'), pal('Lavender', '#6b5590', '#a18fc2', '#d7cce6', '#c79bc0'), pal('Antique rose', '#8f4c60', '#c98998', '#eccbca', '#b59a84'), pal('Sage white', '#8d9f6e', '#dbe0c0', '#fbfaeb', '#c3d09f')] },
  { id: 'daisy', name: 'Daisy', size: 170, foot: [0, 0], forms: ['Field', 'Gerbera'], colors: [pal('White', '#c6c8b4', '#f4f1e6', '#fffefa', '#dba52c'), pal('Rose', '#9c3f58', '#d27f90', '#f0bfc2', '#d39a35'), pal('Butter', '#c99a45', '#efd38d', '#fbedc4', '#8a5426'), pal('Merlot', '#4a0f20', '#8a2c42', '#bf6673', '#c98e35')] },
  { id: 'babysbreath', name: 'Baby’s breath', size: 285, foot: [0.92, 0.92], forms: ['Airy', 'Full'], colors: [pal('White', '#cfd0be', '#f7f5ec', '#fffffb'), pal('Blush', '#c58c92', '#eccaca', '#fbeceA'), pal('Lilac', '#8c7aa6', '#c8bad8', '#eee6f2')] },
  { id: 'orchid', name: 'Orchid', size: 235, foot: [0, 0.95], forms: ['Single', 'Spray'], colors: [pal('White', '#c9c8a2', '#f5f2e8', '#fffefb', '#b03a68'), pal('Orchid', '#7a2a68', '#b865a4', '#e2b3d4', '#7a1342'), pal('Blush', '#c07a86', '#ecc0c0', '#fbe6e0', '#a02c50'), pal('Moss', '#8a9a48', '#c9d08c', '#eaecc0', '#8a2c42')] },
];
const MANY = { rose: 'roses', tulip: 'tulips', peony: 'peonies', sunflower: 'sunflowers', lily: 'lilies', hydrangea: 'hydrangeas', daisy: 'daisies', orchid: 'orchids', babysbreath: 'sprays of baby’s breath' };
FLOWERS.forEach((f) => { f.many = MANY[f.id]; f.tall = f.id === 'babysbreath'; });
FLOWERS.push(...MORE_FLOWERS);
export const GREENS = [
  { id: 'eucalyptus', name: 'Eucalyptus', colors: [pal('Silver', '#5f7a6c', '#8da596', '#c0cfc2'), pal('Sage', '#5c6f4c', '#8b9d76', '#bac8a4')] },
  { id: 'olive', name: 'Olive', colors: [pal('Green', '#4c5c38', '#7b8a5c', '#b4bd94'), pal('Silver', '#68776a', '#9aa796', '#cdd5c4')] },
  { id: 'ruscus', name: 'Ruscus', colors: [pal('Deep green', '#2f4a30', '#4d6e47', '#83a074'), pal('Bronze', '#57402c', '#8a6c4c', '#bda27a')] },
  { id: 'fern', name: 'Fern', colors: [pal('Forest', '#3a5a35', '#5d8050', '#94b07e'), pal('Copper', '#6b3b24', '#a06440', '#cf9c70')] },
  { id: 'lavender', name: 'Lavender', colors: [pal('Violet', '#4b3a75', '#7c69a8', '#b5a6d2'), pal('Rose', '#8a4a66', '#bd8099', '#e2bcc8')] },
  { id: 'pampas', name: 'Pampas', colors: [pal('Oat', '#b4966c', '#d9c3a0', '#f5e9d2'), pal('Dusty rose', '#a8737a', '#cfa1a2', '#eed3cd')] },
  { id: 'berries', name: 'Berries', colors: [pal('Wine', '#4c0f1c', '#8c2436', '#c0606a'), pal('Cream', '#b79c6b', '#e5d3a8', '#fbf3dc'), pal('Peach', '#a65a3c', '#d98d68', '#f3c4a6')] },
].map((g) => ({ size: 400, foot: [0.95], forms: ['Natural'], green: true, ...g }));

GREENS.push(...MORE_GREENS);
export { EXTRAS };
export const LIB = Object.fromEntries([...FLOWERS, ...GREENS, ...EXTRAS].map((f) => [f.id, f]));
/** Branches and sprays stand behind the blooms. */
export const isBack = (k) => !!(LIB[k].green || LIB[k].tall);
export const stemColor = STEM;

const cache = new Map();
/** Sprite for one bloom: picture, soft shadow and a small alpha map for touch. */
export function sprite(k, c = 0, f = 0, s = 0) {
  const key = `${k}/${c}/${f}/${s}`;
  let hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
  const img = canvas(SIZE), g = img.getContext('2d'), col = LIB[k].colors[c].c;
  g.translate(SIZE / 2, SIZE / 2);
  PAINT[k](g, col, rng(s * 97 + c * 13 + f * 7 + k.length * 31 + k.charCodeAt(1)), f);
  const q = 160, shade = canvas(q), h = shade.getContext('2d');
  h.shadowColor = 'rgba(40,10,24,1)'; h.shadowBlur = 9; h.shadowOffsetX = q * 2; h.drawImage(img, -q * 2 + 10, 10, q - 20, q - 20);
  const m = canvas(48), mg = m.getContext('2d', { willReadFrequently: true }); mg.drawImage(img, 0, 0, 48, 48);
  hit = { img, shade, mask: mg.getImageData(0, 0, 48, 48).data };
  cache.set(key, hit);
  if (cache.size > 90) cache.delete(cache.keys().next().value);
  return hit;
}
