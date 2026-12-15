// Prólogo: apanhar corações espalhados pelo ecrã durante N segundos.
window.Games = window.Games || {};
Games.hearts = function (step, ctx) {
  const { el, screen } = UI;
  const SECONDS = step.seconds || 30;
  let timers = [], raf = 0, alive = true;
  const stop = () => { alive = false; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };

  UI.clear(false);
  UI.setTitle(step.title);
  UI.setHint(step.hint);
  screen.append(
    el('div', 'big', 'Treino de reflexos'),
    el('p', null, step.intro),
    el('div', 'spacer')
  );
  const prevBest = State.get().scores.hearts || 0;
  if (prevBest) screen.insertBefore(el('p', null, '🏆 Recorde: ' + prevBest), screen.querySelector('.spacer'));
  const go = el('button', 'btn', 'Começar');
  go.onclick = () => run();
  screen.append(go);
  if (ctx.replay) {
    const back = el('button', 'btn ghost', 'Voltar');
    back.onclick = () => ctx.next();
    screen.append(back);
  }

  function run() {
    UI.clear(true);
    const hud = el('div', 'hud');
    const scoreEl = el('span', null, '❤️ 0');
    const timeEl = el('span', null, SECONDS + 's');
    const stopBtn = el('button', 'stop', '✕ Parar');
    stopBtn.onclick = () => finish(true);
    hud.append(scoreEl, timeEl, stopBtn);
    const bar = el('div', 'bar'); const fill = el('i'); bar.append(fill);
    const field = el('div', 'field');
    screen.append(hud, bar, field);

    let score = 0;
    const t0 = performance.now();

    function spawn() {
      if (!alive) return;
      const fw = field.clientWidth, fh = field.clientHeight, size = 44;
      const elapsed = (performance.now() - t0) / 1000;
      // 💔 são armadilhas: tocar tira pontos (mais frequentes com o tempo)
      const bad = elapsed > 4 && Math.random() < 0.12 + elapsed * 0.004;
      const h = el('div', 'heart' + (bad ? ' bad' : ''), bad ? '💔' : ['❤️', '💖', '💗', '💕'][Math.floor(Math.random() * 4)]);
      h.style.left = Math.random() * Math.max(1, fw - size) + 'px';
      h.style.top = Math.random() * Math.max(1, fh - size) + 'px';
      // alguns corações fogem pelo ecrã
      if (!bad && elapsed > 6 && Math.random() < 0.35) {
        h.classList.add('move');
        const to = (Math.random() * 120 - 60) + 'px ' + (Math.random() * 120 - 60) + 'px';
        requestAnimationFrame(() => requestAnimationFrame(() => { h.style.translate = to; }));
      }
      let caught = false;
      h.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (caught || !alive) return;
        caught = true;
        score = Math.max(0, score + (bad ? -2 : 1)); scoreEl.textContent = '❤️ ' + score;
        if (bad) { UI.beep(160, 160, 0.15); UI.buzz(60); } else UI.beep(500 + Math.min(score, 30) * 22, 60);
        h.classList.add('caught');
        setTimeout(() => h.remove(), 260);
      });
      field.append(h);
      const life = Math.max(550, 1250 - elapsed * 22);
      timers.push(setTimeout(() => h.classList.add('fade'), life - 300));
      timers.push(setTimeout(() => { if (!caught) h.remove(); }, life));
      // vários corações de cada vez, e o ritmo acelera
      const gap = Math.max(170, 430 - elapsed * 9);
      timers.push(setTimeout(spawn, gap));
      if (elapsed > 10 && Math.random() < 0.3) timers.push(setTimeout(spawn, gap / 2));
    }
    spawn(); spawn(); spawn();

    function tick() {
      if (!alive) return;
      const left = SECONDS - (performance.now() - t0) / 1000;
      fill.style.transform = 'scaleX(' + Math.max(0, left / SECONDS) + ')';
      timeEl.textContent = Math.ceil(Math.max(0, left)) + 's';
      if (left <= 0) return finish();
      raf = requestAnimationFrame(tick);
    }
    tick();

    function finish(manual) {
      stop();
      UI.buzz(200);
      const st = State.get();
      const old = st.scores.hearts || 0;
      const best = Math.max(old, score);
      const isRecord = score > old && score > 0;
      st.scores.hearts = best; State.save();
      UI.clear(false);
      screen.append(
        el('div', 'big center', manual === true ? 'Jogo parado' : 'Tempo esgotado!'),
        Object.assign(el('div', 'score-big'), { textContent: '❤️ ' + score }),
        el('p', 'center', isRecord ? '🏆 Novo recorde!' : '🏆 Recorde: ' + best),
        el('p', 'center', score >= 25 ? 'Reflexos de detetive lendária.' : score >= 12 ? 'Nada mau, Agente. O caso está em boas mãos.' : 'Os corações fugiram, mas a agência confia em ti.'),
        el('div', 'spacer')
      );
      const again = el('button', 'btn', 'Tentar outra vez');
      again.classList.add('ghost');
      again.onclick = () => { alive = true; run(); };
      const next = el('button', 'btn', ctx.replay ? 'Voltar' : CONFIG.ui.next);
      next.onclick = () => ctx.next();
      screen.append(again, next);
    }
  }
  return stop;
};
