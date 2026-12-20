// Low-level painting helpers: seeded randomness, colour maths and the petal brush
// that every flower and leaf in the studio is built from.
export const TAU = Math.PI * 2;

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rgb = (h) => (Array.isArray(h) ? h : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
export const css = (c, a = 1) => { const [r, g, b] = rgb(c); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return a.map((v, i) => v + (b[i] - v) * t); };
export const dark = (c, t) => mix(c, [38, 8, 26], t);
export const light = (c, t) => mix(c, [255, 250, 240], t);

export function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  return c;
}

/** Trace a smooth curve through points. */
export function smooth(g, pts, close = true) {
  g.beginPath();
  const n = pts.length;
  if (close) {
    const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    g.moveTo(...m(0));
    for (let i = 1; i <= n; i++) g.quadraticCurveTo(...pts[i % n], ...m(i));
    g.closePath();
  } else {
    g.moveTo(...pts[0]);
    for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.lineTo(...pts[n - 1]);
  }
}

// The whole studio is lit from the upper left.
const LIGHT = [-0.55, -0.83];

/**
 * Paint one petal (or leaf) growing from the origin towards -y.
 *  L, W    length and half-width      col     [base, middle, tip] colours
 *  p, q    silhouette: p moves the widest point, q < .6 rounds the tip, q > .9 points it
 *  a       rotation already applied to the context, so light stays consistent
 */
export function petal(g, o) {
  const { L, W, col, p = 1.5, q = 0.55, a = 0, r = Math.random, ruffle = 0, notch = 0, bend = 0, veins = 7,
    vein = 0.13, crease = 0.2, rim = 0.5, shadow = 0.35, blur = 9, taper = 0.2, form = 1, tone = 0, N = 18, fringe = 0 } = o;
  const ph = [r() * TAU, r() * TAU, r() * TAU];
  const w = (t) => W * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, p))), q) * Math.min(1, taper + t * 3);
  const wob = (s) => Math.sin(s * 9 + ph[0]) * 0.5 + Math.sin(s * 17 + ph[1]) * 0.35 + Math.sin(s * 31 + ph[2]) * 0.2;
  const pts = [];
  for (let side = -1; side <= 1; side += 2) for (let i = 0; i <= N; i++) {
    const s = side < 0 ? i / N : 1 - i / N, t = 1 - (1 - s) ** 2;
    const k = 1 + ruffle * wob(side < 0 ? s : 2 - s) * t * t + (fringe && i % 2 ? fringe * t ** 9 : 0);
    let x = side * w(t) * k, y = -t * L * k;
    if (notch) y += notch * L * Math.exp(-((x / (W * 0.22)) ** 2)) * t ** 6;
    pts.push([x + bend * L * t * t, y]);
  }
  const path = () => smooth(g, pts);
  const ca = Math.cos(a), sa = Math.sin(a);
  const lx = LIGHT[0] * ca + LIGHT[1] * sa, ly = -LIGHT[0] * sa + LIGHT[1] * ca;
  const lit = -ly * 0.5 + tone * 2;

  g.save();
  if (shadow) { g.shadowColor = css(dark(col[0], 0.75), shadow); g.shadowBlur = blur; g.shadowOffsetX = blur * 0.22; g.shadowOffsetY = blur * 0.4; }
  const f = g.createLinearGradient(0, 0, bend * L * 0.6, -L);
  f.addColorStop(0, css(col[0])); f.addColorStop(0.5, css(col[1])); f.addColorStop(1, css(col[2]));
  g.fillStyle = f; path(); g.fill();
  g.restore();

  g.save(); path(); g.clip();
  // overall light on this petal
  g.fillStyle = lit > 0 ? css([255, 246, 228], Math.min(0.3, lit * 0.28)) : css(dark(col[0], 0.6), Math.min(0.4, -lit * 0.42));
  g.fillRect(-W * 2 - L, -L * 1.3, W * 4 + L * 2, L * 1.6);
  // cross-form: one flank catches light, the other turns away
  const s = lx < 0 ? 1 : -1, c = g.createLinearGradient(-W * s + bend * L * 0.4, 0, W * s + bend * L * 0.4, 0);
  c.addColorStop(0, css([255, 248, 236], 0.26 * form)); c.addColorStop(0.42, css([255, 248, 236], 0));
  c.addColorStop(0.55, css(dark(col[1], 0.6), 0)); c.addColorStop(1, css(dark(col[1], 0.6), 0.3 * form));
  g.fillStyle = c; g.fillRect(-W * 2 - L, -L * 1.3, W * 4 + L * 2, L * 1.6);
  // veins
  g.lineCap = 'round';
  for (let i = 0; i < veins; i++) {
    const u = veins === 1 ? 0 : (i / (veins - 1) - 0.5) * 1.8, end = 0.82 + r() * 0.14;
    g.beginPath();
    for (let t = 0.04; t <= end; t += 0.08) g.lineTo(u * w(t) * 0.9 + bend * L * t * t, -t * L);
    g.strokeStyle = css(i % 2 ? light(col[2], 0.35) : dark(col[0], 0.35), vein * (0.6 + r() * 0.6));
    g.lineWidth = Math.max(0.5, W * 0.022); g.stroke();
  }
  if (crease) {
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0, -L * 0.5, bend * L * 0.75, -L * 0.88);
    g.strokeStyle = css(dark(col[0], 0.4), crease); g.lineWidth = W * 0.07; g.stroke();
    g.translate(-s * W * 0.07, 0); g.strokeStyle = css(light(col[2], 0.6), crease * 0.8); g.lineWidth = W * 0.05; g.stroke();
    g.translate(s * W * 0.07, 0);
  }
  if (rim) { path(); g.strokeStyle = css(light(col[2], 0.55), rim); g.lineWidth = Math.max(1, Math.min(L, W) * 0.06); g.stroke(); }
  g.restore();
}

/** Run a drawing at a position and angle, passing the angle through for lighting. */
export function at(g, x, y, a, fn) { g.save(); g.translate(x, y); g.rotate(a); fn(a); g.restore(); }

export function ball(g, x, y, rad, c, sh = 0.3) {
  g.save();
  if (sh) { g.shadowColor = css(dark(c, 0.8), sh); g.shadowBlur = rad * 0.8; g.shadowOffsetY = rad * 0.3; }
  const f = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.05, x, y, rad);
  f.addColorStop(0, css(light(c, 0.6))); f.addColorStop(0.45, css(c)); f.addColorStop(1, css(dark(c, 0.45)));
  g.fillStyle = f; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); g.restore();
}

export function stroke(g, pts, width, c) {
  g.save(); g.lineCap = g.lineJoin = 'round';
  for (const [w, k, dx] of [[1, dark(c, 0.35), 0], [0.62, c, -0.12], [0.2, light(c, 0.4), -0.26]]) {
    g.save(); g.translate(dx * width, 0); smooth(g, pts, false);
    g.strokeStyle = css(k); g.lineWidth = width * w; g.stroke(); g.restore();
  }
  g.restore();
}
