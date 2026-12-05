// Переход между страницами: шторка поднимается снизу, закрывает экран, на новой странице уходит вверх.
// Цвет — лак сайта; ссылка с data-cbg / data-cfg (кейс) красит шторку в цвета проекта.
// Модификаторы (Ctrl/Cmd, средняя кнопка), target=_blank, якоря на той же странице и чужие сайты не трогаются.
// Подключается ПЕРВЫМ в <body>: тогда на новой странице шторка с логотипом есть с первого кадра, без пустого мигания.
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const st = document.createElement('style');
  st.textContent = `
  @view-transition { navigation:auto; }
  ::view-transition-old(root), ::view-transition-new(root) { animation:none; }
  .curtain { position:fixed; inset:0; z-index:200; display:grid; place-items:center; pointer-events:none;
    background:var(--cbg, linear-gradient(115deg,#E8102A 0%,#FF4F93 38%,#8F3BFF 72%,#3D6BFF 100%)); color:var(--cfg,#fff);
    clip-path:inset(100% 0 0 0); }
  .curtain b { --F:clamp(64px,12vw,200px); display:block; width:calc(var(--F) * 1.365); height:calc(var(--F) * 1.1); opacity:0; transform:translateY(30px); }
  .curtain b svg { display:block; width:100%; height:100%; overflow:visible; }
  .curtain b .a2a { fill:currentColor; }
  .curtain b .a2b { fill:var(--cacc, #0B0A0C); }
  .curtain.in { pointer-events:auto; animation:cIn .5s cubic-bezier(.7,0,.25,1) forwards; }
  .curtain.in b { animation:cLogo .3s .12s cubic-bezier(.2,.8,.2,1) forwards; }
  .curtain.cover { clip-path:inset(0); }
  .curtain.cover b { opacity:1; transform:none; }
  .curtain.out { animation:cOut .62s cubic-bezier(.7,0,.25,1) forwards; }
  .curtain.out b { opacity:1; animation:cLogoOut .62s cubic-bezier(.7,0,.25,1) forwards; }
  @keyframes cIn { from { clip-path:inset(100% 0 0 0); border-radius:50% 50% 0 0 / 12vh 12vh 0 0; } to { clip-path:inset(0); border-radius:0; } }
  @keyframes cOut { from { clip-path:inset(0); } to { clip-path:inset(0 0 100% 0); } }
  @keyframes cLogo { to { opacity:1; transform:none; } }
  @keyframes cLogoOut { from { transform:none; } to { transform:translateY(-12vh); } }   /* логотип уезжает вверх вместе со шторкой, не гаснет */`;
  document.head.appendChild(st);

  const make = (c) => {
    const el = document.createElement('div'); el.className = 'curtain'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<b><svg viewBox="0 0 1259.5 1015.0"><path class="a2a" fill-rule="evenodd" d="M898.7 1015.0L677.9 615.0L284.8 615.0L64 1015.0L0 1015.0L552 15.0L598 15.0L1150 1015.0ZM315.7 559.0L647 559.0L481.3 258.9Z"/><path class="a2b" d="M897.5 557.5L898.3 559.0L1008.3 559.0L1187.5 234.3L1196.8 210.6L1201 185.4L1200.6 165.2L1197.1 146.4L1190.7 128.4L1181 110.7L1169.2 95.6L1154.4 81.9L1138.4 71.3L1120 63.0L1099.4 57.7L1078.2 56.0L1057 58.0L1036.5 63.7L1017.3 72.9L1000 85.2L985.1 100.4L973.5 117.1L925.2 88.9L934.4 74.5L944.8 61.3L968.5 38.6L982.4 28.7L996.9 20.2L1027.1 7.8L1059.2 1.1L1076 0.0L1093.1 0.5L1125.4 6.1L1156 17.4L1181.2 32.1L1202.8 49.9L1221.5 71.0L1237.1 95.7L1248.1 121.6L1254.8 148.7L1257.2 176.6L1255.1 205.7L1248.5 233.1L1237.2 260.1L1072.3 559.0L1259.5 559.0L1259.5 615.0L929.2 615.0L930 616.5L928.3 616.5L895.7 557.5Z"/></svg></b>';   // знак А² («глянец»)
    if (c && c.bg) { el.style.setProperty('--cbg', c.bg); el.style.setProperty('--cfg', c.fg || '#fff'); el.style.setProperty('--cacc', c.fg || '#fff'); }
    return el;
  };
  const read = () => { try { const v = sessionStorage.getItem('curtain'); sessionStorage.removeItem('curtain'); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const save = (c) => { try { sessionStorage.setItem('curtain', JSON.stringify(c)); } catch (e) {} };

  // пришли сюда через шторку — она закрывает экран и уходит вверх, когда страница готова
  const came = read();
  if (came && !RM.matches) {
    const el = make(came); el.classList.add('cover');
    (document.body || document.documentElement).appendChild(el);     // сразу, до остального содержимого страницы
    const t0 = performance.now();
    const go = () => {
      // держим закрытой минимум 0,25 с — логотип успевает прочитаться — и уводим вверх
      setTimeout(() => { el.classList.remove('cover'); el.style.clipPath = 'inset(0)'; el.classList.add('out'); setTimeout(() => el.remove(), 750); },
        Math.max(0, 250 - (performance.now() - t0)));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }

  let leaving = false;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download') || RM.matches || leaving) return;
    const url = new URL(a.getAttribute('href'), location.href);
    if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;   // свои страницы: *.html и главная по адресу папки
    if (url.pathname === location.pathname && url.search === location.search) return;   // якорь на этой же странице
    e.preventDefault(); leaving = true;
    const c = a.dataset.cbg ? { bg: a.dataset.cbg, fg: a.dataset.cfg } : null;
    save(c || {});
    const el = make(c); document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { location.href = url.href; }, 600);   // шторка закрыла экран, логотип проявился полностью
  });
  // возврат кнопкой «назад» из кэша: шторку убрать
  addEventListener('pageshow', (e) => { if (e.persisted) { leaving = false; document.querySelectorAll('.curtain').forEach((x) => x.remove()); } });
})();
