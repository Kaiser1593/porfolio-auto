// Ouverture animée : une fois par visite, jamais si l'utilisateur limite les animations
(function () {
  var root = document.documentElement, replay = /[?&]intro\b/.test(location.search), seen = false;
  try { seen = sessionStorage.getItem("kp-intro"); sessionStorage.setItem("kp-intro", "1"); } catch (e) { seen = true; }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || (!replay && (seen || location.hash))) return;
  root.classList.add("intro");
  // Sécurité : si intro.js ne se charge pas, la page s'affiche quand même
  setTimeout(function () { root.classList.remove("intro"); }, 9000);
})();
