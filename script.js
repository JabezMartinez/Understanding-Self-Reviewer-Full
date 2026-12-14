(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---- table of contents ---- */
  var toc = $("#toc"), links = [];
  function add(cls, text, target) {
    var a = document.createElement("a");
    a.className = cls; a.textContent = text; a.href = "#" + target.id;
    toc.appendChild(a); links.push({ a: a, el: target, cls: cls }); return a;
  }
  $$(".chapter-head, .lesson").forEach(function (el) {
    if (el.classList.contains("chapter-head")) {
      add("t-ch", $(".kicker", el).textContent + ": " + $("h1", el).textContent, el);
    } else {
      add("t-ls", $(".kicker", el).textContent + ". " + $("h2", el).textContent, el);
      $$(".sec > h3", el).forEach(function (h, i) {
        h.id = h.id || el.id + "-s" + i;
        add("t-sec", h.textContent, h);
      });
    }
  });
  toc.addEventListener("click", function () { $("#sidebar").classList.remove("open"); });

  /* ---- scroll spy, progress bar, back-to-top ---- */
  var bar = $("#progress"), top = $("#to-top");
  function onScroll() {
    var h = root.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + "%";
    top.style.display = scrollY > 600 ? "block" : "none";
    var cur = null;
    links.forEach(function (l) { if (l.el.getBoundingClientRect().top < innerHeight * 0.35) cur = l; });
    links.forEach(function (l) { l.a.classList.remove("active", "open", "show"); });
    if (cur) {
      var lessonLink = cur.cls === "t-sec" ? links.filter(function (l) { return l.cls === "t-ls" && l.el.contains(cur.el); })[0] : cur;
      if (lessonLink) {
        lessonLink.a.classList.add("open");
        links.forEach(function (l) { if (l.cls === "t-sec" && lessonLink.el.contains(l.el)) l.a.classList.add("show"); });
      }
      cur.a.classList.add("active");
      var box = toc.getBoundingClientRect(), r = cur.a.getBoundingClientRect();
      if (r.top < box.top || r.bottom > box.bottom) toc.scrollTop += r.top - box.top - box.height / 3;
    }
  }
  var tick = false;
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; onScroll(); }); } });
  top.addEventListener("click", function () { scrollTo({ top: 0 }); });
  onScroll();

  /* ---- buttons: menu, theme, font size, page markers ---- */
  $("#menu-btn").addEventListener("click", function () { $("#sidebar").classList.toggle("open"); });
  var themes = ["auto", "light", "dark"], ti = themes.indexOf(store.get("uts-theme") || "auto");
  function applyTheme() {
    var t = themes[ti < 0 ? 0 : ti];
    if (t === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t);
    $("#theme").textContent = "Theme: " + t;
  }
  $("#theme").addEventListener("click", function () { ti = (ti + 1) % 3; store.set("uts-theme", themes[ti]); applyTheme(); });
  applyTheme();
  var fs = parseInt(store.get("uts-fs"), 10) || 18;
  function applyFs() { root.style.setProperty("--fs", fs + "px"); store.set("uts-fs", fs); }
  $("#bigger").addEventListener("click", function () { fs = Math.min(26, fs + 1); applyFs(); });
  $("#smaller").addEventListener("click", function () { fs = Math.max(13, fs - 1); applyFs(); });
  applyFs();
  $("#pages").addEventListener("click", function () {
    var on = document.body.classList.toggle("show-pages"); this.classList.toggle("on", on);
  });

  /* ---- search with highlighting ---- */
  var input = $("#search"), info = $("#search-info"), hits = [], hi = -1, timer;
  function clearMarks() {
    $$("mark.hit").forEach(function (m) { var p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
    hits = []; hi = -1;
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function search(q) {
    clearMarks();
    if (q.length < 2) { info.textContent = ""; return; }
    var re = new RegExp(esc(q), "gi"), nodes = [];
    var walker = document.createTreeWalker($("#content"), NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return n.parentNode.closest("script,mark,.end") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) if (re.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode), re.lastIndex = 0;
    nodes.forEach(function (n) {
      var text = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      re.lastIndex = 0;
      while ((m = re.exec(text)) && hits.length < 3000) {
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var mk = document.createElement("mark"); mk.className = "hit"; mk.textContent = m[0];
        frag.appendChild(mk); hits.push(mk); last = m.index + m[0].length;
        if (!m[0].length) re.lastIndex++;
      }
      frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
    info.textContent = hits.length ? hits.length + " matches. Enter = next, Shift+Enter = previous" : "No matches";
    if (hits.length) go(0);
  }
  function go(i) {
    if (!hits.length) return;
    if (hi >= 0) hits[hi].classList.remove("cur");
    hi = (i + hits.length) % hits.length;
    hits[hi].classList.add("cur");
    hits[hi].scrollIntoView({ block: "center" });
    info.textContent = (hi + 1) + " of " + hits.length;
  }
  input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { search(input.value.trim()); }, 250); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); go(hi + (e.shiftKey ? -1 : 1)); }
    if (e.key === "Escape") { input.value = ""; search(""); }
  });
  addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });
})();
