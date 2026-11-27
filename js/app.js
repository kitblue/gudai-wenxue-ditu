/* 唐宋诗人编年足迹地图 · WebGL 渲染与交互（MapLibre GL JS）
 * 依赖：vendor/maplibre-gl.js、window.TANGSHI_GEO（省界）、window.TANGSHI_DATA（诗人行迹）、window.TANGSHI_POEMS（诗库，可选）
 * 底图：全代码矢量绘制（陆地/海域/山脉/江河/经纬网/图幅边框），不加载任何位图瓦片或纹理图片
 */
(function () {
  "use strict";

  var DATA = window.TANGSHI_DATA || { range: [700, 1210], poets: [] };
  var GEO = window.TANGSHI_GEO || [];
  var POEMS = window.TANGSHI_POEMS || null;
  var HASGL = !!(window.maplibregl);

  /* 图幅：覆盖陇右至东海、渤海至南海，四周留出活动余量，不再局促 */
  var BOUNDS = [[66, 4], [148, 58]];
  /* 平移边界统一由 clampCenter() 按 BOUNDS 逐帧约束；
   * 不再使用 maxBounds——MapLibre 会据此抬高最小缩放并把横向平移锁死 */
  /* 纸面：远大于视口的底衬面，拖出图幅后看到的是纸张而不是空白 */
  var PAPER = [[38, -18], [178, -18], [178, 84], [38, 84]];
  /* 最小缩放比"铺满图幅"再低一档，配合纸面不露空，也能看到图幅边框 */
  var ZOOM_SLACK = 0.42;
  var HOME = { center: [107, 31], zoom: 2.4 };
  var MAX_ZOOM = 9;

  /* 纸本配色：全部为代码里的颜色参数，底图不含任何位图/纹理，切换即改 paint 属性 */
  var SKINS = [
    {
      id: "ink", label: "墨本 · 青黛（默认）", light: false,
      sea: "#070d14", paper: "#0e1824", land: "#182a3c", landStroke: "#3f6a92",
      grid: "#22364b", river: "#3f8ab6", range: "#2b4257", frame: "rgba(211,170,84,.42)",
      water: "#4799c2", waterEdge: "#0a2434", lake: "#0f2e42",
      admin: "#e8c479", adminEdge: "rgba(232,196,121,.55)", hydro: "#96d8f5", ridge: "#a6dcb4", peak: "#f0a273"
    },
    {
      id: "celadon", label: "青绿 · 山水", light: false,
      sea: "#06120f", paper: "#0c1a17", land: "#16302a", landStroke: "#4a8a72",
      grid: "#20403a", river: "#3f9fa0", range: "#27493f", frame: "rgba(180,206,150,.38)",
      water: "#4fae9f", waterEdge: "#0a2624", lake: "#0f302c",
      admin: "#e4cd93", adminEdge: "rgba(226,204,145,.5)", hydro: "#8fe4d8", ridge: "#c2e8b4", peak: "#eeb083"
    },
    {
      id: "ochre", label: "赭石 · 旧图", light: false,
      sea: "#100c08", paper: "#1a1410", land: "#2b2118", landStroke: "#7a5a3a",
      grid: "#3a2c20", river: "#6f8fa8", range: "#3a2c20", frame: "rgba(214,166,96,.40)",
      water: "#86aec4", waterEdge: "#1a1410", lake: "#28343e",
      admin: "#eccb95", adminEdge: "rgba(226,182,120,.55)", hydro: "#b6dcec", ridge: "#d2dcaa", peak: "#e89b6c"
    },
    {
      id: "paper", label: "素纸 · 浅赭", light: true,
      sea: "#e6ddc9", paper: "#f2ebd9", land: "#e4d7bd", landStroke: "#a98c5e",
      grid: "rgba(120,95,60,.42)", river: "#7aa2bd", range: "#c2ab84", frame: "rgba(140,104,58,.55)",
      water: "#4a7f9e", waterEdge: "#9a835f", lake: "#a9c9d4",
      admin: "#8a5f28", adminEdge: "rgba(138,95,40,.5)", hydro: "#2b6b92", ridge: "#4a7a58", peak: "#a4432a"
    }
  ];

  /* ---------- 河网与湖泊：取自 js/water.js（Natural Earth 1:10m，公有领域） ---------- */
  var WATER = window.TANGSHI_WATER || { rivers: [], lakes: [] };

  /* ---------- 山脉参照（简化折线，代码生成锯齿山形） ---------- */
  var RANGES = [
    { n: "天山", w: 1.2, pts: [[79, 42.2], [83, 43.0], [87, 43.4], [91, 43.2]] },
    { n: "昆仑", w: 1.3, pts: [[76, 36.2], [82, 35.7], [88, 35.9], [94, 36.3], [99, 36.0]] },
    { n: "祁连", w: 1.1, pts: [[95, 39.2], [98, 38.5], [101, 37.6]] },
    { n: "阴山", w: 1.0, pts: [[106, 41.0], [110, 41.5], [114, 41.6]] },
    { n: "燕山", w: 0.9, pts: [[115, 40.4], [117.5, 40.8], [119.5, 40.6]] },
    { n: "太行", w: 1.1, pts: [[113.4, 35.3], [113.9, 37.2], [114.3, 39.0]] },
    { n: "秦岭", w: 1.3, pts: [[105, 33.8], [108, 34.0], [111, 33.7], [113, 33.6]] },
    { n: "大巴", w: 1.0, pts: [[106, 32.2], [108.5, 31.8], [110.5, 31.3]] },
    { n: "横断", w: 1.2, pts: [[98.5, 30.5], [99.8, 27.5], [101, 25.5]] },
    { n: "南岭", w: 1.1, pts: [[110, 25.3], [113, 25.5], [116, 25.3]] },
    { n: "武夷", w: 0.9, pts: [[117, 27.8], [118, 26.5], [118.6, 25.2]] },
    { n: "罗霄", w: 0.9, pts: [[114, 29.5], [114.3, 27.5], [114.6, 26.0]] }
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
    base: "ink",
    grow: 1
  };

  var byId = {};
  var $ = function (id) { return document.getElementById(id); };
  var mapShell, tooltipEl, timeline, markers = [], map = null, ready = false;
  var skin = SKINS[0];
  var markerByKey = {}, markerRaf = null, clampRaf = null;
  var growRaf = null, resizeTimer = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function escLines(s) { return esc(s).replace(/\n/g, "<br>"); }

  function emptyFC() { return { type: "FeatureCollection", features: [] }; }

  /* ---------- GeoJSON 组装 ---------- */
  function geoFC() {
    var out = [];
    GEO.forEach(function (prov) {
      if (!prov.n) return;
      var polys = [];
      (prov.r || []).forEach(function (ring) {
        if (!ring || ring.length < 4) return;
        var coords = ring.map(function (pt) { return [pt[0], pt[1]]; });
        var a = coords[0], b = coords[coords.length - 1];
        if (a[0] !== b[0] || a[1] !== b[1]) coords.push([a[0], a[1]]);
        polys.push([coords]);
      });
      if (polys.length) out.push({ type: "Feature", properties: { n: prov.n || "" }, geometry: { type: "MultiPolygon", coordinates: polys } });
    });
    return { type: "FeatureCollection", features: out };
  }

  function waterFC() {
    return {
      lines: {
        type: "FeatureCollection",
        features: WATER.rivers.map(function (r) {
          return { type: "Feature", properties: { k: r.k, n: r.n }, geometry: { type: "LineString", coordinates: r.p } };
        })
      },
      polys: {
        type: "FeatureCollection",
        features: WATER.lakes.map(function (l) {
          return { type: "Feature", properties: { k: l.k, n: l.n }, geometry: { type: "Polygon", coordinates: [l.p] } };
        })
      }
    };
  }

  function gridFC() {
    var feats = [], lon, lat;
    var L0 = BOUNDS[0][0], L1 = BOUNDS[1][0], B0 = BOUNDS[0][1], B1 = BOUNDS[1][1];
    for (lon = 70; lon <= L1; lon += 5) feats.push(line([[lon, B0], [lon, B1]]));
    for (lat = 5; lat <= B1; lat += 5) feats.push(line([[L0, lat], [L1, lat]]));
    feats.push(line([[L0, 23.44], [L1, 23.44]]));
    feats.push(line([[L0, 38.0], [L1, 38.0]]));
    return { type: "FeatureCollection", features: feats };
    function line(c) { return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: c } }; }
  }

  /* 山脉：把简化折线加密后沿法线交替偏移，纯代码生成锯齿状"山脊"折线，
   * 不依赖任何图标或贴图，缩放时由 GPU 直接绘制矢量线段 */
  function densify(pts, step) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var n = Math.max(1, Math.round(Math.sqrt(dx * dx + dy * dy) / step));
      for (var k = 0; k < n; k++) out.push([a[0] + dx * k / n, a[1] + dy * k / n]);
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }

  function mountainFC() {
    var feats = [];
    RANGES.forEach(function (r) {
      var path = densify(r.pts, 0.22);
      var zig = [], amp = 0.17, k = 0;
      for (var i = 0; i < path.length; i++) {
        var a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / len, ny = dx / len;
        var sgn = (k++ % 2 === 0) ? 1 : -1;
        zig.push([path[i][0] + nx * amp * sgn, path[i][1] + ny * amp * sgn]);
      }
      feats.push({ type: "Feature", properties: { w: r.w, n: r.n }, geometry: { type: "LineString", coordinates: zig } });
    });
    return { type: "FeatureCollection", features: feats };
  }

  /* ---------- 行迹数据 ---------- */
  function visiblePoets() {
    return DATA.poets.filter(function (p) { return state.sel[p.id]; });
  }
  function stopVisible(s) {
    if (!state.onlyRange) return true;
    return s.year >= state.from && s.year <= state.to;
  }
  function sortedStops(p) {
    return p.stops.slice().sort(function (a, b) { return a.year - b.year; });
  }

  function truncate(coords, t) {
    if (t >= 1 || coords.length < 2) return coords;
    var segs = coords.length - 1;
    var full = segs * t;
    var n = Math.floor(full);
    var frac = full - n;
    var out = coords.slice(0, n + 1);
    if (!out.length) out = [coords[0]];
    if (n < segs) {
      var a = coords[n], b = coords[n + 1];
      out.push([a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac]);
    }
    return out;
  }

  /* 折线平滑：以相邻点中点为端点、原站点为控制点的分段二次贝塞尔
   * 好处是曲线始终落在站点凸包内，不会像样条那样过冲打结，观感接近真实行程轨迹 */
  var SMOOTH_PER = 11;

  function smoothPath(pts, per) {
    var n = pts.length;
    if (n < 3) return pts.slice();
    var mid = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    var out = [[pts[0][0], pts[0][1]]];
    for (var i = 1; i < n; i++) {
      var A = i === 1 ? pts[0] : mid(pts[i - 1], pts[i]);
      var B = i === n - 1 ? pts[n - 1] : mid(pts[i], pts[i + 1]);
      var C = pts[i];
      for (var k = 1; k <= per; k++) {
        var t = k / per, u = 1 - t;
        out.push([
          u * u * A[0] + 2 * u * t * C[0] + t * t * B[0],
          u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]
        ]);
      }
    }
    return out;
  }

  /* 每段等量采样，故 truncate 的"按段比例"正好等于"按行程进度"，播放动画无需另作处理 */
  var routeCache = { t: -1, lines: null, tips: null };

  function buildRoutes(t) {
    if (routeCache.t === t && routeCache.lines) return routeCache;
    var lines = [], tips = [];
    visiblePoets().forEach(function (p) {
      var seq = sortedStops(p).filter(stopVisible);
      if (seq.length < 2) return;
      var curve = smoothPath(seq.map(function (s) { return [s.lon, s.lat]; }), SMOOTH_PER);
      var coords = truncate(curve, t);
      if (coords.length < 2) return;
      lines.push({
        type: "Feature",
        properties: { color: p.color, name: p.name, pid: p.id },
        geometry: { type: "LineString", coordinates: coords }
      });
      tips.push({
        type: "Feature",
        properties: { color: p.color, pid: p.id },
        geometry: { type: "Point", coordinates: coords[coords.length - 1] }
      });
    });
    routeCache = { t: t, lines: lines, tips: tips };
    return routeCache;
  }

  function routeFC(t) {
    return { type: "FeatureCollection", features: buildRoutes(t).lines };
  }

  function tipFC(t) {
    return { type: "FeatureCollection", features: buildRoutes(t).tips };
  }

  function dotFC(t) {
    var tt = t === undefined ? 1 : t;
    var feats = [];
    visiblePoets().forEach(function (p) {
      var seq = sortedStops(p).filter(stopVisible);
      var keep = tt >= 1 ? seq.length : Math.min(seq.length, Math.max(1, Math.floor((seq.length - 1) * tt) + 1));
      seq.slice(0, keep).forEach(function (s) {
        feats.push({
          type: "Feature",
          properties: {
            pid: p.id, si: s._i, year: s.year, poet: p.name,
            place: s.place, modern: s.modern || "", event: s.event || "", color: p.color
          },
          geometry: { type: "Point", coordinates: [s.lon, s.lat] }
        });
      });
    });
    return { type: "FeatureCollection", features: feats };
  }

  /* ---------- 边界与相机 ---------- */
  function mercY(lat) {
    var s = Math.sin(lat * Math.PI / 180);
    return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
  }

  /* 视口刚好被图幅铺满所需的最小缩放：再缩小就会露出空白，故锁在此水位 */
  function coverZoom() {
    var w = mapShell ? mapShell.clientWidth : 0;
    var h = mapShell ? mapShell.clientHeight : 0;
    if (!w || !h) return HOME.zoom;
    var dLng = BOUNDS[1][0] - BOUNDS[0][0];
    var dY = Math.abs(mercY(BOUNDS[0][1]) - mercY(BOUNDS[1][1]));
    var zW = Math.log(w * 360 / (512 * dLng)) / Math.LN2;
    var zH = Math.log(h / (512 * dY)) / Math.LN2;
    return Math.min(MAX_ZOOM, Math.max(1, zW, zH));
  }

  function invMercY(y) {
    return Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
  }

  /* 把相机中心钉在图幅内：任何拖拽/缩放结束后，视口都不会越出图幅，
   * 因此不会再出现"拖到边缘只剩一片黑"的情况 */
  var clamping = false;
  function clampCenter() {
    if (!map || !mapShell || clamping) return;
    var w = mapShell.clientWidth, h = mapShell.clientHeight;
    if (!w || !h) return;
    var scale = 512 * Math.pow(2, map.getZoom());
    var halfLng = (w / scale) * 180;
    var halfMerc = (h / scale) / 2;
    var c = map.getCenter();
    var yTop = mercY(BOUNDS[1][1]), yBottom = mercY(BOUNDS[0][1]);
    var minLng = BOUNDS[0][0] + halfLng, maxLng = BOUNDS[1][0] - halfLng;
    var lng = minLng > maxLng ? (BOUNDS[0][0] + BOUNDS[1][0]) / 2 : Math.min(maxLng, Math.max(minLng, c.lng));
    var minY = yTop + halfMerc, maxY = yBottom - halfMerc;
    var cy = mercY(c.lat);
    var y = minY > maxY ? (yTop + yBottom) / 2 : Math.min(maxY, Math.max(minY, cy));
    var lat = Math.abs(y - cy) < 1e-9 ? c.lat : invMercY(y);
    if (Math.abs(lng - c.lng) > 1e-7 || Math.abs(lat - c.lat) > 1e-7) {
      clamping = true;
      map.jumpTo({ center: [lng, lat] });
      clamping = false;
    }
  }

  /* 允许的最小缩放：比"铺满图幅"低一档，缩小后看到纸面边缘而非空白 */
  function minZoomAllowed() {
    return Math.max(1, coverZoom() - ZOOM_SLACK);
  }

  function applyBounds() {
    if (!map) return;
    var z = minZoomAllowed();
    map.setMinZoom(z);
    if (map.getZoom() < z) map.jumpTo({ zoom: z });
    clampCenter();
  }

  function fitHome() {
    if (!map) return;
    map.stop();
    map.setMinZoom(minZoomAllowed());
    map.jumpTo({ center: HOME.center, zoom: coverZoom(), bearing: 0, pitch: 0 });
    clampCenter();
  }

  /* ---------- 地图 ---------- */
  function baseStyle() {
    return {
      version: 8,
      sources: {
        paper: {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "Polygon", coordinates: [PAPER] }
          }
        }
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": skin.sea } },
        { id: "paper-fill", type: "fill", source: "paper", paint: { "fill-color": skin.paper } }
      ]
    };
  }

  function initMap() {
    mapShell = $("mapShell");
    tooltipEl = $("tooltip");
    if (!HASGL) {
      $("statLine").textContent = "WebGL 引擎缺失：请确认 vendor/maplibre-gl.js 已就位";
      return;
    }
    map = new maplibregl.Map({
      container: "map",
      style: baseStyle(),
      center: HOME.center,
      zoom: coverZoom(),
      minZoom: minZoomAllowed(),
      fadeDuration: 80,
      maxZoom: MAX_ZOOM,
      renderWorldCopies: false,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      attributionControl: false
    });
    window.__map = map;
    map.on("load", function () {
      ready = true;
      addSources();
      addLayers();
      applySkin();
      fitHome();
      refresh();
      syncMarkers();
    });
    map.on("error", function () { /* 静默 */ });
    map.on("move", function () {
      if (clampRaf) return;
      clampRaf = requestAnimationFrame(function () { clampRaf = null; clampCenter(); });
    });
    map.on("moveend", function () { syncMarkers(); tuneZoom(); });

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(function () { applyBounds(); }).observe(mapShell);
    }
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applyBounds, 160);
    });
  }

  function addSources() {
    map.addSource("geo", { type: "geojson", data: geoFC(), tolerance: 0.35 });
    map.addSource("grid", { type: "geojson", data: gridFC(), tolerance: 0.5 });
    var water = waterFC();
    map.addSource("water-line", { type: "geojson", data: water.lines, tolerance: 0.4 });
    map.addSource("water-poly", { type: "geojson", data: water.polys, tolerance: 0.3 });
    map.addSource("ranges", { type: "geojson", data: mountainFC(), tolerance: 0.4 });
    map.addSource("route", { type: "geojson", data: emptyFC(), tolerance: 0.5, lineMetrics: true });
    map.addSource("tip", { type: "geojson", data: emptyFC() });
    map.addSource("dot", { type: "geojson", data: emptyFC() });
    map.addSource("frame", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [[
            [BOUNDS[0][0], BOUNDS[0][1]], [BOUNDS[1][0], BOUNDS[0][1]],
            [BOUNDS[1][0], BOUNDS[1][1]], [BOUNDS[0][0], BOUNDS[1][1]],
            [BOUNDS[0][0], BOUNDS[0][1]]
          ]]
        }
      }
    });
  }

  function addRouteImages() {
    function make(size, draw) {
      var c = document.createElement("canvas");
      c.width = size; c.height = size;
      var g = c.getContext("2d");
      g.clearRect(0, 0, size, size);
      draw(g, size);
      return g.getImageData(0, 0, size, size);
    }
    if (!map.hasImage("route-arrow")) {
      /* 双层 chevron（≫）：外层深墨压底、中层米白主体、内层细描边，代码逐笔绘制，不用任何图片素材 */
      map.addImage("route-arrow", make(46, function (g) {
        g.lineJoin = "round"; g.lineCap = "round";
        function chev(ox) {
          g.beginPath();
          g.moveTo(ox, 9); g.lineTo(ox + 16, 23); g.lineTo(ox, 37);
        }
        [6, 17].forEach(function (ox) {
          chev(ox); g.strokeStyle = "rgba(4,9,14,.90)"; g.lineWidth = 11.5; g.stroke();
          chev(ox); g.strokeStyle = "rgba(252,248,238,.97)"; g.lineWidth = 5.4; g.stroke();
          chev(ox); g.strokeStyle = "rgba(4,9,14,.42)"; g.lineWidth = 1.8; g.stroke();
        });
      }), { pixelRatio: 2 });
    }
    if (!map.hasImage("route-tip")) {
      map.addImage("route-tip", make(28, function (g) {
        g.beginPath(); g.arc(14, 14, 9.5, 0, Math.PI * 2);
        g.strokeStyle = "rgba(255,255,255,.94)"; g.lineWidth = 3.2; g.stroke();
        g.beginPath(); g.arc(14, 14, 3.2, 0, Math.PI * 2);
        g.fillStyle = "rgba(255,255,255,.94)"; g.fill();
      }), { pixelRatio: 2 });
    }
  }

  function addLayers() {
    addRouteImages();
    /* 陆块：省界多边形合并填色，海面即纸面底色，全部为矢量色块 */
    map.addLayer({
      id: "geo-fill", type: "fill", source: "geo",
      paint: { "fill-color": skin.land, "fill-opacity": 0.92 }
    });
    map.addLayer({
      id: "geo-line", type: "line", source: "geo",
      paint: { "line-color": skin.landStroke, "line-width": 1, "line-opacity": 0.95 }
    });
    map.addLayer({
      id: "range-line", type: "line", source: "ranges",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": skin.range,
        "line-width": ["get", "w"],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 2.5, 0.55, 5, 0.85, 8, 0.95]
      }
    });
    map.addLayer({
      id: "frame-line", type: "line", source: "frame",
      paint: {
        "line-color": skin.frame,
        "line-width": 1.1,
        "line-dasharray": [6, 5]
      }
    });
    map.addLayer({
      id: "grid-line", type: "line", source: "grid",
      paint: { "line-color": skin.grid, "line-width": 0.8, "line-dasharray": [4, 4] }
    });
    /* 水面：湖泊填色 + 岸线，河流双线（暗岸 + 亮面），按 Natural Earth scalerank 分级粗细 */
    var wW = function (base) {
      return ["interpolate", ["linear"], ["zoom"],
        2.5, ["case", ["<=", ["get", "k"], 1], base * 1.5, ["<=", ["get", "k"], 3], base * 0.85, base * 0.5],
        6, ["case", ["<=", ["get", "k"], 1], base * 2.8, ["<=", ["get", "k"], 3], base * 1.7, base * 1.0],
        10, ["case", ["<=", ["get", "k"], 1], base * 5.2, ["<=", ["get", "k"], 3], base * 3.0, base * 1.7]];
    };
    map.addLayer({
      id: "lake-fill", type: "fill", source: "water-poly",
      paint: { "fill-color": skin.lake, "fill-opacity": 0.82 }
    });
    map.addLayer({
      id: "lake-line", type: "line", source: "water-poly",
      paint: { "line-color": skin.water, "line-width": 0.7, "line-opacity": 0.45 }
    });
    map.addLayer({
      id: "river-casing", type: "line", source: "water-line",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": skin.waterEdge, "line-width": wW(3.4), "line-opacity": 0.55 }
    });
    map.addLayer({
      id: "river-fill", type: "line", source: "water-line",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": ["interpolate", ["linear"], ["zoom"],
          2.5, skin.water, 7, skin.water],
        "line-width": wW(2.0),
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 2.5, 0.6, 6, 0.86, 9, 0.94]
      }
    });
    /* 行迹：外氤氲 → 暗色描边 → 沿行进方向渐亮的线身 → 白色流光点线 */
    map.addLayer({
      id: "route-glow", type: "line", source: "route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 7, 6, 10, 9, 14],
        "line-opacity": 0.13
      }
    });
    map.addLayer({
      id: "route-casing", type: "line", source: "route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "rgba(4,9,14,.72)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 3.4, 6, 5.2, 9, 7],
        "line-opacity": 0.62
      }
    });
    map.addLayer({
      id: "route-line", type: "line", source: "route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 1.7, 6, 2.6, 9, 3.5],
        "line-opacity": 0.96
      }
    });
    map.addLayer({
      /* 贴边高光：窄白线加偏移，做出管状体积感，比纯平涂更像墨线勾边 */
      id: "route-hi", type: "line", source: "route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "rgba(255,255,255,.55)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.6, 9, 1.2],
        "line-offset": ["interpolate", ["linear"], ["zoom"], 3, -0.6, 9, -1.4],
        "line-opacity": 0.4
      }
    });
    map.addLayer({
      id: "route-sheen", type: "line", source: "route",
      layout: { "line-cap": "butt", "line-join": "round" },
      paint: {
        "line-color": "rgba(255,255,255,.72)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.7, 6, 1.0, 9, 1.3],
        "line-dasharray": [0.6, 4.2],
        "line-opacity": 0.42
      }
    });
    map.addLayer({
      id: "route-arrow", type: "symbol", source: "route",
      layout: {
        "symbol-placement": "line",
        "symbol-spacing": 92,
        "icon-image": "route-arrow",
        "icon-size": ["interpolate", ["linear"], ["zoom"], 3.4, 0.6, 6, 0.78, 9, 0.92],
        "icon-rotation-alignment": "map",
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
        "icon-padding": 0
      },
      paint: { "icon-opacity": 0.92 }
    });
    map.addLayer({
      id: "route-tip", type: "symbol", source: "tip",
      layout: {
        "icon-image": "route-tip",
        "icon-size": ["interpolate", ["linear"], ["zoom"], 3, 0.42, 6, 0.56, 9, 0.7],
        "icon-allow-overlap": true,
        "icon-ignore-placement": true
      },
      paint: { "icon-opacity": 0.85 }
    });
    map.addLayer({
      id: "dot-halo", type: "circle", source: "dot",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 6, 7, 11],
        "circle-color": ["get", "color"],
        "circle-opacity": 0.18
      }
    });
    map.addLayer({
      id: "dot", type: "circle", source: "dot",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 2.8, 7, 4.6],
        "circle-color": ["get", "color"],
        "circle-stroke-color": "#06101a",
        "circle-stroke-width": 1
      }
    });
  }

  /* ---------- 纸本皮肤（纯矢量，无瓦片/无贴图） ---------- */
  function applySkin() {
    if (!map || !ready) return;
    var found = null;
    SKINS.forEach(function (x) { if (x.id === state.base) found = x; });
    skin = found || SKINS[0];
    var set = function (id, k, v) { if (map.getLayer(id)) map.setPaintProperty(id, k, v); };
    set("bg", "background-color", skin.sea);
    set("paper-fill", "fill-color", skin.paper);
    set("geo-fill", "fill-color", skin.land);
    set("geo-fill", "fill-opacity", 0.92);
    set("geo-line", "line-color", skin.landStroke);
    ensureAdminLayer();
    ensureNineDash();
    set("jd-line", "line-color", skin.adminEdge);
    set("prov-line", "line-color", skin.adminEdge);
    set("prov-line", "line-opacity", skin.light ? 0.42 : 0.5);
    var shellEl = document.querySelector(".map-shell");
    if (shellEl) {
      shellEl.style.setProperty("--c-admin", skin.admin);
      shellEl.style.setProperty("--c-hydro", skin.hydro);
      shellEl.style.setProperty("--c-ridge", skin.ridge);
      shellEl.style.setProperty("--c-peak", skin.peak);
    }
    set("range-line", "line-color", skin.range);
    set("frame-line", "line-color", skin.frame);
    set("grid-line", "line-color", skin.grid);
    set("river-fill", "line-color", skin.water);
    set("river-casing", "line-color", skin.waterEdge);
    set("lake-fill", "fill-color", skin.lake);
    set("lake-line", "line-color", skin.water);
    /* 浅色纸上水要更实一点才能看清，深色底则压低亮度避免抢眼 */
    set("river-fill", "line-opacity", skin.light
      ? ["interpolate", ["linear"], ["zoom"], 2.5, 0.76, 6, 0.93]
      : ["interpolate", ["linear"], ["zoom"], 2.5, 0.6, 6, 0.86, 9, 0.94]);
    set("lake-fill", "fill-opacity", skin.light ? 0.9 : 0.82);
    if (map.getLayer("dot")) {
      map.setPaintProperty("dot", "circle-stroke-color", skin.light ? "#3a2c20" : "#06101a");
    }
    if (mapShell) {
      if (skin.light) mapShell.classList.add("light"); else mapShell.classList.remove("light");
    }
  }

  /* ---------- 刷新画面 ---------- */
  function refresh() {
    if (!map || !ready) return;
    routeCache.t = -1;
    if (map.getSource("route")) map.getSource("route").setData(routeFC(state.grow));
    if (map.getSource("tip")) map.getSource("tip").setData(tipFC(state.grow));
    if (map.getSource("dot")) map.getSource("dot").setData(dotFC(state.grow));
    ["route-glow", "route-casing", "route-line", "route-hi", "route-sheen", "route-arrow", "route-tip"].forEach(function (id) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", state.showRoute ? "visible" : "none");
    });
    if (map.getLayer("grid-line")) map.setLayoutProperty("grid-line", "visibility", state.showGrid ? "visible" : "none");
    ["lake-fill", "lake-line", "river-casing", "river-fill"].forEach(function (id) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", state.showRivers ? "visible" : "none");
    });
    updateStat();
    syncMarkers();
    tuneZoom();
    drawLegend();
    drawReadout();
    drawTimeline();
  }

  function updateStat() {
    var shown = 0;
    visiblePoets().forEach(function (p) {
      p.stops.forEach(function (s) { if (stopVisible(s)) shown += 1; });
    });
    var total = 0;
    DATA.poets.forEach(function (p) { total += p.stops.length; });
    $("statLine").textContent = "已选 " + visiblePoets().length + " 位诗人 · 显示 " + shown + " / " + total + " 个点位";
    $("globalMeta").textContent = "年份 " + Math.round(state.from) + " — " + Math.round(state.to) + " · 诗人 " + DATA.poets.length + " 位";
  }

  /* ---------- 地名标注（DOM Marker，增量更新 + 按缩放分级显隐） ---------- */
  function markerSpecs() {
    var out = [], seen = {};
    if (!map) return out;
    var z = map.getZoom();
    if (z < 3.0 || !state.showLabels) return out;
    var cap = z >= 5 ? 120 : 48;
    var poets = visiblePoets();
    for (var i = 0; i < poets.length && out.length < cap; i++) {
      var stops = poets[i].stops;
      for (var j = 0; j < stops.length && out.length < cap; j++) {
        var st = stops[j];
        if (!stopVisible(st) || seen[st.place]) continue;
        seen[st.place] = 1;
        out.push({ place: st.place, lon: st.lon, lat: st.lat });
      }
    }
    return out;
  }

  /* ---------- 山川湖海与行政区标注：按类型分色（省名金黄 / 水系青蓝 / 山脉青绿 / 名山赭红） ---------- */
  var SEA_LABELS = [
    { n: "渤海", lon: 119.9, lat: 38.7 },
    { n: "黄海", lon: 123.3, lat: 35.2 },
    { n: "东海", lon: 125.0, lat: 28.4 },
    { n: "南海", lon: 113.8, lat: 13.6 }
  ];
  var RIVER_LABELS = [
    { n: "黄河", lon: 110.6, lat: 34.75 },
    { n: "长江", lon: 114.4, lat: 30.55 },
    { n: "淮水", lon: 117.2, lat: 32.55 },
    { n: "汉水", lon: 112.2, lat: 32.1 },
    { n: "渭水", lon: 108.8, lat: 34.4 },
    { n: "泾水", lon: 107.9, lat: 35.05 },
    { n: "汾水", lon: 111.7, lat: 36.6 },
    { n: "洛水", lon: 112.5, lat: 34.55 },
    { n: "湘水", lon: 112.9, lat: 27.9 },
    { n: "赣江", lon: 115.05, lat: 27.6 },
    { n: "闽江", lon: 118.1, lat: 26.4 },
    { n: "珠江", lon: 113.3, lat: 23.55 },
    { n: "辽水", lon: 122.4, lat: 41.4 },
    { n: "黑水", lon: 126.6, lat: 48.6 },
    { n: "雅鲁藏布", lon: 89.6, lat: 29.35 },
    { n: "澜沧江", lon: 99.4, lat: 25.2 },
    { n: "怒江", lon: 98.9, lat: 26.6 },
    { n: "岷江", lon: 103.7, lat: 29.7 },
    { n: "嘉陵江", lon: 106.4, lat: 30.4 },
    { n: "钱塘江", lon: 120.3, lat: 30.0 },
    { n: "大运河", lon: 119.6, lat: 33.6 }
  ];
  var LAKE_LABELS = [
    { n: "洞庭湖", lon: 112.9, lat: 29.35 },
    { n: "彭蠡（鄱阳）", lon: 116.3, lat: 29.2 },
    { n: "太湖", lon: 120.2, lat: 31.2 },
    { n: "青海湖", lon: 100.2, lat: 36.9 },
    { n: "巢湖", lon: 117.4, lat: 31.6 },
    { n: "洪泽湖", lon: 118.7, lat: 33.3 },
    { n: "滇池", lon: 102.7, lat: 24.85 },
    { n: "洱海", lon: 100.2, lat: 25.85 },
    { n: "镜湖", lon: 120.55, lat: 30.02 }
  ];
  var PEAK_LABELS = [
    { n: "泰山", lon: 117.1, lat: 36.26 },
    { n: "华山", lon: 110.09, lat: 34.48 },
    { n: "衡山", lon: 112.7, lat: 27.25 },
    { n: "恒山", lon: 113.73, lat: 39.67 },
    { n: "嵩山", lon: 113.0, lat: 34.49 },
    { n: "黄山", lon: 118.17, lat: 30.13 },
    { n: "庐山", lon: 115.99, lat: 29.55 },
    { n: "峨眉山", lon: 103.33, lat: 29.52 },
    { n: "青城山", lon: 103.57, lat: 30.9 },
    { n: "终南山", lon: 108.9, lat: 33.95 },
    { n: "太白山", lon: 107.77, lat: 33.95 },
    { n: "武当山", lon: 111.0, lat: 32.4 },
    { n: "九华山", lon: 117.8, lat: 30.48 },
    { n: "天台山", lon: 121.05, lat: 29.2 },
    { n: "雁荡山", lon: 121.0, lat: 28.4 },
    { n: "罗浮山", lon: 114.06, lat: 23.28 },
    { n: "敬亭山", lon: 118.7, lat: 30.95 },
    { n: "北固山", lon: 119.45, lat: 32.2 }
  ];

  function shortProv(n) {
    return (n || "").replace(/维吾尔|壮族|回族|特别行政区|自治区|省|市|特别/g, "") || "";
  }
  function ringArea(ring) {
    var a = 0;
    for (var i = 0, n = ring.length - 1; i < n; i++) {
      a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    }
    return a / 2;
  }
  function polyCentroid(ring) {
    var a = 0, cx = 0, cy = 0;
    for (var i = 0, n = ring.length - 1; i < n; i++) {
      var x0 = ring[i][0], y0 = ring[i][1], x1 = ring[i + 1][0], y1 = ring[i + 1][1];
      var f = x0 * y1 - x1 * y0;
      a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
    }
    if (!a) return [ring[0][0], ring[0][1]];
    return [cx / (3 * a), cy / (3 * a)];
  }

  /* 山川湖海／行政区标注：按缩放分级放出，远景观轮廓、近景观细名 */
  function geoLabelSpecs() {
    var out = [];
    if (!map || !ready || !state.showLabels) return out;
    var z = map.getZoom();
    if (z >= 2.2) {
      var provs = [];
      GEO.forEach(function (prov) {
        var rings = prov.r || [], best = null, bestA = -1;
        for (var i = 0; i < rings.length; i++) {
          var a = Math.abs(ringArea(rings[i]));
          if (a > bestA) { bestA = a; best = rings[i]; }
        }
        if (!best || best.length < 3) return;
        var nm = shortProv(prov.n);
        if (!nm) return;
        provs.push({ nm: nm, c: polyCentroid(best), area: bestA });
      });
      /* 近景已经看得清边界，只保留主要大省的名称，把版面让给具体地名与山川 */
      if (z >= 6) {
        provs.sort(function (a, b) { return b.area - a.area; });
        provs = provs.slice(0, 18);
      }
      provs.forEach(function (q) {
        out.push({ place: "@p:" + q.nm, lon: q.c[0], lat: q.c[1], text: q.nm, cls: "lbl-admin", anchor: "center" });
      });
      if (z < 6 && state.showRivers) {
        SEA_LABELS.forEach(function (s) {
          out.push({ place: "@s:" + s.n, lon: s.lon, lat: s.lat, text: s.n, cls: "lbl-sea", anchor: "center" });
        });
      }
    }
    if (z >= 2.9) {
      RANGES.forEach(function (r) {
        var mid = r.pts[Math.floor(r.pts.length / 2)];
        out.push({ place: "@m:" + r.n, lon: mid[0], lat: mid[1], text: r.n, cls: "lbl-range", anchor: "center" });
      });
    }
    if (z >= 3.1 && state.showRivers) {
      RIVER_LABELS.forEach(function (r) {
        out.push({ place: "@w:" + r.n, lon: r.lon, lat: r.lat, text: r.n, cls: "lbl-water", anchor: "center" });
      });
      LAKE_LABELS.forEach(function (l) {
        out.push({ place: "@l:" + l.n, lon: l.lon, lat: l.lat, text: l.n, cls: "lbl-water", anchor: "center" });
      });
    }
    if (z >= 3.6) {
      PEAK_LABELS.forEach(function (k) {
        out.push({ place: "@k:" + k.n, lon: k.lon, lat: k.lat, text: "▲ " + k.n, cls: "lbl-peak", anchor: "center" });
      });
    }
    return out;
  }

  /* 南海断续线：单独虚线描边，不参与陆块填充 */
  function jdFC() {
    var feats = [];
    GEO.forEach(function (prov) {
      if (prov.n) return;
      (prov.r || []).forEach(function (ring) {
        if (!ring || ring.length < 2) return;
        var coords = ring.map(function (pt) { return [pt[0], pt[1]]; });
        var a = coords[0], b = coords[coords.length - 1];
        if (a[0] !== b[0] || a[1] !== b[1]) coords.push([a[0], a[1]]);
        feats.push({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } });
      });
    });
    return { type: "FeatureCollection", features: feats };
  }

  function ensureNineDash() {
    if (!map || !ready || map.getLayer("jd-line")) return;
    window.__map = map;
    if (!map.getSource("jd")) map.addSource("jd", { type: "geojson", data: jdFC() });
    var before = map.getLayer("range-line") ? "range-line" : undefined;
    map.addLayer({
      id: "jd-line", type: "line", source: "jd",
      layout: { "line-cap": "round" },
      paint: {
        "line-color": (skin && skin.adminEdge) || "rgba(160,130,80,.6)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2.5, 2.0, 5, 2.6, 8, 3.2],
        "line-dasharray": [3, 2.4], "line-opacity": 0.9
      }
    }, before);
  }

  /* 省级行政边界描边：单列一层，随缩放收放，与陆块轮廓区分 */
  function ensureAdminLayer() {
    if (!map || !ready || map.getLayer("prov-line")) return;
    var before = map.getLayer("range-line") ? "range-line" : undefined;
    map.addLayer({
      id: "prov-line", type: "line", source: "geo",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": (skin && skin.adminEdge) || "rgba(160,130,80,.5)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2.5, 0.45, 5, 0.9, 8, 1.6],
        "line-opacity": 0.5
      }
    }, before);
  }

  /* 只做差集增删，已存在的地名仅移动坐标——缩放/平移时不再整体重建 DOM */
  function syncMarkers() {
    if (!map || !ready) return;
    var specs = markerSpecs().concat(geoLabelSpecs());
    var keep = {};
    specs.forEach(function (sp) {
      keep[sp.place] = 1;
      var m = markerByKey[sp.place];
      if (m) { m.setLngLat([sp.lon, sp.lat]); return; }
      var el = document.createElement("div");
      el.className = sp.cls ? "map-label " + sp.cls : "map-label";
      el.textContent = sp.text || sp.place;
      markerByKey[sp.place] = new maplibregl.Marker({ element: el, anchor: sp.anchor || "top" }).setLngLat([sp.lon, sp.lat]).addTo(map);
    });
    Object.keys(markerByKey).forEach(function (k) {
      if (!keep[k]) { markerByKey[k].remove(); delete markerByKey[k]; }
    });
    markers = [];
  }

  /* 按缩放层级裁剪高开销图层：小比例尺下省掉箭头符号与光晕，缩放更跟手 */
  function tuneZoom() {
    if (!map || !ready) return;
    var z = map.getZoom();
    if (map.getLayer("route-arrow")) {
      map.setLayoutProperty("route-arrow", "visibility", (state.showRoute && z >= 3.4) ? "visible" : "none");
    }
    if (map.getLayer("dot-halo")) {
      map.setLayoutProperty("dot-halo", "visibility", z >= 3.6 ? "visible" : "none");
    }
    if (map.getLayer("prov-line")) {
      map.setPaintProperty("prov-line", "line-opacity", z < 3 ? 0.34 : (z >= 6 ? 0.6 : 0.46));
    }
    if (map.getLayer("range-line")) {
      map.setPaintProperty("range-line", "line-opacity", z < 3.2 ? 0.5 : (z >= 6 ? 0.92 : 0.72));
    }
    /* 光晕层只在近景有意义，远景关掉可省一整轮带宽填充 */
    if (map.getLayer("route-glow")) {
      map.setLayoutProperty("route-glow", "visibility", (state.showRoute && z >= 3.8) ? "visible" : "none");
    }
    if (map.getLayer("route-sheen")) {
      map.setLayoutProperty("route-sheen", "visibility", (state.showRoute && z >= 4.2) ? "visible" : "none");
    }
    /* 河网分级：远景只留大河大湖，近景放出支流与小湖，避免顶点爆炸 */
    var kLimit = z < 3.2 ? 2 : z < 4.2 ? 3 : z < 5.5 ? 5 : z < 7 ? 7 : 9;
    ["river-fill", "river-casing", "lake-fill", "lake-line"].forEach(function (id) {
      if (map.getLayer(id)) map.setFilter(id, ["<=", ["get", "k"], kLimit]);
    });
  }

  function scheduleMarkers() {
    if (markerRaf) return;
    markerRaf = requestAnimationFrame(function () { markerRaf = null; syncMarkers(); });
  }

  /* ---------- 悬停与点击 ---------- */
  function bindHover() {
    map.on("mousemove", "dot", function (e) {
      var f = e.features && e.features[0];
      if (!f) return;
      var pr = f.properties;
      var r = mapShell.getBoundingClientRect();
      tooltipEl.innerHTML =
        '<div style="color:#c9a24a;font-size:12px">' + pr.year + " 年 · " + esc(pr.poet) + "</div>" +
        "<div>" + esc(pr.place) + (pr.modern ? "（" + esc(pr.modern) + "）" : "") + "</div>" +
        (pr.event ? '<div style="color:#8aa0b4;margin-top:2px">' + esc(pr.event) + "</div>" : "") +
        '<div style="color:#c9a24a;margin-top:3px;font-size:11px">点击查看此地诗词</div>';
      tooltipEl.hidden = false;
      var left = e.point.x + 14;
      if (left > r.width - 250) left = Math.max(6, e.point.x - 240);
      tooltipEl.style.left = left + "px";
      tooltipEl.style.top = Math.max(e.point.y - 52, 6) + "px";
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "dot", function () {
      tooltipEl.hidden = true;
      map.getCanvas().style.cursor = "";
    });
    map.on("click", "dot", function (e) {
      var f = e.features && e.features[0];
      if (!f) return;
      var p = byId[f.properties.pid];
      if (!p) return;
      var s = p.stops[f.properties.si];
      if (s) openPoet(s);
    });
  }

  /* ---------- 诗人弹窗 ---------- */
  function lifeText(life) {
    if (life && Object.prototype.toString.call(life) === "[object Array]") return life[0] + " — " + life[1];
    return life ? String(life) : "";
  }

  function poemsOf(p, works) {
    if (!POEMS || !POEMS.poets) return [];
    var lib = POEMS.poets[p.name];
    if (!lib || !lib.poems || !lib.poems.length) return [];
    var picked = [];
    (works || []).forEach(function (t) {
      var key = String(t).replace(/[《》]/g, "");
      for (var i = 0; i < lib.poems.length; i++) {
        if (String(lib.poems[i].title).replace(/[《》]/g, "") === key) { picked.push(lib.poems[i]); return; }
      }
    });
    if (picked.length) return picked;
    return lib.poems.slice(0, 2);
  }

  function openPoet(s) {
    var p = s._poet;
    if (!p) return;
    var html = "<h3>" + esc(p.name) + " · " + esc(s.place) + "</h3>" +
      '<div class="sub">' + esc(p.dynasty) + " · " + esc(lifeText(p.life)) + " · 行迹第 " + (s._i + 1) + " 站</div>" +
      '<div class="kv"><b>年份</b><span>' + s.year + " 年</span></div>" +
      '<div class="kv"><b>今地</b><span>' + esc(s.modern || s.place) + "</span></div>" +
      '<div class="kv"><b>事略</b><span>' + esc(s.event || "—") + "</span></div>" +
      '<div class="kv"><b>此地</b><span><button class="place-link" data-place="' + esc(s.place) + '">看「' +
      esc(s.place) + "」全部诗词（" + placeIndex(s.place).length + " 次行迹）</button></span></div>";

    var ps = poemsOf(p, s.works);
    ps.forEach(function (w) {
      html += '<div class="poem"><div class="ttl">《' + esc(w.title) + "》</div>" + escLines(w.text) + "</div>";
    });
    if (!ps.length && s.works && s.works.length) {
      html += '<div class="kv"><b>相关</b><span>' + esc(s.works.join("、")) + "</span></div>";
    }
    html += '<div class="kv" style="margin-top:14px"><b>诗人</b><span>' + esc(p.intro || "—") + "</span></div>";
    $("modalBody").innerHTML = html;
    $("modal").hidden = false;
  }

  /* 同一地点在全书里的所有行迹，按年份升序，便于"看图又看诗" */
  function placeIndex(place) {
    var rows = [];
    DATA.poets.forEach(function (p) {
      (p.stops || []).forEach(function (st) {
        if (st.place === place) rows.push({ poet: p, stop: st });
      });
    });
    rows.sort(function (a, b) { return a.stop.year - b.stop.year; });
    return rows;
  }

  function openPlace(place) {
    var rows = placeIndex(place);
    if (!rows.length) return;
    var years = rows.map(function (r) { return r.stop.year; });
    var html = "<h3>" + esc(place) + " · 此地诗词</h3>" +
      '<div class="sub">' + esc(rows[0].stop.modern || place) + " · " + rows.length + " 次行迹 · " +
      Math.min.apply(null, years) + "—" + Math.max.apply(null, years) + " 年</div>";
    var shown = 0;
    rows.forEach(function (r) {
      if (shown >= 14) return;
      var ps = poemsOf(r.poet, r.stop.works);
      if (!ps.length) {
        shown += 1;
        html += '<div class="kv"><b>' + esc(r.poet.name) + " · " + r.stop.year + " 年</b><span>" +
          esc(r.stop.event || "—") +
          (r.stop.works && r.stop.works.length ? "（相关：" + esc(r.stop.works.join("、")) + "）" : "") + "</span></div>";
        return;
      }
      ps.forEach(function (w) {
        if (shown >= 14) return;
        shown += 1;
        html += '<div class="poem"><div class="ttl">《' + esc(w.title) + "》" +
          '<span class="by">' + esc(r.poet.name) + " · " + r.stop.year + " 年</span></div>" +
          escLines(w.text) + "</div>";
      });
    });
    if (shown >= 14) html += '<div class="sub" style="margin-top:10px">已列前 14 首，点侧栏诗人可看其完整行迹</div>';
    $("modalBody").innerHTML = html;
    $("modal").hidden = false;
  }

  function closeModal() { $("modal").hidden = true; }

  /* ---------- 侧栏 ---------- */
  var poetFilter = "";

  function renderPoetList() {
    var box = $("poetList");
    if (!box) return;
    var kw = (poetFilter || "").trim().toLowerCase();
    box.innerHTML = "";
    var order = [["唐", "唐"], ["宋", "宋"], ["其他", "其他"]];
    var buckets = { "唐": [], "宋": [], "其他": [] };
    DATA.poets.forEach(function (p) {
      var g = (p.dynasty === "唐" || p.dynasty === "宋") ? p.dynasty : "其他";
      if (kw) {
        var hay = p.name + " " + (p.intro || "") + " " + (p.stops || []).map(function (s) {
          return (s.place || "") + " " + (s.modern || "") + " " + (s.event || "");
        }).join(" ");
        if (hay.toLowerCase().indexOf(kw) < 0) return;
      }
      buckets[g].push(p);
    });
    var shown = 0;
    order.forEach(function (g) {
      var arr = buckets[g[0]];
      if (!arr.length) return;
      var hd = document.createElement("div");
      hd.className = "group-h";
      hd.textContent = g[1] + " · " + arr.length + " 位";
      box.appendChild(hd);
      arr.forEach(function (p) {
        shown++;
        var row = document.createElement("div");
        row.className = "poet-item" + (state.sel[p.id] ? " on" : "");
        row.setAttribute("data-id", p.id);
        row.innerHTML = '<span class="dot" style="background:' + p.color + ';color:' + p.color + '"></span>' +
          '<span class="nm">' + esc(p.name) + '</span>' +
          '<span class="plife">' + esc(lifeText(p.life)) + "</span>" +
          '<button class="loc" type="button" title="定位足迹" aria-label="定位足迹">◎</button>';
        row.addEventListener("click", function () {
          state.sel[p.id] = !state.sel[p.id];
          row.className = "poet-item" + (state.sel[p.id] ? " on" : "");
          refresh();
        });
        var locBtn = row.querySelector(".loc");
        if (locBtn) locBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (!state.sel[p.id]) { state.sel[p.id] = true; refresh(); }
          fitPoet(p);
        });
        box.appendChild(row);
      });
    });
    if (!shown) {
      var e = document.createElement("div");
      e.className = "poet-empty";
      e.textContent = "没有匹配的诗人";
      box.appendChild(e);
    }
  }

  /* 把视野收到某位诗人的足迹范围，避免在廿八人里逐点找 */
  function fitPoet(p) {
    if (!map || !p || !p.stops || !p.stops.length) return;
    var minLon = 1e9, maxLon = -1e9, minLat = 1e9, maxLat = -1e9;
    p.stops.forEach(function (st) {
      minLon = Math.min(minLon, st.lon); maxLon = Math.max(maxLon, st.lon);
      minLat = Math.min(minLat, st.lat); maxLat = Math.max(maxLat, st.lat);
    });
    if (maxLon - minLon < 0.8) { minLon -= 0.8; maxLon += 0.8; }
    if (maxLat - minLat < 0.6) { minLat -= 0.6; maxLat += 0.6; }
    map.fitBounds([[minLon, minLat], [maxLon, maxLat]], { padding: 96, duration: 720, maxZoom: 6.6 });
  }

  function buildPoetList() { renderPoetList(); }

  function refreshList() {
    Array.prototype.forEach.call(document.querySelectorAll(".poet-item"), function (el) {
      var id = el.getAttribute("data-id");
      el.className = "poet-item" + (state.sel[id] ? " on" : "");
    });
  }

  function buildBaseSelect() {
    var sel = $("baseSelect");
    sel.innerHTML = "";
    SKINS.forEach(function (b) {
      var o = document.createElement("option");
      o.value = b.id;
      o.textContent = b.label;
      if (b.id === state.base) o.selected = true;
      sel.appendChild(o);
    });
  }

  function bindControls() {
    var rf = $("rangeFrom"), rt = $("rangeTo");
    rf.min = rt.min = DATA.range[0];
    rf.max = rt.max = DATA.range[1];
    rf.value = state.from;
    rt.value = state.to;

    rf.addEventListener("input", function () {
      state.from = Math.min(+rf.value, state.to);
      rf.value = state.from;
      refresh();
    });
    rt.addEventListener("input", function () {
      state.to = Math.max(+rt.value, state.from);
      rt.value = state.to;
      refresh();
    });

    $("onlySelectedRange").addEventListener("change", function (e) {
      state.onlyRange = e.target.checked;
      refresh();
    });
    $("showRoute").addEventListener("change", function (e) { state.showRoute = e.target.checked; refresh(); });
    $("showLabels").addEventListener("change", function (e) { state.showLabels = e.target.checked; syncMarkers(); });
    $("showGrid").addEventListener("change", function (e) { state.showGrid = e.target.checked; refresh(); });
    $("showRivers").addEventListener("change", function (e) { state.showRivers = e.target.checked; refresh(); });

    $("baseSelect").addEventListener("change", function (e) {
      state.base = e.target.value;
      applySkin();
    });

    var searchEl = $("poetSearch");
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        poetFilter = searchEl.value || "";
        renderPoetList();
      });
    }

    var zi = $("btnZoomIn");
    if (zi) zi.addEventListener("click", function () { if (map) map.zoomIn({ duration: 220 }); });
    var zo = $("btnZoomOut");
    if (zo) zo.addEventListener("click", function () { if (map) map.zoomOut({ duration: 220 }); });
    var bh = $("btnHome");
    if (bh) bh.addEventListener("click", function () { fitHome(); syncMarkers(); });

    var bs = $("btnSide");
    if (bs) bs.addEventListener("click", function (e) {
      e.stopPropagation();
      document.body.classList.toggle("side-open");
    });
    var stageEl = document.querySelector(".stage");
    if (stageEl) stageEl.addEventListener("click", function () {
      if (document.body.classList.contains("side-open")) document.body.classList.remove("side-open");
    });

    $("btnAll").addEventListener("click", function () {
      DATA.poets.forEach(function (p) { state.sel[p.id] = true; });
      refreshList();
      refresh();
    });
    $("btnNone").addEventListener("click", function () {
      DATA.poets.forEach(function (p) { state.sel[p.id] = false; });
      refreshList();
      refresh();
    });

    $("btnPlay").addEventListener("click", function () { state.playing ? stopPlay() : togglePlay(); });
    $("btnReset").addEventListener("click", resetView);

    if ($("modalBody")) {
      $("modalBody").addEventListener("click", function (e) {
        var t = e.target && e.target.closest ? e.target.closest("[data-place]") : null;
        if (t) openPlace(t.getAttribute("data-place"));
      });
    }
    $("modalClose").addEventListener("click", closeModal);
    $("modal").addEventListener("click", function (e) { if (e.target === $("modal")) closeModal(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeModal(); return; }
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (!map) return;
      if (e.key === "+" || e.key === "=") { map.zoomIn({ duration: 200 }); e.preventDefault(); }
      else if (e.key === "-" || e.key === "_") { map.zoomOut({ duration: 200 }); e.preventDefault(); }
      else if (e.key === "0") { fitHome(); syncMarkers(); e.preventDefault(); }
      else if (e.key === " ") { $("btnPlay").click(); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { map.panBy([-100, 0], { duration: 160 }); e.preventDefault(); }
      else if (e.key === "ArrowRight") { map.panBy([100, 0], { duration: 160 }); e.preventDefault(); }
      else if (e.key === "ArrowUp") { map.panBy([0, -80], { duration: 160 }); e.preventDefault(); }
      else if (e.key === "ArrowDown") { map.panBy([0, 80], { duration: 160 }); e.preventDefault(); }
    });
  }

  /* ---------- 图例 / 读数 / 时间轴 ---------- */
  function drawLegend() {
    var box = $("legend");
    var fixed = [
      { c: "var(--c-admin,#e8c479)", t: "行政区名" },
      { c: "var(--c-hydro,#7fc9ec)", t: "江河湖海" },
      { c: "var(--c-ridge,#93c9a6)", t: "山脉" },
      { c: "var(--c-peak,#e99368)", t: "名山" }
    ].map(function (f) {
      return '<span class="lg"><i style="background:' + f.c + ';color:' + f.c + '"></i>' + f.t + "</span>";
    }).join("");
    var ps = visiblePoets().slice(0, 10);
    if (!ps.length) { box.innerHTML = fixed + '<span class="none">未选诗人</span>'; return; }
    box.innerHTML = fixed + ps.map(function (p) {
      return '<span class="lg"><i style="background:' + p.color + ';color:' + p.color + '"></i>' + esc(p.name) + "</span>";
    }).join("");
  }

  function drawReadout() {
    $("yearFrom").textContent = Math.round(state.from);
    $("yearTo").textContent = Math.round(state.to);
    var span = DATA.range[1] - DATA.range[0] || 1;
    var pct = Math.max(0, Math.min(100, ((state.to - DATA.range[0]) / span) * 100));
    $("progressBar").style.width = pct + "%";
  }

  /* ---------- 年份图表 ---------- */
  var TL_PAD = 12;

  function tlWidth() {
    return Math.max(320, (timeline && timeline.clientWidth) || 900);
  }
  function tlHeight() {
    return Math.max(50, (timeline && timeline.clientHeight) || 84);
  }
  function tlAxisY() {
    return tlHeight() - 30;
  }
  function tlX(year, W) {
    var a = DATA.range[0], b = DATA.range[1];
    var inner = Math.max(1, W - TL_PAD * 2);
    return TL_PAD + ((year - a) / (b - a)) * inner;
  }
  function tlYearAt(clientX) {
    var r = timeline.getBoundingClientRect();
    var W = r.width || 900;
    var a = DATA.range[0], b = DATA.range[1];
    var inner = Math.max(1, W - TL_PAD * 2);
    var k = (clientX - r.left - TL_PAD) / inner;
    k = Math.max(0, Math.min(1, k));
    return a + k * (b - a);
  }

  /* 每个十年一格的诗人点位分布，用于让年份轴上"哪里有诗"一眼可辨 */
  var binCache = null;
  function yearBins() {
    if (binCache) return binCache;
    var a = DATA.range[0], b = DATA.range[1], step = 10;
    var n = Math.floor((b - a) / step) + 1;
    var bins = [];
    for (var i = 0; i < n; i++) bins.push(0);
    DATA.poets.forEach(function (p) {
      p.stops.forEach(function (st) {
        var k = Math.floor((st.year - a) / step);
        if (k >= 0 && k < n) bins[k] += 1;
      });
    });
    var max = 1;
    bins.forEach(function (v) { if (v > max) max = v; });
    binCache = { bins: bins, step: step, max: max };
    return binCache;
  }

  function drawTimeline() {
    if (!timeline) return;
    var W = tlWidth(), H = tlHeight();
    var a = DATA.range[0], b = DATA.range[1];
    var axisY = tlAxisY();
    var binBase = axisY - 3;
    var hist = yearBins();
    var maxBinH = Math.max(10, binBase - 30);
    var xf = tlX(state.from, W), xt = tlX(state.to, W);
    var o = [];
    o.push('<svg viewBox="0 0 ' + W + " " + H + '" width="100%" height="100%" style="display:block" font-family="PingFang SC,Microsoft YaHei,system-ui,sans-serif">');

    /* 朝代分段底纹 */
    [{ n: "唐", s: 618, e: 907 }, { n: "五代", s: 907, e: 960 }, { n: "宋", s: 960, e: 1279 }].forEach(function (era) {
      var s0 = Math.max(a, era.s), e0 = Math.min(b, era.e);
      if (e0 <= s0) return;
      var x0 = tlX(s0, W), x1 = tlX(e0, W);
      o.push('<rect x="' + x0.toFixed(1) + '" y="4" width="' + Math.max(0, x1 - x0).toFixed(1) + '" height="15" fill="rgba(255,255,255,.035)"/>');
      if (x1 - x0 > 52) {
        o.push('<text x="' + ((x0 + x1) / 2).toFixed(1) + '" y="16" fill="#9db1c4" font-size="11" letter-spacing="2" text-anchor="middle">' + era.n + "</text>");
      }
    });

    /* 已选年份区间 */
    o.push('<rect x="' + xf.toFixed(1) + '" y="21" width="' + Math.max(0, xt - xf).toFixed(1) + '" height="' + (axisY - 21).toFixed(1) + '" fill="rgba(211,170,84,.13)"/>');

    /* 十年分布柱 */
    var bw = (W - TL_PAD * 2) / hist.bins.length;
    hist.bins.forEach(function (v, i) {
      var y0 = a + i * hist.step;
      var bx = (tlX(y0, W) + 1).toFixed(1);
      var bwid = Math.max(1.5, bw - 2).toFixed(1);
      if (!v) {
        /* 没有点位的十年也留一条透明点击带，点哪一段都能跳过去 */
        o.push('<rect class="bin" x="' + bx + '" y="' + (binBase - maxBinH).toFixed(1) + '" width="' + bwid +
          '" height="' + maxBinH.toFixed(1) + '" fill="rgba(0,0,0,0)" data-bin="' + y0 + '"/>');
        return;
      }
      var hh = Math.max(2, (v / hist.max) * maxBinH);
      var on = y0 >= state.from - hist.step && y0 <= state.to;
      o.push('<rect class="bin" x="' + bx + '" y="' + (binBase - hh).toFixed(1) +
        '" width="' + bwid + '" height="' + hh.toFixed(1) +
        '" fill="' + (on ? "rgba(214,176,96,.62)" : "rgba(150,168,184,.28)") + '" data-bin="' + y0 + '"/>');
    });

    /* 整列命中带：柱子再矮也能点中对应十年 */
    hist.bins.forEach(function (v, i) {
      var y0 = a + i * hist.step;
      o.push('<rect class="bin" x="' + (tlX(y0, W) + 1).toFixed(1) + '" y="21" width="' +
        Math.max(1.5, bw - 2).toFixed(1) + '" height="' + (axisY - 21).toFixed(1) +
        '" fill="rgba(0,0,0,0)" data-bin="' + y0 + '"/>');
    });

    /* 区间外压暗，强化"当前选区"感知 */
    var shade = "rgba(6,11,17,.5)";
    if (xf > TL_PAD) o.push('<rect x="' + TL_PAD + '" y="21" width="' + (xf - TL_PAD).toFixed(1) + '" height="' + (axisY - 21).toFixed(1) + '" fill="' + shade + '"/>');
    if (xt < W - TL_PAD) o.push('<rect x="' + xt.toFixed(1) + '" y="21" width="' + (W - TL_PAD - xt).toFixed(1) + '" height="' + (axisY - 21).toFixed(1) + '" fill="' + shade + '"/>');

    /* 轴线与刻度 */
    o.push('<line x1="' + TL_PAD + '" y1="' + axisY + '" x2="' + (W - TL_PAD) + '" y2="' + axisY + '" stroke="#465d75" stroke-width="1"/>');
    var stepY = (b - a) > 420 ? 100 : 50;
    for (var yr = Math.ceil(a / stepY) * stepY; yr <= b; yr += stepY) {
      var xx = tlX(yr, W);
      o.push('<line x1="' + xx.toFixed(1) + '" y1="' + axisY + '" x2="' + xx.toFixed(1) + '" y2="' + (axisY + 5) + '" stroke="#54708c" stroke-width="1"/>');
      o.push('<text x="' + xx.toFixed(1) + '" y="' + (axisY + 20) + '" fill="#aec2d4" font-size="12" text-anchor="middle">' + yr + "</text>");
    }

    /* 播放游标 */
    if (state.grow > 0 && state.grow < 1) {
      var gx = tlX(a + (b - a) * state.grow, W);
      o.push('<line x1="' + gx.toFixed(1) + '" y1="21" x2="' + gx.toFixed(1) + '" y2="' + axisY + '" stroke="#5bbfa3" stroke-width="1.3" stroke-dasharray="3 3"/>');
      o.push('<circle cx="' + gx.toFixed(1) + '" cy="21" r="3.2" fill="#5bbfa3"/>');
    }

    /* 区间双把手：实心金环＋深色描边，深底下始终醒目 */
    [[xf, "from"], [xt, "to"]].forEach(function (h) {
      var hx = h[0].toFixed(1);
      o.push('<line x1="' + hx + '" y1="19" x2="' + hx + '" y2="' + axisY + '" stroke="rgba(242,215,159,.65)" stroke-width="1.4"/>');
      o.push('<circle cx="' + hx + '" cy="' + axisY + '" r="8.5" fill="rgba(242,215,159,.16)"/>');
      o.push('<circle cx="' + hx + '" cy="' + axisY + '" r="6.6" fill="#f2d79f" stroke="#0b141d" stroke-width="2"/>');
      o.push('<circle cx="' + hx + '" cy="' + axisY + '" r="2.1" fill="#0b141d"/>');
    });

    /* 悬停读数层 */
    o.push('<g id="tlHover" style="opacity:0;pointer-events:none"><line id="tlHoverLine" x1="0" y1="19" x2="0" y2="' + axisY +
      '" stroke="#8ea6bd" stroke-width="1" stroke-dasharray="2 3"/><rect id="tlHoverBox" x="0" y="0" width="56" height="18" rx="4" fill="rgba(9,15,22,.94)" stroke="#43596f"/><text id="tlHoverTxt" x="0" y="0" fill="#eaf1f8" font-size="11" text-anchor="middle"></text></g>');
    o.push("</svg>");
    timeline.innerHTML = o.join("");
  }

  /* 分布柱以十年为一格，与 yearBins() 保持一致 */
  var TL_STEP = 10;

  /* 某个地点落在哪一个十年：供悬停读数与点击跳转共用 */
  function tlBinInfo(year) {
    var d0 = Math.floor(year / TL_STEP) * TL_STEP, d1 = d0 + TL_STEP;
    var points = 0, poets = 0;
    DATA.poets.forEach(function (p) {
      var hit = 0;
      (p.stops || []).forEach(function (st) { if (st.year >= d0 && st.year < d1) { hit++; } });
      if (hit) { points += hit; poets++; }
    });
    return { from: d0, to: d1, points: points, poets: poets };
  }

  function moveHover(clientX) {
    if (!timeline) return;
    var g = timeline.querySelector("#tlHover");
    if (!g) return;
    var r = timeline.getBoundingClientRect();
    var x = Math.max(2, Math.min(r.width - 2, clientX - r.left));
    var yr = Math.round(tlYearAt(clientX));
    var axisY = tlAxisY();
    var line = g.querySelector("#tlHoverLine");
    var box = g.querySelector("#tlHoverBox");
    var txt = g.querySelector("#tlHoverTxt");
    if (!line || !box || !txt) return;
    line.setAttribute("x1", x); line.setAttribute("x2", x); line.setAttribute("y2", axisY);
    box.setAttribute("x", x - 28); box.setAttribute("y", 1);
    var info = tlBinInfo(yr);
    var label = yr + " 年 · " + info.points + " 点位 / " + info.poets + " 位";
    var wBox = label.length * 7.2 + 16;
    var bx = Math.max(1, Math.min(r.width - wBox - 1, x - wBox / 2));
    box.setAttribute("width", wBox.toFixed(1));
    box.setAttribute("x", bx.toFixed(1));
    txt.setAttribute("x", (bx + wBox / 2).toFixed(1)); txt.setAttribute("y", 13);
    txt.textContent = label;
    g.style.opacity = 1;
  }

  function bindTimeline() {
    if (!timeline) return;
    var dragging = null;
    function apply(y) {
      var yy = Math.round(y);
      if (dragging === "from") state.from = Math.max(DATA.range[0], Math.min(yy, state.to - 5));
      else state.to = Math.min(DATA.range[1], Math.max(yy, state.from + 5));
      $("rangeFrom").value = state.from;
      $("rangeTo").value = state.to;
      refresh();
    }
    function jumpDecade(y0) {
      var a0 = DATA.range[0], b0 = DATA.range[1];
      state.from = Math.max(a0, y0);
      state.to = Math.min(b0, y0 + TL_STEP);
      if (state.to - state.from < 5) state.to = Math.min(b0, state.from + TL_STEP);
      $("rangeFrom").value = state.from;
      $("rangeTo").value = state.to;
      refresh();
    }
    var downX = 0, binFrom = null, moved = false;
    timeline.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      downX = ev.clientX; moved = false;
      var t = ev.target;
      binFrom = t && t.getAttribute ? t.getAttribute("data-bin") : null;
      var y = tlYearAt(ev.clientX);
      dragging = Math.abs(y - state.from) <= Math.abs(y - state.to) ? "from" : "to";
      /* 落在分布柱上：先不动把手，抬手时判定是"跳到该十年"还是"拖动" */
      if (binFrom === null) apply(y);
      ev.preventDefault();
    });
    window.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      if (Math.abs(ev.clientX - downX) > 4) { moved = true; binFrom = null; }
      if (binFrom === null) apply(tlYearAt(ev.clientX));
    });
    window.addEventListener("pointerup", function (ev) {
      if (dragging && binFrom !== null && !moved) { jumpDecade(+binFrom); }
      dragging = null; binFrom = null;
    });
    window.addEventListener("pointercancel", function () { dragging = null; binFrom = null; });
    timeline.addEventListener("mousemove", function (ev) { moveHover(ev.clientX); });
    timeline.addEventListener("mouseleave", function () {
      var g = timeline.querySelector("#tlHover");
      if (g) g.style.opacity = 0;
    });
    var tlTimer = null;
    window.addEventListener("resize", function () {
      if (tlTimer) clearTimeout(tlTimer);
      tlTimer = setTimeout(function () { drawTimeline(); }, 130);
    });
  }

  /* ---------- 播放 ---------- */
  function animateGrow(from, to, dur, done) {
    var t0 = performance.now();
    if (growRaf) cancelAnimationFrame(growRaf);
    function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      state.grow = from + (to - from) * e;
      if (map && ready) {
        routeCache.t = -1;
        if (map.getSource("route")) map.getSource("route").setData(routeFC(state.grow));
        if (map.getSource("tip")) map.getSource("tip").setData(tipFC(state.grow));
        if (map.getSource("dot")) map.getSource("dot").setData(dotFC(state.grow));
      }
      if (k < 1) growRaf = requestAnimationFrame(step);
      else if (done) done();
    }
    growRaf = requestAnimationFrame(step);
  }

  var playRaf = null;
  var PLAY_MS = 30000;

  function togglePlay() {
    if (state.playing) { stopPlay(); return; }
    state.playing = true;
    state._t = performance.now();
    $("btnPlay").textContent = "\u23f8 \u6682\u505c";
    state.from = DATA.range[0];
    state.to = DATA.range[0];
    $("rangeFrom").value = state.from;
    $("rangeTo").value = state.to;
    state.grow = 1;
    refresh();
    playRaf = requestAnimationFrame(playLoop);
  }

  function playLoop() {
    if (!state.playing) return;
    var now = performance.now();
    var dt = now - (state._t || now);
    state._t = now;
    var perMs = (DATA.range[1] - DATA.range[0]) / PLAY_MS;
    state.to = Math.min(DATA.range[1], state.to + perMs * dt);
    $("rangeTo").value = Math.round(state.to);
    if (map && ready) {
      if (map.getSource("route")) map.getSource("route").setData(routeFC(1));
      if (map.getSource("dot")) map.getSource("dot").setData(dotFC());
    }
    updateStat(); drawReadout(); drawTimeline();
    if (state.to >= DATA.range[1]) { stopPlay(); return; }
    playRaf = requestAnimationFrame(playLoop);
  }

  function stopPlay() {
    state.playing = false;
    if (playRaf) { cancelAnimationFrame(playRaf); playRaf = null; }
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    $("btnPlay").textContent = "\u25b6 \u6309\u5e74\u63a8\u8fdb";
    state.grow = 1;
    refresh();
  }

  function resetView() {
    stopPlay();
    state.from = DATA.range[0];
    state.to = DATA.range[1];
    state.onlyRange = true;
    state.showRoute = true;
    state.showLabels = true;
    state.showGrid = true;
    state.showRivers = true;
    state.base = "ink";
    DATA.poets.forEach(function (p) { state.sel[p.id] = true; });
    $("rangeFrom").value = state.from;
    $("rangeTo").value = state.to;
    $("onlySelectedRange").checked = true;
    $("showRoute").checked = true;
    $("showLabels").checked = true;
    $("showGrid").checked = true;
    $("showRivers").checked = true;
    $("baseSelect").value = state.base;
    refreshList();
    if (map && ready) { applySkin(); fitHome(); }
    refresh();
  }

  /* ---------- 初始化 ---------- */
  function init() {
    timeline = $("timeline");
    DATA.poets.forEach(function (p) {
      state.sel[p.id] = true;
      byId[p.id] = p;
      p.stops.forEach(function (s, i) { s._i = i; s._poet = p; });
    });

    buildPoetList();
    buildBaseSelect();
    bindControls();
    bindTimeline();
    initMap();
    if (map) bindHover();
    refreshList();
    drawTimeline();
    drawReadout();
    drawLegend();
    updateStat();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
