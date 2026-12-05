/* Реестр приёмов из банка (05.12): каждый приём лежит своим файлом в fx/ и регистрируется здесь.
   Приём = { on(v), off() }: on строит свою разметку и стили и запускает эффект, off убирает всё за собой, страница возвращается как была.
   Значение: 'off' = выключен, любое другое = включён ('on' или вариант приёма, например кейс для «Входа в кейс»; его получает on).
   Конструктор зовёт FXLAB.set при щелчке в панели и при загрузке по адресу (?reel=on&casehead=julia…), главная включает выбранное сразу */
window.FXLAB = (() => {
  const reg = {}, want = {}, live = {};
  const apply = (k) => {
    const f = reg[k], v = want[k] || 'off';
    if (!f || (live[k] || 'off') === v) return;
    try {
      if (live[k] && live[k] !== 'off') f.off();
      live[k] = v;
      if (v !== 'off') f.on(v);
    } catch (e) { console.error('FXLAB ' + k, e); }
  };
  return {
    register(k, impl){ reg[k] = impl; apply(k); },
    set(k, v){ want[k] = v; apply(k); },
    // общий хелпер: стили приёма одним <style>, снимаются в off
    css(id, text){ let s = document.getElementById('fxcss-' + id); if (!s) { s = document.createElement('style'); s.id = 'fxcss-' + id; document.head.appendChild(s); } s.textContent = text; return () => s.remove(); },
  };
})();
