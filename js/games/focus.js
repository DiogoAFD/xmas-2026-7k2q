// "Foco": manter o dedo no ecrã para focar uma foto desfocada. Ao largar, o foco perde-se devagar.
window.Games = window.Games || {};
Games.focus = function (step, ctx) {
  const { el, screen } = UI;
  const HOLD = (step.holdSeconds || 3) * 1000, MAX_BLUR = 26;
  let raf = 0, alive = true;

  UI.clear(false);
  UI.setTitle(step.title);
  UI.setHint(step.hint);
  screen.append(el('div', 'big', step.title), el('p', null, step.intro), el('div', 'spacer'));
  const go = el('button', 'btn', 'Começar');
  go.onclick = run;
  screen.append(go);

  function run() {
    UI.clear(true);
    const bar = el('div', 'bar'); const fill = el('i'); fill.style.transform = 'scaleX(0)'; bar.append(fill);
    const label = el('p', 'center', 'Mantém o dedo no ecrã');
    const wrap = el('div', 'focus-wrap');
    const img = el('img'); img.src = step.image; img.alt = ''; img.draggable = false;
    wrap.append(img);
    screen.append(bar, wrap, label);

    let p = 0, held = false, last = performance.now(), done = false, lastBeep = 0;
    const down = (e) => { e.preventDefault(); held = true; try { wrap.setPointerCapture(e.pointerId); } catch (_) {} label.textContent = 'A focar…'; };
    const up = () => { held = false; if (!done) label.textContent = 'Perdeste o foco. Volta a segurar.'; };
    wrap.addEventListener('pointerdown', down);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => wrap.addEventListener(n, up));
    wrap.addEventListener('contextmenu', (e) => e.preventDefault());

    function tick(now) {
      if (!alive) return;
      const dt = now - last; last = now;
      if (!done) {
        p = Math.max(0, Math.min(1, p + (held ? dt / HOLD : -dt / (HOLD * 2.5))));
        img.style.filter = 'blur(' + ((1 - p) * MAX_BLUR).toFixed(1) + 'px)';
        fill.style.transform = 'scaleX(' + p + ')';
        if (held && now - lastBeep > 250) { UI.beep(300 + p * 500, 40, 0.05); lastBeep = now; }
        if (p >= 1) { done = true; success(); return; }
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    function success() {
      UI.beep(880, 200); UI.buzz(120);
      img.style.filter = 'none';
      label.textContent = '';
      setTimeout(() => {
        if (!alive) return;
        UI.clear(false);
        const pic = el('img', 'focus-final'); pic.src = step.image; pic.alt = '';
        screen.append(
          el('div', 'stamp', 'REVELADO'),
          pic,
          el('p', 'big center', step.reveal),
          el('div', 'spacer')
        );
        const n = el('button', 'btn', CONFIG.ui.next); n.onclick = () => ctx.next(); screen.append(n);
      }, 700);
    }
  }
  return () => { alive = false; cancelAnimationFrame(raf); };
};
