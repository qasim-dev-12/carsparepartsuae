/* ==========================================================================
   CarSpareParts UAE -- shared site-wide animations (vanilla JS, no deps)
   Adds classes only; never changes text/links/layout. Safe no-ops if a
   selector finds nothing. Gated by html.js-anim so a JS failure never
   hides content (see animations.css).
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js-anim");

  function qsa(sel, ctx) {
    try { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
    catch (e) { return []; }
  }

  function isTopLevelRow(row) {
    return !row.parentElement.closest(".module_row.themify_builder_row");
  }

  var io = ("IntersectionObserver" in window)
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
    : null;

  function reveal(el, variant, delayStep, index) {
    if (!el || el.__csRevealed) return;
    el.__csRevealed = true;
    el.classList.add("reveal");
    if (variant) el.classList.add(variant);
    if (typeof index === "number") {
      el.style.setProperty("--reveal-delay", (Math.min(index, 6) * (delayStep || 0.08)) + "s");
    }
    if (io) io.observe(el);
    else el.classList.add("reveal-visible");
  }

  /* safety net: if anything never gets observed/visible (edge cases,
     slow network, odd layouts) force it visible after a few seconds so
     content can never be stuck hidden. */
  function scheduleSafetyNet() {
    setTimeout(function () {
      qsa(".reveal:not(.reveal-visible)").forEach(function (el) {
        el.classList.add("reveal-visible");
      });
    }, 3000);
  }

  /* ---------------------------------------------------------------- */
  /* 1. Section-level reveal: top-level rows                          */
  /* ---------------------------------------------------------------- */
  function initSectionReveal() {
    qsa("#content .module_row.themify_builder_row")
      .filter(isTopLevelRow)
      .forEach(function (row, i) { reveal(row, null, 0.06, i); });
  }

  /* ---------------------------------------------------------------- */
  /* 2. Headings fade up, underline grows (handled via CSS using the  */
  /*    .reveal-visible state on the heading itself)                  */
  /* ---------------------------------------------------------------- */
  function initHeadingReveal() {
    qsa("#content h2.fancy-heading, #content h1, #content h3").forEach(function (h, i) {
      reveal(h, null, 0.05, i % 6);
    });
  }

  /* ---------------------------------------------------------------- */
  /* 3. Paragraphs fade up with a small delay                          */
  /* ---------------------------------------------------------------- */
  function initParagraphReveal() {
    qsa("#content .module-text p").forEach(function (p, i) {
      reveal(p, null, 0.05, (i % 6) + 1);
    });
  }

  /* ---------------------------------------------------------------- */
  /* 4. Feature icon rows (Quality Products / Quick Availability /...) */
  /*    slide in from the left, stagger 120ms                          */
  /* ---------------------------------------------------------------- */
  function initFeatureIcons() {
    qsa("#content .module-icon-item").forEach(function (el, i) {
      reveal(el, "reveal-left", 0.12, i);
    });
  }

  /* ---------------------------------------------------------------- */
  /* 5. "Find Your Part" style form cards slide in from the right      */
  /* ---------------------------------------------------------------- */
  function initFormCardReveal() {
    qsa("form.wpforms-form").forEach(function (form) {
      var card = form.closest(".module_column") || form;
      reveal(card, "reveal-right", 0, 0);
    });
  }

  /* ---------------------------------------------------------------- */
  /* 6. Category / product grid cards fade up with stagger             */
  /* ---------------------------------------------------------------- */
  function initGridCards() {
    qsa("#content .module-image").forEach(function (el, i) {
      reveal(el, null, 0.05, i % 8);
    });
  }

  /* ---------------------------------------------------------------- */
  /* 7. Brand logo grid: fade+scale in, stagger; lift+scale on hover    */
  /*    (hover handled purely by CSS via .cs-brand-logo)                */
  /* ---------------------------------------------------------------- */
  function initBrandLogos() {
    qsa("#content .module-icon img, #content .module-image img").forEach(function (img) {
      img.classList.add("cs-brand-logo");
    });
  }

  /* ---------------------------------------------------------------- */
  /* 8. Hero/engine-parts style image: gentle continuous float          */
  /* ---------------------------------------------------------------- */
  function initFloatingHeroImage() {
    var firstRow = document.querySelector("#content .module_row.themify_builder_row");
    if (!firstRow) return;
    var img = firstRow.querySelector(".module-image img");
    if (img) img.classList.add("cs-floaty");
  }

  /* ---------------------------------------------------------------- */
  /* 9. Star ratings: fill in one by one when their card reveals        */
  /* ---------------------------------------------------------------- */
  function initStarRatings() {
    qsa(".tb_rating_wrap").forEach(function (wrap) {
      var stars = qsa("svg", wrap);
      stars.forEach(function (star, i) {
        star.classList.add("cs-star");
        star.style.setProperty("--star-delay", (i * 0.1) + "s");
      });
      if (io) {
        var starIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              stars.forEach(function (s) { s.classList.add("cs-visible"); });
              starIo.unobserve(entry.target);
            }
          });
        }, { threshold: 0.3 });
        starIo.observe(wrap);
      } else {
        stars.forEach(function (s) { s.classList.add("cs-visible"); });
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* 10. Arrow-nudge buttons: any link/button whose text contains an   */
  /*     arrow glyph or that wraps an svg caret                        */
  /* ---------------------------------------------------------------- */
  function initArrowButtons() {
    qsa("#content a, #content button").forEach(function (btn) {
      if (btn.querySelector("svg") && /shop now|view service|read more/i.test(btn.textContent)) {
        btn.classList.add("cs-arrow-btn");
        var svg = btn.querySelector("svg");
        if (svg) svg.classList.add("cs-arrow");
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* 11. Count-up numbers (inert unless [data-cs-count] markup exists) */
  /* ---------------------------------------------------------------- */
  function initCountUp() {
    qsa("[data-cs-count]").forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-cs-count"));
      if (isNaN(target)) return;
      var started = false;
      var run = function () {
        if (started) return;
        started = true;
        var start = 0;
        var duration = 900;
        var startTime = null;
        function step(ts) {
          if (!startTime) startTime = ts;
          var progress = Math.min((ts - startTime) / duration, 1);
          el.textContent = Math.floor(start + (target - start) * progress);
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = target;
        }
        requestAnimationFrame(step);
      };
      if (io) {
        var countIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { run(); countIo.unobserve(entry.target); }
          });
        }, { threshold: 0.5 });
        countIo.observe(el);
      } else {
        run();
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* 12. Header scroll shadow                                          */
  /* ---------------------------------------------------------------- */
  function initHeaderShadow() {
    var header = document.getElementById("tbp_header");
    if (!header) return;
    var onScroll = function () {
      if (window.scrollY > 10) header.classList.add("cs-scrolled");
      else header.classList.remove("cs-scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------------- */
  /* 13. "Limited time" badge pulse                                    */
  /* ---------------------------------------------------------------- */
  function initLimitedTimePulse() {
    qsa("span, em, strong").forEach(function (el) {
      if (el.children.length === 0 && el.textContent.trim() === "Limited time") {
        var target = el.closest(".module-icon-item") || el.closest("a") || el;
        target.classList.add("cs-pulse");
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* 14. Floating call / WhatsApp widget fade-in + pulse ring           */
  /* ---------------------------------------------------------------- */
  function initFloatingContact() {
    var widget = document.querySelector('[id^="chaty-widget"]');
    if (widget) widget.classList.add("cs-floating-contact");
  }

  /* ---------------------------------------------------------------- */
  /* 15. FAQ accordion: smooth open/close + rotating arrow              */
  /* ---------------------------------------------------------------- */
  function initAccordions() {
    qsa("a.tb_title_accordion[aria-controls]").forEach(function (toggle) {
      var id = toggle.getAttribute("aria-controls");
      if (!id) return;
      var candidates = qsa('[id="' + id + '"]').filter(function (el) { return el !== toggle; });
      var body = candidates[0];
      if (!body) return;

      body.classList.add("cs-accordion-body");
      body.style.setProperty("--cs-accordion-height", (body.scrollHeight + 40) + "px");

      var arrow = toggle.querySelector(".child-arrow, svg, .arrow");
      if (arrow) arrow.classList.add("cs-accordion-arrow");

      toggle.addEventListener("click", function (ev) {
        ev.preventDefault();
        var isOpen = body.classList.contains("cs-open");
        qsa(".cs-accordion-body.cs-open", toggle.closest(".module") || document)
          .forEach(function (openBody) {
            if (openBody !== body) {
              openBody.classList.remove("cs-open");
              var sib = qsa('a.tb_title_accordion[aria-controls]').find(function (t) {
                return t.getAttribute("aria-controls") === openBody.id;
              });
              if (sib) {
                sib.setAttribute("aria-expanded", "false");
                var sibArrow = sib.querySelector(".cs-accordion-arrow");
                if (sibArrow) sibArrow.classList.remove("cs-open");
              }
            }
          });
        body.classList.toggle("cs-open", !isOpen);
        toggle.setAttribute("aria-expanded", String(!isOpen));
        if (arrow) arrow.classList.toggle("cs-open", !isOpen);
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* 16. Back-to-top button (new, lightweight UI addition)              */
  /* ---------------------------------------------------------------- */
  function initBackToTop() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cs-back-to-top";
    btn.setAttribute("aria-label", "Back to top");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(btn);

    var onScroll = function () {
      if (window.scrollY > 400) btn.classList.add("cs-visible");
      else btn.classList.remove("cs-visible");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------------- */

  function init() {
    try { initSectionReveal(); } catch (e) {}
    try { initHeadingReveal(); } catch (e) {}
    try { initParagraphReveal(); } catch (e) {}
    try { initFeatureIcons(); } catch (e) {}
    try { initFormCardReveal(); } catch (e) {}
    try { initGridCards(); } catch (e) {}
    try { initBrandLogos(); } catch (e) {}
    try { initFloatingHeroImage(); } catch (e) {}
    try { initStarRatings(); } catch (e) {}
    try { initArrowButtons(); } catch (e) {}
    try { initCountUp(); } catch (e) {}
    try { initHeaderShadow(); } catch (e) {}
    try { initLimitedTimePulse(); } catch (e) {}
    try { initFloatingContact(); } catch (e) {}
    try { initAccordions(); } catch (e) {}
    try { initBackToTop(); } catch (e) {}
    scheduleSafetyNet();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
