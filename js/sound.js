// Quiet plucked notes from a pentatonic scale, synthesised on the fly.
import { prefs } from './store.js';
let ctx, on = prefs.get().sound, step = 0;
const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99];
export const soundOn = () => on;
export function toggleSound() { on = !on; prefs.set({ ...prefs.get(), sound: on }); if (on) note(); return on; }
export function note(kind = 'place') {
  window.webkit?.messageHandlers?.bloom?.postMessage({ type: 'tap', kind }).catch(() => {});
  if (!on) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    const list = kind === 'finish' ? [0, 2, 4, 5] : kind === 'remove' ? [0] : [step = (step + 1 + (Math.random() * 3 | 0)) % SCALE.length];
    list.forEach((n, i) => {
      const t = ctx.currentTime + i * 0.11;
      for (const [m, v] of [[1, 0.07], [2.01, 0.018]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = SCALE[n] * m * (kind === 'remove' ? 0.5 : 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1); }
    });
  } catch { /* sound is optional */ }
}
