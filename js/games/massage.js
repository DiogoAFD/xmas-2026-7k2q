// "Massagem": carregar muitas vezes na foto para encher a barra antes do tempo acabar.
window.Games = window.Games || {};
Games.massage = function (step, ctx) {
  const { el, screen } = UI;
  const SECONDS = step.seconds || 20, TAP = 2.6, DECAY = 3.2; // % por toque / % por segundo
  let raf = 0, alive = true;
  UI.clear(false); UI.setTitle(step.title); UI.setHint(step.hint);
  screen.append(el('div', 'big', step.title), el('p', null, step.intro), el('div', 'spacer'));
  screen.append(UI.nextBtn('Começar', run));

  function run() {
    UI.clear(true);
    const hud = el('div', 'hud'); const pctEl = el('span', null, '0%'); const timeEl = el('span', null, SECONDS + 's');
    hud.append(pctEl, timeEl);
    const bar = el('div', 'bar big-bar'); const fill = el('i'); fill.style.transform = 'scaleX(0)'; fill.style.background = '#2f6b3a'; bar.append(fill);
    const wrap = el('div', 'massage-wrap');
    const img = el('img'); img.src = step.image; img.alt = ''; img.draggable = false;
    const hint = el('div', 'tap-hint', 'Toca sem parar!');
    wrap.append(img, hint);
    screen.append(hud, bar, wrap);

    let p = 0, started = false, t0 = 0, last = 0, ended = false;
    wrap.addEventListener('pointerdown', (e) => {
      e.preventDefault(); if (ended) return;
      if (!started) { started = true; t0 = last = performance.now(); hint.remove(); raf = requestAnimationFrame(tick); }
      p = Math.min(100, p + TAP);
      img.classList.remove('buzz'); void img.offsetWidth; img.classList.add('buzz');
      UI.buzz(15); UI.beep(120 + p * 2, 40, 0.06);
      if (p >= 100) win();
    });
    wrap.addEventListener('contextmenu', (e) => e.preventDefault());

    function tick(now) {
      if (!alive || ended) return;
      const dt = (now - last) / 1000; last = now;
      p = Math.max(0, p - DECAY * dt);
      const left = SECONDS - (now - t0) / 1000;
      fill.style.transform = 'scaleX(' + p / 100 + ')';
      pctEl.textContent = Math.round(p) + '%'; timeEl.textContent = Math.ceil(Math.max(0, left)) + 's';
      if (left <= 0) return lose();
      raf = requestAnimationFrame(tick);
    }
    function lose() {
      ended = true; UI.buzz(200);
      UI.clear(false);
      screen.append(el('div', 'big center', 'Tempo esgotado!'), el('p', 'center', step.fail), el('div', 'spacer'), UI.nextBtn('Tentar outra vez', run));
    }
    function win() {
      ended = true; cancelAnimationFrame(raf);
      fill.style.transform = 'scaleX(1)'; pctEl.textContent = '100%';
      UI.buzz([60, 40, 120]); UI.beep(880, 250);
      setTimeout(() => {
        if (!alive) return;
        UI.clear(false);
        screen.append(el('div', 'stamp', 'TENSÃO ELIMINADA'), el('p', 'big center', step.done), el('div', 'spacer'), UI.nextBtn(CONFIG.ui.next, ctx.next));
      }, 700);
    }
  }
  return () => { alive = false; cancelAnimationFrame(raf); };
};
