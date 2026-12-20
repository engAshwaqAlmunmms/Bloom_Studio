import { isBack } from './flowers.js';
/** Stems lean out from the binding point, as they would in the hand. */
export function lean(it) { const a = Math.atan2(it.x - 500, Math.max(120, 960 - it.y)); return a * (isBack(it.k) ? 0.95 : 0.7); }
