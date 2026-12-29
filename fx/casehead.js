/* Приём casehead: «Вход в кейс» (банк: halfmoon.film «HALF MOON»).
   Название кейса разрезано по вертикали на две копии, на прокрутке половины разъезжаются и открывают обложку.
   Положение половин считается от секции, поэтому при прокрутке назад заголовок склеивается обратно. */
FXLAB.register('casehead', (() => {
  let sec, offCss, raf = 0, io, vis = false, onScroll, onRes, rm;
  let cv, cx, flakes = [], sraf = 0, last = 0, SW = 0, SH = 0, box = null, zoom = 1, open = 0;   // сцена со снегом (кейс Николая)
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  // Кейсы на выбор (Саша 05.12: «вместо ковша поставь мой самый сложный и самый громкий сайт», про Аргос: «не та тема»).
  // lines = строки разрезанного названия; sub не повторяет фразы, уже набранные на обложке (иначе читается дважды)
  // scene = вместо обложки 2:1 живая сцена на весь экран: фон, надпись отдельным слоем и снег.
  const SITES = {
    nikolai: { id: 'nikolai-ng', scene: true, bg: '#060A14', v916: '#060A14', accent: '#FF9A2E', kind: 'YouTube', name: 'Холод и тепло', lines: ['Холод', 'и тепло'], tone: ['#CDE6FF', '#FF9A2E'], lh: 1.02,
      sub: 'Шапка, аватар, обложка и титры для влога мастера из Колорадо', alt: 'Шапка канала: ночная зимняя дорога, фургон мастера и надпись «Чиню холод и тепло»',
      live: 'https://www.youtube.com/@NGHeatingandCooling', liveLabel: 'канал' },
    julia: { id: 'julia-invite', bg: '#1d0f0d', v916: '#120807', name: 'Герои и злодеи', lines: ['Герои', 'и злодеи'], sub: 'Гость называет имя и проходит в дверь, ответы приходят в Telegram-бот' },
    palisad: { id: 'palisad', bg: '#0E0D13', name: 'Палисад', lines: ['Палисад'], sub: 'Строительная компания: услуги, объекты и заявки', live: 'https://palisad-service.ru/' },
    kovsch: { id: 'kovsch', bg: '#16141e', name: 'KOVSCH', lines: ['KOVSCH'], sub: 'Демо-сайт · сцены на скролле · GSAP' },
  };
  let C = SITES.julia;
  const nb = (t) => t.replace(/ (где|на|в|и|с|о|к|у|за|по|из) /gi, ' $1 ');

  const CSS = `
  #fx-casehead { height:230vh; background:#0B0A0C; color:#FFF5F8; }
  #fx-casehead .ch-screen { position:sticky; top:0; height:100vh; height:100svh; overflow:hidden; background:var(--chbg, #0E0D13); }
  /* обложка целиком (в ней уже набраны тексты и края), подпись лежит под ней, а не поверх. Рамку картинки считает fit() по её пропорции,
     края растворены маской в фон цвета обложки: в середине разъезда не видно прямоугольника */
  #fx-casehead .ch-img { position:absolute; left:0; top:68px; width:100%; height:calc(100% - 68px - 140px); object-fit:cover; will-change:transform;
    -webkit-mask-image:linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent), linear-gradient(transparent, #000 6%, #000 94%, transparent);
    mask-image:linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent), linear-gradient(transparent, #000 6%, #000 94%, transparent);
    -webkit-mask-composite:source-in; mask-composite:intersect; }
  #fx-casehead .ch-half { position:absolute; inset:0; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#0B0A0C; pointer-events:none; will-change:transform; }
  #fx-casehead .ch-half.l { clip-path:inset(0 50% 0 0); }
  #fx-casehead .ch-half.r { clip-path:inset(0 0 0 50%); }
  #fx-casehead .ch-t { display:flex; flex-direction:column; align-items:center; font:400 30vw/.9 'Anton', Impact, 'Arial Narrow', sans-serif; color:#E8102A; text-transform:uppercase; white-space:nowrap; padding-top:.04em; }
  #fx-casehead .ch-t > span { display:block; }
  #fx-casehead .ch-k { margin-top:2.2vh; font:400 12px/1 'Unbounded', sans-serif; letter-spacing:.08em; text-transform:uppercase; color:#FFF5F8; }
  #fx-casehead .ch-cap { position:absolute; left:4vw; right:4vw; bottom:5vh; z-index:3; display:flex; align-items:flex-end; justify-content:space-between; gap:20px; transition:opacity .3s; }
  #fx-casehead .ch-cap p { font:400 clamp(16px,2vw,28px)/1.2 'Dela Gothic One', 'Golos Text', sans-serif; max-width:24ch; }
  #fx-casehead .ch-cap small { display:block; margin-bottom:10px; font:400 11px/1 'Unbounded', sans-serif; letter-spacing:.08em; text-transform:uppercase; color:var(--chac, #FF4F93); }
  #fx-casehead .ch-btns { flex:none; display:flex; flex-wrap:wrap; gap:10px; }
  #fx-casehead .ch-go { flex:none; display:inline-flex; align-items:center; gap:10px; padding:14px 22px; border:1px solid rgba(255,245,248,.6); border-radius:99px; font:400 11px/1 'Unbounded', sans-serif; letter-spacing:.06em; text-transform:uppercase; color:#FFF5F8; transition:background .2s, border-color .2s; }
  #fx-casehead .ch-go:hover { background:#E8102A; border-color:#E8102A; }
  /* сцена: рамку считает fit() (на весь экран, без полей), надпись стоит на своём месте шапки, проценты от рамки */
  #fx-casehead .ch-scene { position:absolute; left:0; top:0; width:100%; height:100%; will-change:transform; }
  #fx-casehead .ch-scene img { position:absolute; display:block; }
  #fx-casehead .ch-bg { left:0; top:0; width:100%; height:100%; object-fit:cover; }
  #fx-casehead .ch-tx { left:19.73%; top:35.76%; width:37.3%; height:auto; will-change:transform; }
  #fx-casehead .ch-snow { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
  #fx-casehead .ch-shade { position:absolute; inset:0; pointer-events:none; background:linear-gradient(rgba(6,10,20,.6), rgba(6,10,20,0) 17%, rgba(6,10,20,0) 58%, rgba(6,10,20,.88)); }
  @media (max-width:820px) {
    #fx-casehead .ch-t { font-size:29vw; }
    #fx-casehead .ch-shade { background:linear-gradient(rgba(6,10,20,.5), rgba(6,10,20,0) 14%, rgba(6,10,20,0) calc(100% - 330px), rgba(6,10,20,.92) calc(100% - 150px)); }
    /* узкий экран: обложка целиком мелкая, а на всю высоту режет название. Берём полосу в полэкрана и левую часть обложки, где название и подпись */
    #fx-casehead .ch-img { top:calc(68px + 3vh); height:52svh; object-fit:cover; object-position:8% 50%; -webkit-mask-image:none; mask-image:none; }
    #fx-casehead .ch-cap { flex-direction:column; align-items:flex-start; bottom:4vh; }
    /* у кейса есть своя вертикальная обложка 9:16 (Саша 05.12: «кейс не красиво обрезается, сделай 9на16»): на весь экран под шапкой,
       низ обложки уходит в цвет фона, подпись и кнопка лежат на нём */
    /* по ширине экрана, без обрезки краёв; ниже обложки фон её же нижнего цвета (v916), поэтому на высоком телефоне нет шва */
    #fx-casehead.v916 .ch-screen { background:var(--ch916); }
    /* на коротком экране обложка ужимается: телефоны в ней (до 80% её высоты) кончаются выше подписи (~190 px снизу); 0,703 = 9/16 : 0,8 */
    #fx-casehead.v916 .ch-img { top:var(--hdr, 60px); left:0; right:0; margin-inline:auto; width:min(100%, calc((100svh - var(--hdr, 60px) - 190px) * .703)); height:auto; object-fit:fill; transform-origin:50% 30%; }
  }
  @media (max-aspect-ratio:9/10) { #fx-casehead .ch-tx { left:7.5%; top:15.625%; width:86.1%; } }
  @media (prefers-reduced-motion: reduce) { #fx-casehead { height:100svh; } #fx-casehead .ch-cap { transition:none; } }`;

  function build() {
    sec = document.createElement('section');
    sec.id = 'fx-casehead'; sec.className = 'dark' + (C.v916 ? ' v916' : ''); sec.style.setProperty('--chbg', C.bg); if (C.v916) sec.style.setProperty('--ch916', C.v916); if (C.accent) sec.style.setProperty('--chac', C.accent); sec.setAttribute('aria-label', 'Кейс «' + C.name + '»');
    const half = (c) => `<div class="ch-half ${c}" aria-hidden="true"><span class="ch-t"${C.lh ? ` style="line-height:${C.lh}"` : ''}>${C.lines.map((l, i) => `<span${C.tone ? ` style="color:${C.tone[i]}"` : ''}>${nb(l)}</span>`).join('')}</span><span class="ch-k">кейс · ${C.kind || 'сайты'}</span></div>`;
    const live = C.live ? `<a class="ch-go" href="${C.live}" target="_blank" rel="noopener">${C.liveLabel || 'живой сайт'} <span aria-hidden="true">↗</span></a>` : '';
    sec.innerHTML = `<div class="ch-screen">
      ${C.scene ? `<div class="ch-scene" role="img" aria-label="${C.alt}"><picture><source media="(max-aspect-ratio:9/10)" srcset="images/projects/${C.id}/scene-9x16.jpg" width="1080" height="1920"><img class="ch-bg" src="images/projects/${C.id}/scene.jpg" alt="" width="2560" height="1440" loading="lazy" decoding="async"></picture><img class="ch-tx" src="images/projects/${C.id}/scene-text.webp" alt="" width="955" height="390" loading="lazy" decoding="async"></div>
      ${rm ? '' : '<canvas class="ch-snow" aria-hidden="true"></canvas>'}<div class="ch-shade"></div>` : `<picture>${C.v916 ? `<source media="(max-width:820px)" srcset="images/projects/${C.id}/cover-9x16.jpg" width="1080" height="1920">` : ''}<img class="ch-img" src="images/projects/${C.id}/cover.jpg" alt="Обложка кейса «${C.name}»" width="1440" height="720"></picture>`}
      ${half('l')}${half('r')}
      <div class="ch-cap"><p><small>Кейс · ${C.name}</small>${nb(C.sub)}</p><span class="ch-btns">${live}<a class="ch-go" href="case.html?id=${C.id}">смотреть кейс <span aria-hidden="true">→</span></a></span></div>
    </div>`;
    document.getElementById('projects').before(sec);
  }

  // шрифт подгоняем так, чтобы название занимало почти всю ширину, но было не выше 62% экрана (две строки на широком низком мониторе);
  // на любом шрифте-запаске половины всё равно склеены по центру
  function fit() {
    if (!sec) return;
    const ts = sec.querySelectorAll('.ch-t');
    ts.forEach((t) => { t.style.fontSize = ''; });
    const b = ts[0].getBoundingClientRect(), H = sec.querySelector('.ch-screen').clientHeight;
    // обложка 2:1 по центру между шапкой (68) и подписью (140); на телефоне её режет CSS, рамку не задаём
    const img = sec.querySelector('.ch-img'), W = innerWidth;
    if (C.scene) fitScene(W, H);
    else if (W > 820) {
      const ah = Math.max(1, H - 208), w = Math.min(W, ah * 2), h = w / 2;
      Object.assign(img.style, { left: (W - w) / 2 + 'px', top: 68 + (ah - h) / 2 + 'px', width: w + 'px', height: h + 'px' });
    } else Object.assign(img.style, { left: '', top: '', width: '', height: '' });
    if (b.width > 0 && b.height > 0) {
      const fs = parseFloat(getComputedStyle(ts[0]).fontSize) * Math.min(innerWidth * .92 / b.width, H * .62 / b.height);
      ts.forEach((t) => { t.style.fontSize = fs + 'px'; });
    }
  }

  // сцена на весь экран: лежачий экран 16:9 без полей; стоячий (телефон, планшет) 9:16 во всю ширину под шапкой, ниже картинки фон её же нижнего цвета.
  // Почти квадратное окно: картинку сдвигаем вправо, чтобы надпись не уходила за левый край (её начало на 19,73% ширины картинки).
  // Экран низкий (Safari с панелями): картинка чуть уходит под шапку, чтобы фургон (низ на 60% картинки) стоял выше подписи.
  // Фары стоят в точках шапки 2560×1440, у вертикальной картинки свой кадр той же шапки: x = (x − 1330) · 4/3, y · 4/3
  function fitScene(W, H) {
    const s = sec.querySelector('.ch-scene'), big = !matchMedia('(max-aspect-ratio:9/10)').matches;
    const top = big ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 60;
    const w = big ? Math.max(W, H * 16 / 9) : W, h = big ? w * 9 / 16 : w * 16 / 9;
    box = { x: big ? Math.min(0, Math.max((W - w) / 2, W * .045 - w * .1973)) : 0, y: big ? (H - h) / 2 : top - clamp(top + h * .6 - (H - 190), 0, h * .11), w, h, lamps: (big ? [[.6086, .5188], [.5734, .5194]] : [[.2815, .5188], [.1704, .5194]]) };
    Object.assign(s.style, { left: box.x + 'px', top: box.y + 'px', width: w + 'px', height: h + 'px' });
    cv = sec.querySelector('.ch-snow'); if (!cv) return;
    if (cx && W === SW && H === SH) return;   // размер прежний (телефон прячет адресную строку): снег идёт дальше, хлопья не прыгают
    const k = Math.min(devicePixelRatio || 1, 1.5), n = big ? 150 : 60, kx = SW ? W / SW : 1, ky = SH ? H / SH : 1;
    SW = W; SH = H; cv.width = Math.round(W * k); cv.height = Math.round(H * k); cx = cv.getContext('2d'); cx.setTransform(k, 0, 0, k, 0, 0);
    if (flakes.length === n) for (const f of flakes) { f.x *= kx; f.y *= ky; }
    else flakes = Array.from({ length: n }, () => { const z = Math.random(); return { x: Math.random() * SW, y: Math.random() * SH, z, r: (big ? 1.3 : 1.05) * (1.1 + z * z * 3.6), v: 18 + z * 56, a: .3 + z * .55, f: Math.random() * 6.28, s: .4 + Math.random() * .7 }; });
  }
  // мягкий кружок хлопья рисуем один раз, дальше только ставим его: холодный и тёплый (в свете фар)
  const dot = (rgb) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(.35, `rgba(${rgb},.75)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return c; };
  let cold, warm;
  // снег идёт, только пока блок на экране и половины названия разошлись
  function snow(t) {
    sraf = 0;
    if (!sec || !cx || !vis || open <= 0) { last = 0; return; }
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    cold = cold || dot('222,238,255'); warm = warm || dot('255,196,120');
    const lamps = box.lamps.map(([x, y]) => [box.x + box.w * (.5 + (x - .5) * zoom), box.y + box.h * (.5 + (y - .5) * zoom)]), far = box.w * (box.w > box.h ? .15 : .3), halo = box.w * (box.w > box.h ? .022 : .045);
    cx.clearRect(0, 0, SW, SH);
    for (const f of flakes) {
      f.y += f.v * dt; f.x += (Math.sin(t / 1000 * f.s + f.f) * 9 - 7 - f.z * 9) * dt;
      if (f.y > SH + 8) { f.y = -8; f.x = Math.random() * SW; } if (f.x < -8) f.x = SW + 8;
      let w = 0;
      for (const [lx, ly] of lamps) {
        const dx = lx - f.x, dy = Math.abs(f.y - ly), cone = 10 + dx * .2;
        if (dx > 0 && dy < cone) w += (1 - dy / cone) * Math.exp(-dx / far);
        w += Math.exp(-(dx * dx + dy * dy) / (2 * halo * halo)) * .7;
      }
      w = Math.min(1, w); const d = f.r * 2;
      cx.globalAlpha = f.a * open * (1 - w * .8); cx.drawImage(cold, f.x - d / 2, f.y - d / 2, d, d);
      if (w > .03) { cx.globalAlpha = Math.min(1, f.a * open * w * 2.2); cx.drawImage(warm, f.x - d * .65, f.y - d * .65, d * 1.3, d * 1.3); }
    }
    sraf = requestAnimationFrame(snow);
  }

  function frame() {
    raf = 0;
    if (!sec) return;
    const scr = sec.querySelector('.ch-screen'), r = sec.getBoundingClientRect();
    const p = rm ? 1 : clamp(-r.top / Math.max(1, r.height - scr.clientHeight));
    const e = easeIO(clamp((p - .08) / .62));
    const d = innerWidth * .52 * e;
    sec.querySelector('.ch-half.l').style.transform = `translate3d(${-d}px,0,0)`;
    sec.querySelector('.ch-half.r').style.transform = `translate3d(${d}px,0,0)`;
    if (C.scene) {   // надпись подъезжает чуть иначе, чем фон: видно, что она стоит перед дорогой. В узкой щели её ещё нет, иначе обрывки слов спорят с названием
      zoom = 1.14 - .14 * e; open = clamp(e * 1.6);
      sec.querySelector('.ch-scene').style.transform = `scale(${zoom})`;
      const tx = sec.querySelector('.ch-tx'); tx.style.opacity = clamp((e - .6) / .3); tx.style.transform = `translate3d(0,${(1 - e) * 60}px,0) scale(${1 + .07 * (1 - e)})`;
      if (cv && !sraf && open > 0) sraf = requestAnimationFrame(snow);
    } else sec.querySelector('.ch-img').style.transform = `scale(${1.14 - .14 * e})`;
    sec.querySelector('.ch-cap').style.opacity = clamp((p - .55) / .2);
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };

  return {
    on(v) {
      C = SITES[v] || SITES.julia;   // 'on' и незнакомое значение = кейс по умолчанию
      rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      offCss = FXLAB.css('casehead', CSS);
      build(); fit(); frame();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); ask(); });
      io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) ask(); }, { threshold: 0 });
      io.observe(sec);
      onScroll = () => { if (vis) ask(); };
      onRes = () => { fit(); ask(); };
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onRes);
    },
    off() {
      if (raf) cancelAnimationFrame(raf); if (sraf) cancelAnimationFrame(sraf); raf = sraf = last = SW = SH = 0; cv = cx = box = null; flakes = [];
      removeEventListener('scroll', onScroll); removeEventListener('resize', onRes);
      if (io) io.disconnect();
      if (sec) sec.remove();
      sec = null; vis = false;
      if (offCss) offCss();
    },
  };
})());
