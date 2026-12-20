// The bridge to the iPhone and Android apps. In a browser `phone` is null.
const ios = window.webkit?.messageHandlers?.bloom, android = window.bloomAndroid, waiting = new Map();
let last = 0;
if (android) android.onmessage = (e) => { const { id, ok } = JSON.parse(e.data); waiting.get(id)?.(ok); waiting.delete(id); };
const ask = (message) => ios ? ios.postMessage(message) : new Promise((done) => { const id = ++last; waiting.set(id, done); android.postMessage(JSON.stringify({ ...message, id })); });

export const phone = ios || android ? {
  /** A light tap under the finger. */
  tap(kind) { ask({ type: 'tap', kind }).catch(() => {}); },
  /** Save a PNG, given as base64, to the photo library. Resolves to true when saved. */
  save: (image) => ask({ type: 'photo', image }),
} : null;
