/* Приём reel: «Шоурил из окошка» (банк: greenhouselofts «COME [окошко] INSIDE»).
   Липкий экран внутри высокой секции: между двумя огромными словами маленькое окно с шоурилом,
   на прокрутке окно растёт до всего экрана, слова разъезжаются за края. Всё считается от положения секции, поэтому обратимо. */
FXLAB.register('reel', (() => {
  let sec, offCss, raf = 0, io, vis = false, ro, onScroll, onRes, rm;
  // 05.12 Саша про телефон: «на шоуриле просто пустота какая-то вокруг» → из четырёх вариантов выбрал «слова держат кадр»:
  // на узком экране слова не улетают, а встают вплотную над и под раскрытой полосой («МОЙ / ролик / ШОУРИЛ»). На ПК как было
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeIn = (t) => t * t;
  // что крутится в окошке. 05.12 Саша: «почему здесь шоурил из продакшена» → интро А² (новый знак: дизайн + продакшн, два А)
  // со стеной работ. В интро нет звука, поэтому кнопки «звук» нет; у ролика со звуком поставить SOUND = true
  const SRC = 'images/brand/a2-intro.mp4', POSTER = 'images/brand/a2-intro.jpg', SOUND = false,
    LABEL = 'Ролик: знак А² на фоне стены моих работ';

  const CSS = `
  #fx-reel { height:260vh; background:#F4F2F5; color:#0B0A0C; }
  #fx-reel .rl-screen { position:sticky; top:0; height:100vh; height:100svh; overflow:hidden; background:#F4F2F5; isolation:isolate; }
  /* видео одного размера с конечным окном (весь экран или полоса во всю ширину), в окошко ужимается целиком через scale: кадр виден весь, а не кусок */
  #fx-reel .rl-vid { position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; background:#0B0A0C; transform-origin:0 0; will-change:transform, clip-path; }
  /* слова поверх видео в режиме difference: на светлом фоне они чёрные, а на видео не пропадают */
  #fx-reel .rl-row { position:absolute; inset:0; z-index:2; display:flex; align-items:center; justify-content:center; gap:2.2vw; mix-blend-mode:difference; pointer-events:none; }
  #fx-reel .rl-w { display:block; font:400 13vw/1 'Anton', Impact, 'Arial Narrow', sans-serif; color:#fff; text-transform:uppercase; white-space:nowrap; padding-top:.04em; will-change:transform; }
  #fx-reel .rl-slot { flex:none; height:9.5vw; aspect-ratio:16/9; }
  #fx-reel .rl-hint { position:absolute; left:4vw; bottom:4.5vh; z-index:3; font:400 11px/1 'Unbounded', sans-serif; letter-spacing:.06em; text-transform:uppercase; color:#0B0A0C; transition:opacity .3s; }
  /* кнопка звука слева, на месте подсказки: та к этому времени уже погасла, а правый нижний угол занят кнопкой конструктора */
  #fx-reel .rl-snd { position:absolute; left:4vw; bottom:4.5vh; z-index:4; display:flex; align-items:center; gap:10px; padding:12px 18px; border:1px solid rgba(255,245,248,.5); border-radius:99px;
    background:rgba(11,10,12,.45); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); color:#FFF5F8; font:400 11px/1 'Unbounded', sans-serif; letter-spacing:.06em; text-transform:uppercase; cursor:pointer;
    opacity:0; pointer-events:none; transition:opacity .35s, background .2s; }
  #fx-reel .rl-snd.on { opacity:1; pointer-events:auto; }
  #fx-reel .rl-snd:hover { background:#E8102A; }
  #fx-reel .rl-snd i { width:8px; height:8px; border-radius:50%; background:#8E8590; }
  #fx-reel .rl-snd[aria-pressed="true"] i { background:#E8102A; box-shadow:0 0 0 3px rgba(232,16,42,.35); }
  #fx-reel .rl-snd:hover i { background:#FFF5F8; }
  @media (max-width:820px) {
    #fx-reel .rl-row { flex-direction:column; gap:3vw; }
    #fx-reel .rl-w { font-size:30vw; }
    #fx-reel .rl-slot { width:64vw; height:auto; }
  }
  @media (prefers-reduced-motion: reduce) {
    #fx-reel { height:100svh; }
    #fx-reel .rl-row, #fx-reel .rl-hint { display:none; }
    #fx-reel .rl-snd { opacity:1; pointer-events:auto; transition:none; }
  }`;

  function build() {
    sec = document.createElement('section');
    sec.id = 'fx-reel'; sec.className = 'light'; sec.setAttribute('aria-label', 'Шоурил');
    sec.innerHTML = `<div class="rl-screen">
      <video class="rl-vid" muted loop playsinline preload="metadata" poster="${POSTER}" src="${SRC}" aria-label="${LABEL}"></video>
      <h2 class="rl-row"><span class="rl-w" data-s="-1">Мой</span><span class="rl-slot" aria-hidden="true"></span><span class="rl-w" data-s="1">шоурил</span></h2>
      <span class="rl-hint" aria-hidden="true">листайте вниз ↓</span>
      ${SOUND ? '<button class="rl-snd" type="button" aria-pressed="false"><i></i><span>звук</span></button>' : ''}
    </div>`;
    document.getElementById('intro').after(sec);
  }

  function frame() {
    raf = 0;
    if (!sec) return;
    const scr = sec.querySelector('.rl-screen'), vid = sec.querySelector('.rl-vid');
    const words = sec.querySelectorAll('.rl-w'), slot = sec.querySelector('.rl-slot');
    const hint = sec.querySelector('.rl-hint'), snd = sec.querySelector('.rl-snd');
    const W = innerWidth, H = scr.clientHeight;
    const r = sec.getBoundingClientRect();
    const p = rm ? 1 : clamp(-r.top / Math.max(1, r.height - H));
    // окно растёт на 4–75% пути, слова уходят раньше: иначе растущее окно упрётся в них
    const g = easeIO(clamp((p - .04) / .71));
    const m = easeIn(clamp(p / .6));
    // окошко S берём из вёрстки (слот двигается при ресайзе), конечное окно F: на широком экране весь экран,
    // на узком и стоячем полоса во всю ширину в пропорции видео (иначе от горизонтального шоурила остаётся середина).
    // Видео лежит размером F и ужимается в текущее окно R целиком (scale «по заполнению»), лишние края срезает clip-path
    const sr = scr.getBoundingClientRect(), s = slot.getBoundingClientRect();
    const AR = vid.videoWidth && vid.videoHeight ? vid.videoWidth / vid.videoHeight : 16 / 9;
    const F = W / H >= 1.2 ? { l: 0, t: 0, w: W, h: H } : { l: 0, t: (H - W / AR) / 2, w: W, h: W / AR };
    const box = `${F.l}|${F.t}|${F.w}|${F.h}`;
    if (vid.dataset.box !== box) { vid.dataset.box = box; Object.assign(vid.style, { left: F.l + 'px', top: F.t + 'px', width: F.w + 'px', height: F.h + 'px' }); }
    const R = { l: lerp(s.left - sr.left, F.l, g), t: lerp(s.top - sr.top, F.t, g), w: lerp(s.width, F.w, g), h: lerp(s.height, F.h, g) };
    const k = Math.max(R.w / F.w, R.h / F.h);
    const tx = R.l + R.w / 2 - F.l - k * F.w / 2, ty = R.t + R.h / 2 - F.t - k * F.h / 2;
    const cl = (R.l - F.l - tx) / k, ct = (R.t - F.t - ty) / k, cr = F.w - (R.l + R.w - F.l - tx) / k, cb = F.h - (R.t + R.h - F.t - ty) / k;
    const rad = lerp(14, 0, g) / k;
    vid.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${k})`;
    vid.style.clipPath = `inset(${Math.max(0, ct)}px ${Math.max(0, cr)}px ${Math.max(0, cb)}px ${Math.max(0, cl)}px round ${rad}px)`;
    const vert = W <= 820;
    if (vert) {
      // слова встают вплотную к растущей полосе: сдвиг = насколько полоса выросла по высоте от окошка, плюс тот же зазор
      const grow = Math.max(0, (R.h - s.height) / 2);
      words.forEach((w) => { w.style.transform = `translate3d(0,${+w.dataset.s * grow}px,0)`; });
    } else {
      const d = (vert ? H : W) * 1.05 * m;
      words.forEach((w) => { const k = +w.dataset.s * d; w.style.transform = vert ? `translate3d(0,${k}px,0)` : `translate3d(${k}px,0,0)`; });
    }
    hint.style.opacity = p > .03 ? 0 : 1;
    if (snd) snd.classList.toggle('on', rm || p > .82);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // на узком экране «ШОУРИЛ» в 30vw шире экрана: ужимаем оба слова так, чтобы длинное влезало в 92% ширины
  function fit() {
    if (!sec) return;
    const ws = sec.querySelectorAll('.rl-w');
    ws.forEach((w) => { w.style.fontSize = ''; });
    const max = Math.max(...[...ws].map((w) => w.getBoundingClientRect().width)), target = document.documentElement.clientWidth * .92;
    if (max > target) { const fs = parseFloat(getComputedStyle(ws[0]).fontSize) * target / max; ws.forEach((w) => { w.style.fontSize = fs + 'px'; }); }
  }

  function video(play) {
    const v = sec && sec.querySelector('.rl-vid');
    if (!v || rm) return;
    if (play) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
  }

  return {
    on() {
      rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      offCss = FXLAB.css('reel', CSS);
      build();
      const snd = sec.querySelector('.rl-snd'), vid = sec.querySelector('.rl-vid'), lab = snd && snd.querySelector('span');
      vid.addEventListener('loadedmetadata', ask);
      if (snd) snd.addEventListener('click', () => {
        vid.muted = !vid.muted;
        snd.setAttribute('aria-pressed', String(!vid.muted));
        lab.textContent = vid.muted ? 'звук' : 'звук вкл';
        if (!vid.muted && vid.paused) vid.play().catch(() => {});
      });
      // кадры и видео только пока секция на экране
      io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; video(vis); if (vis) ask(); }, { threshold: 0 });
      io.observe(sec);
      onScroll = () => { if (vis) ask(); };
      onRes = () => { fit(); ask(); };
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onRes);
      ro = new ResizeObserver(ask); ro.observe(sec.querySelector('.rl-screen'));
      fit(); frame();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); ask(); });
    },
    off() {
      if (raf) cancelAnimationFrame(raf); raf = 0;
      removeEventListener('scroll', onScroll); removeEventListener('resize', onRes);
      if (io) io.disconnect(); if (ro) ro.disconnect();
      const v = sec && sec.querySelector('.rl-vid');
      if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
      if (sec) sec.remove();
      sec = null; vis = false;
      if (offCss) offCss();
    },
  };
})());
