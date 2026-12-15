// Progresso guardado em localStorage (partilhado entre separadores do mesmo site).
window.State = (() => {
  const KEY = 'x26-state';
  const blank = () => ({ step: 0, scanned: {}, scores: {}, digits: {}, hints: 0 });
  let s;
  try { s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { s = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  // Se outro separador (ex.: o link do QR) mudar o estado, sincroniza.
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { s = Object.assign(blank(), JSON.parse(e.newValue)); window.dispatchEvent(new Event('state-changed')); } catch (_) {}
  });
  return {
    get: () => s,
    save,
    reset() { s = blank(); save(); },
  };
})();
