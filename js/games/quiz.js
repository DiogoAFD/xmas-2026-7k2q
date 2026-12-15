// Quiz de N perguntas de escolha múltipla; passa com 'need' certas. Respostas verificadas por hash.
window.Games = window.Games || {};
Games.quiz = function (step, ctx) {
  const { el, screen } = UI;
  let alive = true;
  UI.setHint(step.hint);

  function intro() {
    UI.clear(false);
    UI.setTitle(step.title);
    screen.append(el('div', 'big', step.title), el('p', null, step.intro), el('div', 'spacer'));
    const go = el('button', 'btn', 'Começar');
    go.onclick = () => ask(0, 0);
    screen.append(go);
  }

  function ask(i, right) {
    if (!alive) return;
    if (i >= step.questions.length) return result(right);
    const q = step.questions[i];
    UI.clear(false);
    UI.setTitle(step.title + ' ' + (i + 1) + '/' + step.questions.length);
    screen.append(el('p', 'big', q.q));
    const box = el('div', 'opts');
    let locked = false;
    const note = el('p', 'center', '');
    q.options.forEach((opt) => {
      const b = el('button', 'btn ghost opt', opt);
      b.onclick = async () => {
        if (locked || b.disabled) return; locked = true;
        const ok = (await Crypt.hash(opt)) === q.answer;
        b.classList.add(ok ? 'right' : 'wrong');
        UI.beep(ok ? 740 : 180, ok ? 110 : 180); if (!ok) UI.buzz(60);
        if (ok) { setTimeout(() => ask(i + 1, right + 1), 850); return; }
        // Errou: fica nesta pergunta, só essa opção fica desativada.
        b.disabled = true; note.textContent = 'Errada. Tenta outra vez.';
        locked = false;
      };
      box.append(b);
    });
    screen.append(box, note);
  }

  function result(right) {
    UI.clear(false);
    const pass = right >= step.need;
    UI.setTitle(step.title);
    screen.append(
      el('div', 'big center', pass ? step.pass : step.fail),
      pass ? el('p', 'center', right + ' de ' + step.questions.length + ' certas') : el('p', 'center', 'Falhaste uma. Só vale acertar em todas.')
    );
    if (pass) {
      if (step.digit) {
        const st = State.get(); st.digits[step.digit] = true; State.save();
        screen.append(el('p', 'center', 'Dígito ' + step.digit + ' do cofre:'),
          el('div', 'score-big', String(CONFIG.digits[step.digit - 1])),
          el('p', 'center', 'Fica guardado no teu caderno 📓.'));
      }
      screen.append(el('div', 'spacer'));
      const n = el('button', 'btn', CONFIG.ui.next); n.onclick = () => ctx.next(); screen.append(n);
    } else {
      screen.append(el('div', 'spacer'));
      const r = el('button', 'btn', 'Tentar outra vez'); r.onclick = () => ask(0, 0); screen.append(r);
    }
  }

  intro();
  return () => { alive = false; };
};
