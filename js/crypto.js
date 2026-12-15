// Hash de respostas e códigos: SHA-256( sal ":" texto-normalizado ), em hex.
// Tem de bater certo com tools/gen-codes.mjs.
window.Crypt = {
  normalize(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/\s+/g, ' ').trim();
  },
  async hash(s) {
    const data = new TextEncoder().encode(CONFIG.salt + ':' + this.normalize(s));
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  },
};
