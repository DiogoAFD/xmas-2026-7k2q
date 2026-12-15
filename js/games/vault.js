// Cofre digital: teclado de 4 dígitos. O código completo é verificado por hash.
window.Games = window.Games || {};
Games.vault = function (step, ctx) {
  const { el, screen } = UI;
  UI.clear(false); UI.setTitle(step.title); UI.setHint(step.hint);
  screen.append(el('p', null, step.intro));
  const cells = el('div', 'vcells'); const msg = el('p', 'center', '');
  const pad = el('div', 'vpad');
  screen.append(cells, msg, pad);
  let code = '', busy = false;
  const draw = () => { cells.innerHTML = ''; for (let i = 0; i < 4; i++) cells.append(el('span', 'vcell', code[i] || '·')); };
  draw();

  async function press(k) {
    if (busy) return;
    if (k === '⌫') code = code.slice(0, -1);
    else if (code.length < 4) code += k;
    UI.beep(420 + code.length * 60, 50);
    draw(); msg.textContent = '';
    if (code.length === 4) {
      busy = true;
      if ((await Crypt.hash(code)) === CONFIG.vault) {
        UI.buzz([60, 40, 120]); UI.beep(880, 250);
        UI.clear(false);
        screen.append(el('div', 'stamp', 'COFRE ABERTO'), el('div', 'lock', '🔓'), el('p', 'big center', step.done), el('div', 'spacer'), UI.nextBtn(CONFIG.ui.next, ctx.next));
      } else {
        UI.buzz(200); UI.beep(150, 300, 0.2);
        cells.classList.add('shake'); msg.textContent = 'Código errado. Confere os dígitos do caderno 📓.';
        setTimeout(() => { cells.classList.remove('shake'); code = ''; draw(); busy = false; }, 700);
      }
    }
  }
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach((k) => {
    const b = el('button', 'btn ghost key', k); if (!k) b.style.visibility = 'hidden';
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (k) press(k); });
    pad.append(b);
  });
  screen.append(el('div', 'spacer'));
};
