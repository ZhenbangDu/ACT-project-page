/* ACT project page: comparison videos, results table, lightbox, nav. */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ *
   * Comparison videos (supplementary material). Each video is a grid of
   * all 18 methods with the requested text on a ground-truth timeline.
   * Requests are taken from the IVBench briefs.
   * ------------------------------------------------------------------ */
  var CASES = [
    {
      id: "science_09", title: "The water cycle in a teacup", domain: "Science", input: "Text-to-video",
      layout: "Text: left strip · Subject: right",
      scene: "Water vapor rising above a hot cup of tea and condensing on a cooler surface above it.",
      events: [["The Water Cycle in a Teacup", 0, 1.5], ["Evaporation: the vapour is invisible", 1.5, 3.2], ["Condensation: the wisps are droplets", 3.2, 5]]
    },
    {
      id: "env_protection_01", title: "Recycling plastic bottles", domain: "Public Service", input: "Text-to-video",
      layout: "Text: lower half · Subject: upper half",
      scene: "A hand dropping a plastic bottle into a blue recycling bin.",
      events: [["Recycle your bottles", 0.5, 2.5], ["Use the plastics bin", 2.6, 5]]
    },
    {
      id: "fun_facts_11", title: "A group of crows", domain: "Science", input: "Text-to-video",
      layout: "Text: left half · Subject: right half",
      scene: "A single crow perched on a fence post.",
      events: [["Bird trivia", 0.5, 2.5], ["A group of crows is a murder", 2.6, 5]]
    },
    {
      id: "fitness_03", title: "Bounce into lunge", domain: "Tutorial", input: "Skeleton-to-video",
      layout: "Text: left strip · Subject: right",
      scene: "A woman bounces on both feet, drops into one deep lunge with the rear knee low, holds the bottom position, and rises back up.",
      events: [["Bounce Into Lunge", 0.3, 2.0], ["Drop into a deep lunge", 2.1, 3.5], ["Hold low, then rise up", 3.6, 5]]
    },
    {
      id: "science_01", title: "A water droplet as a magnifying lens", domain: "Science", input: "Text-to-video",
      layout: "Text: right half · Subject: left half",
      scene: "A water droplet acting as a microscopic convex lens that magnifies leaf veins; the camera pushes in, overshoots, then settles.",
      events: [["Lens / Refraction", 0.5, 2.5], ["Magnification", 2.7, 5]]
    },
    {
      id: "service_ad_01", title: "Home-cleaning service", domain: "Advertisement", input: "Text-to-video",
      layout: "Text: right half · Subject: left half",
      scene: "A cleaner in a uniform wipes a kitchen counter with a cloth in a bright, tidy home.",
      events: [["We clean homes", 0.5, 2.5], ["Book a visit", 2.6, 5]]
    },
    {
      id: "travel_01", title: "Mount Fuji", domain: "Documentary", input: "Image-to-video",
      layout: "No layout constraint",
      scene: "A serene view of Mount Fuji rising above calm foreground hills, animated from a first-frame reference.",
      events: [["Mount Fuji", 0.5, 2.0], ["Japan's tallest mountain", 2.1, 3.5], ["Clear, calm evenings show the peak", 3.6, 5]]
    },
    {
      id: "biography_01", title: "Vincent van Gogh", domain: "Documentary", input: "Subject-reference-to-video",
      layout: "Text: right third · Subject: left",
      scene: "A luminous half-length portrait of Vincent van Gogh, warmly lit against a quiet charcoal background.",
      events: [["Vincent van Gogh", 0.5, 2.5], ["Painted landmarks of modern art", 2.6, 5]]
    }
  ];

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function initVideos() {
    var root = document.getElementById("cmp-player");
    if (!root) return;
    var tabs = document.getElementById("cmp-tabs");
    var video = root.querySelector("video");
    var info = document.getElementById("cmp-request");
    var playBtn = root.querySelector("[data-act=play]");
    var slowBtn = root.querySelector("[data-act=slow]");
    var timeEl = root.querySelector(".time");
    var barEl = root.querySelector(".bar i");
    var current = null;

    CASES.forEach(function (c, i) {
      var b = el("button", { class: "tab", role: "tab", "aria-selected": i === 0 ? "true" : "false", "data-i": i },
        esc(c.title) + '<span class="dom">' + esc(c.domain) + "</span>");
      b.addEventListener("click", function () { select(i, true); });
      tabs.appendChild(b);
    });

    function select(i, autoplay) {
      current = CASES[i];
      Array.prototype.forEach.call(tabs.children, function (b, j) { b.setAttribute("aria-selected", j === i ? "true" : "false"); });
      video.poster = "static/images/poster_cmp_" + current.id + ".webp";
      video.src = "static/videos/cmp_" + current.id + ".mp4";
      video.playbackRate = slowBtn.getAttribute("aria-pressed") === "true" ? 0.5 : 1;
      info.innerHTML =
        '<div class="meta"><h4>' + esc(current.title) + "</h4>" +
        '<div class="chips"><span class="chip acc">' + esc(current.domain) + '</span><span class="chip">' + esc(current.input) +
        '</span><span class="chip">' + esc(current.layout) + "</span></div>" +
        '<div class="scene"><b>Scene.</b> ' + esc(current.scene) + "</div></div>" +
        '<ul class="events">' + current.events.map(function (e) {
          return '<li><span class="when">' + e[1].toFixed(1) + " – " + e[2].toFixed(1) + ' s</span><span class="txt">“' + esc(e[0]) + '”</span></li>';
        }).join("") + "</ul>";
      if (autoplay) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      sync();
    }

    function sync() {
      var t = video.currentTime || 0, d = video.duration || 5;
      timeEl.textContent = t.toFixed(2) + " / " + d.toFixed(2) + " s";
      barEl.style.width = Math.min(100, (t / d) * 100) + "%";
      if (!current) return;
      var lis = info.querySelectorAll(".events li");
      current.events.forEach(function (e, j) {
        lis[j].classList.toggle("on", t >= e[1] && t < e[2] + 1e-3);
      });
      playBtn.textContent = video.paused ? "Play" : "Pause";
    }

    video.addEventListener("timeupdate", sync);
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    video.addEventListener("loadedmetadata", sync);
    (function raf() { if (!video.paused) sync(); requestAnimationFrame(raf); })();

    playBtn.addEventListener("click", function () {
      if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause();
    });
    slowBtn.addEventListener("click", function () {
      var on = slowBtn.getAttribute("aria-pressed") !== "true";
      slowBtn.setAttribute("aria-pressed", on ? "true" : "false");
      video.playbackRate = on ? 0.5 : 1;
    });
    var seek = root.querySelector(".seek");
    seek.addEventListener("click", function (ev) {
      var r = seek.getBoundingClientRect();
      video.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * (video.duration || 5);
      sync();
    });

    select(0, false);
  }

  /* ------------------------------------------------------------------ *
   * Result tables. Best per column is bold, second is underlined, computed
   * over all rows of the table (this reproduces the marks in the paper).
   * ------------------------------------------------------------------ */
  var COLS = ["Accuracy", "Placement", "Timing", "IoU", "Precision", "Alignment", "Separation"];

  var MAIN = [
    { section: "Proprietary generators" },
    ["Gemini Omni", .863, .889, .831, .672, .847, .898, .663],
    ["Kling 3.0", .541, .892, .177, .665, .885, .873, .757],
    ["Seedance 2.0", .855, .897, .676, .633, .860, .739, .706],
    ["Wan-3.0", .851, .903, .737, .651, .818, .867, .639],
    { section: "Open-weight generators" },
    ["SANA-Video", .176, .438, .002, .547, .657, .765, .454],
    ["Wan2.1-VACE-1.3B", .247, .618, .004, .501, .846, .747, .706],
    ["LongCat-Video", .276, .831, .002, .594, .827, .793, .726],
    ["CogVideoX1.5-5B", .113, .336, .000, .476, .658, .675, .289],
    ["LTX-Video-2.3", .617, .904, .163, .636, .816, .811, .655],
    ["HunyuanVideo-1.5", .613, .558, .318, .532, .677, .791, .455],
    ["Wan2.2-14B", .638, .915, .175, .624, .864, .801, .805],
    ["MiniMax H3", .881, .911, .616, .680, .870, .860, .779],
    { section: "Structured / test-time generation + request-aware overlay" },
    ["LVD", .866, .873, .742, .470, .715, .384, .541],
    ["GenMAC", .872, .878, .745, .590, .764, .648, .507],
    ["EvoSearch", .814, .842, .783, .538, .721, .771, .452],
    ["TTOM", .830, .826, .751, .600, .921, .807, .804],
    { section: "Video-text editing" },
    ["ViTeX-Edit-14B", .253, .515, .087, .508, .745, .694, .522],
    { row: ["ACT (Ours)", .963, .974, .933, .605, .936, .805, .918], cls: "ours" }
  ];

  function headHTML(first) {
    return '<thead><tr class="grp"><th></th><th colspan="3" class="t">Text</th><th colspan="3" class="s">Scene</th><th class="c">Coordination</th></tr>' +
      "<tr><th>" + first + "</th>" + COLS.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead>";
  }

  function renderTable(id, data, first, marks) {
    var host = document.getElementById(id);
    if (!host) return;
    var rows = data.filter(function (r) { return !r.section; }).map(function (r) { return r.row || r; });
    var best = [], second = [];
    for (var c = 1; c <= COLS.length; c++) {
      var vals = rows.map(function (r) { return r[c]; }).sort(function (a, b) { return b - a; });
      best[c] = vals[0];
      second[c] = vals.filter(function (v) { return v < vals[0]; })[0];
    }
    var body = data.map(function (r) {
      if (r.section) return '<tr class="section"><td colspan="8">' + esc(r.section) + "</td></tr>";
      var row = r.row || r, cls = r.cls || "";
      return '<tr class="' + cls + '"><td>' + esc(row[0]) + "</td>" + row.slice(1).map(function (v, j) {
        var c = j + 1, k = "";
        if (v === best[c]) k = "best"; else if (marks === 2 && v === second[c]) k = "second";
        return '<td class="' + k + '">' + v.toFixed(3) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    host.innerHTML = '<table class="res">' + headHTML(first) + "<tbody>" + body + "</tbody></table>";
  }

  /* ------------------------------------------------------------------ */
  function initLightbox() {
    var box = el("div", { class: "lightbox", role: "dialog", "aria-modal": "true", "aria-label": "Enlarged figure" },
      '<button class="x" aria-label="Close">×</button><img alt="">');
    document.body.appendChild(box);
    var img = box.querySelector("img");
    function close() { box.classList.remove("open"); img.removeAttribute("src"); }
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (t.matches && t.matches("img.zoom")) { img.src = t.currentSrc || t.src; img.alt = t.alt; box.classList.add("open"); }
    });
    box.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  function initNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".nav li a"));
    var targets = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
    var ticking = false;
    function update() {
      ticking = false;
      var line = window.innerHeight * 0.35, idx = -1;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) idx = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) idx = targets.length - 1;
      links.forEach(function (a, j) { a.classList.toggle("active", j === idx); });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  function initBib() {
    var btn = document.getElementById("copy-bib");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var txt = document.getElementById("bibtex").textContent;
      var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {});
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initVideos();
    renderTable("tbl-main", MAIN, "Method", 2);
    initLightbox();
    initNav();
    initBib();
  });
})();
