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
  /* Auto Parts sidebar: a single canonical link list + icon sprite    */
  /* drive a left-side drawer reused by every page. The native header  */
  /* hamburger(s) are hijacked as the open trigger -- whichever one is  */
  /* visible at the current breakpoint (desktop/tablet row vs mobile   */
  /* row) already exists in the page markup, so no extra toggle button */
  /* is injected.                                                      */
  /* ---------------------------------------------------------------- */
  var NAV_LINKS = [
    { text: "Gearbox Parts", href: "gearbox-parts.html" },
    { text: "Body Parts", href: "body-parts.html" },
    { text: "Car Battery", href: "car-battery.html" },
    { text: "Suspension Parts", href: "suspension-parts.html" },
    { text: "Brakes", href: "brakes.html" },
    { text: "Steering Parts", href: "steering-parts.html" },
    { text: "Electric parts", href: "electric-parts.html" },
    { text: "Fuel System", href: "fuel-system.html" },
    { text: "Cars Oil", href: "cars-oil.html" },
    { text: "Rims", href: "rims.html" }
  ];

  var ICON_MAP = [
    { icon: "battery", kws: ["battery"] },
    { icon: "brake-disc", kws: ["brake", "brakes", "disc", "pad", "caliper"] },
    { icon: "spring", kws: ["suspension", "shock", "spring", "strut", "control arm"] },
    { icon: "steering-wheel", kws: ["steering", "rack", "tie rod"] },
    { icon: "car-body", kws: ["body", "bumper", "door", "bonnet", "mirror", "fender"] },
    { icon: "engine", kws: ["engine", "piston", "valve", "timing", "gasket"] },
    { icon: "oil-drop", kws: ["oil", "lubricant", "fluid"] },
    { icon: "filter", kws: ["filter"] },
    { icon: "bolt", kws: ["electric", "sensor", "alternator", "starter", "wiring", "ecu"] },
    { icon: "lightbulb", kws: ["light", "lamp", "headlight"] },
    { icon: "snowflake", kws: ["cooling", "radiator", "thermostat", "water pump", "ac", "air conditioning", "compressor"] },
    { icon: "exhaust", kws: ["exhaust", "muffler", "catalytic"] },
    { icon: "gear", kws: ["transmission", "gearbox", "clutch", "axle", "differential", "transfer case"] },
    { icon: "fuel-pump", kws: ["fuel", "pump", "injector", "throttle"] },
    { icon: "wheel", kws: ["wheel", "tyre", "tire", "hub", "bearing", "rim", "rims"] },
    { icon: "wiper", kws: ["wiper", "washer", "windshield"] },
    { icon: "seat", kws: ["interior", "seat", "dashboard"] },
    {
      icon: "tag",
      kws: [
        "brand", "brands", "bmw", "audi", "toyota", "mercedes", "benz", "ford", "nissan",
        "honda", "hyundai", "kia", "lexus", "chevrolet", "gmc", "cadillac", "bentley",
        "ferrari", "aston", "bugatti", "corvette", "alfa", "porsche", "volkswagen",
        "jaguar", "maserati", "lamborghini", "mclaren", "mini", "jeep", "dodge",
        "chrysler", "mazda", "mitsubishi", "suzuki", "peugeot", "renault", "skoda",
        "volvo", "land rover", "range rover", "brabus"
      ]
    }
  ];

  function iconForLink(text, href) {
    var hay = (text + " " + href.replace(/[-_.]/g, " ")).toLowerCase();
    for (var i = 0; i < ICON_MAP.length; i++) {
      var rule = ICON_MAP[i];
      for (var j = 0; j < rule.kws.length; j++) {
        var kw = rule.kws[j].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp("(^|[^a-z0-9])" + kw + "([^a-z0-9]|$)").test(hay)) return rule.icon;
      }
    }
    return "wrench";
  }

  var ICON_PATHS = {
    battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><rect x="19" y="10" width="3" height="4" rx="1"/><line x1="7" y1="9" x2="7" y2="15"/><line x1="11" y1="9" x2="11" y2="15"/><line x1="15" y1="9" x2="15" y2="15"/>',
    "brake-disc": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="6" r="1"/><circle cx="18" cy="12" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="6" cy="12" r="1"/>',
    spring: '<path d="M12 2v2.5M12 21.5V19M7.5 5.5c0 1.5 9 1.5 9 3s-9 1.5-9 3 9 1.5 9 3-9 1.5-9 3"/>',
    "steering-wheel": '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 5v4.3M6.1 15.3l3.8-2.2M17.9 15.3l-3.8-2.2"/>',
    "car-body": '<path d="M4 16l1.2-4.8A2 2 0 017.1 9.8h9.8a2 2 0 011.9 1.4L20 16"/><rect x="2.5" y="16" width="19" height="3.2" rx="1.2"/><circle cx="7" cy="19.2" r="1.6"/><circle cx="17" cy="19.2" r="1.6"/>',
    engine: '<rect x="3" y="8" width="14" height="9" rx="1.5"/><path d="M17 11h3v3h-3M6 8V5h5v3M11 5h3"/><line x1="7" y1="12" x2="7" y2="14"/><line x1="11" y1="12" x2="11" y2="14"/>',
    "oil-drop": '<path d="M12 3c3.5 4.2 6 7.6 6 10.5a6 6 0 11-12 0C6 10.6 8.5 7.2 12 3z"/>',
    filter: '<path d="M4 4h16l-6 8v6l-4 2v-8z"/>',
    bolt: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
    lightbulb: '<path d="M9 18h6M10 21h4M8 13a4 4 0 118 0c0 1.8-1 2.6-2 3.6-.5.5-1 1-1 1.4h-2c0-.4-.5-.9-1-1.4C9 15.6 8 14.8 8 13z"/><path d="M12 2v1.5M4.2 5l1.1 1.1M19.8 5l-1.1 1.1"/>',
    snowflake: '<path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17"/><path d="M12 5.5l-2 1.6M12 5.5l2 1.6M12 18.5l-2-1.6M12 18.5l2-1.6"/>',
    exhaust: '<path d="M2 14h9l3-3h5a2 2 0 012 2v2a2 2 0 01-2 2h-5l-3-3H2z"/><path d="M21 13v4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.2M12 18.8V21M21 12h-2.2M5.2 12H3M18.4 5.6l-1.5 1.5M7.1 16.9l-1.5 1.5M18.4 18.4l-1.5-1.5M7.1 7.1L5.6 5.6"/>',
    "fuel-pump": '<path d="M5 20V6a2 2 0 012-2h5a2 2 0 012 2v14"/><path d="M3 20h12"/><path d="M14 9h2l3 3v5a1.5 1.5 0 01-3 0v-1a1 1 0 00-1-1h-1"/><path d="M7 7h3"/>',
    wheel: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="6.5" r=".9"/><circle cx="17" cy="9.8" r=".9"/><circle cx="15.2" cy="15.8" r=".9"/><circle cx="8.8" cy="15.8" r=".9"/><circle cx="7" cy="9.8" r=".9"/>',
    wiper: '<circle cx="5" cy="19" r="1.8"/><path d="M5 19L17 5"/><path d="M13 9l4 4"/>',
    seat: '<path d="M7 20V9a2 2 0 012-2h3a2 2 0 012 2v6"/><path d="M7 15h7a2 2 0 012 2v3"/><path d="M5 20h14"/>',
    tag: '<path d="M11 3h6a2 2 0 012 2v6a2 2 0 01-.6 1.4l-8 8a2 2 0 01-2.8 0l-5-5a2 2 0 010-2.8l8-8A2 2 0 0111 3z"/><circle cx="15.5" cy="7.5" r="1.4"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2-2z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<path d="M5 4h3l1.5 4.5-2 1.5a12 12 0 006 6l1.5-2L19 15.5V19a1 1 0 01-1 1C10.5 20 4 13.5 4 6a1 1 0 011-1z"/>',
    envelope: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 6.5l9 6.5 9-6.5"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>'
  };

  function injectIconSprite() {
    if (qs("#cs-icon-sprite")) return;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "cs-icon-sprite";
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.overflow = "hidden";
    var html = "";
    Object.keys(ICON_PATHS).forEach(function (name) {
      html += '<symbol id="cs-icon-' + name + '" viewBox="0 0 24 24">' + ICON_PATHS[name] + "</symbol>";
    });
    svg.innerHTML = html;
    document.body.insertBefore(svg, document.body.firstChild);
  }

  function icoHTML(name, extraClass) {
    return '<svg class="cs-ico' + (extraClass ? " " + extraClass : "") + '" aria-hidden="true"><use href="#cs-icon-' + name + '"></use></svg>';
  }

  function initNavDrawer() {
    injectIconSprite();
    var burgers = qsa(".menu-module-burger");
    if (!burgers.length) return;

    var overlay = document.createElement("div");
    overlay.className = "cs-drawer-overlay";

    var drawer = document.createElement("div");
    drawer.className = "cs-drawer";
    drawer.id = "cs-nav-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Auto Parts categories");
    drawer.setAttribute("tabindex", "-1");

    drawer.innerHTML =
      '<div class="cs-drawer-head">' +
        '<span class="cs-drawer-brand">' + icoHTML("car-body") + "<span>Auto Parts</span></span>" +
        '<button type="button" class="cs-drawer-close" aria-label="Close menu">' + icoHTML("close") + "</button>" +
      "</div>" +
      '<div class="cs-drawer-search">' +
        icoHTML("search", "cs-search-ico") +
        '<input type="search" class="cs-drawer-search-input" placeholder="Search parts categories" aria-label="Search parts categories" autocomplete="off">' +
      "</div>" +
      '<div class="cs-drawer-scroll">' +
        '<ul class="cs-drawer-list"></ul>' +
        '<p class="cs-drawer-empty" hidden>No results found</p>' +
      "</div>" +
      '<div class="cs-drawer-foot">' +
        '<a href="tel:+971565504056" class="cs-drawer-foot-link">' + icoHTML("phone") + "<span>Call Us</span></a>" +
        '<a href="contact-us.html" class="cs-drawer-foot-link">' + icoHTML("envelope") + "<span>Contact Us</span></a>" +
      "</div>";

    var list = qs(".cs-drawer-list", drawer);
    var currentFile = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    NAV_LINKS.forEach(function (link, i) {
      var isCurrent = link.href.toLowerCase() === currentFile;
      var li = document.createElement("li");
      li.className = "cs-drawer-item";
      li.style.setProperty("--i", String(Math.min(i, 11)));
      li.dataset.text = link.text.toLowerCase();
      var iconName = iconForLink(link.text, link.href);
      li.innerHTML =
        '<a href="' + link.href + '" class="cs-drawer-link' + (isCurrent ? " is-current" : "") + '"' +
        (isCurrent ? ' aria-current="page"' : "") + ">" +
          '<span class="cs-ico-tile">' + icoHTML(iconName) + "</span>" +
          '<span class="cs-link-text">' + link.text + "</span>" +
          icoHTML("chevron", "cs-link-arrow") +
        "</a>";
      list.appendChild(li);
    });

    var items = qsa(".cs-drawer-item", list);
    var searchInput = qs(".cs-drawer-search-input", drawer);
    var emptyMsg = qs(".cs-drawer-empty", drawer);
    searchInput.addEventListener("input", function () {
      var q = searchInput.value.trim().toLowerCase();
      var visible = 0;
      items.forEach(function (li) {
        var match = !q || li.dataset.text.indexOf(q) !== -1;
        li.hidden = !match;
        if (match) visible++;
      });
      emptyMsg.hidden = visible !== 0;
    });

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    var closeBtn = qs(".cs-drawer-close", drawer);
    var scrollLockY = 0;
    var lastFocused = null;

    function lockScroll() {
      scrollLockY = window.scrollY;
      document.body.classList.add("cs-scroll-locked");
      document.body.style.top = "-" + scrollLockY + "px";
    }
    function unlockScroll() {
      document.body.classList.remove("cs-scroll-locked");
      document.body.style.top = "";
      window.scrollTo(0, scrollLockY);
    }
    function setBurgerState(open) {
      burgers.forEach(function (b) {
        b.setAttribute("aria-expanded", String(open));
        b.classList.toggle("cs-burger-open", open);
      });
    }
    function resetFilter() {
      searchInput.value = "";
      items.forEach(function (li) { li.hidden = false; });
      emptyMsg.hidden = true;
    }
    function isOpen() { return drawer.classList.contains("cs-open"); }
    function openDrawer(trigger) {
      if (isOpen()) return;
      lastFocused = trigger || document.activeElement;
      drawer.classList.add("cs-open");
      overlay.classList.add("cs-open");
      setBurgerState(true);
      lockScroll();
      drawer.focus();
    }
    function closeDrawer() {
      if (!isOpen()) return;
      drawer.classList.remove("cs-open");
      overlay.classList.remove("cs-open");
      setBurgerState(false);
      unlockScroll();
      resetFilter();
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    document.addEventListener("click", function (ev) {
      var burger = ev.target.closest(".menu-module-burger, .menu-module-burger-inner");
      if (burger) {
        ev.preventDefault();
        var btn = ev.target.closest(".menu-module-burger") || burger;
        if (isOpen()) closeDrawer(); else openDrawer(btn);
        return;
      }
      var label = ev.target.closest(".cs-auto-parts-label");
      if (label) {
        if (isOpen()) closeDrawer(); else openDrawer(label);
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== " " && ev.key !== "Spacebar") return;
      var target = ev.target.closest(".menu-module-burger, .cs-auto-parts-label");
      if (!target) return;
      ev.preventDefault();
      target.click();
    });
    qsa("#tbp_header p").forEach(function (p) {
      if (p.textContent.trim() !== "Auto Parts") return;
      p.classList.add("cs-auto-parts-label");
      p.setAttribute("role", "button");
      p.setAttribute("tabindex", "0");
    });

    closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);
    list.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) closeDrawer();
    });
    drawer.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { closeDrawer(); return; }
      if (ev.key !== "Tab") return;
      var focusables = qsa("a, button, input", drawer).filter(function (el) {
        return !el.hidden && el.offsetParent !== null;
      });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    });

    /* swipe-left-to-close, panel follows the finger */
    var touchStartX = null, touchCurrentX = null, dragging = false;
    drawer.addEventListener("touchstart", function (ev) {
      touchStartX = touchCurrentX = ev.touches[0].clientX;
      dragging = true;
      drawer.classList.add("cs-dragging");
    }, { passive: true });
    drawer.addEventListener("touchmove", function (ev) {
      if (!dragging) return;
      touchCurrentX = ev.touches[0].clientX;
      var dx = Math.min(0, touchCurrentX - touchStartX);
      drawer.style.transform = "translateX(" + dx + "px)";
    }, { passive: true });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      drawer.classList.remove("cs-dragging");
      drawer.style.transform = "";
      var dx = touchCurrentX !== null ? touchCurrentX - touchStartX : 0;
      touchStartX = touchCurrentX = null;
      if (dx < -60) closeDrawer();
    }
    drawer.addEventListener("touchend", endDrag);
    drawer.addEventListener("touchcancel", endDrag);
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
