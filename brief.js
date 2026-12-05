// Заявка на ролик: вставляется в <div data-brief="Трейлер"> (значение = заранее выбранный тип).
// Ничего не отправляет на сервер: собирает текст заявки и
//   «Отправить в Telegram» — копирует текст и открывает чат @Abramovich_AB, человек вставляет и отправляет сам;
//   «На почту» — открывает его почту с готовым письмом.
// Стили свои (как curtain.js), цвета из переменных страницы: --fg, --fg2, --line, --acc. Только тёмные страницы продакшна.
(function () {
  const TG = 'https://t.me/Abramovich_AB', MAIL = 'kapen4design@gmail.com';
  const TYPES = ['Трейлер', 'Клип', 'Концерт', 'Рилсы', 'Другое'];
  const FIELDS = [
    ['link', 'Ссылка на исходники', 'Яндекс Диск или Google Drive', 'Исходники'],
    ['size', 'Сколько материала', 'Например, час записи с трёх камер', 'Материал'],
    ['date', 'Дата премьеры или события', 'Например, премьера 20 декабря', 'Премьера или событие'],
    ['budget', 'Бюджет', 'Если уже есть', 'Бюджет'],
  ];

  const st = document.createElement('style');
  st.textContent = `
  .brief { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:22px 2.4vw; max-width:880px; margin-top:5vh; }
  .brief .bf-type, .brief .bf-wide, .brief .bf-acts, .brief .bf-st { grid-column:1 / -1; }
  .brief fieldset { border:0; padding:0; margin:0; min-width:0; }
  .brief legend, .brief .bf-f > span { display:block; margin-bottom:10px; padding:0; font:600 12px/1.3 'Unbounded', 'Arial', sans-serif; text-transform:lowercase; color:var(--fg2); }
  .brief .bf-chips { display:flex; flex-wrap:wrap; gap:8px; }
  .brief .bf-chip { position:relative; cursor:pointer; }
  .brief .bf-chip input { position:absolute; width:1px; height:1px; margin:0; opacity:0; }
  .brief .bf-chip span { display:inline-flex; align-items:center; height:44px; padding:0 18px; border-radius:22px; border:1.5px solid var(--line); color:var(--fg);
    font:600 12px 'Unbounded', 'Arial', sans-serif; text-transform:uppercase; transition:border-color .25s, background-color .25s, color .25s; }
  .brief .bf-chip:hover span { border-color:rgba(255,245,248,.5); }
  .brief .bf-chip input:checked + span { background:#FFF5F8; border-color:#FFF5F8; color:#0B0A0C; }
  .brief .bf-chip input:focus-visible + span { outline:2px solid var(--acc, #E8102A); outline-offset:3px; }
  .brief .bf-f { display:block; min-width:0; }
  .brief input[type="text"], .brief textarea { width:100%; padding:15px 16px; border-radius:10px; border:1.5px solid var(--line); background:rgba(11,10,12,.55); color:var(--fg);
    font:400 16px/1.4 'Golos Text', system-ui, sans-serif; transition:border-color .25s; }
  .brief textarea { min-height:96px; resize:vertical; }
  .brief input::placeholder, .brief textarea::placeholder { color:rgba(255,245,248,.38); }
  .brief input[type="text"]:focus, .brief textarea:focus { outline:none; border-color:var(--acc, #E8102A); }
  .brief .bf-acts { display:flex; flex-wrap:wrap; gap:10px; margin-top:6px; }
  .brief button { cursor:pointer; }
  .brief button.btn:not(.fill) { color:var(--fg); background:transparent; }
  .brief .bf-st { font:500 15px/1.5 'Golos Text', system-ui, sans-serif; color:var(--fg); }
  .brief .bf-st.err { color:#FF7A8A; }
  .brief .bf-st pre { margin-top:12px; padding:16px 18px; border-radius:10px; border:1px solid var(--line); background:rgba(255,245,248,.05); white-space:pre-wrap;
    font:400 14px/1.5 'Golos Text', system-ui, sans-serif; color:rgba(255,245,248,.86); }
  .brief .bf-again { margin-top:12px; padding:0 0 3px; border:0; border-bottom:1.5px solid var(--acc, #E8102A); background:none; color:var(--fg);
    font:600 12px 'Unbounded', 'Arial', sans-serif; text-transform:uppercase; }
  .bf-alt { margin-top:3.5vh; font:400 15px/1.5 'Golos Text', system-ui, sans-serif; color:var(--fg2); }
  .bf-alt a { color:var(--fg); border-bottom:1px solid rgba(255,245,248,.35); transition:border-color .25s; }
  .bf-alt a:hover { border-color:var(--acc, #E8102A); }
  @media (max-width:820px) {
    .brief { grid-template-columns:1fr; gap:18px; }
    .brief .bf-acts .btn { flex:1 1 100%; justify-content:center; }
  }`;
  document.head.appendChild(st);

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // копия в буфер: сначала синхронно (пока страница в фокусе, до открытия чата), запасной путь — Clipboard API
  const copy = (text, done) => {
    const back = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove(); if (back && back.focus) back.focus({ preventScroll: true });
    if (ok) return done(true);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    else done(false);
  };

  document.querySelectorAll('[data-brief]').forEach((box, n) => {
    const pre = box.dataset.brief;
    const id = (s) => `bf${n}-${s}`;
    box.innerHTML = `<form class="brief" novalidate>
      <fieldset class="bf-type"><legend>Что нужно</legend><div class="bf-chips">${TYPES.map((t) =>
        `<label class="bf-chip"><input type="radio" name="type" value="${esc(t)}"${t === pre ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>
      ${FIELDS.map(([k, lb, ph]) => `<label class="bf-f" for="${id(k)}"><span>${esc(lb)}</span><input type="text" id="${id(k)}" name="${k}" placeholder="${esc(ph)}"${k === 'link' ? ' inputmode="url"' : ''}></label>`).join('')}
      <label class="bf-f bf-wide" for="${id('about')}"><span>Пара слов о проекте</span><textarea id="${id('about')}" name="about" rows="3" placeholder="Что за спектакль или артист, где покажете ролик"></textarea></label>
      <div class="bf-acts">
        <button class="btn fill" type="submit">Отправить в Telegram <span class="arr" aria-hidden="true">→</span></button>
        <button class="btn" type="button" data-mail>На почту</button>
      </div>
      <div class="bf-st" role="status" aria-live="polite" hidden></div>
    </form>`;

    const f = box.querySelector('form'), out = f.querySelector('.bf-st');
    const say = (html, err) => { out.hidden = false; out.classList.toggle('err', !!err); out.innerHTML = html; };
    const type = () => { const r = f.querySelector('input[name="type"]:checked'); return r ? r.value : ''; };
    const text = () => {
      const v = (k) => f.elements[k].value.trim();
      return ['Здравствуйте! Заявка с сайта.', `Что нужно: ${type()}`,
        ...FIELDS.map(([k, , , cap]) => v(k) && `${cap}: ${v(k)}`), v('about') && `О проекте: ${v('about')}`].filter(Boolean).join('\n');
    };
    const check = () => {
      if (type()) return true;
      say('Выберите, что нужно: трейлер, клип, концерт или другое.', true);
      f.querySelector('input[name="type"]').focus();
      return false;
    };
    f.addEventListener('change', (e) => { if (e.target.name === 'type' && out.classList.contains('err')) out.hidden = true; });

    // Telegram: текст в буфер, потом чат в новой вкладке (на телефоне откроется приложение)
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!check()) return;
      const t = text();
      const show = (ok) => say((ok ? 'Текст заявки скопирован, вставьте его в открывшийся чат и отправьте.'
        : 'Скопируйте текст ниже и отправьте его в открывшийся чат.') + `<pre>${esc(t)}</pre><button class="bf-again" type="button">Скопировать ещё раз</button>`);
      copy(t, show);
      window.open(TG, '_blank', 'noopener');
    });
    out.addEventListener('click', (e) => {
      if (!e.target.closest('.bf-again')) return;
      copy(text(), (ok) => { e.target.textContent = ok ? 'Скопировано' : 'Не вышло, выделите текст вручную'; });
    });

    // почта: письмо с тем же текстом
    f.querySelector('[data-mail]').addEventListener('click', () => {
      if (!check()) return;
      out.hidden = true;
      location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Заявка: ' + type())}&body=${encodeURIComponent(text())}`;
    });
  });
})();
