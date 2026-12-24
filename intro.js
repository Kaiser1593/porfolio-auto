/* Ouverture animée de l'accueil : jouée une fois par visite.
   Pour la revoir : ajouter ?intro à l'adresse. */
(() => {
  const root = document.documentElement;
  const screen = document.querySelector(".intro-screen");
  if (!screen || !root.classList.contains("intro")) return;

  const main = document.querySelector("main");
  const navbar = document.querySelector(".navbar");
  const panel = screen.querySelector(".intro-panel");
  const count = screen.querySelector(".intro-count");
  const animations = [];
  const timers = [];
  let done = false;

  const play = (el, frames, delay, duration, easing = "cubic-bezier(0.76, 0, 0.24, 1)") => {
    const animation = el.animate(frames, { delay, duration, easing, fill: "both" });
    animations.push(animation);
    return animation;
  };

  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    animations.forEach((animation) => animation.cancel());
    root.classList.remove("intro");
    screen.remove();
    [main, navbar].forEach((el) => (el.style.paddingRight = ""));
    main.inert = false;
    navbar.inert = false;
    ["wheel", "touchmove", "keydown"].forEach((type) => window.removeEventListener(type, finish));
  };

  // Réserve la place de la barre de défilement pour éviter un décalage à la fin
  root.style.overflow = "visible";
  const scrollbar = window.innerWidth - root.clientWidth;
  root.style.overflow = "";
  [main, navbar].forEach((el) => (el.style.paddingRight = `${scrollbar}px`));

  main.inert = true;
  navbar.inert = true;
  screen.addEventListener("click", finish);
  ["wheel", "touchmove", "keydown"].forEach((type) => window.addEventListener(type, finish, { passive: true }));

  // 1. Tableau de bord : l'hexagone se dessine, les voyants s'allument
  screen.querySelectorAll(".intro-draw").forEach((path, i) => {
    play(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], i * 150, 1000);
  });
  screen.querySelectorAll(".intro-ring").forEach((ring, i) => {
    const turn = i % 2 ? -70 : 70;
    play(ring, [
      { transform: "scale(0.7) rotate(0deg)", opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: `scale(1) rotate(${turn}deg)`, opacity: 1 },
    ], 0, 2300, "cubic-bezier(0.16, 1, 0.3, 1)");
  });
  play(screen.querySelector(".intro-core .intro-kp"), [{ opacity: 0 }, { opacity: 1 }], 600, 500, "ease");
  screen.querySelectorAll(".intro-col").forEach((col) => {
    col.querySelectorAll("li").forEach((row, i) => {
      play(row, [{ opacity: 0 }, { opacity: 1 }], 150 + i * 90, 200, "ease");
      timers.push(setTimeout(() => row.classList.add("on"), 400 + i * 120));
    });
  });
  const start = performance.now();
  const tick = (now) => {
    if (done) return;
    const progress = Math.min(Math.max((now - start) / 1650, 0), 1);
    count.textContent = `${Math.round(progress * 100)} %`;
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // 2. Le panneau balaie l'écran avec le logo
  play(panel, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], 1700, 600);
  play(panel.querySelector("svg"), [{ opacity: 0 }, { opacity: 1 }], 2050, 350, "ease");

  // 3. Il rétrécit puis monte, la page arrive par le bas et s'agrandit
  play(panel, [
    { transform: "translateY(0) scale(1)", offset: 0 },
    { transform: "translateY(0) scale(0.84)", offset: 0.4, easing: "cubic-bezier(0.76, 0, 0.24, 1)" },
    { transform: "translateY(-110%) scale(0.84)", offset: 1 },
  ], 2600, 1200, "linear");
  play(screen.querySelector(".intro-board"), [{ opacity: 1 }, { opacity: 0 }], 2600, 500, "ease");
  play(main, [
    { transform: "translateY(100vh) scale(0.84)", offset: 0, easing: "cubic-bezier(0.76, 0, 0.24, 1)" },
    { transform: "translateY(0) scale(0.84)", offset: 0.58, easing: "cubic-bezier(0.76, 0, 0.24, 1)" },
    { transform: "translateY(0) scale(1)", offset: 1 },
  ], 3080, 1250, "linear");

  // 4. Le texte devient net, le menu apparaît
  document.querySelectorAll(".hero-content > *").forEach((el, i) => {
    play(el, [
      { opacity: 0, filter: "blur(14px)", transform: "translateY(16px)" },
      { opacity: 1, filter: "blur(0)", transform: "none" },
    ], 3500 + i * 110, 750, "cubic-bezier(0.16, 1, 0.3, 1)");
  });
  play(navbar, [{ opacity: 0 }, { opacity: 1 }], 4330, 250, "ease");

  Promise.all(animations.map((animation) => animation.finished)).then(finish, () => {});
})();
