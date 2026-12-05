/* Приём skew «Наклон от скорости» (банк: staticbloom.fm): карточки ленты наклоняются по скорости скролла страницы, предел ±8°.
   Наклон идёт отдельной переменной --fxsk и дописывается в transform карточки после её rotate, поэтому поворот --r и ховер остаются как были. */
(() => {
  const MAX = 8, DIV = 320;                       // px/с скролла на градус: 2560 px/с = предел
  let undoCss, raf = 0, io, vis = false, strip, track, sk = 0, lastY = 0, lastT = 0, running = false;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');

  function loop(t){
    raf = 0; if (!running) return;
    const dt = Math.min(.05, Math.max(.001, (t - lastT) / 1000)); lastT = t;
    const y = scrollY, v = (y - lastY) / dt; lastY = y;
    const target = Math.max(-MAX, Math.min(MAX, v / DIV));
    sk += (target - sk) * (1 - Math.exp(-dt * 9));          // сглаживание: рывок скролла не дёргает карточки
    const idle = Math.abs(sk) < .02 && Math.abs(target) < .02;
    if (idle || !vis) sk = 0;                                  // ушли с ленты — сразу в ноль, чтобы не вернуться к ней с наклоном
    track.style.setProperty('--fxsk', sk.toFixed(3) + 'deg');
    strip.classList.toggle('fxsk-live', sk !== 0);            // пока наклон живой, переход transform мешал бы (запаздывал на полсекунды)
    if (idle || !vis) { running = false; return; }            // остановка: до следующего скролла кадры не нужны
    raf = requestAnimationFrame(loop);
  }
  function kick(){ if (running || !vis || rm.matches) return; running = true; lastT = performance.now(); lastY = scrollY; raf = requestAnimationFrame(loop); }

  FXLAB.register('skew', {
    on(){
      strip = document.getElementById('strip'); track = document.getElementById('track');
      if (!strip || !track) return;
      undoCss = FXLAB.css('skew',
        '#strip .card{transform:rotate(var(--r)) skewY(var(--fxsk,0deg))}' +
        '#strip .card:hover,#strip .card:focus-visible{transform:rotate(0) scale(1.04) skewY(var(--fxsk,0deg))}' +
        '#strip.fxsk-live .card{transition:none}');
      if (rm.matches) return;                                  // уменьшенное движение: наклона нет совсем
      io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); else if (sk && !running) { lastT = performance.now(); running = true; raf = requestAnimationFrame(loop); } }, { rootMargin: '20% 0px' });
      io.observe(strip);
      addEventListener('scroll', kick, { passive: true });
    },
    off(){
      removeEventListener('scroll', kick);
      running = false; cancelAnimationFrame(raf); raf = 0;
      if (io) io.disconnect(); io = null; vis = false; sk = 0;
      if (track) track.style.removeProperty('--fxsk');
      if (strip) strip.classList.remove('fxsk-live');
      if (undoCss) undoCss(); undoCss = null;
    },
  });
})();
