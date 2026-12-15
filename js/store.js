// Selfies guardadas em IndexedDB (dataURL JPEG comprimido). Se falhar, cai para localStorage.
window.Store = (() => {
  const DB = 'x26-db', OS = 'photos';
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      try {
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(OS);
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  const LS = 'x26-photo-';
  async function put(key, dataUrl) {
    try {
      const d = await db();
      await new Promise((res, rej) => { const t = d.transaction(OS, 'readwrite'); t.objectStore(OS).put(dataUrl, key); t.oncomplete = res; t.onerror = () => rej(t.error); });
    } catch (e) { try { localStorage.setItem(LS + key, dataUrl); } catch (_) {} }
  }
  async function get(key) {
    try {
      const d = await db();
      const v = await new Promise((res, rej) => { const q = d.transaction(OS).objectStore(OS).get(key); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
      if (v) return v;
    } catch (e) {}
    try { return localStorage.getItem(LS + key) || null; } catch (e) { return null; }
  }
  return { put, get };
})();
