// Selfie dentro da app com carimbo "AGENTE TÉ". Guardada em IndexedDB para o álbum final.
window.Games = window.Games || {};
Games.selfie = function (step, ctx) {
  const { el, screen } = UI;
  let stream = null, alive = true;
  const stopCam = () => { if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } };

  UI.clear(false); UI.setTitle(step.title); UI.setHint(step.hint);
  screen.append(el('div', 'big', step.title), el('p', null, step.intro), el('div', 'spacer'));
  screen.append(UI.nextBtn('Abrir câmara', start));
  // Só se oferece saltar se a câmara não funcionar (ver start/catch) ou em modo de teste.
  const skipBtn = () => { const sk = el('button', 'btn ghost', 'Não consigo · Saltar'); sk.onclick = () => ctx.next(); screen.append(sk); };

  if (CONFIG.testMode) skipBtn();

  async function start() {
    UI.clear(false);
    const video = el('video', 'selfie-video'); video.setAttribute('playsinline', ''); video.muted = true; video.autoplay = true;
    const info = el('p', 'center', 'A abrir a câmara…');
    screen.append(video, info, el('div', 'spacer'));
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } }, audio: false });
      if (!alive) return stopCam();
      video.srcObject = stream; await video.play();
      info.textContent = 'Sorri, Agente!';
      screen.append(UI.nextBtn('📸 Tirar selfie', () => shoot(video)));
    } catch (e) {
      info.textContent = 'A câmara não abriu. Podes tirar a foto com a câmara do telemóvel:';
      video.remove(); fallback(); if (!CONFIG.testMode) skipBtn();
    }
  }

  function fallback() {
    const inp = el('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'user'); inp.hidden = true;
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const img = new Image(); img.onload = () => review(draw(img, img.naturalWidth, img.naturalHeight, false));
      img.src = URL.createObjectURL(f);
    };
    screen.append(inp, UI.nextBtn('📸 Abrir câmara do telemóvel', () => inp.click()));
  }

  function draw(src, w, h, mirror) {
    const scale = Math.min(1, 720 / Math.min(w, h));
    const cw = Math.round(w * scale), ch = Math.round(h * scale);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d');
    if (mirror) { g.translate(cw, 0); g.scale(-1, 1); }
    g.drawImage(src, 0, 0, cw, ch);
    g.setTransform(1, 0, 0, 1, 0, 0);
    // carimbo
    const fs = Math.round(cw * 0.085);
    g.save(); g.translate(cw * 0.06, ch - cw * 0.13); g.rotate(-0.08);
    g.font = '700 ' + fs + 'px "American Typewriter","Courier New",monospace';
    const t = 'AGENTE TÉ', tw = g.measureText(t).width;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-10, -fs - 4, tw + 20, fs * 1.9);
    g.lineWidth = Math.max(3, fs * 0.09); g.strokeStyle = '#d6322e'; g.fillStyle = '#d6322e';
    g.strokeRect(-10, -fs - 4, tw + 20, fs * 1.9);
    g.fillText(t, 0, 0);
    g.font = '700 ' + Math.round(fs * 0.45) + 'px "Courier New",monospace';
    g.fillText((step.tag || '') + ' · ' + new Date().toLocaleDateString('pt-PT'), 0, fs * 0.6);
    g.restore();
    return cv.toDataURL('image/jpeg', 0.82);
  }

  function shoot(video) {
    const url = draw(video, video.videoWidth, video.videoHeight, true);
    UI.buzz(30); UI.beep(1000, 60);
    stopCam(); review(url);
  }

  function review(url) {
    UI.clear(false);
    const img = el('img', 'selfie-img'); img.src = url;
    screen.append(img, el('div', 'spacer'));
    const keep = UI.nextBtn('Guardar no arquivo', async () => {
      await Store.put(step.id, url);
      const st = State.get(); st.selfies = st.selfies || {}; st.selfies[step.id] = true; State.save();
      ctx.next();
    });
    const again = el('button', 'btn ghost', 'Repetir'); again.onclick = start;
    screen.append(keep, again);
  }
  return () => { alive = false; stopCam(); };
};
