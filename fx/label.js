/* Приём label «Подпись в курсоре» (банк: ostrapictures «Drag/Open/Play»): над карточкой работы линза #ring показывает «смотреть»,
   над видео «play». Линза растёт сама (класс big), подпись только лежит внутри неё. Нужна мышь: на телефоне линзы нет. */
(() => {
  const MOUSE = matchMedia('(hover: hover) and (pointer: fine)');
  const CASE = '.card, .row, a[href*="case.html"]';
  const BIG = 'a:not(.row),button';                         // как у страницы: на каких целях линза и так растёт
  let undoCss, el, txt, ring, kind = '', addedBig = false;

  function move(e){
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest ? e.target : null; if (!t) return;
    let k = '';
    const row = t.closest('.row');
    if (t.closest('video') || (row && row.querySelector('.peek.playing'))) k = 'play';   // над играющим превью строки
    else if (t.closest(CASE)) k = 'смотреть';
    if (k !== kind){ kind = k; if (k) txt.textContent = k; el.classList.toggle('on', !!k); }
    // у строк страница линзу не увеличивает (там своё превью), с подписью увеличиваем сами
    const mine = !!k && !t.closest(BIG);
    ring.classList.toggle('big', mine || !!t.closest(BIG)); addedBig = mine;
  }

  FXLAB.register('label', {
    on(){
      ring = document.getElementById('ring'); if (!ring || !MOUSE.matches) return;
      undoCss = FXLAB.css('label',
        '#ring .fxl{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .2s}' +
        '#ring .fxl.on{opacity:1}' +
        '#ring .fxl span{padding:5px 9px 4px;border-radius:999px;background:rgba(244,242,245,.86);color:#0B0A0C;' +
          "font:600 10px/1 'Unbounded','Arial',sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 2px 8px rgba(11,10,12,.18)}");
      el = document.createElement('div'); el.className = 'fxl'; el.setAttribute('aria-hidden', 'true');
      txt = document.createElement('span'); el.appendChild(txt);   // текст в span (плашка), видимость на контейнере
      ring.appendChild(el);
      addEventListener('pointermove', move, { passive: true });
    },
    off(){
      removeEventListener('pointermove', move);
      if (el) el.remove(); el = null; kind = '';
      if (ring && addedBig) ring.classList.remove('big'); addedBig = false;
      if (undoCss) undoCss(); undoCss = null; ring = null;
    },
  });
})();
