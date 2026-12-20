// Boxes, vases and baskets. Each has a part behind the flowers and a part in front.
import { TAU, rng, css, mix, dark, light, stroke } from './paint.js';
const X = 500;
/** hold: height where stems gather · bow: ribbon height · hw: half-width there · base: shadow half-width */
export const VESSELS = {
  hatbox: { hold: 900, bow: 925, hw: 285, base: 300 }, glass: { hold: 770, bow: 775, hw: 124, base: 190 },
  ceramic: { hold: 770, bow: 775, hw: 98, base: 160 }, basket: { hold: 880, bow: 742, hw: 288, base: 240 },
};
const side = (g, pts) => { const m = (f) => { for (const p of f) p.length === 2 ? g.lineTo(...p) : g.bezierCurveTo(...p); }; g.beginPath(); g.moveTo(X + pts.x, pts.y); m(pts.right); m(pts.left); g.closePath(); };
function round(g, x0, x1, c, a = 1) { const f = g.createLinearGradient(x0, 0, x1, 0); for (const [t, k] of [[0, dark(c, 0.3)], [0.16, c], [0.32, light(c, 0.45)], [0.5, light(c, 0.1)], [0.8, dark(c, 0.16)], [1, dark(c, 0.42)]]) f.addColorStop(t, css(k, a)); return f; }
const drop = (g, b = 26) => { const z = g.getTransform().a; g.shadowColor = 'rgba(45,15,20,.4)'; g.shadowBlur = b * z; g.shadowOffsetX = 6 * z; g.shadowOffsetY = 8 * z; };
const CERAMIC = { x: -128, y: 728, right: [[X - 60, 752, X + 60, 752, X + 128, 728], [X + 122, 758, X + 88, 768, X + 92, 800], [X + 110, 850, X + 214, 870, X + 214, 975], [X + 214, 1080, X + 140, 1130, X + 126, 1166]], left: [[X + 60, 1184, X - 60, 1184, X - 126, 1166], [X - 140, 1130, X - 214, 1080, X - 214, 975], [X - 214, 870, X - 110, 850, X - 92, 800], [X - 88, 768, X - 122, 758, X - 128, 728]] };
const GLASS = { x: -162, y: 716, right: [[X - 80, 744, X + 80, 744, X + 162, 716], [X + 150, 750, X + 118, 762, X + 124, 800], [X + 134, 880, X + 176, 960, X + 172, 1050], [X + 168, 1120, X + 156, 1150, X + 146, 1164]], left: [[X + 70, 1186, X - 70, 1186, X - 146, 1164], [X - 156, 1150, X - 168, 1120, X - 172, 1050], [X - 176, 960, X - 134, 880, X - 124, 800], [X - 118, 762, X - 150, 750, X - 162, 716]] };

export function vesselBack(g, m, v) {
  const c = v[0];
  if (m === 'hatbox') { g.save(); drop(g); g.fillStyle = round(g, X - 292, X + 292, v[1]); g.beginPath(); g.ellipse(X, 690, 292, 44, 0, 0, TAU); g.fill(); g.restore(); g.fillStyle = css(dark(c, 0.62)); g.beginPath(); g.ellipse(X, 694, 278, 36, 0, 0, TAU); g.fill(); }
  else if (m === 'basket') {
    for (const [w, k] of [[34, dark(c, 0.45)], [27, c], [10, light(c, 0.3)]]) { g.beginPath(); g.moveTo(X - 282, 730); g.bezierCurveTo(X - 300, -62, X + 300, -62, X + 282, 730); g.strokeStyle = css(k); g.lineWidth = w; g.stroke(); }
    for (let i = 2; i < 78; i++) { const t = i / 79, u = 1 - t, x = X + (-282 * u ** 3 - 900 * u * u * t + 900 * u * t * t + 282 * t ** 3), y = 730 * u ** 3 - 186 * u * u * t - 186 * u * t * t + 730 * t ** 3, a = Math.atan2(y - 480, x - X); g.beginPath(); g.moveTo(x - Math.cos(a) * 15 - 5, y - Math.sin(a) * 15 - 5); g.lineTo(x + Math.cos(a) * 15 + 5, y + Math.sin(a) * 15 + 5); g.strokeStyle = css(dark(c, 0.5), 0.55); g.lineWidth = 3; g.stroke(); }
    g.fillStyle = css(dark(c, 0.65)); g.beginPath(); g.ellipse(X, 722, 284, 40, 0, 0, TAU); g.fill();
  } else if (m === 'ceramic') { g.fillStyle = css(dark(c, 0.55)); g.beginPath(); g.ellipse(X, 730, 126, 16, 0, 0, TAU); g.fill(); }
  else { side(g, GLASS); g.fillStyle = css(v[0], 0.3); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.stroke(); }
}
export function vesselFront(g, m, v) {
  const c = v[0], r = rng(7);
  if (m === 'hatbox') {
    const body = (x, y0, y1, q) => { g.beginPath(); g.moveTo(X - x, y0); g.lineTo(X - x, y1); g.ellipse(X, y1, x, q, 0, Math.PI, 0, true); g.lineTo(X + x, y0); g.ellipse(X, y0, x, q, 0, 0, Math.PI); g.closePath(); };
    g.save(); drop(g, 34); body(284, 700, 1140, 42); g.fillStyle = round(g, X - 284, X + 284, c); g.fill(); g.restore();
    g.save(); body(284, 700, 1140, 42); g.clip(); for (let i = 0; i < 500; i++) { g.fillStyle = css(r() < 0.5 ? '#ffffff' : dark(c, 0.6), 0.05); g.fillRect(216 + r() * 568, 690 + r() * 500, 2 + r() * 26, 1.4); } g.restore();
    g.save(); drop(g, 14); body(293, 690, 752, 44); g.fillStyle = round(g, X - 293, X + 293, v[1]); g.fill(); g.restore();
    for (const [y, k] of [[691, light(v[1], 0.6)], [751, '#cfa564']]) { g.beginPath(); g.ellipse(X, y, 292, 44, 0, 0, Math.PI); g.strokeStyle = css(k, 0.95); g.lineWidth = 3.5; g.stroke(); }
    g.beginPath(); g.ellipse(X, 1132, 283, 42, 0, 0, Math.PI); g.strokeStyle = css('#cfa564', 0.9); g.lineWidth = 3; g.stroke();
  } else if (m === 'ceramic') {
    g.save(); drop(g, 30); side(g, CERAMIC); g.fillStyle = round(g, X - 214, X + 214, c); g.fill(); g.restore(); g.save(); side(g, CERAMIC); g.clip();
    for (let i = 0; i < 260; i++) { g.fillStyle = css(v[1], 0.16 + r() * 0.4); g.beginPath(); g.arc(X + (r() - 0.5) * 440, 730 + r() * 450, 0.8 + r() * 2.3, 0, TAU); g.fill(); }
    const f = g.createLinearGradient(0, 1000, 0, 1180); f.addColorStop(0, css(dark(c, 0.6), 0)); f.addColorStop(1, css(dark(c, 0.6), 0.42)); g.fillStyle = f; g.fillRect(250, 990, 500, 200); g.restore();
    g.beginPath(); g.moveTo(X - 127, 729); g.bezierCurveTo(X - 60, 752, X + 60, 752, X + 127, 729); g.strokeStyle = css(light(c, 0.65)); g.lineWidth = 5; g.stroke();
  } else if (m === 'basket') {
    const w = (y) => 284 - (y - 730) * 0.17; g.save(); drop(g, 34); g.beginPath(); g.moveTo(X - 284, 730); g.lineTo(X - w(1150), 1140); g.quadraticCurveTo(X, 1196, X + w(1150), 1140); g.lineTo(X + 284, 730); g.quadraticCurveTo(X, 806, X - 284, 730); g.fillStyle = css(dark(c, 0.5)); g.fill(); g.restore(); g.save(); g.clip();
    for (let j = 0; j < 16; j++) for (let i = -1; i < 15; i++) { const y = 742 + j * 28, u = (i + (j % 2) * 0.5) / 13.5, x = X + (u * 2 - 1) * w(y), L = w(y) * 2 / 13.5, sag = (z) => 38 * (1 - ((z - X) / 290) ** 2), k = mix(light(c, 0.18), dark(c, 0.35), Math.min(1, Math.max(0, u)) * 0.85 + r() * 0.15); g.beginPath(); g.moveTo(x + 3, y + sag(x)); g.quadraticCurveTo(x + L / 2, y + sag(x + L / 2) - 7, x + L - 3, y + sag(x + L)); g.strokeStyle = css(dark(k, 0.3)); g.lineWidth = 25; g.lineCap = 'round'; g.stroke(); g.strokeStyle = css(k); g.lineWidth = 18; g.stroke(); g.strokeStyle = css(light(k, 0.35), 0.8); g.lineWidth = 4; g.translate(0, -5); g.stroke(); g.translate(0, 5); } g.restore();
    for (let i = 0; i < 34; i++) { const u = (i / 33 - 0.5) * 2, x = X + u * 286, y = 734 + 38 * (1 - u * u); stroke(g, [[x - 13, y + 12], [x, y - 2], [x + 13, y - 13]], 17, mix(light(c, 0.2), dark(c, 0.25), i / 40)); }
  } else {
    g.save(); side(g, GLASS); g.clip(); const f = g.createLinearGradient(0, 850, 0, 1180); f.addColorStop(0, css(v[1], 0.16)); f.addColorStop(1, css(v[1], 0.34)); g.fillStyle = f; g.fillRect(300, 872, 400, 320); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(X, 872, 142, 12, 0, 0, TAU); g.fill();
    const e = g.createLinearGradient(X - 175, 0, X + 175, 0); for (const [t, k] of [[0, css(dark(v[1], 0.4), 0.42)], [0.1, 'rgba(255,255,255,.05)'], [0.85, 'rgba(255,255,255,.04)'], [1, css(dark(v[1], 0.5), 0.5)]]) e.addColorStop(t, k); g.fillStyle = e; g.fillRect(300, 700, 400, 500); g.fillStyle = css(light(v[1], 0.4), 0.5); g.beginPath(); g.ellipse(X, 1166, 138, 16, 0, 0, TAU); g.fill(); g.restore();
    for (const [x, w, a] of [[-128, 13, 0.7], [-102, 5, 0.5], [132, 7, 0.55]]) { g.beginPath(); g.moveTo(X + x * 0.93, 815); g.quadraticCurveTo(X + x * 1.14, 950, X + x * 1.08, 1110); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
    g.beginPath(); g.moveTo(X - 161, 717); g.bezierCurveTo(X - 80, 744, X + 80, 744, X + 161, 717); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.stroke(); side(g, GLASS); g.strokeStyle = css(dark(v[1], 0.35), 0.5); g.lineWidth = 2; g.stroke();
  }
}
