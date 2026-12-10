/* ==========================================================================
   CarSpareParts UAE -- Garage Graphite interactive layer.
   Vanilla JS, no deps. Each init() is wrapped in try/catch so one failure
   never blocks the rest of the page. Respects prefers-reduced-motion and a
   user "pause animations" choice stored in localStorage.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  var reduceMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  function motionPaused() {
    return reduceMotionMQ.matches || localStorage.getItem("csMotionPaused") === "1";
  }

  /* ---------------------------------------------------------------- */
  /* Header scroll-collapse + scroll-progress bar                     */
  /* ---------------------------------------------------------------- */
  function initHeaderAndProgress() {
    var header = qs("#tbp_header");
    var fill = qs(".cs-scrollbar-fill");
    var onScroll = function () {
      if (header) {
        if (window.scrollY > 10) header.classList.add("cs-scrolled");
        else header.classList.remove("cs-scrolled");
      }
      if (fill) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - doc.clientHeight;
        var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        fill.style.width = pct + "%";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------------- */
  /* Hamburger drawer: clones the EXISTING nav links (no text/href     */
  /* changes) into an accessible full-height drawer for <1024px.       */
  /* ---------------------------------------------------------------- */
  function initNavDrawer() {
    var sourceList = qs("#menu-burger-menu");
    var headerRow = qs("#tbp_header .tb_x1yv870 .row_inner");
    if (!sourceList || !headerRow) return;

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "cs-drawer-toggle";
    toggle.setAttribute("aria-label", "Open menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "cs-nav-drawer");
    toggle.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    headerRow.appendChild(toggle);

    var overlay = document.createElement("div");
    overlay.className = "cs-drawer-overlay";

    var drawer = document.createElement("div");
    drawer.className = "cs-drawer";
    drawer.id = "cs-nav-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Site navigation");

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "cs-drawer-close";
    closeBtn.setAttribute("aria-label", "Close menu");
    closeBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    drawer.appendChild(closeBtn);

    var list = document.createElement("ul");
    list.className = "cs-drawer-list";
    qsa(":scope > li", sourceList).forEach(function (li) {
      var link = li.querySelector(":scope > a");
      if (!link) return;
      var topLink = link.cloneNode(true);
      var arrow = topLink.querySelector(".child-arrow");
      if (arrow) arrow.remove();
      var item = document.createElement("li");
      item.appendChild(topLink);
      list.appendChild(item);
    });
    drawer.appendChild(list);

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    var lastFocused = null;
    function openDrawer() {
      lastFocused = document.activeElement;
      drawer.classList.add("cs-open");
      overlay.classList.add("cs-open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }
    function closeDrawer() {
      drawer.classList.remove("cs-open");
      overlay.classList.remove("cs-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (lastFocused) lastFocused.focus();
    }
    toggle.addEventListener("click", openDrawer);
    /* the theme's own hamburger icons (shown/hidden per breakpoint by its
       CSS) never worked in this static export -- hijack them to open our
       working drawer instead, whichever one is actually visible */
    document.addEventListener("click", function (ev) {
      var burger = ev.target.closest(".menu-module-burger, .menu-module-burger-inner");
      if (!burger) return;
      ev.preventDefault();
      openDrawer();
    });
    closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);
    drawer.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { closeDrawer(); return; }
      if (ev.key !== "Tab") return;
      var focusables = qsa("a, button", drawer);
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    });
    list.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) closeDrawer();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Floating contact stack + back-to-top with scroll progress ring   */
  /* ---------------------------------------------------------------- */
  function initBackToTop() {
    var stack = qs(".cs-contact-stack");
    if (!stack) return;

    var RADIUS = 24, CIRC = 2 * Math.PI * RADIUS;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cs-back-to-top";
    btn.setAttribute("aria-label", "Back to top");
    btn.innerHTML =
      '<svg viewBox="0 0 56 56" aria-hidden="true">' +
      '<circle class="cs-ring-track" cx="28" cy="28" r="' + RADIUS + '" fill="none" stroke-width="3"></circle>' +
      '<circle class="cs-ring-fill" cx="28" cy="28" r="' + RADIUS + '" fill="none" stroke-width="3" ' +
      'stroke-dasharray="' + CIRC + '" stroke-dashoffset="' + CIRC + '"></circle>' +
      '</svg>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: motionPaused() ? "auto" : "smooth" });
    });
    stack.appendChild(btn);
    var ring = qs(".cs-ring-fill", btn);

    var onScroll = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? window.scrollY / max : 0;
      if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - pct));
      if (window.scrollY > 400) btn.classList.add("cs-visible");
      else btn.classList.remove("cs-visible");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------------- */
  /* Reduced motion / "pause animations" toggle (persisted)            */
  /* ---------------------------------------------------------------- */
  function initMotionToggle() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cs-motion-toggle";
    var paused = localStorage.getItem("csMotionPaused") === "1";
    btn.setAttribute("aria-pressed", String(paused));
    btn.setAttribute("aria-label", paused ? "Resume animations" : "Pause animations");
    function iconFor(p) {
      return p
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 3l14 9-14 9V3z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 4v16M17 4v16"/></svg>';
    }
    btn.innerHTML = iconFor(paused);
    function applyState(p) {
      document.documentElement.classList.toggle("cs-motion-paused", p);
      btn.setAttribute("aria-pressed", String(p));
      btn.setAttribute("aria-label", p ? "Resume animations" : "Pause animations");
      btn.innerHTML = iconFor(p);
    }
    applyState(paused);
    btn.addEventListener("click", function () {
      paused = !paused;
      localStorage.setItem("csMotionPaused", paused ? "1" : "0");
      applyState(paused);
    });
    document.body.appendChild(btn);
  }

  /* ---------------------------------------------------------------- */
  /* Batteries: mobile scroll-snap carousel dots (desktop stays grid)  */
  /* ---------------------------------------------------------------- */
  function initScrollDots(track, slideSel, dotsClass, label) {
    if (!track) return;
    var slides = qsa(slideSel, track);
    if (slides.length < 2) return;

    var dots = document.createElement("div");
    dots.className = dotsClass;
    dots.setAttribute("role", "tablist");
    dots.setAttribute("aria-label", label);
    slides.forEach(function (slide, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Show slide " + (i + 1) + " of " + slides.length);
      dot.setAttribute("aria-current", i === 0 ? "true" : "false");
      dot.addEventListener("click", function () {
        slide.scrollIntoView({ behavior: motionPaused() ? "auto" : "smooth", inline: "center", block: "nearest" });
      });
      dots.appendChild(dot);
    });
    track.insertAdjacentElement("afterend", dots);

    var io = ("IntersectionObserver" in window)
      ? new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            var idx = slides.indexOf(entry.target);
            if (idx === -1) return;
            if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
              qsa("button", dots).forEach(function (d, i) {
                d.setAttribute("aria-current", String(i === idx));
              });
            }
          });
        }, { root: track, threshold: [0.6] })
      : null;
    if (io) slides.forEach(function (s) { io.observe(s); });
  }

  function initBatteryCarousel() {
    initScrollDots(qs(".csx-battery-grid"), ".post", "csx-battery-dots", "Battery brand slides");
  }

  function initHiwCarousel() {
    var mobileMQ = window.matchMedia("(max-width: 900px)");

    qsa(".hiw-steps").forEach(function (steps) {
      initScrollDots(steps, ".hiw-step", "hiw-dots", "How it works steps");
      var slides = qsa(".hiw-step", steps);
      if (slides.length < 2) return;

      var userInteracted = false;
      var programmatic = false;
      var visible = false;
      var timer = null;

      function markInteracted() {
        if (userInteracted || programmatic) return;
        userInteracted = true;
        steps.classList.add("hiw-swiped");
        stopAuto();
      }
      steps.addEventListener("scroll", markInteracted, { passive: true });
      steps.addEventListener("touchstart", markInteracted, { passive: true });
      steps.addEventListener("wheel", markInteracted, { passive: true });

      function currentIndex() {
        var trackRect = steps.getBoundingClientRect();
        var center = trackRect.left + trackRect.width / 2;
        var best = Infinity, idx = 0;
        slides.forEach(function (s, i) {
          var r = s.getBoundingClientRect();
          var d = Math.abs((r.left + r.width / 2) - center);
          if (d < best) { best = d; idx = i; }
        });
        return idx;
      }

      function advance() {
        if (!mobileMQ.matches || motionPaused() || userInteracted || !visible) return;
        var next = slides[(currentIndex() + 1) % slides.length];
        programmatic = true;
        next.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        setTimeout(function () { programmatic = false; }, 650);
      }

      function startAuto() {
        stopAuto();
        if (!mobileMQ.matches || motionPaused() || userInteracted) return;
        timer = setInterval(advance, 3500);
      }
      function stopAuto() {
        if (timer) { clearInterval(timer); timer = null; }
      }

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            visible = entry.isIntersecting;
            if (visible) startAuto(); else stopAuto();
          });
        }, { threshold: 0.4 }).observe(steps);
      } else {
        visible = true;
        startAuto();
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stopAuto();
        else if (visible) startAuto();
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Our Work: accessible lightbox with keyboard + swipe + focus trap  */
  /* ---------------------------------------------------------------- */
  function initLightbox() {
    var grid = qs(".csx-work-grid");
    if (!grid) return;
    var images = qsa(".module-image img", grid);
    if (!images.length) return;

    var tiles = images.map(function (img, i) {
      var wrap = img.closest(".module-image");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "csx-work-tile";
      btn.setAttribute("aria-label", "Open photo: " + (img.getAttribute("alt") || "gallery image"));
      wrap.parentNode.insertBefore(btn, wrap);
      btn.appendChild(wrap);
      return { btn: btn, img: img, index: i };
    });

    var lb = document.createElement("div");
    lb.className = "csx-lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML =
      '<button type="button" class="csx-lightbox-btn csx-lightbox-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button type="button" class="csx-lightbox-btn csx-lightbox-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>' +
      '<button type="button" class="csx-lightbox-btn csx-lightbox-next" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></button>' +
      '<figure class="csx-lightbox-figure"><img alt=""></figure>';
    document.body.appendChild(lb);

    var lbImg = qs("img", lb);
    var current = 0;
    var lastFocused = null;

    function show(i) {
      current = (i + tiles.length) % tiles.length;
      lbImg.src = tiles[current].img.currentSrc || tiles[current].img.src;
      lbImg.alt = tiles[current].img.getAttribute("alt") || "";
    }
    function open(i) {
      lastFocused = document.activeElement;
      show(i);
      lb.classList.add("cs-open");
      document.body.style.overflow = "hidden";
      qs(".csx-lightbox-close", lb).focus();
    }
    function close() {
      lb.classList.remove("cs-open");
      document.body.style.overflow = "";
      if (lastFocused) lastFocused.focus();
    }

    tiles.forEach(function (t) {
      t.btn.addEventListener("click", function () { open(t.index); });
    });
    qs(".csx-lightbox-close", lb).addEventListener("click", close);
    qs(".csx-lightbox-prev", lb).addEventListener("click", function () { show(current - 1); });
    qs(".csx-lightbox-next", lb).addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (ev) { if (ev.target === lb) close(); });
    lb.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { close(); return; }
      if (ev.key === "ArrowLeft") { show(current - 1); return; }
      if (ev.key === "ArrowRight") { show(current + 1); return; }
      if (ev.key === "Tab") {
        var focusables = qsa("button", lb);
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });

    /* touch swipe */
    var touchX = null;
    lb.addEventListener("touchstart", function (ev) { touchX = ev.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (ev) {
      if (touchX === null) return;
      var dx = ev.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });

    /* mobile "show more" (first 9 tiles visible, rest behind a toggle) */
    if (window.matchMedia("(max-width: 767px)").matches && tiles.length > 9) {
      tiles.slice(9).forEach(function (t) {
        t.btn.parentElement.classList.add("csx-overflow");
      });
      var more = document.createElement("button");
      more.type = "button";
      more.className = "csx-work-more";
      more.setAttribute("aria-label", "Show more photos");
      more.setAttribute("aria-expanded", "false");
      more.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
      more.addEventListener("click", function () {
        var expanded = grid.classList.toggle("csx-expanded");
        more.setAttribute("aria-expanded", String(expanded));
        more.setAttribute("aria-label", expanded ? "Show fewer photos" : "Show more photos");
      });
      grid.insertAdjacentElement("afterend", more);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Battery card charge-bar: randomised-but-stable fill per card       */
  /* ---------------------------------------------------------------- */
  function initChargeBars() {
    var cards = qsa(".csx-battery-grid .testimonial-item");
    if (!cards.length) return;
    cards.forEach(function (card, i) {
      var bar = document.createElement("div");
      bar.className = "charge-bar";
      bar.innerHTML = '<span></span>';
      var pct = [92, 88, 95, 84, 90, 87][i % 6];
      bar.querySelector("span").style.setProperty("--charge", pct + "%");
      var entryContent = qs(".testimonial-entry-content", card);
      if (entryContent) entryContent.insertBefore(bar, entryContent.firstChild);
    });
    var io = ("IntersectionObserver" in window)
      ? new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("cs-charged");
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.4 })
      : null;
    cards.forEach(function (card) {
      if (io) io.observe(card);
      else card.classList.add("cs-charged");
    });
  }

  /* Generic responsive-grid enforcer. The legacy theme's tb_col_count_N
     class forces grid-template-columns back to N tracks regardless of our
     own grid-template-columns override (confirmed via computed-style
     inspection -- a page-builder quirk, not a normal specificity fight).
     Bypassing CSS grid entirely with JS-driven flex-basis is the reliable
     fix: it recalculates on resize and isn't subject to that override. */
  function initResponsiveGrids() {
    var configs = [
      { selector: ".tb_csx_shop5, .tb_csx_shop6", breakpoints: [[0, 2], [480, 4]], gap: 14 },
      { selector: ".csx-store-grid", breakpoints: [[0, 1], [480, 2], [768, 3], [1100, 4]], gap: 20 },
      { selector: ".csx-work-grid", breakpoints: [[0, 2], [640, 3], [1024, 6]], gap: 14 },
    ];

    function colsFor(breakpoints) {
      var w = window.innerWidth;
      var cols = breakpoints[0][1];
      for (var i = 0; i < breakpoints.length; i++) {
        if (w >= breakpoints[i][0]) cols = breakpoints[i][1];
      }
      return cols;
    }

    function apply() {
      configs.forEach(function (cfg) {
        var cols = colsFor(cfg.breakpoints);
        qsa(cfg.selector).forEach(function (row) {
          row.style.setProperty("display", "flex", "important");
          row.style.setProperty("flex-wrap", "wrap", "important");
          row.style.setProperty("gap", cfg.gap + "px", "important");
          var basis = "calc(" + (100 / cols) + "% - " + (cfg.gap * (cols - 1) / cols) + "px)";
          qsa(":scope > .module_column", row).forEach(function (col) {
            col.style.setProperty("width", basis, "important");
            col.style.setProperty("flex", "0 0 " + basis, "important");
            col.style.setProperty("margin", "0", "important");
          });
        });
      });
    }

    apply();
    var raf = null;
    window.addEventListener("resize", function () {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(apply);
    }, { passive: true });
  }

  function init() {
    try { initHeaderAndProgress(); } catch (e) {}
    try { initResponsiveGrids(); } catch (e) {}
    try { initNavDrawer(); } catch (e) {}
    try { initBackToTop(); } catch (e) {}
    try { initMotionToggle(); } catch (e) {}
    try { initChargeBars(); } catch (e) {}
    try { initBatteryCarousel(); } catch (e) {}
    try { initHiwCarousel(); } catch (e) {}
    try { initLightbox(); } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
