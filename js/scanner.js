// Leitor de QR dentro do site (html5-qrcode). Tem de ser aberto por um toque (regra do iOS).
window.Scanner = (() => {
  let overlay = null, reader = null;

  function extractKey(text) {
    try { const k = new URL(text).searchParams.get('k'); if (k) return k; } catch (e) {}
    return /^[a-z0-9]{8,32}$/i.test(text.trim()) ? text.trim() : null;
  }

  async function close() {
    const r = reader; reader = null;
    if (r) { try { await r.stop(); } catch (e) {} try { r.clear(); } catch (e) {} }
    if (overlay) { overlay.remove(); overlay = null; }
  }

  function open(onKey) {
    if (overlay) return;
    overlay = UI.el('div'); overlay.id = 'scanner';
    const msg = UI.el('p', 'scan-msg', 'Aponta a câmara ao QR');
    const box = UI.el('div'); box.id = 'reader';
    const cancel = UI.el('button', 'btn', 'Cancelar');
    cancel.onclick = close;
    overlay.append(msg, box, cancel);
    document.body.append(overlay);

    reader = new Html5Qrcode('reader', { verbose: false });
    let done = false;
    reader.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: (w, h) => { const s = Math.floor(Math.min(w, h) * 0.7); return { width: s, height: s }; } },
      (text) => {
        if (done) return;
        const k = extractKey(text);
        if (!k) { msg.textContent = 'Este QR não é daqui. Tenta outro.'; return; }
        done = true; close().then(() => onKey(k));
      },
      () => {}
    ).catch(() => {
      msg.textContent = 'Não consegui abrir a câmara. Autoriza o acesso à câmara ou usa a câmara normal do telemóvel.';
    });
  }
  return { open, close };
})();
