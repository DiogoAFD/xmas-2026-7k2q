// Helpers de interface: elementos, modais, áudio, dica e bypass.
window.UI = (() => {
  const $ = (id) => document.getElementById(id);
  const screen = $('screen'), titleEl = $('title'), modalEl = $('modal'), hintBtn = $('hint-btn');
  let currentHint = null;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Áudio só depois de um toque (regra do iOS).
  let actx = null;
  function unlockAudio() {
    if (actx) return;
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {}
  }
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  function beep(freq = 660, ms = 90, vol = 0.12) {
    if (!actx) return;
    const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = freq; o.type = 'triangle'; g.gain.value = vol;
    o.connect(g); g.connect(actx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + ms / 1000);
    o.stop(actx.currentTime + ms / 1000 + 0.02);
  }
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  function modal(build) {
    modalEl.innerHTML = '';
    const card = el('div', 'card');
    modalEl.appendChild(card);
    build(card, close);
    modalEl.hidden = false;
    function close() { modalEl.hidden = true; modalEl.innerHTML = ''; }
    return close;
  }
  function alertBox(title, text, btn) {
    modal((card, close) => {
      card.append(el('h2', null, title));
      if (text) card.append(el('p', null, text));
      const b = el('button', 'btn', btn || CONFIG.ui.hintClose);
      b.onclick = close; card.append(b);
    });
  }

  function setTitle(t) { titleEl.textContent = t; document.title = 'Arquivo'; }
  function setHint(text) { currentHint = text || null; }
  hintBtn.textContent = '🔍 ' + CONFIG.ui.hintButton;
  hintBtn.onclick = () => {
    State.get().hints++; State.save();
    alertBox(CONFIG.ui.hintButton, currentHint || CONFIG.ui.hintNone);
  };

  function clear(gameMode) {
    screen.innerHTML = '';
    screen.scrollTop = 0;
    screen.className = gameMode ? 'game' : '';
  }

  // Bypass: 5 toques rápidos no título pedem o código secreto.
  let taps = [];
  titleEl.addEventListener('pointerdown', () => {
    const now = Date.now();
    taps = taps.filter((t) => now - t < 2500); taps.push(now);
    if (taps.length >= 5) { taps = []; window.dispatchEvent(new Event('ask-bypass')); }
  });

  // Som curto em todos os botões (os jogos com som próprio ficam de fora).
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (b && !b.closest('.simon, .key, .opt')) beep(520, 45, 0.07);
  }, true);

  // Impede zoom/scroll acidentais (pinch, double-tap).
  ['gesturestart', 'gesturechange'].forEach((n) => document.addEventListener(n, (e) => e.preventDefault()));
  let lastEnd = 0;
  document.addEventListener('touchend', (e) => {
    const t = Date.now();
    if (t - lastEnd < 300 && !(e.target.closest && e.target.closest('input,button,a,#modal'))) e.preventDefault();
    lastEnd = t;
  }, { passive: false });

  // Revela o dígito n do cofre e devolve os elementos para mostrar.
  function digit(n) {
    const st = State.get(); st.digits[n] = true; State.save();
    return [el('p', 'center', 'Dígito ' + n + ' do cofre:'),
      el('div', 'score-big', String(CONFIG.digits[n - 1])),
      el('p', 'center', 'Fica guardado no teu caderno 📓.')];
  }
  function nextBtn(label, fn) { const b = el('button', 'btn', label || CONFIG.ui.next); b.onclick = fn; return b; }

  return { $, screen, el, modal, alertBox, setTitle, setHint, clear, beep, buzz, digit, nextBtn };
})();
