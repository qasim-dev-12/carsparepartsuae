/* ==========================================================================
   CarSpareParts UAE -- "How It Works" sections (Tyre Fitting / Battery
   Installation). Vanilla JS, no deps. Two jobs only:
     1. Fade the step cards up once when first scrolled into view
        (reuses the .reveal / .reveal-visible convention from animations.js).
     2. Pause/resume the looping SVG animations when a section scrolls
        off/on screen, via a class toggle (CSS does the actual pausing).
   ========================================================================== */
(function () {
  "use strict";

  function qsa(sel, ctx) {
    try { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
    catch (e) { return []; }
  }

  if (!("IntersectionObserver" in window)) {
    qsa(".hiw-section .reveal").forEach(function (el) { el.classList.add("reveal-visible"); });
    return;
  }

  /* ---- 1. reveal step cards + heading, staggered ----------------------- */
  var revealIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-visible");
        revealIo.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  qsa(".hiw-section .reveal").forEach(function (el, i) {
    el.style.setProperty("--reveal-delay", (Math.min(i % 6, 6) * 0.08) + "s");
    revealIo.observe(el);
  });

  /* ---- 2. pause/resume the looping illustrations off-screen ------------- */
  var pauseIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var scenes = qsa(".hiw-scene, .hiw-connector", entry.target);
      scenes.forEach(function (el) {
        el.classList.toggle("hiw-paused", !entry.isIntersecting);
      });
    });
  }, { threshold: 0.05 });

  qsa(".hiw-section").forEach(function (section) {
    pauseIo.observe(section);
  });

  /* safety net: never leave a card permanently hidden */
  setTimeout(function () {
    qsa(".hiw-section .reveal:not(.reveal-visible)").forEach(function (el) {
      el.classList.add("reveal-visible");
    });
  }, 3000);
})();
