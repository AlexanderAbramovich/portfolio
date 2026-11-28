gsap.registerPlugin(ScrollTrigger);

const CATS = { 1: "Световые комплексы", 2: "Торшеры", 3: "Ландшафтные" };
// № по реестру, категория, имя, slug
const ITEMS = [
  [1, 1, "Алиот", "alioth"], [2, 1, "Алькор", "alkor"], [3, 1, "Атлас", "atlas"], [4, 1, "Капелла", "kapella"],
  [5, 1, "Лира", "lira"], [6, 1, "Мерак", "merak"], [7, 1, "Мицар", "micar"], [8, 1, "Сирма", "sirma"],
  [9, 1, "Цефей", "cefey"], [10, 2, "Дорс", "dors"], [11, 2, "Дубхе", "dubhe"], [12, 2, "Кастра", "castra"],
  [13, 2, "Кастула", "castula"], [14, 2, "Каф", "kaf"], [15, 2, "Кохаб", "kohab"], [16, 2, "Регор", "regor"],
  [17, 2, "Сегин", "segin"], [18, 2, "Сурба", "surba"], [19, 2, "Тарф", "tarf"], [20, 2, "Толиман", "toliman"],
  [21, 2, "Феркат", "ferkat"], [22, 3, "Алула", "alula"], [23, 3, "Альдерамин", "alderamin"], [24, 3, "Альфирк", "alfirk"],
  [25, 3, "Арктур", "arktur"], [26, 3, "Астерион", "asterion"], [27, 3, "Вега", "vega"], [28, 3, "Гиена", "giena"],
  [29, 3, "Денеб", "deneb"], [30, 3, "Кант", "kant"], [31, 3, "Каян", "cyan"], [32, 3, "Кор Кароли", "korkaroli"],
  [33, 3, "Нави", "navi"], [34, 3, "Некар", "nekar"], [35, 3, "Орион", "orion"], [36, 3, "Персей", "persei"],
  [37, 3, "Садр", "sadr"], [38, 3, "Сарин", "sarin"], [39, 3, "Сегинус", "seginus"], [40, 3, "Талит", "talit"],
  [41, 3, "Тубан", "tuban"], [42, 3, "Чара", "chara"], [43, 3, "Шедар", "shedar"], [44, 3, "Эритрос", "eritros"],
].map(([n, c, name, slug]) => ({ n, cat: CATS[c], c, name, slug }));
const bySlug = Object.fromEntries(ITEMS.map((i) => [i.slug, i]));
const img = (slug, kind) => `img/cat/${slug}-${kind}.webp`;

const EASE = "power2.inOut";
const isMobile = () => window.innerWidth <= 860;

/* ---------- плавный скролл ---------- */
// ?capture — режим покадровой записи рилса: без Lenis, скролл ведёт скрипт записи
const CAPTURE = new URLSearchParams(location.search).has("capture");
if (CAPTURE) document.documentElement.classList.add("capture");
const lenis = CAPTURE ? null : new Lenis({ lerp: 0.09 });
if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
}
gsap.ticker.lagSmoothing(0);
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => { if (!lenis) return; e.preventDefault(); lenis.scrollTo(a.getAttribute("href"), { duration: 1.6 }); })
);

/* ---------- звёзды в небе героя ---------- */
function starfield(canvas) {
  const ctx = canvas.getContext("2d");
  let stars = [], w, h, run = false;
  const dpr = Math.min(devicePixelRatio, 2);
  function size() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((w * h) / 5200);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h * 0.85,
      r: Math.random() ** 3 * 1.3 + 0.25, a: Math.random() * 0.6 + 0.15, p: Math.random() * 6.28, s: 0.4 + Math.random() * 1.4,
    }));
  }
  function frame(t) {
    if (!run) return;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = s.a * (0.65 + 0.35 * Math.sin(t / 1000 * s.s + s.p));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fillStyle = "#ecebf4"; ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", size);
  return { start() { if (!run) { run = true; requestAnimationFrame(frame); } }, stop() { run = false; } };
}

/* ---------- пыль в луче ---------- */
function dust(canvas, origin) {
  const ctx = canvas.getContext("2d");
  let w, h, parts = [], run = false;
  const dpr = Math.min(devicePixelRatio, 2);
  function size() {
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({ length: 70 }, spawn);
  }
  function spawn() {
    const ang = Math.random() * 6.283, dist = Math.random() ** 0.7 * w * 0.32;
    return { x: w * origin.x + Math.cos(ang) * dist, y: h * origin.y + Math.sin(ang) * dist * 0.9,
      vx: (Math.random() - 0.5) * 0.12, vy: -0.05 - Math.random() * 0.18, r: Math.random() * 1.4 + 0.3, life: Math.random() };
  }
  function frame() {
    if (!run) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.life += 0.0025;
      const dx = (p.x - w * origin.x) / (w * 0.34), dy = (p.y - h * origin.y) / (h * 0.5);
      const fall = Math.max(0, 1 - Math.hypot(dx, dy));
      if (p.life > 1 || fall <= 0) Object.assign(p, spawn(), { life: 0 });
      ctx.globalAlpha = fall * Math.sin(Math.PI * p.life) * 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = "#ffd9a3"; ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  size(); addEventListener("resize", size);
  return { start() { if (!run) { run = true; requestAnimationFrame(frame); } }, stop() { run = false; } };
}

/* ---------- 1. Включение ---------- */
(function hero() {
  const sec = document.querySelector(".hero");
  const lamp = sec.querySelector(".lamp");
  const on = sec.querySelector(".lamp__on");
  const glow = sec.querySelector(".lamp__glow");
  const sky = starfield(sec.querySelector(".hero__stars"));
  // пыль: центр стекла в координатах холста (холст сдвинут на -150% и 30% от фонаря)
  const motes = dust(sec.querySelector(".lamp__dust"), { x: (1.5 + 0.4985) / 4, y: (0.6829 - 0.3) / 0.9 });

  // где стекло фонаря стоит на ночном фото (исходник 1024×1536)
  const PHOTO = { w: 1024, h: 1536, gx: 348, gy: 650, gw: 213 };
  const GLASS = { x: 0.4985, y: 0.6829, wRatio: 0.979 };
  function target() {
    const vw = sec.clientWidth, vh = sec.clientHeight;
    const s = Math.max(vw / PHOTO.w, vh / PHOTO.h);
    const ox = (vw - PHOTO.w * s) / 2, oy = (vh - PHOTO.h * s) / 2;
    const w0 = lamp.offsetWidth, h0 = lamp.offsetHeight, left0 = vw / 2;
    const k = (PHOTO.gw * s) / GLASS.wRatio / w0;
    return { k, x: PHOTO.gx * s + ox - left0 - GLASS.x * w0 * k, y: PHOTO.gy * s + oy - GLASS.y * h0 * k };
  }
  // на десктопе фонарь правее центра, чтобы не спорил с заголовком
  const startX = () => -lamp.offsetWidth / 2 + (isMobile() ? 0 : sec.clientWidth * 0.12);

  gsap.set(lamp, { x: startX, y: () => (isMobile() ? sec.clientHeight * 0.02 : 0) });
  const words = sec.querySelectorAll(".hero__copy--a h1 span");
  gsap.from(words, { y: 40, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.09, delay: 0.2 });
  gsap.from(lamp, { y: "-=60", opacity: 0, duration: 1.6, ease: "power3.out" });

  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: {
      trigger: sec, start: "top top", end: () => "+=" + window.innerHeight * 3.4,
      scrub: 0.6, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onToggle: (st) => (st.isActive ? (sky.start(), motes.start()) : (sky.stop(), motes.stop())),
    },
  });
  sky.start(); motes.start();

  tl.to(".hero__hint", { opacity: 0, duration: 0.4 }, 0)
    // мерцание при включении
    .to(on, { keyframes: [{ opacity: 0.55, duration: 0.12 }, { opacity: 0.08, duration: 0.1 }, { opacity: 0.8, duration: 0.14 }, { opacity: 0.25, duration: 0.08 }, { opacity: 1, duration: 0.3 }], ease: "none" }, 0.5)
    .to(glow, { keyframes: [{ opacity: 0.4, duration: 0.12 }, { opacity: 0.05, duration: 0.1 }, { opacity: 0.6, duration: 0.14 }, { opacity: 0.2, duration: 0.08 }, { opacity: 1, duration: 0.3 }], ease: "none" }, 0.5)
    .to(".lamp__dust", { opacity: 1, duration: 0.8 }, 1.1)
    // свет раскрывается
    .to(glow, { scale: 1.15, duration: 1.4 }, 1.25)
    .to(".hero__warm", { opacity: 1, duration: 1.4 }, 1.25)
    .to(".hero__stars", { opacity: 0.35, duration: 1.4 }, 1.25)
    .to(".hero__copy--a", { y: -50, opacity: 0, duration: 0.7, ease: "power2.in" }, 1.3)
    .fromTo(".hero__copy--b", { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 1.9)
    // склейка: фонарь садится на своё место на фото
    .to(".hero__copy--b", { y: -40, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, 3.2)
    // фото проявляется, только когда фонарь почти долетел, иначе видно два фонаря
    .to(lamp, { x: () => target().x, y: () => target().y, scale: () => target().k, duration: 1.6 }, 3.2)
    .to(glow, { opacity: 0, scale: 0.6, duration: 1.2 }, 3.4)
    .to([".hero__warm", ".hero__stars", ".lamp__dust"], { opacity: 0, duration: 1.2 }, 3.4)
    .to(".hero__night", { opacity: 1, duration: 0.8, ease: "power1.inOut" }, 4.3)
    .to(lamp, { opacity: 0, duration: 0.5, ease: "none" }, 4.9)
    .fromTo(".hero__copy--c", { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 4.9)
    .to({}, { duration: 0.8 });
})();

/* ---------- 2. Манифест: слова проявляются ---------- */
(function manifest() {
  const p = document.querySelector(".manifest__text");
  p.innerHTML = p.textContent.split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
  gsap.to(p.querySelectorAll(".w"), {
    opacity: 1, stagger: 0.08, ease: "none",
    scrollTrigger: { trigger: p, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
  });
})();

/* ---------- 3. Созвездие Ковша ---------- */
(function sky() {
  const map = document.querySelector(".sky__map");
  const card = document.querySelector(".sky__card");
  const STARS = [
    { name: "Бенетнаш", x: 70, y: 190 },
    { name: "Мицар", x: 240, y: 150, slug: "micar" },
    { name: "Алькор", x: 268, y: 106, slug: "alkor", small: true },
    { name: "Алиот", x: 380, y: 168, slug: "alioth" },
    { name: "Мегрец", x: 510, y: 212 },
    { name: "Дубхе", x: 810, y: 205, slug: "dubhe" },
    { name: "Мерак", x: 770, y: 392, slug: "merak" },
    { name: "Фекда", x: 552, y: 362 },
  ];
  const els = STARS.map((s) => {
    const el = document.createElement(s.slug ? "button" : "div");
    el.className = "star" + (s.slug ? " star--prod" : "") + (s.small ? " star--small" : "");
    el.style.left = s.x / 10 + "%"; el.style.top = (s.y / 520) * 100 + "%";
    el.innerHTML = `<span class="star__dot"></span><span class="star__name">${s.name}</span>`;
    if (s.small) el.querySelector(".star__dot").style.cssText = "width:8px;height:8px";
    if (s.slug) {
      el.type = "button"; el.setAttribute("aria-label", s.name);
      el.addEventListener("mouseenter", () => show(s));
      el.addEventListener("click", () => show(s));
    }
    map.appendChild(el);
    return el;
  });
  function show(s) {
    const it = bySlug[s.slug];
    card.querySelector("img").src = img(s.slug, "on");
    card.querySelector("img").alt = it.name;
    card.querySelector(".sky__card-name").textContent = it.name;
    card.querySelector(".sky__card-cat").textContent = `${it.cat}, № ${it.n}`;
    if (!card.classList.contains("is-on")) gsap.fromTo(card, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
    card.classList.add("is-on");
  }

  // длины отрезков линии, чтобы звезда загоралась, когда до неё доходит линия
  const order = ["Бенетнаш", "Мицар", "Алиот", "Мегрец", "Дубхе", "Мерак", "Фекда"];
  const pts = order.map((n) => STARS.find((s) => s.name === n));
  const seg = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  seg.push(Math.hypot(510 - 552, 212 - 362));
  const total = seg.reduce((a, b) => a + b, 0);
  let acc = 0; const at = [0, ...seg.map((l) => (acc += l) / total)];

  const line = document.querySelector(".sky__line");
  const len = line.getTotalLength();
  gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: ".sky", start: "top top", end: () => "+=" + window.innerHeight * 2, scrub: 0.6, pin: ".sky__pin", invalidateOnRefresh: true },
  });
  // fromTo, а не from: invalidateOnRefresh иначе запишет невидимое состояние как конечное
  tl.fromTo(".sky__head > *", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, 0);
  tl.to(line, { strokeDashoffset: 0, duration: 1, ease: "none" }, 0.3);
  order.forEach((n, i) => {
    const idx = STARS.findIndex((s) => s.name === n);
    const el = els[idx], t = 0.3 + at[i];
    const lightUp = (el2, s2) => {
      tl.to(el2.querySelector(".star__dot"), { opacity: 1, scale: 1, boxShadow: s2.slug ? "0 0 22px 6px rgba(255,200,120,.75)" : "0 0 0 0 rgba(0,0,0,0)", backgroundColor: s2.slug ? "#ffe2b0" : "#a8adfe", duration: 0.08, ease: "power2.out" }, t)
        .to(el2.querySelector(".star__name"), { opacity: 1, duration: 0.08 }, t + 0.02)
        .call(() => { el2.classList.add("is-lit"); if (s2.slug) show(s2); }, null, t + 0.03);
    };
    lightUp(el, STARS[idx]);
    if (n === "Мицар") lightUp(els[STARS.findIndex((s) => s.name === "Алькор")], STARS.find((s) => s.name === "Алькор"));
  });
  tl.to({}, { duration: 0.25 });
})();

/* ---------- 4. Три линии: горизонтальная лента ---------- */
(function lines() {
  const track = document.querySelector(".lines__track");
  const PICKS = {
    1: { slugs: ["alioth", "alkor", "sirma", "cefey"], note: "Опоры для улиц, парков и дворов." },
    2: { slugs: ["dors", "castula", "tarf", "toliman"], note: "Классика с литьём: у входа, на стене, над крыльцом." },
    3: { slugs: ["alderamin", "vega", "giena", "korkaroli"], note: "Свет для дорожек, газонов и сада." },
  };
  let html = "";
  for (const c of [1, 2, 3]) {
    html += `<div class="lines__cat"><h3>${CATS[c]}</h3><p>${PICKS[c].note}</p></div>`;
    for (const s of PICKS[c].slugs) {
      const it = bySlug[s];
      html += `<article class="card" data-slug="${s}"><img class="card__off" src="${img(s, "off")}" alt="${it.name}, выключен" loading="lazy"><img class="card__on" src="${img(s, "on")}" alt="${it.name}, включён ночью" loading="lazy"><div class="card__cap"><b>${it.name}</b><i>№ ${it.n}</i></div></article>`;
    }
  }
  track.innerHTML = html;

  const dist = () => track.scrollWidth - window.innerWidth;
  const move = gsap.to(track, {
    x: () => -dist(), ease: "none",
    scrollTrigger: { trigger: ".lines", start: "top top", end: () => "+=" + dist(), scrub: 0.6, pin: ".lines__pin", invalidateOnRefresh: true },
  });
  gsap.to(".lines__progress span", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".lines", start: "top top", end: () => "+=" + dist(), scrub: true } });

  track.querySelectorAll(".card").forEach((card) => {
    const onImg = card.querySelector(".card__on");
    const cap = card.querySelector(".card__cap");
    const set = (v) => {
      gsap.to(onImg, { opacity: v, duration: 0.7, ease: "power2.out" });
      gsap.to(cap, { color: v ? "#ecebf4" : "#111111", duration: 0.5, ease: "power2.out" });
      card.classList.toggle("is-on", !!v);
    };
    ScrollTrigger.create({
      trigger: card, containerAnimation: move, start: "center 62%", end: "center -40%",
      onEnter: () => set(1), onLeaveBack: () => set(0),
    });
  });
})();

/* ---------- 5. Вся линейка ---------- */
(function grid() {
  const grid = document.querySelector(".grid");
  grid.innerHTML = ITEMS.map((it) =>
    `<div class="tile" role="listitem" data-slug="${it.slug}" title="${it.cat}"><img src="${img(it.slug, "off")}" alt="${it.name}" loading="lazy"><img class="tile__on" src="${img(it.slug, "on")}" alt="" loading="lazy"><span>${it.name}</span></div>`
  ).join("");
  const tiles = [...grid.children];
  const setTile = (t, v, delay = 0) => {
    t.classList.toggle("is-on", v);
    gsap.to(t.querySelector(".tile__on"), { opacity: v ? 1 : 0, duration: 0.6, delay, ease: "power2.out", overwrite: true });
    gsap.to(t.querySelector("span"), { color: v ? "#ecebf4" : "#111111", duration: 0.6, delay, ease: "power2.out", overwrite: true });
  };
  tiles.forEach((t) => t.addEventListener("click", () => setTile(t, !t.classList.contains("is-on"))));
  const btn = document.querySelector("[data-all]");
  let all = false;
  btn.addEventListener("click", () => {
    all = !all;
    tiles.forEach((t, i) => setTile(t, all, i * 0.022));
    btn.textContent = all ? "Выключить всё" : "Включить всё";
  });
})();

/* ---------- 6. 2700 K → 4000 K ---------- */
(function kelvin() {
  const num = document.querySelector("[data-k]");
  const label = document.querySelector("[data-klabel]");
  const state = { k: 2700 };
  const tl = gsap.timeline({
    defaults: { ease: EASE },
    scrollTrigger: { trigger: ".kelvin", start: "top top", end: () => "+=" + window.innerHeight * 1.6, scrub: 0.6, pin: ".kelvin__pin", invalidateOnRefresh: true },
  });
  tl.fromTo(".kelvin__copy > *", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, 0)
    .to(state, { k: 4000, duration: 1, onUpdate: () => {
      const k = Math.round(state.k / 50) * 50;
      num.textContent = k;
      label.textContent = k < 3350 ? "Классика. Тёплый свет, как от старой лампы." : "Модерн. Нейтральный свет, чёткие формы.";
    } }, 0.3)
    .to(".kelvin__cool", { opacity: 1, duration: 1 }, 0.3)
    .to(".kelvin__num", { color: "#dfe9ff", duration: 1 }, 0.3)
    .fromTo(".kelvin__scale span", { left: "8%" }, { left: "92%", duration: 1 }, 0.3)
    .to({}, { duration: 0.3 });
})();

/* ---------- 7. Инженерия: линия прорисовывается, текст проявляется за ней ---------- */
gsap.utils.toArray(".eng__list li").forEach((li) => {
  const st = { trigger: li, start: "top 88%", end: "top 58%", scrub: 0.5 };
  gsap.fromTo(li, { "--draw": 0 }, { "--draw": 1, ease: "none", scrollTrigger: st });
  gsap.fromTo(li.children, { opacity: 0 }, { opacity: 1, ease: "none", stagger: 0.15, scrollTrigger: { ...st, start: "top 80%", end: "top 50%" } });
});

/* ---------- 8. Контакт: тёмный подвал, курсор светит как фонарик (идея из ТЗ заказчика) ---------- */
(function contact() {
  const sec = document.querySelector(".contact");
  const lit = sec.querySelector(".contact__lit");
  const NIGHT = ["alderamin", "sirma", "giena", "tarf", "asterion", "vega"];
  const strip = NIGHT.map((s) => `<img src="${img(s, "on")}" alt="" loading="lazy">`).join("");
  sec.querySelector(".contact__dark").innerHTML = strip;
  lit.innerHTML = strip;

  const pos = { x: 50, y: 50 };
  const paint = () => { lit.style.setProperty("--x", pos.x + "%"); lit.style.setProperty("--y", pos.y + "%"); };
  const toX = gsap.quickTo(pos, "x", { duration: 0.6, ease: "power3.out", onUpdate: paint });
  const toY = gsap.quickTo(pos, "y", { duration: 0.6, ease: "power3.out", onUpdate: paint });
  let byPointer = false;

  // без мыши (телефон, запись рилса) фонарик идёт по секции вместе со скроллом
  ScrollTrigger.create({
    trigger: sec, start: "top bottom", end: "bottom bottom", scrub: true,
    onUpdate: (st) => { if (byPointer) return; pos.x = 12 + st.progress * 76; pos.y = 62 - Math.sin(st.progress * Math.PI) * 22; paint(); },
  });
  if (matchMedia("(hover: hover)").matches && !CAPTURE) {
    sec.addEventListener("pointermove", (e) => {
      byPointer = true;
      const r = sec.getBoundingClientRect();
      toX(((e.clientX - r.left) / r.width) * 100);
      toY(((e.clientY - r.top) / r.height) * 100);
    });
  }
  paint();
})();

/* ---------- рамка кейса: светлый вход «выключается», выход снова «включается» ---------- */
(function caseFrame() {
  const nav = document.querySelector(".nav");
  const caseIn = document.querySelector(".case--in");
  const caseOut = document.querySelector(".case--out");
  const night = getComputedStyle(document.documentElement).getPropertyValue("--night").trim();
  const paper = getComputedStyle(caseIn).getPropertyValue("--paper").trim();

  gsap.timeline({ scrollTrigger: { trigger: caseIn, start: "top top", end: "65% top", scrub: true } })
    .to(caseIn, { backgroundColor: night, ease: "power1.in" }, 0)
    .to(caseIn.children, { opacity: 0, ease: "none", duration: 0.6 }, 0);
  gsap.timeline({ scrollTrigger: { trigger: caseOut, start: "top bottom", end: "top 35%", scrub: true } })
    .fromTo(caseOut, { backgroundColor: night }, { backgroundColor: paper, ease: "power1.out" }, 0)
    .fromTo(caseOut.children, { opacity: 0 }, { opacity: 1, ease: "none" }, 0.3);

  // шапка Kovsch живёт только внутри сайта клиента, на рамке кейса её нет
  ScrollTrigger.create({
    trigger: ".hero", start: "top 30%", endTrigger: caseOut, end: "top 70%",
    onToggle: (st) => nav.classList.toggle("is-hidden", !st.isActive),
  });

  document.querySelector("[data-start]").addEventListener("click", () => {
    if (lenis) lenis.scrollTo(".hero", { duration: 1.8 });
    else document.querySelector(".hero").scrollIntoView();
  });
})();

addEventListener("load", () => ScrollTrigger.refresh());
