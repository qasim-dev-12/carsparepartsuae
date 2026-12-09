(function () {
  var ASSETS = "Auto Parts Supplier in Dubai _ All Car Brands _ High-Quality_files";
  var FALLBACK = "brands.html";
  var MAX_SUGGESTIONS = 6;
  var indexPromise = fetch(ASSETS + "/search-index.json")
    .then(function (r) { return r.json(); })
    .catch(function () { return []; });

  function normalize(s) {
    return (s || "").toLowerCase().trim();
  }

  function titleCase(s) {
    return (s || "").replace(/\w\S*/g, function (w) {
      return w.charAt(0).toUpperCase() + w.slice(1);
    });
  }

  function scoreEntry(e, q, qWords) {
    var name = normalize(e.n);
    var title = normalize(e.t);
    if (name === q) return 100;
    if (name.indexOf(q) !== -1) return 50;
    if (title.indexOf(q) !== -1) return 30;
    var hits = 0;
    for (var w = 0; w < qWords.length; w++) {
      if (name.indexOf(qWords[w]) !== -1 || title.indexOf(qWords[w]) !== -1) hits++;
    }
    if (hits === qWords.length && hits > 0) return 10 + hits;
    if (hits > 0) return hits;
    return 0;
  }

  function findMatches(entries, query, limit) {
    var q = normalize(query);
    if (!q) return [];
    var qWords = q.split(/\s+/).filter(Boolean);
    var scored = [];
    for (var i = 0; i < entries.length; i++) {
      var score = scoreEntry(entries[i], q, qWords);
      if (score > 0) scored.push({ entry: entries[i], score: score });
    }
    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return normalize(a.entry.n).length - normalize(b.entry.n).length;
    });
    return scored.slice(0, limit || MAX_SUGGESTIONS).map(function (s) { return s.entry; });
  }

  function findBestMatch(entries, query) {
    return findMatches(entries, query, 1)[0] || null;
  }

  var dropdowns = new WeakMap();

  function ensureStyle() {
    if (document.getElementById("local-search-style")) return;
    var style = document.createElement("style");
    style.id = "local-search-style";
    style.textContent =
      /* restore visually-hidden label/button text that the removed Ivory CSS used to provide */
      ".is-screen-reader-text{border:0!important;clip:rect(1px,1px,1px,1px)!important;" +
      "clip-path:inset(50%)!important;height:1px!important;margin:-1px!important;" +
      "overflow:hidden!important;padding:0!important;position:absolute!important;" +
      "width:1px!important;white-space:nowrap!important;}" +

      "form.is-search-form{border-radius:16px!important;border:1.5px solid #e3e7ed!important;" +
      "box-shadow:0 2px 10px rgba(17,24,39,.05)!important;transition:box-shadow .2s ease,border-color .2s ease!important;}" +
      "form.is-search-form:focus-within{border-color:#1e6fe0!important;" +
      "box-shadow:0 0 0 4px rgba(30,111,224,.12),0 2px 10px rgba(17,24,39,.05)!important;}" +
      "form.is-search-form input.is-search-input{font-size:15px!important;color:#1b2430!important;}" +
      "form.is-search-form input.is-search-input::placeholder{color:#97a1b0!important;}" +
      "form.is-search-form button.is-search-submit{border-radius:11px!important;" +
      "transition:transform .15s ease,background-color .15s ease!important;}" +
      "form.is-search-form button.is-search-submit:hover{background-color:#1a5fc4!important;}" +
      "form.is-search-form button.is-search-submit:active{transform:scale(.93)!important;}" +
      "@media (max-width:480px){" +
      "form.is-search-form{min-height:46px!important;padding:3px!important;}" +
      "form.is-search-form input.is-search-input{font-size:14px!important;}" +
      "form.is-search-form button.is-search-submit{flex:0 0 38px!important;width:38px!important;" +
      "min-width:38px!important;height:38px!important;min-height:38px!important;}}" +

      ".local-search-dropdown{position:fixed;margin-top:6px;" +
      "background:#ffffff;border:1px solid #e3e7ed;border-radius:13px;" +
      "box-shadow:0 10px 30px rgba(0,0,0,.12);z-index:99999;" +
      "max-height:320px;overflow-y:auto;font-family:inherit;}" +
      ".local-search-dropdown a{display:block;padding:10px 16px;color:#1b2430;" +
      "text-decoration:none;font-size:14px;border-bottom:1px solid #f0f2f5;}" +
      ".local-search-dropdown a:last-child{border-bottom:none;}" +
      ".local-search-dropdown a:hover,.local-search-dropdown a.is-active{background:#eef4fe;color:#1e6fe0;}" +
      ".local-search-dropdown .local-search-empty{padding:10px 16px;font-size:14px;color:#8a93a3;}";
    document.head.appendChild(style);
  }

  function closeDropdown(dd) {
    if (dd) dd.remove();
  }

  function closeAllDropdowns(except) {
    document.querySelectorAll(".local-search-dropdown").forEach(function (dd) {
      if (dd !== except) dd.remove();
    });
  }

  function positionDropdown(form, dd) {
    var r = form.getBoundingClientRect();
    dd.style.left = r.left + "px";
    dd.style.width = r.width + "px";
    dd.style.top = r.bottom + "px";
  }

  function getDropdown(form) {
    var dd = dropdowns.get(form);
    if (!dd || !dd.isConnected) {
      ensureStyle();
      dd = document.createElement("div");
      dd.className = "local-search-dropdown";
      dd.setAttribute("role", "listbox");
      document.body.appendChild(dd);
      dropdowns.set(form, dd);
    }
    positionDropdown(form, dd);
    return dd;
  }

  function renderSuggestions(form, matches, query) {
    var dd = getDropdown(form);
    dd.innerHTML = "";
    if (!query) { closeDropdown(dd); return; }
    if (!matches.length) {
      var empty = document.createElement("div");
      empty.className = "local-search-empty";
      empty.textContent = 'No matches for "' + query + '"';
      dd.appendChild(empty);
      return;
    }
    matches.forEach(function (m, i) {
      var a = document.createElement("a");
      a.href = m.s;
      a.textContent = titleCase(m.n);
      a.setAttribute("role", "option");
      if (i === 0) a.classList.add("is-active");
      dd.appendChild(a);
    });
  }

  function runSearch(form) {
    var input = form.querySelector('input[name="s"], input.is-search-input');
    var query = input ? input.value : "";
    indexPromise.then(function (entries) {
      var match = findBestMatch(entries, query);
      window.location.href = match ? match.s : FALLBACK;
    });
  }

  function blockAndRun(ev, form) {
    ev.preventDefault();
    ev.stopImmediatePropagation();
    ev.stopPropagation();
    var dd = dropdowns.get(form);
    var active = dd ? dd.querySelector("a.is-active") : null;
    if (active) {
      window.location.href = active.getAttribute("href");
      return;
    }
    runSearch(form);
  }

  document.addEventListener("click", function (ev) {
    var link = ev.target.closest(".local-search-dropdown a");
    if (link) return;
    var btn = ev.target.closest(".is-search-submit");
    if (btn) {
      var form = btn.closest("form.is-search-form");
      if (form) { blockAndRun(ev, form); return; }
    }
    if (!ev.target.closest("form.is-search-form")) closeAllDropdowns();
  }, true);

  document.addEventListener("keydown", function (ev) {
    var input = ev.target.closest(".is-search-input");
    if (!input) return;
    var form = input.closest("form.is-search-form");
    if (!form) return;
    var dd = dropdowns.get(form);

    if (ev.key === "Escape") {
      closeDropdown(dd);
      return;
    }
    if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && dd) {
      ev.preventDefault();
      var items = Array.prototype.slice.call(dd.querySelectorAll("a"));
      if (!items.length) return;
      var idx = items.findIndex(function (a) { return a.classList.contains("is-active"); });
      items.forEach(function (a) { a.classList.remove("is-active"); });
      if (ev.key === "ArrowDown") idx = (idx + 1) % items.length;
      else idx = (idx - 1 + items.length) % items.length;
      items[idx].classList.add("is-active");
      return;
    }
    if (ev.key === "Enter") {
      blockAndRun(ev, form);
    }
  }, true);

  document.addEventListener("input", function (ev) {
    var input = ev.target.closest(".is-search-input");
    if (!input) return;
    var form = input.closest("form.is-search-form");
    if (!form) return;
    var query = input.value;
    indexPromise.then(function (entries) {
      if (input.value !== query) return;
      renderSuggestions(form, findMatches(entries, query), normalize(query));
    });
  }, true);

  document.addEventListener("focusin", function (ev) {
    var input = ev.target.closest(".is-search-input");
    if (!input) return;
    var form = input.closest("form.is-search-form");
    if (!form) return;
    closeAllDropdowns(dropdowns.get(form));
    if (input.value) {
      indexPromise.then(function (entries) {
        renderSuggestions(form, findMatches(entries, input.value), normalize(input.value));
      });
    }
  }, true);

  window.addEventListener("scroll", function () { closeAllDropdowns(); }, true);
  window.addEventListener("resize", function () { closeAllDropdowns(); });

  document.addEventListener("submit", function (ev) {
    var form = ev.target.closest ? ev.target.closest("form.is-search-form") : null;
    if (!form && ev.target.classList && ev.target.classList.contains("is-search-form")) form = ev.target;
    if (!form) return;
    blockAndRun(ev, form);
  }, true);

  var CONTACT_PHONE = "+971565504056";
  var CONTACT_WHATSAPP = "971565504056";

  function ensureContactBar() {
    if (document.getElementById("cs-contact-bar")) return;

    var style = document.createElement("style");
    style.id = "cs-contact-bar-style";
    style.textContent =
      "#cs-contact-bar{position:fixed;left:0;right:0;bottom:0;z-index:9998;" +
      "display:flex;box-shadow:0 -4px 16px rgba(0,0,0,.12);font-family:inherit;" +
      "transform:translateY(100%);animation:cs-bar-in .5s .2s cubic-bezier(.22,.68,0,1.01) forwards;}" +
      "@keyframes cs-bar-in{to{transform:translateY(0);}}" +
      "#cs-contact-bar a{flex:1 1 50%;display:flex;align-items:center;justify-content:center;" +
      "gap:8px;padding:14px 10px;color:#fff;font-weight:600;font-size:15px;" +
      "text-decoration:none;transition:filter .2s ease;}" +
      "#cs-contact-bar a:active{filter:brightness(.9);}" +
      "#cs-contact-bar a svg{width:20px;height:20px;flex:0 0 auto;}" +
      "#cs-contact-bar .cs-whatsapp{background:#25D366;}" +
      "#cs-contact-bar .cs-call{background:#1e6fe0;}" +
      "#cs-contact-bar .cs-whatsapp:hover{background:#1fb855;}" +
      "#cs-contact-bar .cs-call:hover{background:#1a5fc4;}" +
      "#cs-contact-bar .cs-whatsapp svg{animation:cs-wa-pulse 2.4s ease-in-out .8s infinite;}" +
      "@keyframes cs-wa-pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.18);}}" +
      "body.cs-has-contact-bar{padding-bottom:56px;}" +
      "@media (min-width:900px){#cs-contact-bar{display:none;}" +
      "body.cs-has-contact-bar{padding-bottom:0;}}" +
      "@media (prefers-reduced-motion:reduce){#cs-contact-bar{animation:none;transform:none;}" +
      "#cs-contact-bar .cs-whatsapp svg{animation:none;}}";
    document.head.appendChild(style);

    var bar = document.createElement("div");
    bar.id = "cs-contact-bar";
    bar.innerHTML =
      '<a class="cs-whatsapp" href="https://wa.me/' + CONTACT_WHATSAPP + '" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.73-.85-2-.95-.27-.1-.47-.15-.67.15-.2.3-.77.95-.94 1.15-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.47s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.73-.71 1.98-1.39.24-.68.24-1.26.17-1.39-.07-.12-.27-.2-.57-.35z"/><path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.93-1.44A10 10 0 1012 2zm0 18.2a8.18 8.18 0 01-4.17-1.14l-.3-.18-3.1.9.91-3.02-.2-.31A8.2 8.2 0 1120.2 12 8.2 8.2 0 0112 20.2z"/></svg>' +
      '<span>WhatsApp</span></a>' +
      '<a class="cs-call" href="tel:' + CONTACT_PHONE + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' +
      '<span>Call Now</span></a>';
    document.body.appendChild(bar);
    document.body.classList.add("cs-has-contact-bar");
  }

  function init() {
    ensureStyle();
    ensureContactBar();
    document.querySelectorAll("form.is-search-form").forEach(function (form) {
      form.setAttribute("action", "#");
      form.setAttribute("autocomplete", "off");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
