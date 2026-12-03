(function () {
  var ASSETS = "Auto Parts Supplier in Dubai _ All Car Brands _ High-Quality_files";
  var FALLBACK = "brands.html";
  var indexPromise = fetch(ASSETS + "/search-index.json")
    .then(function (r) { return r.json(); })
    .catch(function () { return []; });

  function normalize(s) {
    return (s || "").toLowerCase().trim();
  }

  function findBestMatch(entries, query) {
    var q = normalize(query);
    if (!q) return null;
    var qWords = q.split(/\s+/).filter(Boolean);
    var best = null;
    var bestScore = 0;
    var bestLen = Infinity;
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var name = normalize(e.n);
      var title = normalize(e.t);
      var score = 0;
      if (name === q) score = 100;
      else if (name.indexOf(q) !== -1) score = 50;
      else if (title.indexOf(q) !== -1) score = 30;
      else {
        var hits = 0;
        for (var w = 0; w < qWords.length; w++) {
          if (name.indexOf(qWords[w]) !== -1 || title.indexOf(qWords[w]) !== -1) hits++;
        }
        if (hits === qWords.length && hits > 0) score = 10 + hits;
      }
      if (score > bestScore || (score === bestScore && score > 0 && name.length < bestLen)) {
        bestScore = score;
        bestLen = name.length;
        best = e;
      }
    }
    return best;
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
    runSearch(form);
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".is-search-submit");
    if (!btn) return;
    var form = btn.closest("form.is-search-form");
    if (!form) return;
    blockAndRun(ev, form);
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Enter") return;
    var input = ev.target.closest(".is-search-input");
    if (!input) return;
    var form = input.closest("form.is-search-form");
    if (!form) return;
    blockAndRun(ev, form);
  }, true);

  document.addEventListener("submit", function (ev) {
    var form = ev.target.closest ? ev.target.closest("form.is-search-form") : null;
    if (!form && ev.target.classList && ev.target.classList.contains("is-search-form")) form = ev.target;
    if (!form) return;
    blockAndRun(ev, form);
  }, true);

  function init() {
    document.querySelectorAll("form.is-search-form").forEach(function (form) {
      form.setAttribute("action", "#");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
