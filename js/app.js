// Motor: lê ?k= dos QR, desenha o passo atual, trata do bypass.
(() => {
  const { el, screen } = UI;
  const steps = CONFIG.steps;
  let cleanup = null;
  let viewIdx = null; // passo que está a ser revisto (null = passo atual)

  const cur = () => {
    const n = Math.floor(Number(State.get().step));
    return steps[Number.isFinite(n) ? Math.max(0, Math.min(n, steps.length - 1)) : 0];
  };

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

  // ----- Rever passos já feitos (só leitura, sem refazer desafios) -----
  const stepLabel = (s) => (s.type === 'selfie' ? 'Selfie' : s.title) + (s.tag ? ' · ' + s.tag : '');
  async function renderReview(i) {
    const step = steps[i], st = State.get();
    UI.clear(false);
    UI.setTitle(step.title);
    UI.setHint(null);
    screen.append(el('div', 'stamp', 'A REVER · PASSO ' + (i + 1)));
    if (step.lines) step.lines.forEach((l) => screen.append(el('p', null, l)));
    else if (step.intro) screen.append(el('p', null, step.intro));
    const doneText = step.type === 'gate' ? step.onUnlock : (step.pass || step.done);
    if (step.type !== 'intro' && step.type !== 'message') screen.append(el('p', 'review-ok', '✔ Concluído' + (doneText ? ': ' + doneText : '')));
    if (step.type === 'hearts' && st.scores.hearts) screen.append(el('p', null, '🏆 Recorde: ' + st.scores.hearts));
    if (step.digit && st.digits[step.digit]) screen.append(el('p', 'center', 'Dígito ' + step.digit + ' do cofre:'), el('div', 'score-big', String(CONFIG.digits[step.digit - 1])));
    if (step.type === 'selfie') {
      const url = await Store.get(step.id);
      if (viewIdx !== i) return;
      if (url) { const img = el('img', 'review-img'); img.src = url; img.alt = ''; screen.insertBefore(img, screen.querySelector('.spacer')); }
      else screen.append(el('p', 'center', 'Sem selfie guardada para este passo.'));
    }
    screen.append(el('div', 'spacer'));
    const row = el('div', 'review-row');
    if (i > 0) { const b = el('button', 'btn ghost', '◀ Anterior'); b.onclick = () => goView(i - 1); row.append(b); }
    const nx = el('button', 'btn ghost', i + 1 < st.step ? 'Seguinte ▶' : 'Seguinte ▶ (atual)');
    nx.onclick = () => goView(i + 1 < st.step ? i + 1 : null);
    row.append(nx);
    screen.append(row);
    const back = el('button', 'btn', '↩ Voltar ao ponto onde estava');
    back.onclick = () => goView(null);
    screen.append(back);
  }
  function goView(i) { viewIdx = i; render(); }

  // Se algo falhar ao desenhar, mostra o erro e deixa repor o progresso (em vez de um ecrã vazio).
  function showError(e) {
    try {
      UI.clear(false); UI.setTitle('Erro no arquivo'); UI.setHint(null);
      screen.append(el('p', null, 'Algo correu mal ao abrir este passo.'),
        el('p', 'center', String((e && e.message) || e)), el('div', 'spacer'));
      const r = el('button', 'btn', 'Tentar outra vez'); r.onclick = () => location.reload();
      const z = el('button', 'btn ghost', 'Repor progresso e recomeçar'); z.onclick = () => { State.reset(); location.href = location.pathname; };
      screen.append(r, z);
    } catch (_) {}
  }
  function render() {
    try { renderInner(); } catch (e) { showError(e); }
  }
  function renderInner() {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    if (viewIdx !== null && viewIdx >= State.get().step) viewIdx = null;
    if (viewIdx !== null) { renderReview(viewIdx); return; }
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
    viewIdx = null;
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

  UI.$('arch-btn').onclick = () => {
    const st = State.get();
    UI.modal((card, close) => {
      card.append(el('h2', null, 'Arquivo do caso'));
      if (!st.step) card.append(el('p', null, 'Ainda não há nada para rever. Avança no caso.'));
      else {
        card.append(el('p', null, 'Revê o que já fizeste. Os desafios não se repetem e o teu progresso fica guardado.'));
        const list = el('div', 'arch-list');
        for (let i = 0; i < st.step; i++) {
          const b = el('button', 'btn ghost', (i + 1) + '. ' + stepLabel(steps[i]));
          b.onclick = () => { close(); goView(i); };
          list.append(b);
        }
        card.append(list);
        if (viewIdx !== null) { const r = el('button', 'btn', '↩ Voltar ao ponto onde estava'); r.onclick = () => { close(); goView(null); }; card.append(r); }
      }
      if (CONFIG.testMode) {
        const z = el('button', 'btn ghost', '↺ Repor jogo (só em teste)');
        z.onclick = () => { if (confirm('Apagar todo o progresso deste telemóvel?')) { State.reset(); viewIdx = null; close(); render(); UI.alertBox('Reposto', 'O progresso foi apagado. Recomeça o caso.'); } };
        card.append(z);
      }
      const c = el('button', 'btn ghost', CONFIG.ui.hintClose); c.onclick = close; card.append(c);
    });
  };

  // ----- Bypass -----
  window.addEventListener('ask-bypass', () => {
    if (cur().type === 'final' || viewIdx !== null) return; // sem bypass no final nem no arquivo
    UI.modal((card, close) => {
      card.append(el('h2', null, CONFIG.ui.bypassPrompt));
      const input = el('input'); input.type = 'password'; input.autocapitalize = 'off'; input.autocomplete = 'off';
      const msg = el('p'); const ok = el('button', 'btn', 'OK');
      const submit = async () => {
        msg.textContent = '…';
        try {
          if ((await Crypt.hash(input.value)) !== CONFIG.bypass) { msg.textContent = CONFIG.ui.bypassBad; return; }
          const step = cur(), st = State.get();
          if (step.type === 'gate') st.scanned[step.gate] = true;
          else if (st.step < steps.length - 1) st.step++;
          State.save(); close(); render();
        } catch (err) { msg.textContent = 'Erro: ' + err.message; }
      };
      ok.onclick = submit;
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
      card.append(input, msg, ok);
      setTimeout(() => input.focus(), 50);
    });
  });

  window.addEventListener('error', (e) => { if (!UI.$('title').textContent) showError(e.error || e.message); });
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
