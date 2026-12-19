// the light and dark switch, shared by every page
(function () {
  var root = document.documentElement, btn = document.querySelector(".theme");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    var apply = function () {
      root.dataset.theme = next;
      // tell the browser plainly what colour the page now is, so its own bars follow the switch without a reload
      var col = next === "dark" ? "#0d1017" : "#fbfaf5";
      var bars = function () {
        var old = document.querySelector('meta[name="theme-color"]'), fresh = document.createElement("meta");
        fresh.name = "theme-color"; fresh.content = col;
        if (old) old.replaceWith(fresh); else document.head.appendChild(fresh);
        var k = document.querySelector('meta[name="color-scheme"]'); if (k) k.content = next;
        root.style.backgroundColor = col; document.body.style.backgroundColor = col;
      };
      bars(); again = bars;
    };
    var again = null;
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var vt = document.startViewTransition(apply);
      (vt.finished || Promise.resolve()).then(function () { if (again) again(); }, function () { if (again) again(); });
    } else apply();
    setTimeout(function () { if (again) again(); }, 900);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
})();

// posts only: an index of the sections at the side, with a line above it that fills as you read.
// where there is no room at the side, the line runs across the top of the window instead.
(function () {
  if (location.pathname.indexOf("/blog/") < 0) return;
  var heads = [].slice.call(document.querySelectorAll("main h2"));
  var bar = document.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var toc = document.createElement("nav"); toc.className = "toc"; toc.setAttribute("aria-label", "In this post");
  var meter = document.createElement("div"); meter.className = "meter"; meter.setAttribute("aria-hidden", "true");
  var fill = document.createElement("i"); meter.appendChild(fill); toc.appendChild(meter);
  var links = heads.map(function (h, i) {
    if (!h.id) h.id = "s" + (i + 1);
    var a = document.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; toc.appendChild(a); return a;
  });
  if (heads.length) document.body.appendChild(toc);
  var queued = false;
  function set() {
    queued = false;
    var d = document.documentElement, room = d.scrollHeight - innerHeight, u = room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 0;
    bar.style.transform = fill.style.transform = "scaleX(" + u + ")";
    var now = -1;
    heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < innerHeight * 0.3) now = i; });
    if (u > 0.995) now = heads.length - 1;
    links.forEach(function (a, i) { a.classList.toggle("on", i === now); });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(set); } }
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); set();
})();
