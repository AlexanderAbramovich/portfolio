/* Приём casehead: «Вход в кейс» (банк: halfmoon.film «HALF MOON»).
   Название кейса разрезано по вертикали на две копии, на прокрутке половины разъезжаются и открывают обложку.
   Положение половин считается от секции, поэтому при прокрутке назад заголовок склеивается обратно. */
FXLAB.register('casehead', (() => {
  let sec, offCss, raf = 0, io, vis = false, onScroll, onRes, rm;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeIO = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  // Кейсы на выбор (Саша 05.12: «вместо ковша поставь мой самый сложный и самый громкий сайт», про Аргос: «не та тема»).
  // lines = строки разрезанного названия; sub не повторяет фразы, уже набранные на обложке (иначе читается дважды)
  const SITES = {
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
  #fx-casehead .ch-cap small { display:block; margin-bottom:10px; font:400 11px/1 'Unbounded', sans-serif; letter-spacing:.08em; text-transform:uppercase; color:#FF4F93; }
  #fx-casehead .ch-btns { flex:none; display:flex; flex-wrap:wrap; gap:10px; }
  #fx-casehead .ch-go { flex:none; display:inline-flex; align-items:center; gap:10px; padding:14px 22px; border:1px solid rgba(255,245,248,.6); border-radius:99px; font:400 11px/1 'Unbounded', sans-serif; letter-spacing:.06em; text-transform:uppercase; color:#FFF5F8; transition:background .2s, border-color .2s; }
  #fx-casehead .ch-go:hover { background:#E8102A; border-color:#E8102A; }
  @media (max-width:820px) {
    #fx-casehead .ch-t { font-size:29vw; }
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
  @media (prefers-reduced-motion: reduce) { #fx-casehead { height:100svh; } #fx-casehead .ch-cap { transition:none; } }`;

  function build() {
    sec = document.createElement('section');
    sec.id = 'fx-casehead'; sec.className = 'dark' + (C.v916 ? ' v916' : ''); sec.style.setProperty('--chbg', C.bg); if (C.v916) sec.style.setProperty('--ch916', C.v916); sec.setAttribute('aria-label', 'Кейс «' + C.name + '»');
    const half = (c) => `<div class="ch-half ${c}" aria-hidden="true"><span class="ch-t">${C.lines.map((l) => `<span>${nb(l)}</span>`).join('')}</span><span class="ch-k">кейс · сайты</span></div>`;
    const live = C.live ? `<a class="ch-go" href="${C.live}" target="_blank" rel="noopener">живой сайт <span aria-hidden="true">↗</span></a>` : '';
    sec.innerHTML = `<div class="ch-screen">
      <picture>${C.v916 ? `<source media="(max-width:820px)" srcset="images/projects/${C.id}/cover-9x16.jpg" width="1080" height="1920">` : ''}<img class="ch-img" src="images/projects/${C.id}/cover.jpg" alt="Обложка кейса «${C.name}»" width="1440" height="720"></picture>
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
    if (W > 820) {
      const ah = Math.max(1, H - 208), w = Math.min(W, ah * 2), h = w / 2;
      Object.assign(img.style, { left: (W - w) / 2 + 'px', top: 68 + (ah - h) / 2 + 'px', width: w + 'px', height: h + 'px' });
    } else Object.assign(img.style, { left: '', top: '', width: '', height: '' });
    if (b.width > 0 && b.height > 0) {
      const fs = parseFloat(getComputedStyle(ts[0]).fontSize) * Math.min(innerWidth * .92 / b.width, H * .62 / b.height);
      ts.forEach((t) => { t.style.fontSize = fs + 'px'; });
    }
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
    sec.querySelector('.ch-img').style.transform = `scale(${1.14 - .14 * e})`;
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
      if (raf) cancelAnimationFrame(raf); raf = 0;
      removeEventListener('scroll', onScroll); removeEventListener('resize', onRes);
      if (io) io.disconnect();
      if (sec) sec.remove();
      sec = null; vis = false;
      if (offCss) offCss();
    },
  };
})());
