/* Приём foot «Футер под страницей» (банк: ryeandember.pt): тёмный футер закреплён под страницей, main уезжает вверх как лист
   и открывает его в самом конце. Старый <footer class="dark"> на время приёма прячется. */
(() => {
  let undoCss, foot, word, inner, main, ro, raf = 0, mq;
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const HTML =
    '<div class="fxf-in">' +
      '<div class="fxf-top">' +
        '<p class="fxf-lead">Напишите, обсудим&nbsp;задачу</p>' +
        '<ul class="fxf-links">' +
          '<li><a href="https://t.me/Abramovich_AB" target="_blank" rel="noopener"><small>Telegram</small>@Abramovich_AB</a></li>' +
          '<li><a href="mailto:kapen4design@gmail.com"><small>Почта</small>kapen4design@gmail.com</a></li>' +
          '<li><a href="tel:+79021611441"><small>Телефон</small>+7&nbsp;902&nbsp;161-14-41</a></li>' +
          '<li><a href="contacts.html"><small>Все способы</small>Контакты&nbsp;→</a></li>' +
        '</ul>' +
      '</div>' +
      '<div class="fxf-word" aria-hidden="true"><span>ABRAMOVICH</span></div>' +
      '<div class="fxf-bot"><span>© 2026 Александр Абрамович</span><span>Иркутск · работаю по&nbsp;всей России</span></div>' +
    '</div>';
  const CSS =
    // старый футер прячем, main становится непрозрачным «листом» с запасом снизу под высоту нового
    'footer.dark{display:none}' +
    'main{position:relative;background:#0B0A0C;margin-bottom:var(--fxfh,60vh)}' +
    '#cta{border-radius:0 0 26px 26px;box-shadow:0 1px 0 rgba(255,245,248,.16)}' +
    // z-index:0 и стоит в DOM раньше main: positioned main рисуется поверх; шапка (10) и линза (50) выше обоих
    '.fxf{position:fixed;left:0;right:0;bottom:0;z-index:0;max-height:100svh;overflow:hidden;background:#0B0A0C;color:#FFF5F8;visibility:hidden}' +
    '.fxf.vis{visibility:visible}' +
    '.fxf-in{min-height:min(76svh,780px);padding:clamp(40px,9vh,96px) 4vw 22px;display:flex;flex-direction:column;justify-content:space-between;gap:5vh;will-change:transform}' +
    '.fxf-top{display:flex;justify-content:space-between;align-items:flex-start;gap:4vw;flex-wrap:wrap}' +
    ".fxf-lead{font:400 clamp(28px,4vw,64px)/1.05 'Dela Gothic One','Arial Black',sans-serif;letter-spacing:-.03em;max-width:9em}" +
    '.fxf-links{list-style:none;display:grid;gap:14px;min-width:min(320px,100%)}' +
    ".fxf-links a{display:block;font:500 clamp(17px,1.5vw,24px)/1.2 'Golos Text',system-ui,sans-serif;padding:2px 0;transition:color .25s}" +
    ".fxf-links small{display:block;margin-bottom:3px;font:600 10px/1 'Unbounded','Arial',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8E8590}" +
    '.fxf-links a:hover,.fxf-links a:focus-visible{color:#E8102A}' +
    ".fxf-word{font-family:'Anton','Arial Narrow',sans-serif;line-height:.86;white-space:nowrap;text-transform:uppercase;letter-spacing:0;color:#FFF5F8}" +
    '.fxf-word span{display:inline-block}' +
    ".fxf-bot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 24px;padding-top:18px;border-top:1px solid rgba(255,245,248,.14);color:#8E8590;font:400 13px 'Golos Text',system-ui,sans-serif}";

  // слово подгоняем по ширине: меряем на 100px и масштабируем
  function fit(){
    if (!word) return;
    const s = word.firstChild, avail = foot.clientWidth - foot.clientWidth * .08;
    word.style.fontSize = '100px';
    const w = s.getBoundingClientRect().width; if (!w) return;
    word.style.fontSize = (100 * avail / w).toFixed(2) + 'px';
  }
  function size(){ fit(); main.style.setProperty('--fxfh', foot.offsetHeight + 'px'); update(); }
  // p: 0 — футер целиком закрыт страницей, 1 — открыт; лёгкий сдвиг вниз к нулю даёт ощущение подъёма из-под листа
  function update(){
    raf = 0; if (!foot) return;
    const fh = foot.offsetHeight, max = document.documentElement.scrollHeight - innerHeight;
    const p = Math.max(0, Math.min(1, (scrollY - (max - fh)) / fh));
    foot.classList.toggle('vis', p > 0);
    inner.style.transform = rm.matches ? '' : `translateY(${((1 - p) * -16).toFixed(2)}%)`;
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

  FXLAB.register('foot', {
    on(){
      main = document.querySelector('main'); if (!main) return;
      undoCss = FXLAB.css('foot', CSS);
      foot = document.createElement('div'); foot.className = 'fxf'; foot.setAttribute('role', 'contentinfo'); foot.innerHTML = HTML;
      main.parentNode.insertBefore(foot, main);
      word = foot.querySelector('.fxf-word'); inner = foot.querySelector('.fxf-in');
      size();
      if (document.fonts) document.fonts.load('100px Anton', 'ABRAMOVICH').then(size, () => {});
      ro = new ResizeObserver(size); ro.observe(foot);
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
    },
    off(){
      removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf); raf = 0;
      if (ro) ro.disconnect(); ro = null;
      if (main) { main.style.removeProperty('--fxfh'); if (!main.getAttribute('style')) main.removeAttribute('style'); }   // не оставляем пустой style=""
      if (foot) foot.remove(); foot = word = inner = null;
      if (undoCss) undoCss(); undoCss = null;
    },
  });
})();
