// Ecrã final: puzzle completo, álbum com as selfies, mensagem.
window.Games = window.Games || {};
Games.final = function (step, ctx) {
  const { el, screen } = UI;
  UI.clear(false); UI.setTitle(step.title); UI.setHint(step.hint);
  screen.append(el('div', 'stamp', 'CASO ENCERRADO'));
  const pic = el('img', 'final-pic'); pic.src = step.image; pic.alt = '';
  screen.append(pic);
  (step.lines || []).forEach((l, i) => screen.append(el('p', i === 0 ? 'big' : null, l)));
  const sign = el('p', 'sign', step.signature); screen.append(sign);

  const album = el('div', 'album');
  screen.append(el('div', 'big', 'Álbum do arquivo'), album);
  (async () => {
    let n = 0;
    for (const id of step.album) {
      const url = await Store.get(id);
      if (!url) continue;
      const img = el('img'); img.src = url; img.alt = ''; album.append(img); n++;
    }
    if (!n) album.append(el('p', 'center', 'Ainda sem selfies no arquivo.'));
  })();
  screen.append(el('div', 'spacer'));
  const again = el('button', 'btn ghost', 'Voltar ao início do caso');
  again.onclick = () => { const st = State.get(); st.step = 0; State.save(); window.dispatchEvent(new Event('state-changed')); };
  if (step.replayable) screen.append(again);
  const st = State.get(); st.finished = true; State.save();
};
