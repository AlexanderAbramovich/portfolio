// Общая механика страниц лаборатории: меню на весь экран со скрамблом, зерно плёнки, шапка (цвет под секцию, стекло после прокрутки),
// курсор-линза, появление блоков, лак в финальном блоке. Страница подключает shell.js и затем свой скрипт.
// Главная (home.html) держит шапку, курсор и появление у себя и подключает shell.js с data-lite: от него ей нужны только меню и зерно.
const SHELL_LITE = !!(document.currentScript && document.currentScript.hasAttribute('data-lite'));

/* меню на весь экран со скрамблом (выбор Саши 05.12, из конструктора первого экрана): кнопка «меню» в шапке открывает слой с пунктами,
   пункты выезжают из-под маски, при наведении буквы перебираются и собираются в слово. Esc и «закрыть» закрывают, фокус не уходит из слоя */
(function () {
  const root = document.documentElement, hdr = document.getElementById('hdr'), btn = document.getElementById('fmBtn');
  if (!hdr || !btn) return;
  const RMq = matchMedia('(prefers-reduced-motion: reduce)'), HOVER = matchMedia('(hover:hover) and (pointer:fine)');
  // в лаборатории главная = home.html, на сайте — index.html или адрес папки (как в whip.js)
  const file = location.pathname.split('/').pop() || 'index.html', here = file === 'index.html' ? 'home.html' : file;
  const HOME = location.pathname.includes('/lab/') ? 'home.html' : './';
  // продакшн = production.html и страницы его работ (<html data-prod>, контакты с ?prod)
  const PROD = here === 'production.html' || root.hasAttribute('data-prod');
  const sect = PROD ? 'production.html' : here === 'case.html' ? 'works.html' : here;   // раздел для подсветки: кейс = «работы», работы продакшна = «продакшн»
  const ITEMS = [['home.html', 'главная'], ['works.html', 'работы'], ['services.html', 'услуги'], ['production.html', 'продакшн'], ['contacts.html', 'контакты']];
  // ссылки шапки на компьютере (на телефоне скрыты CSS): одинаковые на всех страницах, чтобы меню не прятало главное; на продакшне только его разделы
  const nav = document.getElementById('nav');
  if (nav) {
    const L = PROD ? [[here === 'production.html' ? '#trailers' : 'production.html#trailers', 'работы', ''], ['contacts.html?prod', 'контакты', 'contacts.html']]
      : [['works.html', 'работы', 'works.html'], ['services.html', 'услуги', 'services.html'], ['contacts.html', 'контакты', 'contacts.html']];
    nav.innerHTML = L.map(([h, t, f]) => `<a href="${h}"${f && (f === sect || f === here) ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  }
  btn.classList.toggle('inv', PROD);   // на тёмном продакшне капсула светлая
  const fm = document.createElement('div');
  fm.className = 'fm' + (PROD ? ' prod' : ''); fm.id = 'fm';
  fm.setAttribute('role', 'dialog'); fm.setAttribute('aria-modal', 'true'); fm.setAttribute('aria-label', 'Меню сайта'); fm.setAttribute('aria-hidden', 'true'); fm.setAttribute('inert', '');
  const nb = (t) => t.replace(/ (и|в|по) /g, ' $1 ');
  fm.innerHTML = '<div class="fm-top"></div><ul class="fm-list" id="fmList">' + ITEMS.map(([f, t], i) => {
    const href = f === 'home.html' ? HOME : f === 'contacts.html' && PROD ? 'contacts.html?prod' : f;
    const design = f !== 'production.html' && f !== 'contacts.html';
    // переход между мирами — пролётом камеры (whip.js), как переключатель в шапке
    const whip = !PROD && f === 'production.html' ? ' data-whip="1"' : PROD && design ? ' data-whip="-1"' : '';
    const cur = f === here ? ' aria-current="page"' : f === sect && !ITEMS.some(([g]) => g === here) ? ' data-sect' : '';
    return `<li><a class="fm-i" href="${href}"${whip}${cur} style="--k:${i}"><span class="fm-m"><span class="fm-w" data-t="${t}">${t}</span></span>` +
      `<span class="fm-n" aria-hidden="true">0${i + 1}${f === here ? '<em>здесь</em>' : ''}</span></a></li>`;
  }).join('') + '</ul>' +
    `<div class="fm-foot"><span>${nb(PROD ? 'монтаж и пост-продакшн' : 'графический и моушн-дизайн')}</span><span>${nb('Иркутск · работаю по всей России')}</span></div>`;
  // логотип в слое — копия логотипа шапки (та же ссылка и подпись), справа «закрыть»
  const top = fm.querySelector('.fm-top'), logo = hdr.querySelector('.logo');
  if (logo) { const l = logo.cloneNode(true); l.removeAttribute('style'); top.appendChild(l); }
  top.insertAdjacentHTML('beforeend', '<button class="fm-x" id="fmX" type="button">закрыть<i aria-hidden="true"></i></button>');
  fm.querySelectorAll('[data-sect]').forEach((a) => { a.removeAttribute('data-sect'); a.classList.add('cur'); });
  document.body.appendChild(fm);
  const x = fm.querySelector('#fmX'), items = [...fm.querySelectorAll('.fm-i')];
  btn.setAttribute('aria-controls', 'fm');

  /* размер шрифта: ~11vw на компьютере, ~16vw на телефоне, но самое длинное слово всегда влезает в строку рядом с номером, а список — по высоте */
  const fit = () => {
    const base = innerWidth <= 820 ? 16 : 11, px0 = innerWidth * base / 100; let px = px0;
    fm.style.setProperty('--fs', px + 'px');
    items.forEach((a) => {
      const w = a.querySelector('.fm-w'), n = a.querySelector('.fm-n');
      const side = getComputedStyle(n).position === 'absolute' ? 0 : n.offsetWidth + parseFloat(getComputedStyle(a).columnGap || 0);
      const room = a.clientWidth - side - 4;
      if (w.scrollWidth > room) px = Math.min(px, px0 * room / w.scrollWidth);
    });
    const list = fm.querySelector('.fm-list'), ls = getComputedStyle(list);
    const rowPad = items.reduce((s, a) => { const c = getComputedStyle(a); return s + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom) + 1; }, 1);
    const avail = fm.clientHeight - top.offsetHeight - fm.querySelector('.fm-foot').offsetHeight - parseFloat(ls.paddingTop) - parseFloat(ls.paddingBottom) - rowPad - 8;
    px = Math.min(px, avail / (items.length * .94));
    fm.style.setProperty('--fs', Math.floor(px) + 'px');
  };

  /* скрамбл: буквы перебираются случайными и по одной встают на место слева направо */
  const POOL = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЭЮЯ0123456789', runs = new Map();
  const scramble = (a) => {
    if (RMq.matches) return;
    const w = a.querySelector('.fm-w'), t = w.dataset.t, D = 400, t0 = performance.now();
    cancelAnimationFrame(runs.get(a));
    const step = (now) => {
      const p = Math.min(1, (now - t0) / D), done = Math.floor(p * t.length);
      let out = '';
      for (let i = 0; i < t.length; i++) out += i < done ? t[i] : POOL[(Math.random() * POOL.length) | 0];
      w.textContent = out;
      if (p < 1) runs.set(a, requestAnimationFrame(step)); else { w.textContent = t; runs.delete(a); }
    };
    runs.set(a, requestAnimationFrame(step));
  };
  const stopAll = () => { runs.forEach((id, a) => { cancelAnimationFrame(id); const w = a.querySelector('.fm-w'); w.textContent = w.dataset.t; }); runs.clear(); };
  items.forEach((a) => {
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && HOVER.matches) scramble(a); });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) scramble(a); });
    a.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') a.classList.add('hot'); });
  });

  let open = false, closeT = 0;
  const focusables = () => [...fm.querySelectorAll('a[href], button')];
  const setOpen = (v, refocus) => {
    if (v === open) return;
    open = v; clearTimeout(closeT);
    btn.setAttribute('aria-expanded', String(v));
    if (v) {
      const sb = innerWidth - root.clientWidth;   // полоса прокрутки исчезает: страница не прыгает вбок
      root.style.paddingRight = sb ? sb + 'px' : '';
      const hd = document.querySelector('header');   // шапка fixed, padding её не двигает
      if (hd) hd.style.right = sb ? sb + 'px' : '';
      fm.style.paddingRight = sb ? sb + 'px' : '';   // «закрыть» встаёт ровно на место «меню»
      root.classList.add('fm-lock');
      fm.classList.remove('closing'); fm.removeAttribute('inert'); fm.setAttribute('aria-hidden', 'false');
      fit();
      void fm.offsetWidth;   // старт анимации из-под маски
      fm.classList.add('open');
      setTimeout(() => (fm.querySelector('[aria-current="page"]') || items[0]).focus({ preventScroll: true }), RMq.matches ? 0 : 120);
    } else {
      fm.classList.add('closing'); fm.classList.remove('open');
      fm.setAttribute('aria-hidden', 'true'); fm.setAttribute('inert', '');
      closeT = setTimeout(() => { fm.classList.remove('closing'); fm.style.paddingRight = ''; stopAll(); items.forEach((a) => a.classList.remove('hot')); }, RMq.matches ? 0 : 480);
      root.classList.remove('fm-lock'); root.style.paddingRight = '';
      const hd = document.querySelector('header'); if (hd) hd.style.right = '';
      if (refocus) btn.focus({ preventScroll: true });
    }
  };
  btn.addEventListener('click', () => setOpen(true));
  x.addEventListener('click', () => setOpen(false, true));
  fm.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    // текущая страница: просто закрыть меню
    if (a.getAttribute('aria-current') === 'page' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setOpen(false, true); return; }
    setOpen(false);
  });
  addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); return; }
    if (e.key === 'Tab') {   // фокус ходит по кругу внутри слоя
      const f = focusables(), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  let rz = 0;
  addEventListener('resize', () => { if (!open) return; cancelAnimationFrame(rz); rz = requestAnimationFrame(fit); });
  addEventListener('pageshow', (e) => { if (e.persisted) { open = true; setOpen(false); } });   // вернулись «назад» из кэша: меню закрыто
  if (document.fonts) document.fonts.ready.then(() => { if (open) fit(); });
  window.FullMenu = { open: () => setOpen(true), close: () => setOpen(false) };
})();

/* зерно плёнки, мелкое: шесть заранее посчитанных плиток шума 192×192, 15 смен в секунду со случайным сдвигом.
   Кадры идут, только пока вкладка открыта; при уменьшенном движении зерна нет совсем */
(function () {
  if (!document.body) return;
  const RMq = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = document.createElement('canvas'); cv.id = 'grain'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const gx = cv.getContext('2d'); if (!gx) return;
  const T = [];
  for (let n = 0; n < 6; n++) {
    const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'), im = x.createImageData(192, 192);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 18; }
    x.putImageData(im, 0, 0); T.push(c);
  }
  let k = 0, last = 0, on = false, id = 0;
  const draw = () => {
    const w = innerWidth, h = innerHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gx.clearRect(0, 0, w, h); gx.fillStyle = gx.createPattern(T[k = (k + 1 + (Math.random() * 4 | 0)) % T.length], 'repeat');
    gx.save(); gx.translate(-(Math.random() * 192 | 0), -(Math.random() * 192 | 0)); gx.fillRect(0, 0, w + 192, h + 192); gx.restore();
  };
  const tick = (t) => { if (!on) return; if (t - last > 66) { last = t; draw(); } id = requestAnimationFrame(tick); };
  const sync = () => {
    const go = !document.hidden && !RMq.matches;
    if (go && !on) { on = true; draw(); id = requestAnimationFrame(tick); }
    if (!go && on) { on = false; cancelAnimationFrame(id); }
    if (RMq.matches) { cv.width = cv.height = 0; }   // холст спрятан стилем; память под кадр тоже не держим
  };
  document.addEventListener('visibilitychange', sync); RMq.addEventListener('change', sync);
  addEventListener('resize', () => { if (on) draw(); });
  sync();
})();

if (!SHELL_LITE) (function () {
  const $ = (id) => document.getElementById(id);
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const IS_TOUCH = matchMedia('(hover: none)').matches;
  const pointer = { x: -9999, y: -9999, last: -1e9 };
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.last = performance.now(); }, { passive: true });

  /* шапка: тёмная секция под ней — светлые буквы; после начала прокрутки — стекло */
  const hdr = $('hdr');
  let bands = [];
  const readBands = () => { bands = [...document.querySelectorAll('.dark:not(footer)')].map((s) => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; }); };
  const headerSync = () => {
    const y = scrollY + 34;
    hdr.classList.toggle('on-dark', bands.some(([a, b]) => y >= a && y <= b));
    hdr.classList.toggle('solid', scrollY > 40);
  };
  let sq = false;
  addEventListener('scroll', () => { if (sq) return; sq = true; requestAnimationFrame(() => { sq = false; headerSync(); }); }, { passive: true });
  const relayout = () => { readBands(); headerSync(); };
  addEventListener('resize', relayout);
  new ResizeObserver(relayout).observe(document.body);
  relayout();

  /* появление блоков; новые блоки (после загрузки данных) регистрируются через Shell.reveal() */
  const rio = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } }), { threshold: .08 });
  const reveal = (root = document) => root.querySelectorAll('.rv:not(.in)').forEach((el) => rio.observe(el));
  reveal();
  // страховка от прыжков (якорь, End, ползунок, ссылка на середину): всё, что уже выше нижнего края экрана, показываем сразу
  let catchT = 0;
  const catchUp = () => document.querySelectorAll('.rv:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('in'); rio.unobserve(el); } });
  addEventListener('scroll', () => { clearTimeout(catchT); catchT = setTimeout(catchUp, 160); }, { passive: true });
  addEventListener('load', catchUp);
  window.__fxOK = true;

  /* курсор — стеклянная линза: карта преломления рисуется один раз, кольцо догоняет мышь и засыпает */
  const ring = $('ring');
  if (ring && !IS_TOUCH) {
    const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) {
      const nx = (i + .5) / N * 2 - 1, ny = (y + .5) / N * 2 - 1, d = Math.min(1, Math.hypot(nx, ny)), f = Math.pow(d, 2.6) * (d < 1 ? 1 : 0);
      const o = (y * N + i) * 4; im.data[o] = 128 - nx * f * 127; im.data[o + 1] = 128 - ny * f * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); $('lensMap').setAttribute('href', c.toDataURL());
    let rx = 0, ry = 0, ra = 0, run = false;
    const tick = () => {
      rx += (pointer.x - rx) * .2; ry += (pointer.y - ry) * .2; ra = (ra + 2) % 360;
      ring.style.translate = `${rx}px ${ry}px`; ring.style.setProperty('--a', ra + 'deg');
      if (Math.abs(pointer.x - rx) + Math.abs(pointer.y - ry) < .3 && performance.now() - pointer.last > 160) { run = false; return; }
      requestAnimationFrame(tick);
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      ring.style.opacity = 1; ring.classList.toggle('big', !!e.target.closest('a,button,input,textarea,label'));
      if (!run && !RM.matches) { run = true; requestAnimationFrame(tick); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => { ring.style.opacity = 0; });
  }

  /* жидкий лак в блоке .lq: рисуется, только пока блок на экране и вкладка видна; при уменьшенном движении — один кадр */
  document.querySelectorAll('.lq').forEach((sec) => {
    const cv = sec.querySelector('canvas.lq-c');
    const lq = cv && window.Liquid && Liquid(cv, { scale: IS_TOUCH ? .5 : .75, zoom: 3.3, drift: [.16, -.16], angle: -.7 });
    if (!lq) { sec.classList.add('no-gl'); if (cv) cv.remove(); return; }
    let mx = .5, my = .5, T = 20, vis = false, on = false, last = 0;
    const still = () => lq.draw(T * 1000, .5, .5, 1, 0);
    const frame = (t) => {
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; T += dt;
      const r = sec.getBoundingClientRect(), has = !IS_TOUCH && pointer.x > -9000;
      const tx = has ? (pointer.x - r.left) / r.width : .5 + .3 * Math.sin(T * .25), ty = has ? 1 - (pointer.y - r.top) / r.height : .5;
      mx += (tx - mx) * .04; my += (ty - my) * .04; lq.draw(T * 1000, mx, my, 1, 0);
      if (on) requestAnimationFrame(frame);
    };
    const sync = () => {
      const go = vis && !document.hidden && !RM.matches;
      if (go && !on) { on = true; last = 0; requestAnimationFrame(frame); }
      if (!go) { on = false; if (vis) still(); }
    };
    new ResizeObserver(() => { lq.resize(sec.clientWidth, sec.clientHeight); still(); }).observe(sec);
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; sync(); }).observe(sec);
    document.addEventListener('visibilitychange', sync); RM.addEventListener('change', sync);
  });

  /* данные сайта (работы, темы, услуги) выгружаются из src скриптом scripts/export-lab-data.mjs */
  let dataP = null;
  const data = () => dataP || (dataP = fetch('site-data.json').then((r) => r.json()));

  /* крупные заголовки: самое длинное слово не должно вылезать за край — кегль уменьшается, пока не влезет */
  const FIT = '.pg-h, .sec-h h2, .svc h2, .lq h1, .lq h2, .reach h2, .c-title, .next b, .blk-h h3';
  const fit = () => document.querySelectorAll(FIT).forEach((el) => {
    el.style.fontSize = '';
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && fs > 18) { fs -= 2; el.style.fontSize = fs + 'px'; }
  });
  let fitW = 0;
  addEventListener('resize', () => { if (innerWidth !== fitW) { fitW = innerWidth; fit(); } });
  document.fonts.ready.then(fit);

  window.Shell = { $, RM, IS_TOUCH, pointer, reveal, relayout, data, fit, CASE: 'case.html?id=', CASE_TAB: '' };
})();
