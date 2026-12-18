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
    if (!root || !document.getElementById("cmp-case")) return;
    var example = document.getElementById("cmp-case");
    var method = document.getElementById("cmp-method");
    var box = root.querySelector(".vbox");
    var pair = root.querySelector(".pair");
    var canvases = pair.querySelectorAll("canvas");
    var video = root.querySelector("video");
    var poster = new Image();
    var error = root.querySelector(".video-error");
    var info = document.getElementById("cmp-request");
    var playBtn = root.querySelector("[data-act=play]");
    var slowBtn = root.querySelector("[data-act=slow]");
    var timeEl = root.querySelector(".time");
    var seek = root.querySelector(".seek");
    var current, events, frame;

    // Video tile order differs from the table: TTOM precedes EvoSearch here.
    var baselines = [
      "Gemini Omni", "Kling 3.0", "Seedance 2.0", "Wan-3.0", "SANA-Video", "Wan2.1-VACE-1.3B",
      "LongCat-Video", "CogVideoX1.5-5B", "LTX-Video-2.3", "HunyuanVideo-1.5", "Wan2.2-14B", "MiniMax H3",
      "LVD", "GenMAC", "TTOM", "EvoSearch", "ViTeX-Edit-14B"
    ];
    baselines.forEach(function (name, i) { method.add(new Option(name, i)); });
    method.value = String(baselines.indexOf("Kling 3.0"));
    CASES.forEach(function (c, i) { example.add(new Option(c.title, i)); });
    example.addEventListener("change", function () { select(Number(example.value), true); });
    method.addEventListener("change", updateView);

    // Sample both tiles from the same decoded 2560 × 1180 frame. No second stream.
    function drawPair() {
      if (pair.hidden) return;
      var source = video.readyState >= 2 && !video.seeking ? video : poster;
      if (source === poster && !poster.naturalWidth) return;
      [Number(method.value), 17].forEach(function (tile, i) {
        var x = 28 + (tile % 6) * 419;
        var y = 222 + Math.floor(tile / 6) * 304;
        canvases[i].getContext("2d").drawImage(source, x, y, 408, 235, 0, 0, 408, 235);
      });
    }

    function updateView() {
      pair.hidden = method.value === "all";
      box.classList.toggle("comparing", !pair.hidden);
      video.setAttribute("aria-hidden", String(!pair.hidden));
      document.getElementById("baseline-name").textContent = method.selectedOptions[0].textContent;
      drawPair();
    }

    function play() {
      error.hidden = true;
      video.play().catch(function (err) {
        if (err.name !== "AbortError") error.hidden = false;
      });
    }

    poster.addEventListener("load", drawPair);
    video.addEventListener("error", function () { error.hidden = false; });
    video.addEventListener("loadedmetadata", function () {
      seek.max = video.duration;
      seek.disabled = false;
      sync();
    });

    function select(i, autoplay) {
      current = CASES[i];
      method.options[2].textContent = current.id === "biography_01" ? "Kling 3.0 Omni" : "Kling 3.0";
      error.hidden = true;
      seek.disabled = true;
      canvases.forEach(function (canvas) { canvas.getContext("2d").clearRect(0, 0, 408, 235); });
      video.poster = poster.src = "static/images/poster_cmp_" + current.id + ".webp?v=first";
      video.src = "static/videos/cmp_" + current.id + ".mp4";
      error.querySelector("a").href = video.src;
      video.load();
      info.innerHTML =
        '<div class="meta"><h4>' + esc(current.title) + "</h4>" +
        '<div class="chips"><span class="chip acc">' + esc(current.domain) + '</span><span class="chip">' + esc(current.input) +
        '</span><span class="chip">' + esc(current.layout) + "</span></div>" +
        '<div class="scene"><b>Scene.</b> ' + esc(current.scene) + "</div></div>" +
        '<ul class="events">' + current.events.map(function (e) {
          return '<li><span class="when">' + e[1].toFixed(1) + " – " + e[2].toFixed(1) + ' s</span><span class="txt">“' + esc(e[0]) + '”</span></li>';
        }).join("") + "</ul>";
      events = info.querySelectorAll(".events li");
      updateView();
      if (autoplay) play();
      sync();
    }

    function sync() {
      var t = video.currentTime || 0, d = video.duration || 5;
      timeEl.textContent = t.toFixed(2) + " / " + d.toFixed(2) + " s";
      seek.value = t;
      current.events.forEach(function (e, j) {
        events[j].classList.toggle("on", t >= e[1] && (t < e[2] || (t === d && e[2] === d)));
      });
      var label = video.paused ? "Play" : "Pause";
      if (playBtn.textContent !== label) playBtn.textContent = label;
    }

    function refresh() {
      if (!video.seeking) drawPair();
      sync();
    }

    function animate() {
      refresh();
      if (!video.paused) frame = requestAnimationFrame(animate);
    }

    video.addEventListener("play", function () {
      cancelAnimationFrame(frame);
      animate();
    });
    video.addEventListener("pause", refresh);
    video.addEventListener("loadeddata", refresh);
    video.addEventListener("seeked", refresh);

    function togglePlay() {
      if (video.paused) play(); else video.pause();
    }
    playBtn.addEventListener("click", togglePlay);
    box.querySelector(".stage").addEventListener("click", togglePlay);
    slowBtn.addEventListener("click", function () {
      var on = slowBtn.getAttribute("aria-pressed") !== "true";
      slowBtn.setAttribute("aria-pressed", on ? "true" : "false");
      video.defaultPlaybackRate = video.playbackRate = on ? 0.5 : 1;
    });
    seek.addEventListener("input", function () {
      video.currentTime = seek.valueAsNumber;
      sync();
    });

    initFullscreen(box);
    select(0, false);
  }

  function initFullscreen(box) {
    var button = box.querySelector("[data-act=fullscreen]");
    function update() {
      var active = document.fullscreenElement === box || box.classList.contains("expanded");
      button.title = active ? "Exit fullscreen" : "Enter fullscreen";
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-pressed", String(active));
    }
    // Some mobile browsers only support native fullscreen on a bare video.
    function expand(state) {
      box.classList.toggle("expanded", state);
      document.documentElement.classList.toggle("player-open", state);
      update();
    }
    button.addEventListener("click", function () {
      if (document.fullscreenElement === box) document.exitFullscreen();
      else if (box.classList.contains("expanded")) expand(false);
      else if (document.fullscreenEnabled && box.requestFullscreen) {
        box.requestFullscreen().catch(function () { expand(true); });
      } else expand(true);
    });
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && box.classList.contains("expanded")) expand(false);
    });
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
      if (r.section) return '<tr class="section"><td colspan="8"><span>' + esc(r.section) + "</span></td></tr>";
      var row = r.row || r, cls = r.cls || "";
      return '<tr class="' + cls + '"><td>' + esc(row[0]) + "</td>" + row.slice(1).map(function (v, j) {
        var c = j + 1, k = "";
        if (v === best[c]) k = "best"; else if (marks === 2 && v === second[c]) k = "second";
        return '<td class="' + k + '">' + v.toFixed(3) + "</td>";
      }).join("") + "</tr>";
    }).join("");
    host.innerHTML = '<table class="res">' + headHTML(first) + "<tbody>" + body + "</tbody></table>";
    var hint = host.previousElementSibling;
    function updateHint() { hint.hidden = host.scrollWidth <= host.clientWidth; }
    if (window.ResizeObserver) {
      var observer = new ResizeObserver(updateHint);
      observer.observe(host);
      observer.observe(host.firstElementChild);
    } else window.addEventListener("resize", updateHint);
    updateHint();
  }

  /* ------------------------------------------------------------------ */
  function initLightbox() {
    var box = el("dialog", { class: "lightbox", "aria-label": "Enlarged figure" },
      '<div class="tools"><button type="button">Zoom in</button>' +
      '<a target="_blank" rel="noopener">Open original</a><button type="button" class="x" aria-label="Close">×</button></div>' +
      '<div class="pan" tabindex="0"><img alt=""></div>');
    document.body.appendChild(box);
    var img = box.querySelector("img");
    var pan = box.querySelector(".pan");
    var zoom = box.querySelector("button");
    function setZoom(large) {
      pan.classList.toggle("large", large);
      zoom.textContent = large ? "Fit image" : "Zoom in";
      pan.scrollLeft = pan.scrollTop = 0;
    }
    document.querySelectorAll("img.zoom").forEach(function (figure) {
      var button = el("button", { type: "button", class: "enlarge", "aria-haspopup": "dialog" });
      figure.parentNode.insertBefore(button, figure);
      button.appendChild(figure);
      button.addEventListener("click", function () {
        img.src = box.querySelector("a").href = figure.currentSrc || figure.src;
        img.alt = figure.alt;
        box.showModal();
        setZoom(window.innerWidth <= 680);
      });
    });
    zoom.addEventListener("click", function () { setZoom(!pan.classList.contains("large")); });
    box.querySelector(".x").addEventListener("click", function () { box.close(); });
    pan.addEventListener("click", function (e) {
      if (e.target === img) zoom.click(); else box.close();
    });
    box.addEventListener("close", function () { img.removeAttribute("src"); });
  }

  function initNav() {
    var menu = document.querySelector(".nav .menu");
    document.addEventListener("click", function (e) {
      var open = menu.contains(e.target) && menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
        menu.setAttribute("aria-expanded", "false");
        menu.focus();
      }
    });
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
    var entry = document.getElementById("bibtex-entry");
    if (!btn) return;
    var timer;
    btn.addEventListener("click", async function () {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(entry.textContent.trim());
        btn.textContent = "Copied";
      } catch (err) {
        entry.focus();
        window.getSelection().selectAllChildren(entry);
        btn.textContent = "Selected";
      }
      timer = setTimeout(function () { btn.textContent = "Copy"; }, 1800);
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
