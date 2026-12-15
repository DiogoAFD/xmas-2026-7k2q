// Neve a cair (canvas, não bloqueia toques) + luzes de Natal. Toggle guardado em localStorage.
(() => {
  const KEY = 'x26-snow';
  const btn = document.getElementById('snow-btn');
  const cv = document.getElementById('snow');
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = localStorage.getItem(KEY);
  on = on === null ? !reduce : on === '1';
  let flakes = [], raf = 0, w = 0, h = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, w * h / 9000));
    flakes = Array.from({ length: n }, () => mk(true));
  }
  function mk(anywhere) {
    return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r: 1 + Math.random() * 2.6,
      v: 0.5 + Math.random() * 1.1, d: Math.random() * Math.PI * 2, s: 0.01 + Math.random() * 0.02 };
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of flakes) {
      f.y += f.v; f.d += f.s; f.x += Math.sin(f.d) * 0.5;
      if (f.y > h + 5) Object.assign(f, mk(false));
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  function apply() {
    btn.setAttribute('aria-pressed', on);
    btn.textContent = on ? '❄️' : '🚫';
    btn.title = on ? 'Desligar neve' : 'Ligar neve';
    cancelAnimationFrame(raf);
    if (on) { resize(); frame(); } else ctx.clearRect(0, 0, w, h);
  }
  btn.addEventListener('click', () => { on = !on; localStorage.setItem(KEY, on ? '1' : '0'); apply(); });
  addEventListener('resize', () => { if (on) resize(); });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf); if (on && !document.hidden) frame();
  });

  // luzes de Natal no topo
  const lights = document.getElementById('lights');
  const colors = ['#e03a3a', '#f2c230', '#3aa856', '#3a8fe0'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('i');
    s.style.setProperty('--c', colors[i % colors.length]);
    s.style.animationDelay = (i % 4) * 0.45 + 's';
    lights.appendChild(s);
  }
  apply();
})();
