// Motor: lê ?k= dos QR, desenha o passo atual, trata do bypass.
(() => {
  const { el, screen } = UI;
  const steps = CONFIG.steps;
  let cleanup = null;

  const cur = () => steps[Math.min(State.get().step, steps.length - 1)];

  function next() {
    const st = State.get();
    if (st.step < steps.length - 1) st.step++;
    State.save(); render();
  }

  function textScreen(step, { button, onClick, extra } = {}) {
    UI.clear(false);
    UI.setTitle(step.title);
    UI.setHint(step.hint);
    if (step.stamp) screen.append(el('div', 'stamp', step.stamp));
    (step.lines || []).forEach((l, i) => screen.append(el('p', i === 0 && step.type === 'intro' ? 'big' : null, l)));
    if (extra) extra();
    screen.append(el('div', 'spacer'));
    const label = button !== undefined ? button : step.button;
    if (label) {
      const b = el('button', 'btn', label);
      b.onclick = onClick || next;
      screen.append(b);
    }
  }

  const renderers = {
    intro: (step) => textScreen(step),
    message: (step) => textScreen(step),
    hearts: (step) => Games.hearts(step, { next }),
    quiz: (step) => Games.quiz(step, { next }),
    focus: (step) => Games.focus(step, { next }),
    puzzle: (step) => Games.puzzle(step, { next }),
    simon: (step) => Games.simon(step, { next }),
    selfie: (step) => Games.selfie(step, { next }),
    vault: (step) => Games.vault(step, { next }),
    massage: (step) => Games.massage(step, { next }),
    final: (step) => Games.final(step, { next }),
    gate(step) {
      const st = State.get();
      if (st.scanned[step.gate]) {
        if (step.digit) { st.digits[step.digit] = true; State.save(); }
        textScreen({ ...step, title: step.unlockTitle || 'Acesso concedido', lines: [step.onUnlock] }, {
          button: CONFIG.ui.next,
          extra: () => step.digit && screen.append(
            el('p', 'center', 'Dígito ' + step.digit + ' do cofre:'),
            el('div', 'score-big', String(CONFIG.digits[step.digit - 1])),
            el('p', 'center', 'Fica guardado no teu caderno 📓.')),
        });
        return;
      }
      textScreen(step, { button: null });
      screen.insertBefore(el('div', 'lock', step.icon || '🔒'), screen.firstChild);
      const scan = el('button', 'btn', '📷 Abrir câmara e ler QR');
      scan.onclick = () => Scanner.open(processKey);
      screen.append(scan);
      const game = step.replay && steps.find((s) => s.type === 'hearts');
      if (game) {
        const best = st.scores.hearts;
        const b = el('button', 'btn ghost', '❤️ Jogar os corações' + (best ? ' (recorde: ' + best + ')' : ''));
        b.onclick = () => {
          cleanup = Games.hearts(game, { next: render, replay: true });
        };
        screen.append(b);
      }
    },
  };

  function render() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    const step = cur();
    const r = renderers[step.type];
    const out = r ? r(step) : textScreen(step);
    if (typeof out === 'function') cleanup = out;
  }

  // ----- QR: ?k=<código> -----
  async function handleReset() {
    // Para testes: <site>/?reset=<código secreto> apaga o progresso deste telemóvel.
    const r = new URLSearchParams(location.search).get('reset');
    if (!r) return false;
    history.replaceState(null, '', location.pathname);
    if ((await Crypt.hash(r)) === CONFIG.bypass) { State.reset(); render(); UI.alertBox('Reposto', 'O progresso foi apagado. Recomeça o caso.'); }
    return true;
  }
  async function handleCode() {
    if (await handleReset()) return;
    const k = new URLSearchParams(location.search).get('k');
    if (!k) return;
    history.replaceState(null, '', location.pathname); // limpa o URL
    return processKey(k);
  }
  async function processKey(k) {
    let h;
    try { h = await Crypt.hash(k); } catch (e) { return UI.alertBox('Erro', 'Este browser não suporta a verificação. Abre o link no Safari.'); }
    const name = Object.keys(CONFIG.codes).find((n) => CONFIG.codes[n] === h);
    if (!name) return UI.alertBox('Código desconhecido', 'Este código não consta nos arquivos.');
    const st = State.get();
    st.scanned[name] = true; State.save();
    const step = cur();
    if (step.type === 'gate' && step.gate === name) { render(); UI.beep(880, 150); UI.buzz(80); }
    else render();
  }

  // ----- Caderno de dígitos -----
  UI.$('book-btn').onclick = () => {
    const st = State.get();
    const cells = CONFIG.digits.map((d, i) => (st.digits[i + 1] ? d : '_')).join('  ');
    UI.modal((card, close) => {
      card.append(el('h2', null, 'Caderno do Agente'), el('p', 'center', 'Código do cofre:'),
        el('div', 'score-big', cells));
      const b = el('button', 'btn', CONFIG.ui.hintClose); b.onclick = close; card.append(b);
    });
  };

  // ----- Bypass -----
  window.addEventListener('ask-bypass', () => {
    UI.modal((card, close) => {
      card.append(el('h2', null, CONFIG.ui.bypassPrompt));
      const input = el('input'); input.type = 'password'; input.autocapitalize = 'off'; input.autocomplete = 'off';
      const msg = el('p'); const ok = el('button', 'btn', 'OK');
      ok.onclick = async () => {
        if ((await Crypt.hash(input.value)) !== CONFIG.bypass) { msg.textContent = CONFIG.ui.bypassBad; return; }
        const step = cur(), st = State.get();
        if (step.type === 'gate') st.scanned[step.gate] = true;
        else if (st.step < steps.length - 1) st.step++;
        State.save(); close(); render();
      };
      card.append(input, msg, ok);
      setTimeout(() => input.focus(), 50);
    });
  });

  window.addEventListener('state-changed', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cur().type === 'gate' && State.get().scanned[cur().gate]) render(); });

  if (!window.crypto || !crypto.subtle) {
    UI.setTitle('Erro');
    screen.append(el('p', null, 'Abre este link com HTTPS no Safari.'));
  } else {
    render();
    handleCode();
  }
})();
