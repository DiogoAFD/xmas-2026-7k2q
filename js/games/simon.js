// "Comando remoto": repetir uma sequência de N botões coloridos (Simon progressivo).
window.Games = window.Games || {};
Games.simon = function (step, ctx) {
  const { el, screen } = UI;
  const N = step.length || 6;
  const COLORS = [
    { c: '#c0392b', f: 330, n: 'vermelho' }, { c: '#2f8f4e', f: 415, n: 'verde' },
    { c: '#2e6fb7', f: 495, n: 'azul' }, { c: '#d9a21b', f: 620, n: 'amarelo' },
  ];
  let timers = [], alive = true;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  UI.clear(false); UI.setTitle(step.title); UI.setHint(step.hint);
  screen.append(el('div', 'big', step.title), el('p', null, step.intro), el('div', 'spacer'));
  screen.append(UI.nextBtn('Começar', run));

  function run() {
    UI.clear(false);
    const status = el('p', 'center big', '');
    const pad = el('div', 'simon');
    const btns = COLORS.map((col, i) => {
      const b = el('button', 'sbtn'); b.style.background = col.c; b.setAttribute('aria-label', col.n);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(i); });
      pad.append(b); return b;
    });
    const prog = el('p', 'center', '');
    screen.append(status, pad, prog, el('div', 'spacer'));

    let seq = [], level = 0, pos = 0, accepting = false;
    const newSeq = () => { seq = Array.from({ length: N }, () => Math.floor(Math.random() * 4)); level = 1; };
    const reroll = () => { seq = Array.from({ length: N }, () => Math.floor(Math.random() * 4)); };
    function flash(i, ms = 380) {
      btns[i].classList.add('lit'); UI.beep(COLORS[i].f, ms - 60, 0.15);
      later(() => btns[i].classList.remove('lit'), ms - 80);
    }
    function play() {
      accepting = false; pos = 0;
      status.textContent = 'Observa…'; prog.textContent = 'Nível ' + level + ' de ' + N;
      seq.slice(0, level).forEach((v, k) => later(() => flash(v), 700 + k * 650));
      later(() => { if (!alive) return; accepting = true; status.textContent = 'A tua vez!'; }, 700 + level * 650);
    }
    function press(i) {
      if (!accepting || !alive) return;
      flash(i, 260);
      if (i !== seq[pos]) {
        accepting = false; UI.buzz(200); UI.beep(140, 400, 0.2);
        status.textContent = 'Errado! Nova sequência, mesmo nível.';
        later(() => { reroll(); play(); }, 1300);
        return;
      }
      pos++;
      if (pos === level) {
        accepting = false;
        if (level === N) return later(win, 600);
        level++; status.textContent = 'Boa!'; later(play, 900);
      }
    }
    function win() {
      UI.buzz([60, 40, 120]); UI.beep(880, 250);
      UI.clear(false);
      screen.append(el('div', 'stamp', 'SINAL CAPTADO'), el('p', 'big center', step.done), ...UI.digit(step.digit), el('div', 'spacer'), UI.nextBtn(CONFIG.ui.next, ctx.next));
    }
    newSeq(); later(play, 400);
  }
  return () => { alive = false; timers.forEach(clearTimeout); };
};
