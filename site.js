// the light and dark switch, shared by every page
(function () {
  var root = document.documentElement, btn = document.querySelector(".theme");
  if (!btn) return;
  btn.addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    var apply = function () {
      root.dataset.theme = next;
      var c = document.querySelector('meta[name="theme-color"]'), k = document.querySelector('meta[name="color-scheme"]');
      if (c) c.content = next === "dark" ? "#0d1017" : "#fbfaf5";
      if (k) k.content = next;
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
    else apply();
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
})();

(function () {
  // the glow at the top follows the hour where Mayank is: pale at dawn, blue by day, warm at dusk, deep at night
  var ZONE = "Asia/Kolkata";
  var keys = [[0, 3], [5, 3], [6.5, 0], [9, 1], [16, 1], [18.2, 2], [19.6, 3], [24, 3]]; // hour, which colour
  var light = ["#dcdcf4", "#c4dcf8", "#f4dcc8", "#cdd9f3"], dark = ["#3a3550", "#26405f", "#50373a", "#1c2742"]; // dawn, day, dusk, night
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, u) { a = rgb(a); b = rgb(b); return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * u); }).join(",") + ")"; }
  function set() {
    var hour;
    try { var p = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()); hour = +p[0].value + +p[2].value / 60; } catch (e) { return; }
    for (var i = 1; i < keys.length; i++) if (hour <= keys[i][0]) break;
    var a = keys[i - 1], b = keys[Math.min(i, keys.length - 1)], u = (hour - a[0]) / ((b[0] - a[0]) || 1);
    u = u * u * (3 - 2 * u);
    var st = document.documentElement.style;
    st.setProperty("--tint-light", mix(light[a[1]], light[b[1]], u));
    st.setProperty("--tint-dark", mix(dark[a[1]], dark[b[1]], u));
  }
  set(); setInterval(set, 5 * 60 * 1000);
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
