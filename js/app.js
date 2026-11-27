/* 唐宋诗人编年足迹地图 · 渲染与交互
 * 依赖：window.TANGSHI_GEO（省界）、window.TANGSHI_DATA（诗人行迹）
 * 纯原生 DOM/SVG 实现，无第三方库，可离线 file:// 打开
 */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var DATA = window.TANGSHI_DATA || { range: [700, 1210], poets: [] };
  var GEO = window.TANGSHI_GEO || [];

  /* ---------- 投影 ---------- */
  var VIEW = { lon0: 72.5, lon1: 136, lat0: 17, lat1: 54.5 };
  var K = 22;
  var COSL = Math.cos(((35 * Math.PI) / 180));
  var W = (VIEW.lon1 - VIEW.lon0) * COSL * K;
  var H = (VIEW.lat1 - VIEW.lat0) * K;

  function px(lon) { return (lon - VIEW.lon0) * COSL * K; }
  function py(lat) { return (VIEW.lat1 - lat) * K; }

  /* ---------- 江河参照（简化折线） ---------- */
  var RIVERS = [
    { n: "长江", l: 3, pts: [[104.1, 30.6], [105.4, 29.2], [106.6, 29.6], [108.4, 30.3], [109.5, 30.8], [111.3, 30.7], [112.2, 30.3], [114.3, 30.6], [116.0, 30.3], [117.0, 30.5], [118.8, 32.0], [120.5, 31.9], [121.8, 31.4]] },
    { n: "黄河", l: 2.6, pts: [[96.0, 35.0], [99.0, 34.8], [100.2, 34.9], [102.0, 36.0], [103.8, 36.0], [105.2, 37.5], [106.6, 38.5], [107.5, 40.0], [110.0, 40.4], [110.6, 38.0], [110.5, 35.0], [112.0, 34.8], [114.0, 34.9], [116.0, 35.5], [117.5, 37.0], [118.9, 37.7]] },
    { n: "淮河", l: 1.8, pts: [[113.4, 32.4], [115.0, 32.5], [116.5, 32.6], [117.3, 33.0], [118.5, 33.3], [119.9, 33.2]] },
    { n: "珠江", l: 1.8, pts: [[104.5, 23.8], [107.0, 23.2], [109.0, 23.6], [110.5, 23.4], [112.5, 23.1], [113.4, 23.1]] },
    { n: "钱塘江", l: 1.6, pts: [[118.2, 29.3], [119.3, 29.6], [120.2, 30.2], [120.6, 30.3]] }
  ];

  /* ---------- 状态 ---------- */
  var state = {
    sel: {},
    from: DATA.range[0],
    to: DATA.range[1],
    onlyRange: true,
    showRoute: true,
    showLabels: true,
    showGrid: true,
    showRivers: true,
    playing: false,
    timer: null,
    scale: 1,
    tx: 0,
    ty: 0
  };
  DATA.poets.forEach(function (p) { state.sel[p.id] = true; });

  var byId = {};
  DATA.poets.forEach(function (p) {
    byId[p.id] = p;
    p.stops.forEach(function (s, i) { s._i = i; s._poet = p; });
  });

  /* ---------- DOM ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var svg = $("map");
  var mapShell = $("mapShell");
  var tooltip = $("tooltip");
  var timeline = $("timeline");

  var vp = document.createElementNS(NS, "g");
  vp.setAttribute("class", "vp");
  svg.appendChild(vp);

  var layers = {};
  ["grid", "geo", "river", "route", "dot", "label"].forEach(function (k) {
    var g = document.createElementNS(NS, "g");
    g.setAttribute("class", "layer-" + k);
    vp.appendChild(g);
    layers[k] = g;
  });

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }

  /* ---------- 初始化面板 ---------- */
  function buildPoetList() {
    var box = $("poetList");
    box.innerHTML = "";
    DATA.poets.forEach(function (p) {
      var d = document.createElement("div");
      d.className = "poet-item" + (state.sel[p.id] ? " on" : "");
      d.dataset.pid = p.id;
      d.innerHTML = '<i class="dot" style="background:' + p.color + '"></i>' +
        '<span class="pname">' + p.name + '</span>' +
        '<span class="plife">' + p.life[0] + '—' + p.life[1] + '</span>';
      d.addEventListener("click", function () {
        state.sel[p.id] = !state.sel[p.id];
        d.classList.toggle("on", state.sel[p.id]);
        render();
      });
      box.appendChild(d);
    });
  }

  function bindControls() {
    var rf = $("rangeFrom"), rt = $("rangeTo");
    rf.min = rt.min = DATA.range[0];
    rf.max = rt.max = DATA.range[1];
    rf.value = state.from;
    rt.value = state.to;

    function syncFrom() {
      var v = +rf.value;
      if (v > +rt.value) { v = +rt.value; rf.value = v; }
      state.from = v;
      render();
    }
    function syncTo() {
      var v = +rt.value;
      if (v < +rf.value) { v = +rf.value; rt.value = v; }
      state.to = v;
      render();
    }
    rf.addEventListener("input", syncFrom);
    rt.addEventListener("input", syncTo);

    $("onlySelectedRange").addEventListener("change", function (e) { state.onlyRange = e.target.checked; render(); });
    $("showRoute").addEventListener("change", function (e) { state.showRoute = e.target.checked; render(); });
    $("showLabels").addEventListener("change", function (e) { state.showLabels = e.target.checked; render(); });
    $("showGrid").addEventListener("change", function (e) { state.showGrid = e.target.checked; render(); });
    $("showRivers").addEventListener("change", function (e) { state.showRivers = e.target.checked; render(); });

    $("btnAll").addEventListener("click", function () {
      DATA.poets.forEach(function (p) { state.sel[p.id] = true; });
      refreshList(); render();
    });
    $("btnNone").addEventListener("click", function () {
      DATA.poets.forEach(function (p) { state.sel[p.id] = false; });
      refreshList(); render();
    });

    $("btnPlay").addEventListener("click", togglePlay);
    $("btnReset").addEventListener("click", resetView);

    $("modalClose").addEventListener("click", closeModal);
    $("modal").addEventListener("click", function (e) { if (e.target.id === "modal") closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  }

  function refreshList() {
    [].forEach.call(document.querySelectorAll(".poet-item"), function (d) {
      d.classList.toggle("on", !!state.sel[d.dataset.pid]);
    });
  }

  /* ---------- 底图 ---------- */
  function drawGrid() {
    clear(layers.grid);
    if (!state.showGrid) return;
    var g = layers.grid;
    for (var lon = 75; lon <= 135; lon += 5) {
      el("line", { x1: px(lon), y1: py(VIEW.lat1), x2: px(lon), y2: py(VIEW.lat0), stroke: "#1e2b38", "stroke-width": 0.6 }, g);
    }
    for (var lat = 20; lat <= 50; lat += 5) {
      el("line", { x1: px(VIEW.lon0), y1: py(lat), x2: px(VIEW.lon1), y2: py(lat), stroke: "#1e2b38", "stroke-width": 0.6 }, g);
    }
    // 北回归线
    el("line", { x1: px(VIEW.lon0), y1: py(23.44), x2: px(VIEW.lon1), y2: py(23.44), stroke: "#26394a", "stroke-width": 0.7, "stroke-dasharray": "6 6" }, g);
  }

  function drawGeo() {
    clear(layers.geo);
    for (var i = 0; i < GEO.length; i++) {
      var prov = GEO[i];
      var d = "";
      for (var j = 0; j < prov.r.length; j++) {
        var ring = prov.r[j];
        if (!ring || ring.length < 3) continue;
        for (var k = 0; k < ring.length; k++) {
          var pt = ring[k];
          d += (k === 0 ? "M" : "L") + px(pt[0]).toFixed(1) + " " + py(pt[1]).toFixed(1);
        }
        d += "Z";
      }
      if (!d) continue;
      el("path", { d: d, fill: "#1b2836", stroke: "#2c3d4d", "stroke-width": 0.55, "stroke-linejoin": "round" }, layers.geo);
    }
  }

  function drawRivers() {
    clear(layers.river);
    if (!state.showRivers) return;
    RIVERS.forEach(function (r) {
      var d = "";
      r.pts.forEach(function (p, i) { d += (i === 0 ? "M" : "L") + px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1); });
      el("path", { d: d, fill: "none", stroke: "#2b5d75", "stroke-width": r.l, "stroke-linecap": "round", opacity: 0.85 }, layers.river);
    });
  }

  /* ---------- 行迹 ---------- */
  function visiblePoets() {
    return DATA.poets.filter(function (p) { return state.sel[p.id]; });
  }

  function stopVisible(s) {
    if (!state.onlyRange) return true;
    return s.year >= state.from && s.year <= state.to;
  }
  function stopDim(s) {
    return s.year < state.from || s.year > state.to;
  }

  function drawTraces() {
    clear(layers.route); clear(layers.dot); clear(layers.label);
    var shown = 0, total = 0;

    visiblePoets().forEach(function (p) {
      var pts = p.stops.slice().sort(function (a, b) { return a.year - b.year; });

      // 连线（只连区间内连续可见点）
      if (state.showRoute) {
        var seq = pts.filter(stopVisible);
        for (var i = 1; i < seq.length; i++) {
          if (seq[i].year === seq[i - 1].year) continue;
          el("line", {
            x1: px(seq[i - 1].lon), y1: py(seq[i - 1].lat),
            x2: px(seq[i].lon), y2: py(seq[i].lat),
            stroke: p.color, "stroke-width": 1.1, opacity: 0.42, "stroke-dasharray": "4 3"
          }, layers.route);
        }
      }

      pts.forEach(function (s) {
        total++;
        var vis = stopVisible(s);
        if (state.onlyRange && !vis) return;
        shown++;
        var dim = state.onlyRange ? 1 : (stopDim(s) ? 0.28 : 1);
        var cx = px(s.lon), cy = py(s.lat);

        var c = el("circle", {
          cx: cx, cy: cy, r: state.scale > 2 ? 4.6 : 3.8,
          fill: p.color, stroke: "#0f1620", "stroke-width": 1.1,
          opacity: dim, cursor: "pointer"
        }, layers.dot);

        c.addEventListener("click", function (e) {
          e.stopPropagation();
          if (dragMoved) return;
          openPoet(s);
        });
        c.addEventListener("mouseenter", function (e) {
          tooltip.hidden = false;
          tooltip.innerHTML = '<div class="t">' + s.year + " · " + p.name + "</div>" +
            "<div>" + s.place + (s.modern ? "（" + s.modern + "）" : "") + "</div>";
        });
        c.addEventListener("mousemove", function (e) {
          var r = mapShell.getBoundingClientRect();
          var x = e.clientX - r.left, y = e.clientY - r.top;
          tooltip.style.left = Math.min(x + 14, r.width - 250) + "px";
          tooltip.style.top = Math.max(y - 46, 6) + "px";
        });
        c.addEventListener("mouseleave", function () { tooltip.hidden = true; });

        if (state.showLabels && dim === 1) {
          var t = el("text", {
            x: cx + 5, y: cy - 4, fill: "#9fb0c0", "font-size": state.scale > 2 ? 9 : 8.4,
            opacity: 0.9, "pointer-events": "none"
          }, layers.label);
          t.textContent = s.place;
        }
      });
    });

    $("statLine").textContent = "已选 " + visiblePoets().length + " 位诗人 · 显示 " + shown + " / " + total + " 个点位";
  }

  /* ---------- 图例 / 年份读数 ---------- */
  function drawLegend() {
    var box = $("legend");
    box.innerHTML = '<b>诗人</b>';
    visiblePoets().forEach(function (p) {
      var d = document.createElement("div");
      d.innerHTML = '<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + p.color + ';margin-right:5px"></i>' + p.name;
      box.appendChild(d);
    });
  }

  function drawReadout() {
    $("yearFrom").textContent = state.from;
    $("yearTo").textContent = state.to;
    var span = DATA.range[1] - DATA.range[0];
    var pct = ((state.to - DATA.range[0]) / span) * 100;
    $("progressBar").style.width = pct + "%";
    $("globalMeta").textContent = "年份 " + state.from + " — " + state.to + " · 诗人 " + DATA.poets.length + " 位";
  }

  /* ---------- 时间轴 ---------- */
  function drawTimeline() {
    timeline.innerHTML = "";
    var tsvg = document.createElementNS(NS, "svg");
    var TW = 1000, TH = 54;
    tsvg.setAttribute("viewBox", "0 0 " + TW + " " + TH);
    tsvg.setAttribute("width", "100%");
    tsvg.setAttribute("height", "100%");
    tsvg.setAttribute("preserveAspectRatio", "none");
    timeline.appendChild(tsvg);

    var a = DATA.range[0], b = DATA.range[1];
    var tx = function (y) { return ((y - a) / (b - a)) * TW; };
    var list = visiblePoets();
    var rowH = list.length ? Math.min(9, (TH - 12) / list.length) : 6;

    // 年份刻度
    for (var y = 700; y <= 1210; y += 50) {
      el("line", { x1: tx(y), y1: 0, x2: tx(y), y2: TH, stroke: "#1f2c39", "stroke-width": 0.7 }, tsvg);
      var lb = el("text", { x: tx(y) + 2, y: TH - 2, fill: "#5c6f80", "font-size": 8 }, tsvg);
      lb.textContent = y;
    }
    // 区间高亮
    el("rect", { x: tx(state.from), y: 0, width: Math.max(1, tx(state.to) - tx(state.from)), height: TH, fill: "#c9a24a", opacity: 0.08 }, tsvg);

    list.forEach(function (p, idx) {
      var cy = 6 + idx * rowH + rowH / 2;
      el("line", { x1: tx(p.life[0]), y1: cy, x2: tx(p.life[1]), y2: cy, stroke: p.color, "stroke-width": 1.2, opacity: 0.35 }, tsvg);
      p.stops.forEach(function (s) {
        var c = el("circle", { cx: tx(s.year), cy: cy, r: 1.9, fill: p.color, opacity: 0.95, cursor: "pointer" }, tsvg);
        c.addEventListener("click", function () { openPoet(s); });
      });
    });
  }

  /* ---------- 弹窗 ---------- */
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function lifeText(life) {
    if (Object.prototype.toString.call(life) === "[object Array]") return life[0] + "—" + life[1];
    return String(life == null ? "" : life);
  }

  function openPoet(s) {
    var p = s._poet;
    var html = "<h3>" + p.name + " · " + s.place + "</h3>" +
      '<div class="sub">' + p.dynasty + " · " + lifeText(p.life) + " · 行迹第 " + (s._i + 1) + " 站</div>" +
      '<div class="kv"><b>年份</b><span>' + s.year + " 年</span></div>" +
      '<div class="kv"><b>今地</b><span>' + esc(s.modern || s.place) + "</span></div>" +
      '<div class="kv"><b>事略</b><span>' + esc(s.event) + "</span></div>";
    if (s.works && s.works.length) {
      s.works.forEach(function (w) {
        if (typeof w === "string") {
          html += '<div class="poem">' + esc(w) + "</div>";
          return;
        }
        html += '<div class="poem"><div class="ttl" style="color:#c9a24a;font-size:12px;letter-spacing:2px">《' + esc(w.title) + "》</div>" + esc(w.text) + "</div>";
      });
    }
    html += '<div class="kv" style="margin-top:14px"><b>简介</b><span>' + esc(p.intro) + "</span></div>";
    $("modalBody").innerHTML = html;
    $("modal").hidden = false;
  }
  function closeModal() { $("modal").hidden = true; }

  /* ---------- 播放 ---------- */
  function togglePlay() {
    if (state.playing) { stopPlay(); return; }
    state.playing = true;
    $("btnPlay").textContent = "⏸ 暂停";
    if (state.to >= DATA.range[1]) { state.to = state.from; }
    state.timer = setInterval(function () {
      if (state.to >= DATA.range[1]) { stopPlay(); return; }
      state.to = Math.min(state.to + 2, DATA.range[1]);
      $("rangeTo").value = state.to;
      render();
    }, 90);
  }
  function stopPlay() {
    state.playing = false;
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
    $("btnPlay").textContent = "▶ 按年推进";
  }
  function resetView() {
    stopPlay();
    state.from = DATA.range[0];
    state.to = DATA.range[1];
    $("rangeFrom").value = state.from;
    $("rangeTo").value = state.to;
    state.scale = 1; state.tx = 0; state.ty = 0;
    applyTransform();
    render();
  }

  /* ---------- 缩放与平移 ---------- */
  function applyTransform() {
    vp.setAttribute("transform", "translate(" + state.tx + "," + state.ty + ") scale(" + state.scale + ")");
  }

  var dragMoved = false;
  function bindZoomPan() {
    svg.addEventListener("wheel", function (e) {
      e.preventDefault();
      var pt = toSvg(e.clientX, e.clientY);
      var factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      var ns = Math.min(8, Math.max(0.85, state.scale * factor));
      var k = ns / state.scale;
      state.tx = pt.x - (pt.x - state.tx) * k;
      state.ty = pt.y - (pt.y - state.ty) * k;
      state.scale = ns;
      applyTransform();
    }, { passive: false });

    var down = false, sx = 0, sy = 0, ox = 0, oy = 0;
    svg.addEventListener("pointerdown", function (e) {
      down = true; dragMoved = false;
      sx = e.clientX; sy = e.clientY; ox = state.tx; oy = state.ty;
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      var pt0 = toSvg(sx, sy), pt1 = toSvg(e.clientX, e.clientY);
      state.tx += (pt1.x - pt0.x);
      state.ty += (pt1.y - pt0.y);
      applyTransform();
    });
    svg.addEventListener("pointerup", function (e) {
      down = false;
      try { svg.releasePointerCapture(e.pointerId); } catch (err) { }
      setTimeout(function () { dragMoved = false; }, 0);
    });
    svg.addEventListener("pointercancel", function () { down = false; });
  }

  function toSvg(cx, cy) {
    var r = svg.getBoundingClientRect();
    // viewBox 为 0 0 W H，preserveAspectRatio 为 meet
    var s = Math.min(r.width / W, r.height / H);
    var offX = (r.width - W * s) / 2;
    var offY = (r.height - H * s) / 2;
    return { x: (cx - r.left - offX) / s, y: (cy - r.top - offY) / s };
  }

  /* ---------- 主渲染 ---------- */
  function render() {
    drawGrid();
    drawGeo();
    drawRivers();
    drawTraces();
    drawLegend();
    drawReadout();
    drawTimeline();
  }

  function init() {
    svg.setAttribute("viewBox", "0 0 " + W.toFixed(1) + " " + H.toFixed(1));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    buildPoetList();
    bindControls();
    bindZoomPan();
    applyTransform();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
