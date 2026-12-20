// Saved bouquets and the working draft live in this browser's local storage.
const mem = {};
const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : mem[k] ?? d; } catch { return mem[k] ?? d; } };
const write = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const draft = { get: () => read('bloom.draft', null), set: (v) => write('bloom.draft', v) };
export const prefs = { get: () => read('bloom.prefs', { sound: true }), set: (v) => write('bloom.prefs', v) };
export const gallery = {
  all: () => read('bloom.gallery', []),
  save(entry) { const l = gallery.all().filter((e) => e.id !== entry.id); return write('bloom.gallery', [entry, ...l]); },
  remove: (id) => write('bloom.gallery', gallery.all().filter((e) => e.id !== id)),
};
