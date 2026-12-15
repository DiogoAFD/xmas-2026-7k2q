// Puzzle de 12 peças (3x4): arrastar com o dedo, encaixe com vibração, espreitar a imagem.
window.Games = window.Games || {};
Games.puzzle = function (step, ctx) {
  const { el, screen } = UI;
  const COLS = 3, ROWS = 4;
  let alive = true;
  UI.clear(false); UI.setTitle(step.title); UI.setHint(step.hint);
  screen.append(el('div', 'big', step.title), el('p', null, step.intro), el('div', 'spacer'));
  const go = UI.nextBtn('Começar', run); screen.append(go);

  function run() {
    UI.clear(true);
    const field = el('div', 'field puzzle');
    const peek = el('button', 'btn ghost peek', '👁 Espreitar (segura)');
    screen.append(field, peek);

    const fw = field.clientWidth, fh = field.clientHeight;
    const ps = Math.floor(Math.min(fw / COLS, (fh * 0.74) / ROWS));
    const bx = Math.floor((fw - ps * COLS) / 2), by = 4;
    const board = el('div', 'board');
    Object.assign(board.style, { left: bx + 'px', top: by + 'px', width: ps * COLS + 'px', height: ps * ROWS + 'px', backgroundImage: 'url(' + step.image + ')', backgroundSize: '100% 100%' });
    field.append(board);

    let placed = 0, z = 10;
    const pieces = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const p = el('div', 'piece');
      Object.assign(p.style, {
        width: ps + 'px', height: ps + 'px', backgroundImage: 'url(' + step.image + ')',
        backgroundSize: ps * COLS + 'px ' + ps * ROWS + 'px', backgroundPosition: -c * ps + 'px ' + -r * ps + 'px',
      });
      p._tx = bx + c * ps; p._ty = by + r * ps;
      pieces.push(p); field.append(p);
    }
    // espalha as peças (mais na zona de baixo, mas em todo o ecrã)
    pieces.sort(() => Math.random() - 0.5).forEach((p) => {
      const lowY = by + ps * ROWS - ps * 0.6;
      const y = Math.random() < 0.7 ? lowY + Math.random() * Math.max(1, fh - ps - lowY) : Math.random() * (fh - ps);
      p.style.left = Math.random() * (fw - ps) + 'px';
      p.style.top = Math.max(0, Math.min(fh - ps, y)) + 'px';
    });

    let drag = null;
    field.addEventListener('pointerdown', (e) => {
      const p = e.target.closest && e.target.closest('.piece');
      if (!p || p.classList.contains('locked')) return;
      e.preventDefault();
      try { field.setPointerCapture(e.pointerId); } catch (_) {}
      const rc = field.getBoundingClientRect();
      drag = { p, id: e.pointerId, ox: e.clientX - rc.left - p.offsetLeft, oy: e.clientY - rc.top - p.offsetTop };
      p.style.zIndex = ++z; p.classList.add('drag');
    });
    field.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      e.preventDefault();
      const rc = field.getBoundingClientRect();
      drag.p.style.left = Math.max(-ps / 3, Math.min(fw - ps * 2 / 3, e.clientX - rc.left - drag.ox)) + 'px';
      drag.p.style.top = Math.max(-ps / 3, Math.min(fh - ps * 2 / 3, e.clientY - rc.top - drag.oy)) + 'px';
    });
    const end = (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const p = drag.p; drag = null; p.classList.remove('drag');
      const dx = p.offsetLeft - p._tx, dy = p.offsetTop - p._ty;
      if (Math.hypot(dx, dy) < ps * 0.32) {
        p.style.left = p._tx + 'px'; p.style.top = p._ty + 'px';
        p.classList.add('locked'); p.style.zIndex = 1;
        UI.buzz(40); UI.beep(520 + placed * 40, 80);
        if (++placed === pieces.length) done();
      }
    };
    field.addEventListener('pointerup', end);
    field.addEventListener('pointercancel', end);

    // espreitar a imagem completa enquanto se segura o botão
    const ov = el('div', 'peek-ov'); ov.style.backgroundImage = 'url(' + step.image + ')'; ov.hidden = true; field.append(ov);
    const show = (e) => { e.preventDefault(); ov.hidden = false; };
    const hide = () => { ov.hidden = true; };
    peek.addEventListener('pointerdown', show);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => peek.addEventListener(n, hide));

    function done() {
      UI.buzz([60, 40, 120]); UI.beep(880, 220);
      board.style.boxShadow = '0 0 0 3px #2f6b3a';
      setTimeout(() => {
        if (!alive) return;
        UI.clear(false);
        screen.append(el('div', 'stamp', 'RESOLVIDO'), el('p', 'big center', step.done), ...UI.digit(step.digit), el('div', 'spacer'), UI.nextBtn(CONFIG.ui.next, ctx.next));
      }, 900);
    }
  }
  return () => { alive = false; };
};
