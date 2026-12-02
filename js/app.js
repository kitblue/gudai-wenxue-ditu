/* 古代诗词地图 · 诗人词家编年足迹 · WebGL 渲染与交互（MapLibre GL JS）
 * 依赖：vendor/maplibre-gl.js、window.TANGSHI_GEO（省界）、window.TANGSHI_DATA（诗人行迹）、window.TANGSHI_POEMS（诗库，可选）
 * 底图：全代码矢量绘制（陆地/海域/山脉/江河/经纬网/图幅边框），不加载任何位图瓦片或纹理图片
 */
(function () {
  "use strict";

  var DATA = window.TANGSHI_DATA || { range: [700, 1210], poets: [] };

  /* 站点版本：页脚小字与文档元信息统一由此输出，发版只改这一处 */
  var APP_VERSION = "v2.4.0";
  (function stampVersion() {
    function paint() {
      var el = document.getElementById("verTag");
      if (el) el.textContent = APP_VERSION;
      document.documentElement.setAttribute("data-site-version", APP_VERSION);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
    else paint();
  })();
  var GEO = window.TANGSHI_GEO || [];
  var POEMS = window.TANGSHI_POEMS || null;
  /* 补全文库：行迹数据里只存题名的作品，用这里的正文兜底（按诗人+题名索引） */
  var TEXTS = window.TANGSHI_TEXTS || {};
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
      admin: "#e8c479", adminEdge: "rgba(232,196,121,.55)", hydro: "#96d8f5", ridge: "#a6dcb4", peak: "#f0a273",
      terr: { plateau: "#3a3a30", basin: "#33414a", plain: "#24413a", desert: "#4a4230", hill: "#2b4038" },
      daoPal: ["#41708f", "#63527a", "#4a6b58", "#7d6749", "#3b6690", "#75663f", "#4f6e7c", "#6b5252", "#457065", "#7a7148", "#4a5c82", "#5b6a70", "#6d5445", "#3f6878", "#566b4e"],
      daoOut: "#20262e", daoLine: "#4a6b86"
    },
    {
      id: "celadon", label: "青绿 · 山水", light: false,
      sea: "#06120f", paper: "#0c1a17", land: "#16302a", landStroke: "#4a8a72",
      grid: "#20403a", river: "#3f9fa0", range: "#27493f", frame: "rgba(180,206,150,.38)",
      water: "#4fae9f", waterEdge: "#0a2624", lake: "#0f302c",
      admin: "#e4cd93", adminEdge: "rgba(226,204,145,.5)", hydro: "#8fe4d8", ridge: "#c2e8b4", peak: "#eeb083",
      terr: { plateau: "#2c3a33", basin: "#27404a", plain: "#1f4038", desert: "#42402c", hill: "#264035" },
      daoPal: ["#3d6f66", "#5a5470", "#456b52", "#7a6a45", "#356f88", "#6f6440", "#4b6f72", "#685353", "#3f7263", "#757147", "#455f7d", "#566b6a", "#6b5a44", "#3c6f78", "#4f6b4c"],
      daoOut: "#1e2a28", daoLine: "#4a7f6c"
    },
    {
      id: "ochre", label: "赭石 · 旧图", light: false,
      sea: "#100c08", paper: "#1a1410", land: "#2b2118", landStroke: "#7a5a3a",
      grid: "#3a2c20", river: "#6f8fa8", range: "#3a2c20", frame: "rgba(214,166,96,.40)",
      water: "#86aec4", waterEdge: "#1a1410", lake: "#28343e",
      admin: "#eccb95", adminEdge: "rgba(226,182,120,.55)", hydro: "#b6dcec", ridge: "#d2dcaa", peak: "#e89b6c",
      terr: { plateau: "#3d3226", basin: "#3a3126", plain: "#2f3a2a", desert: "#4d3f28", hill: "#33362a" },
      daoPal: ["#6f5740", "#7a5250", "#5f6342", "#8a6a3e", "#4e6a7e", "#8d7443", "#6a6350", "#77563f", "#5c6550", "#847349", "#59607a", "#6b6252", "#7d5b44", "#586f6c", "#666a45"],
      daoOut: "#241f1a", daoLine: "#7a5a3a"
    },
    {
      id: "paper", label: "素纸 · 浅赭", light: true,
      sea: "#e6ddc9", paper: "#f2ebd9", land: "#e4d7bd", landStroke: "#a98c5e",
      grid: "rgba(120,95,60,.42)", river: "#7aa2bd", range: "#c2ab84", frame: "rgba(140,104,58,.55)",
      water: "#4a7f9e", waterEdge: "#9a835f", lake: "#a9c9d4",
      admin: "#8a5f28", adminEdge: "rgba(138,95,40,.5)", hydro: "#2b6b92", ridge: "#4a7a58", peak: "#a4432a",
      terr: { plateau: "#c6b393", basin: "#d9cba6", plain: "#cbd6ae", desert: "#e2cd9b", hill: "#c6cfa8" },
      daoPal: ["#c3d3d8", "#d6c9d8", "#cbd9c4", "#e0cfae", "#bccfdd", "#dfd0a8", "#cdd6d2", "#dbc8c2", "#c2d8cd", "#d8d6b4", "#c6cde0", "#d0d4cd", "#dcc9b8", "#bcd4d8", "#ccd8bd"],
      daoOut: "#d6d0c4", daoLine: "#8c6f42"
    }
  ];

  /* ---------- 朝代顺序与文学体裁：侧栏分组 / 角标着色 ---------- */
  /* 按历史先后排列；未列出的朝代归到「其他」 */
  var DYN_ORDER = ["周", "战国", "汉魏", "东晋", "南朝", "北朝", "唐", "宋", "元", "明", "清", "近现代"];
  var DYN_ERA = {
    "周": "先秦", "战国": "先秦", "汉魏": "汉魏六朝", "东晋": "汉魏六朝", "南朝": "汉魏六朝", "北朝": "汉魏六朝",
    "唐": "唐", "宋": "宋", "元": "元", "明": "明清", "清": "明清", "近现代": "近现代"
  };
  /* 体裁角标：文字 / 主色（用于行内 badge 与轨迹着色） */
  var KIND_META = {
    "诗经": { t: "诗经", c: "#56a3a6" }, "楚辞": { t: "楚辞", c: "#a95fd6" },
    "诗": { t: "诗", c: "#d3aa54" }, "词": { t: "词", c: "#c96fa0" }, "诗词": { t: "诗词", c: "#e0a26b" },
    "曲": { t: "曲", c: "#5c9a6c" }, "赋": { t: "赋", c: "#c98f5a" }, "文": { t: "文", c: "#b09a6a" },
    "子": { t: "诸子", c: "#9a8fc0" }, "史": { t: "史传", c: "#7f96a8" },
    "文论": { t: "文论", c: "#6fa8a0" }, "笔记": { t: "笔记", c: "#96a86b" },
    "小说": { t: "小说", c: "#c07f6a" }, "戏曲": { t: "戏曲", c: "#7fa86c" },
    "诗·赋": { t: "诗赋", c: "#d0605f" }, "诗·文": { t: "诗文", c: "#8fae5c" }, "赋·诗": { t: "辞赋", c: "#9a8f5c" }
  };
  function kindMeta(p) {
    return KIND_META[p && p.kind] || { t: (p && p.kind) || "文", c: (p && p.color) || "#9db3c6" };
  }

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
    sel: {},              /* 诗人默认全部不选中 */
    from: DATA.range[0],
    to: DATA.range[1],
    onlyRange: true,
    showRoute: true,      /* 默认显示轨迹 */
    showLabels: true,     /* 默认显示标注 */
    showGrid: true,       /* 默认显示网格 */
    showRivers: true,     /* 默认显示河网 */
    showTang: true,       /* 默认显示古代行政区划 */
    playing: false,
    timer: null,
    base: "ink",          /* 底图：ink/celadon/ochre/paper/sat */
    skin: "ink",          /* 最近一次使用的纸本皮肤，卫星模式下沿用其配色 */
    adminDyn: "唐",       /* 当前行政区划朝代：唐 / 宋，由可见诗人朝代自动推断 */
    grow: 1
  };

  var byId = {};
  var $ = function (id) { return document.getElementById(id); };
  var mapShell, tooltipEl, timeline, map = null, ready = false;
  var skin = SKINS[0];
  var markerByKey = {};
  var resizeTimer = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function escLines(s) { return esc(s).replace(/\n/g, "<br>"); }

  /* 年份显示：公元前以负数记录，展示为「前XXX」 */
  function fmtYear(y) {
    y = Math.round(Number(y) || 0);
    return y < 0 ? "前" + Math.abs(y) : String(y);
  }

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
      if (polys.length) out.push({
        type: "Feature",
        properties: { n: prov.n || "", dao: daoOf(prov.n) },
        geometry: { type: "MultiPolygon", coordinates: polys }
      });
    });
    return { type: "FeatureCollection", features: out };
  }

  /* ---------- 古代行政区划（示意）：今省 → 唐道 / 宋路 ---------- */
  var TANG = window.TANGSHI_TANG || { note: "", dao: [], prov: {}, zhou: [] };
  var SONG = window.TANGSHI_SONG || { note: "", dao: [], prov: {}, zhou: [] };
  var ADMIN = {
    "唐": { key: "唐", label: "十五道", set: TANG },
    "宋": { key: "宋", label: "二十四路", set: SONG }
  };

  function adminSet() { return (ADMIN[state.adminDyn] || ADMIN["唐"]).set; }
  function adminLabel() { var a = ADMIN[state.adminDyn] || ADMIN["唐"]; return a.key + " · " + a.label; }

  function daoOf(provName) {
    return adminSet().prov[provName] || "";
  }

  function daoFC() {
    var out = [];
    var set = adminSet();
    GEO.forEach(function (prov) {
      var d = daoOf(prov.n);
      var hit = null;
      set.dao.forEach(function (x) { if (x.n === d) hit = x; });
      if (!hit) return;
      var c = hit.c;
      out.push({
        type: "Feature",
        properties: { n: d, out: hit.out ? 1 : 0 },
        geometry: { type: "Point", coordinates: c }
      });
    });
    return { type: "FeatureCollection", features: out };
  }

  function zhouFC() {
    var out = [];
    adminSet().zhou.forEach(function (z) {
      out.push({
        type: "Feature",
        properties: { n: z.n, m: z.m || "" },
        geometry: { type: "Point", coordinates: z.p }
      });
    });
    return { type: "FeatureCollection", features: out };
  }

  /* 按可见人物朝代的自动判定：人物朝代单一则直接采用；
     唐宋混选时以行迹年份落在 960 年前后的多寡为准；再无依据则看年份区间中点。 */
  function computeAdminDyn(list) {
    var nTang = 0, nSong = 0, yTang = 0, ySong = 0;
    list.forEach(function (p) {
      if ((p.dynasty || "唐").indexOf("宋") >= 0) nSong++; else nTang++;
      p.stops.forEach(function (st) { if (st.year >= 960) ySong++; else yTang++; });
    });
    if (nSong && !nTang) return "宋";
    if (nTang && !nSong) return "唐";
    if (ySong !== yTang) return ySong > yTang ? "宋" : "唐";
    if (nSong !== nTang) return nSong > nTang ? "宋" : "唐";
    return ((state.from + state.to) / 2 >= 960) ? "宋" : "唐";
  }

  /* ---------- 地形分区（示意多边形，用于陆地分层设色） ---------- */
  var REGIONS = (window.TANGSHI_REGIONS && window.TANGSHI_REGIONS.regions) || [];

  function regionFC() {
    var out = [];
    REGIONS.forEach(function (r) {
      var ring = r.p.map(function (q) { return [q[0], q[1]]; });
      var a = ring[0], b = ring[ring.length - 1];
      if (a[0] !== b[0] || a[1] !== b[1]) ring.push([a[0], a[1]]);
      out.push({
        type: "Feature",
        properties: { n: r.n, t: r.t },
        geometry: { type: "Polygon", coordinates: [ring] }
      });
    });
    return { type: "FeatureCollection", features: out };
  }

  /* ---------- 纸纹 / 海波：canvas 程序化生成，不引入任何外部图片 ---------- */
  function addSurfaceTextures() {
    if (!map.hasImage("paper-grain")) {
      var S = 160, c = document.createElement("canvas");
      c.width = S; c.height = S;
      var g = c.getContext("2d"), img = g.createImageData(S, S), d = img.data;
      var seed = 20241128;
      function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
      for (var i = 0; i < S * S; i++) {
        var v = rnd();
        /* 纤维状明暗：多数像素近中性，少量深/浅斑点做旧纸颗粒 */
        var t = v > 0.965 ? 255 : (v < 0.35 ? 0 : 128);
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = t;
        d[i * 4 + 3] = v > 0.965 ? 42 : (v < 0.35 ? 26 : 0);
      }
      g.putImageData(img, 0, 0);
      /* 叠几道斜向纤维，模拟帘纹纸 */
      g.strokeStyle = "rgba(0,0,0,.05)"; g.lineWidth = 0.7;
      for (var k = 0; k < 14; k++) {
        g.beginPath();
        var y0 = rnd() * S;
        g.moveTo(0, y0); g.lineTo(S, y0 + (rnd() - 0.5) * 8);
        g.stroke();
      }
      map.addImage("paper-grain", g.getImageData(0, 0, S, S));
    }
    if (!map.hasImage("sea-ripple")) {
      var W = 96, H = 72, c2 = document.createElement("canvas");
      c2.width = W; c2.height = H;
      var g2 = c2.getContext("2d");
      g2.clearRect(0, 0, W, H);
      g2.strokeStyle = "rgba(0,0,0,.16)"; g2.lineWidth = 0.9;
      for (var row = 6; row < H; row += 12) {
        g2.beginPath();
        for (var x = 0; x <= W; x += 4) {
          var y = row + Math.sin(x / 9) * 1.9;
          if (x === 0) g2.moveTo(x, y); else g2.lineTo(x, y);
        }
        g2.stroke();
      }
      map.addImage("sea-ripple", g2.getImageData(0, 0, W, H));
    }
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

  /* 山脉绘法：沿主脊线生成连绵的"山峰串"——每个三角峰由「谷→峰→谷」三点构成，
     峰顶沿脊线法向抬起、谷底回落到脊线，较原先等幅锯齿更像传统山水的 cum 峦意象。
     峰高随山脉等级 w 缩放，密点保证缩放时山形连续不断。 */
  function mountainFC() {
    var feats = [];
    RANGES.forEach(function (r) {
      var path = densify(r.pts, 0.2);
      var zig = [], amp = 0.16 * (r.w || 1);
      for (var i = 0; i < path.length; i++) {
        var a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / len, ny = dx / len; /* 脊线法向 */
        /* i%2: 偶数落谷(脊线上)，奇数抬峰——相邻三点即成一个 ▲ */
        var lift = (i % 2 === 1) ? amp * (0.8 + 0.4 * ((i * 7) % 5) / 5) : 0;
        zig.push([path[i][0] + nx * lift, path[i][1] + ny * lift]);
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

  /* 折线平滑：逐段用二次贝塞尔画弧——控制点取弦中点沿法向偏移，
   * 使每段呈现明显弧线而不是两点直线，且弧线始终落在弦的一侧、不会过冲或打结。
   * 弧的两端精确落在站点上，故曲线仍穿过每个站点，只在站点处形成自然转折。
   * 采样保持「起点 + 每段 per 个点、每段末点落在站点上」的结构，
   * 供 truncate 等比例截断与逐段命中切片(slice)复用，改动不影响既有悬停/播放逻辑。 */
  var SMOOTH_PER = 11;
  var KM_PER_DEG = 111.32;

  /* 段弧度的确定性抖动：同一段的幅度在小范围内浮动，避免所有段弧度一模一样 */
  function arcSeed(i, a, b) {
    var h = (i * 2654435761) ^ (Math.round(a[0] * 1000) * 40503) ^ (Math.round(b[1] * 1000) * 2654435);
    h = (h ^ (h >>> 13)) >>> 0;
    return (h % 1000) / 1000;
  }

  /* ---------- 河网引导：让行迹尽量贴合真实河谷驿道，而非凭空画弧 ----------
   * 古人长途行旅多沿大江大河及其支流的谷地、驿道迁徙。项目自带 Natural Earth
   * 河网（js/water.js），这里对相邻两站之间的贝塞尔弧做「向最近河流轻柔吸附」：
   * 只把偏离弦不多的中间点朝附近河道牵近一点，端点与整体走向不变，
   * 因此既更贴合地理，又完全兼容 truncate 等比例截断与逐段命中（采样结构不变）。 */
  var riverGrid = null, RIVER_CELL = 1.5; /* 1.5° 网格分桶，最近点查询近似 O(1) */
  function buildRiverGrid() {
    if (riverGrid) return riverGrid;
    riverGrid = {};
    var rivers = (window.TANGSHI_WATER && window.TANGSHI_WATER.rivers) || [];
    for (var i = 0; i < rivers.length; i++) {
      var p = rivers[i].p;
      for (var j = 0; j < p.length; j++) {
        var gx = Math.floor(p[j][0] / RIVER_CELL), gy = Math.floor(p[j][1] / RIVER_CELL);
        var key = gx + "," + gy;
        (riverGrid[key] || (riverGrid[key] = [])).push(p[j]);
      }
    }
    return riverGrid;
  }
  /* 查询 (lon,lat) 附近 radius 度内最近河点，返回 {lon,lat,d}；重心取所有河段点 */
  function nearestRiver(lon, lat, radius) {
    var grid = buildRiverGrid();
    var gx = Math.floor(lon / RIVER_CELL), gy = Math.floor(lat / RIVER_CELL);
    var span = Math.ceil(radius / RIVER_CELL);
    var best = null, bestD = radius * radius;
    var kx = Math.cos(lat * Math.PI / 180) || 1; /* 经度按纬度收缩，距离更接近真实 */
    for (var dx = -span; dx <= span; dx++) {
      for (var dy = -span; dy <= span; dy++) {
        var arr = grid[(gx + dx) + "," + (gy + dy)];
        if (!arr) continue;
        for (var i = 0; i < arr.length; i++) {
          var ddx = (arr[i][0] - lon) * kx, ddy = arr[i][1] - lat;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < bestD) { bestD = d2; best = arr[i]; }
        }
      }
    }
    return best ? { lon: best[0], lat: best[1], d: Math.sqrt(bestD) } : null;
  }
  /* 把弧线中间点朝最近河道牵引：吸附力随距河远近线性衰减，且不超过弦长 12%，
   * 保证走向基本不变、不过冲打结；起讫站点绝不移动。 */
  function hugRiver(out, per) {
    var radius = 1.1; /* 约 100km 内才吸附 */
    for (var seg = 1; seg * per < out.length; seg++) {
      var a = out[(seg - 1) * per], b = out[seg * per];
      var kx = Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180) || 1;
      var chord = Math.sqrt(Math.pow((b[0] - a[0]) * kx, 2) + Math.pow(b[1] - a[1], 2)) || 1e-6;
      var cap = chord * 0.12;
      for (var k = 1; k < per; k++) {
        var idx = (seg - 1) * per + k, pt = out[idx];
        var r = nearestRiver(pt[0], pt[1], radius);
        if (!r) continue;
        /* 端点附近吸附力渐弱，避免首尾突然折向河道 */
        var edge = Math.min(k, per - k) / (per / 2);
        var w = (1 - r.d / radius) * Math.min(1, edge) * 0.85;
        var shiftLon = (r.lon - pt[0]) * w, shiftLat = (r.lat - pt[1]) * w;
        var shift = Math.sqrt(Math.pow(shiftLon * kx, 2) + Math.pow(shiftLat, 2));
        if (shift > cap) { var f = cap / shift; shiftLon *= f; shiftLat *= f; }
        pt[0] += shiftLon; pt[1] += shiftLat;
      }
    }
    return out;
  }

  function smoothPath(pts, per) {
    var n = pts.length;
    if (n < 2) return pts.slice();
    /* 在等距平面上算几何，避免经度随纬度被拉伸导致弧偏方向偏斜 */
    var latSum = 0;
    for (var q = 0; q < n; q++) latSum += pts[q][1];
    var kx = Math.cos((latSum / n) * Math.PI / 180) || 1;
    var out = [[pts[0][0], pts[0][1]]];
    for (var i = 1; i < n; i++) {
      var a = pts[i - 1], b = pts[i];
      var x0 = a[0] * kx, y0 = a[1], x1 = b[0] * kx, y1 = b[1];
      var dx = x1 - x0, dy = y1 - y0;
      var chord = Math.sqrt(dx * dx + dy * dy) || 1e-6;
      /* 法向取弦的垂直方向并优先指向北侧（内陆侧，减少跨海观感） */
      var nx = -dy / chord, ny = dx / chord;
      if (ny < 0) { nx = -nx; ny = -ny; }
      /* 弧高约弦长 15%，上限约 260km；抖动 ±15%，让稀疏站点间的连线在总览缩放也看得出弧度 */
      var amp = Math.min(chord * 0.15, 260 / KM_PER_DEG) * (0.85 + arcSeed(i, a, b) * 0.3);
      /* 二次贝塞尔：中点偏离弦中点 = 0.5 × 控制点偏移，故控制点偏移取 2×amp */
      var cx = (x0 + x1) / 2 + nx * amp * 2;
      var cy = (y0 + y1) / 2 + ny * amp * 2;
      for (var k = 1; k <= per; k++) {
        if (k === per) { out.push([b[0], b[1]]); break; }
        var t = k / per, u = 1 - t;
        var bx = u * u * x0 + 2 * u * t * cx + t * t * x1;
        var by = u * u * y0 + 2 * u * t * cy + t * t * y1;
        out.push([bx / kx, by]);
      }
    }
    /* 向真实河谷轻柔吸附，让轨迹沿地理走，而非纯数学弧线 */
    hugRiver(out, per);
    return out;
  }

  /* 每段等量采样，故 truncate 的"按段比例"正好等于"按行程进度"，播放动画无需另作处理 */
  /* 两级缓存：
   *   poetRouteCache —— 单个诗人的曲线与弧长参数化（只随"年份区间"变化，与谁被选中无关）；
   *   routeCache     —— 当前可见组合拼装后的要素（随 可见集合 + 年份区间 + 生长进度 变化）。
   * 勾选/取消一位诗人时，其余诗人的曲线直接命中缓存，刷新从数百毫秒降到毫秒级。 */
  var routeCache = { key: "", lines: null, tips: null, segs: null, paths: null };
  var poetRouteCache = Object.create(null);

  /* 以「可见站点索引集合」作为单诗人的失效签名：
     播放时年份每帧都在推进，但只有真的跨入新站点时曲线才需要重算，
     用它做签名可避免每帧重建全部曲线（这正是原先选人后刷新一顿一顿的根因之一）。 */
  function poetSig(p) {
    var s = "", n = 0;
    for (var i = 0; i < p.stops.length; i++) {
      if (stopVisible(p.stops[i])) { s += i + ","; n += 1; }
    }
    return n + ":" + s;
  }

  function poolSig(poets) {
    var out = "";
    for (var i = 0; i < poets.length; i++) out += poets[i].id + "@" + poetSig(poets[i]) + ";";
    return out;
  }

  function poetRoute(p, sig) {
    var ent = poetRouteCache[p.id];
    if (ent && ent.sig === sig) return ent;
    var seq = sortedStops(p).filter(stopVisible);
    if (seq.length < 2) {
      ent = { sig: sig, empty: true };
      poetRouteCache[p.id] = ent;
      return ent;
    }
    var curve = smoothPath(seq.map(function (s) { return [s.lon, s.lat]; }), SMOOTH_PER);
    /* 弧长参数化：流动光点沿线匀速取点，与渲染曲线同源，光点绝不会偏离线外 */
    var kxLen = Math.cos(((seq[0].lat + seq[seq.length - 1].lat) / 2) * Math.PI / 180) || 1;
    /* 同一段路被往返多次时，弧线会完全重合；先按经过次序把重复的那几程错开 */
    spreadDuplicates(seq, curve, kxLen);
    var cum = [0], totalLen = 0;
    for (var cq = 1; cq < curve.length; cq++) {
      totalLen += distPlane(curve[cq - 1], curve[cq], kxLen);
      cum.push(totalLen);
    }
    ent = {
      sig: sig, empty: false, p: p, seq: seq, curve: curve, cum: cum, total: totalLen,
      icon: "flow-" + p.id, off: phaseSeed(p.id), color: p.color, kx: kxLen,
      name: p.name, pid: p.id, dyn: p.dynasty || "", full: null
    };
    poetRouteCache[p.id] = ent;
    return ent;
  }

  /* 往返重叠错开：把"同一段路第 n 次经过"的弧线整段抬起/压薄，端点仍落在站点上
     —— 第一次不动，第二次抬到弧外侧，第三次压到弧内侧，之后逐层加大，视觉可分 */
  function spreadDuplicates(seq, curve, kx) {
    var n = seq.length;
    if (n < 3 || !curve || curve.length < 2) return;
    var seen = Object.create(null), lv = [];
    for (var i = 1; i < n; i++) {
      var ka = seq[i - 1].lon.toFixed(3) + "," + seq[i - 1].lat.toFixed(3);
      var kb = seq[i].lon.toFixed(3) + "," + seq[i].lat.toFixed(3);
      var key = ka < kb ? ka + "|" + kb : kb + "|" + ka;
      seen[key] = (seen[key] || 0) + 1;
      lv.push(seen[key] - 1);
    }
    for (var s = 1; s < n; s++) {
      var dup = lv[s - 1];
      if (!dup) continue;
      var a = seq[s - 1], b = seq[s];
      var dx = (b.lon - a.lon) * kx, dy = b.lat - a.lat;
      var chord = Math.sqrt(dx * dx + dy * dy) || 1e-6;
      /* 与 smoothPath 同取"向北"法向，保证叠加在原弧同一侧可比较 */
      var nx = -dy / chord, ny = dx / chord;
      if (ny < 0) { nx = -nx; ny = -ny; }
      var step = Math.ceil(dup / 2), dir = dup % 2 ? 1 : -1;
      var amp = Math.min(chord * 0.17, 300 / KM_PER_DEG) * step * dir;
      var s0 = (s - 1) * SMOOTH_PER, s1 = s * SMOOTH_PER;
      for (var j = s0 + 1; j < s1 && j < curve.length; j++) {
        /* sin 权重：两端为 0（过站不偏移），中点最大 */
        var w = Math.sin(Math.PI * (j - s0) / SMOOTH_PER);
        curve[j][0] += (nx * amp * w) / kx;
        curve[j][1] += ny * amp * w;
      }
    }
  }

  /* 段判重口径：两端坐标取三位小数后无向排序，与 spreadDuplicates 一致 */
  function segKeyOf(a, b) {
    var ka = a.lon.toFixed(3) + "," + a.lat.toFixed(3);
    var kb = b.lon.toFixed(3) + "," + b.lat.toFixed(3);
    return ka < kb ? ka + "|" + kb : kb + "|" + ka;
  }

  /* 跨诗人重叠错开：同一条路被好几位诗人走过时，按诗人先后分配"车道"，
     第一位沿用原弧，其后依次抬到弧外侧、压到弧内侧、再逐层加大，
     端点权重为 0，仍落在站点上——两位诗人因此并排成两条可分清的线，而不是互相盖住 */
  function crossLanes(ents) {
    var users = Object.create(null), i, ent;
    for (i = 0; i < ents.length; i++) {
      ent = ents[i];
      if (!ent || ent.empty) continue;
      for (var s = 1; s < ent.seq.length; s++) {
        var k = segKeyOf(ent.seq[s - 1], ent.seq[s]);
        (users[k] = users[k] || []).push([i, s]);
      }
    }
    var out = new Array(ents.length), changed = false;
    Object.keys(users).forEach(function (k) {
      var list = users[k];
      if (list.length < 2) return;
      var used = Object.create(null), lane = -1;
      list.forEach(function (it) {
        var ei = it[0], si = it[1];
        if (used[ei]) return;          /* 同一诗人多次经过该段，交给 spreadDuplicates 处理 */
        used[ei] = 1;
        lane += 1;
        if (!lane) return;             /* 第一位不动 */
        var e = ents[ei];
        var a = e.seq[si - 1], b = e.seq[si];
        var kx = e.kx || 1;
        var dx = (b.lon - a.lon) * kx, dy = b.lat - a.lat;
        var chord = Math.sqrt(dx * dx + dy * dy) || 1e-6;
        var nx = -dy / chord, ny = dx / chord;
        if (ny < 0) { nx = -nx; ny = -ny; }
        var step = Math.ceil(lane / 2), dir = lane % 2 ? 1 : -1;
        var amp = Math.min(chord * 0.13, 240 / KM_PER_DEG) * step * dir;
        var cs = out[ei];
        if (!cs) {
          cs = out[ei] = e.curve.map(function (c) { return [c[0], c[1]]; });
          changed = true;
        }
        var s0 = (si - 1) * SMOOTH_PER, s1 = si * SMOOTH_PER;
        for (var j = s0 + 1; j < s1 && j < cs.length; j++) {
          var w = Math.sin(Math.PI * (j - s0) / SMOOTH_PER);
          cs[j][0] += (nx * amp * w) / kx;
          cs[j][1] += ny * amp * w;
        }
      });
    });
    return changed ? out : null;
  }

  /* 坐标数组 → 弧长参数化（车道错开后曲线变了，光点必须按新长度重新取点） */
  function arcParam(coords, kx) {
    var cum = [0], total = 0;
    for (var i = 1; i < coords.length; i++) {
      total += distPlane(coords[i - 1], coords[i], kx);
      cum.push(total);
    }
    return { cum: cum, total: total };
  }

  /* 单个诗人在某生长进度下的要素；进度到 1 之后结果固定，缓存一次反复复用 */
  function poetFeatures(ent, t, coords) {
    if (!coords && t >= 1) { if (!ent.full) ent.full = buildPoetFeatures(ent, 1, null); return ent.full; }
    return buildPoetFeatures(ent, t, coords || null);
  }

  function buildPoetFeatures(ent, t, laneCoords) {
    var seq = ent.seq, curve = laneCoords || ent.curve, lines = [], tips = [], segs = [];
    var coords = truncate(curve, t);
    if (coords.length < 2) return null;
    lines.push({
      type: "Feature",
      properties: { color: ent.color, name: ent.name, pid: ent.pid },
      geometry: { type: "LineString", coordinates: coords }
    });
    tips.push({
      type: "Feature",
      properties: { color: ent.color, pid: ent.pid },
      geometry: { type: "Point", coordinates: coords[coords.length - 1] }
    });
    /* 供悬停命中的逐段要素：每相邻两站一段，带年份与当年年龄；按生长进度截断，未画出的段不参与命中 */
    var totalStep = (seq.length - 1) * SMOOTH_PER;
    for (var i = 1; i < seq.length; i++) {
      var a = seq[i - 1], b = seq[i];
      var s0 = (i - 1) * SMOOTH_PER, s1 = i * SMOOTH_PER;
      var localT = t >= 1 ? 1 : (t * totalStep - s0) / (s1 - s0);
      if (localT <= 0.02) continue;
      var segPts = truncate(curve.slice(s0, s1 + 1), localT > 1 ? 1 : localT);
      if (segPts.length < 2) continue;
      segs.push({
        type: "Feature",
        properties: {
          color: ent.color, name: ent.name, pid: ent.pid,
          from: a.place, to: b.place, y0: a.year, y1: b.year,
          a0: ageAt(ent.p, a.year), a1: ageAt(ent.p, b.year), dyn: ent.dyn
        },
        geometry: {
          type: "LineString",
          /* 直接切取渲染曲线上的对应段，保证命中位置与实际画的线重合 */
          coordinates: segPts
        }
      });
    }
    return { lines: lines, tips: tips, segs: segs };
  }

  /* 车道只随「可见诗人组合 + 年份区间」变化，与生长进度无关；
     单独缓存一层，播放动画时每帧推进 t 也不会重算车道与弧长 */
  var laneCache = { key: "", lanes: null, params: null };

  function buildRoutes(t) {
    var poets = visiblePoets();
    var sigs = poets.map(poetSig);
    var poolKey = poets.map(function (p, i) { return p.id + "@" + sigs[i]; }).join(";");
    var key = t + "|" + poolKey;
    if (routeCache.key === key && routeCache.lines) return routeCache;
    var ents = poets.map(function (p, i) { return poetRoute(p, sigs[i]); });
    /* 同一条路被多位诗人走过时给出错开车道；车道只换中间弧线，站点位置不动 */
    if (laneCache.key !== poolKey) {
      var ls = crossLanes(ents), ps = null;
      if (ls) {
        ps = new Array(ents.length);
        for (var q = 0; q < ents.length; q++) if (ls[q]) ps[q] = arcParam(ls[q], ents[q].kx);
      }
      laneCache = { key: poolKey, lanes: ls, params: ps };
    }
    var lanes = laneCache.lanes, lparams = laneCache.params;
    var lines = [], tips = [], segs = [], paths = [];
    poets.forEach(function (p, pi) {
      var ent = ents[pi];
      if (ent.empty) return;
      var lane = lanes ? lanes[pi] : null;
      if (lane) {
        var ap = lparams[pi];
        paths.push({ coords: lane, cum: ap.cum, total: ap.total, icon: ent.icon, off: ent.off, color: ent.color });
      } else {
        paths.push({ coords: ent.curve, cum: ent.cum, total: ent.total, icon: ent.icon, off: ent.off, color: ent.color });
      }
      var f = poetFeatures(ent, t, lane);
      if (!f) return;
      for (var i = 0; i < f.lines.length; i++) lines.push(f.lines[i]);
      for (var j = 0; j < f.tips.length; j++) tips.push(f.tips[j]);
      for (var k = 0; k < f.segs.length; k++) segs.push(f.segs[k]);
    });
    routeCache = { key: key, lines: lines, tips: tips, segs: segs, paths: paths };
    return routeCache;
  }

  /* 当年年龄：生年取自 poets.life[0]，无生年则返回 null */
  function ageAt(p, year) {
    var life = p.life;
    if (Object.prototype.toString.call(life) === "[object Array]" && life.length && life[0]) {
      var b = parseInt(life[0], 10);
      if (!isNaN(b) && year) return year - b;
    }
    return null;
  }

  /* 要素数组直接取自缓存，同一组合反复刷新时是同一个数组对象，
     下面 pushSrc 据此跳过重复的 setData（每次 setData 都要重新解析并重建瓦片，是刷新卡顿的大头） */
  function routeFeatures(t) { return buildRoutes(t).lines; }
  function tipFeatures(t) { return buildRoutes(t).tips; }
  function segFeatures(t) { return buildRoutes(t).segs; }

  var srcLast = Object.create(null);
  function pushSrc(id, features) {
    if (!map || !ready) return;
    var src = map.getSource(id);
    if (!src) return;
    if (srcLast[id] === features) return;
    srcLast[id] = features;
    src.setData({ type: "FeatureCollection", features: features });
  }

  /* ---------- 轨迹流动光点 ----------
   * 每条行迹按弧长参数化，光点以统一相位匀速由起点流向终点：起点是行程首站、
   * 终点是末站，因此光点流动方向＝年份递增方向＝行程方向。
   * 光点只落在当前生长进度以内，未画出的路段不会有光点提前跑出去。 */
  var FLOW_MS = 138000;     /* 单个光点走完全程所需时长，越大越缓（138000：约 138 秒走完一条行迹，极慢流动） */
  var flowPhase = 0, flowLast = 0, flowPaintAt = 0, flowRaf = null;

  function distPlane(a, b, kx) {
    var dx = (b[0] - a[0]) * kx, dy = b[1] - a[1];
    return Math.sqrt(dx * dx + dy * dy) || 1e-6;
  }

  /* 各诗人相位错开，避免全图光点整齐划一像节拍器 */
  function phaseSeed(id) {
    var s = String(id), h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return (h % 997) / 997;
  }

  /* 线色提亮：与白色混合，保持同色相但更亮，让光点在线上可辨 */
  function lighten(hex, k) {
    var s2 = String(hex || "#e8dcc0").replace("#", "");
    if (s2.length === 3) s2 = s2[0] + s2[0] + s2[1] + s2[1] + s2[2] + s2[2];
    var n = parseInt(s2, 16);
    if (isNaN(n)) n = 0xe8dcc0;
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r + (255 - r) * k);
    g = Math.round(g + (255 - g) * k);
    b = Math.round(b + (255 - b) * k);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* 按弧长在曲线上定位：cum 单调递增，二分后线性插值 */
  function pointAtLen(path, s) {
    var cum = path.cum, coords = path.coords;
    if (s <= 0) return coords[0];
    var hi = cum.length - 1;
    if (s >= cum[hi]) return coords[hi];
    var lo = 0;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (cum[mid] <= s) lo = mid; else hi = mid;
    }
    var span = cum[hi] - cum[lo] || 1e-6;
    var f = (s - cum[lo]) / span;
    var a = coords[lo], b = coords[hi];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }

  function flowFC(phase, t) {
    var paths = buildRoutes(t).paths || [];
    var keep = (t === undefined || t > 1) ? 1 : (t < 0 ? 0 : t);
    var z = (map && ready) ? map.getZoom() : 5;
    /* 间距以度数计，近景加密；单线上限 300 个，约为旧版 30 的十倍密度 */
    var gap = z < 4.6 ? 0.24 : z < 6 ? 0.16 : z < 7.5 ? 0.11 : 0.08;
    var PER_PATH_MAX = 300;
    var TOTAL_MAX = 9000;   /* 全图配额：超出则各线等比例放稀，避免密集线路拖慢渲染 */
    var want = [], sum = 0;
    for (var i = 0; i < paths.length; i++) {
      var live0 = paths[i].total * keep;
      if (live0 < 0.4) { want.push(0); continue; }
      var n0 = Math.round(live0 / gap) || 1;
      if (n0 > PER_PATH_MAX) n0 = PER_PATH_MAX;
      want.push(n0); sum += n0;
    }
    var scale = sum > TOTAL_MAX ? TOTAL_MAX / sum : 1;
    var feats = [];
    for (var i2 = 0; i2 < paths.length; i2++) {
      if (!want[i2]) continue;
      var p = paths[i2];
      var live = p.total * keep;
      var n = Math.max(1, Math.round(want[i2] * scale));
      for (var k = 0; k < n; k++) {
        var u = (k / n + phase + p.off) % 1;
        feats.push({
          type: "Feature",
          properties: {
            /* 颜色跟随本人行迹线色（同源同色相，仅提亮以便在线上可辨） */
            color: lighten(p.color, 0.42),
            /* 端点附近减淡：光点进出站点时不突兀 */
            op: 0.42 + 0.58 * Math.min(1, Math.min(u, 1 - u) * 4.4)
          },
          geometry: { type: "Point", coordinates: pointAtLen(p, u * live) }
        });
      }
    }
    return { type: "FeatureCollection", features: feats };
  }

  function flowStep(ts) {
    flowRaf = requestAnimationFrame(flowStep);
    if (!map || !ready || !state.showRoute) { flowLast = ts; return; }
    /* 拖动/缩放中跳过：此时逐帧改源纯属浪费，停下立刻续上 */
    if (map.isMoving() || map.isZooming()) { flowLast = ts; return; }
    if (ts - flowPaintAt < 48) return;   /* 约 21fps：光点密度提高十倍后仍保持顺滑 */
    flowPaintAt = ts;
    var dt = flowLast ? ts - flowLast : 40;
    flowLast = ts;
    if (dt > 160) dt = 160;
    flowPhase = (flowPhase + dt / FLOW_MS) % 1;
    if (map.getSource("route-flow")) map.getSource("route-flow").setData(flowFC(flowPhase, state.grow));
  }

  function startFlow() {
    if (flowRaf) return;
    flowRaf = requestAnimationFrame(flowStep);
  }

  /* 每站诗词数缓存：dotFC 在生长动画里可能逐帧调用，不能每次重算诗库匹配 */
  var poemCntCache = {};
  function stopPoemCount(p, s) {
    var k = p.id + "#" + s._i;
    var v = poemCntCache[k];
    if (v === undefined) {
      v = poemsSplit(p, s.works).poems.length;
      poemCntCache[k] = v;
    }
    return v;
  }

  /* 点位集合缓存：可见集合与年份区间不变时返回同一个对象，刷新时可直接跳过 setData */
  var dotCache = { key: "", fc: null };

  function dotFC(t) {
    var tt = t === undefined ? 1 : t;
    var poets = visiblePoets();
    var key = tt + "|" + poolSig(poets);
    if (dotCache.key === key && dotCache.fc) return dotCache.fc;
    var feats = [];
    poets.forEach(function (p) {
      var seq = sortedStops(p).filter(stopVisible);
      var keep = tt >= 1 ? seq.length : Math.min(seq.length, Math.max(1, Math.floor((seq.length - 1) * tt) + 1));
      var lastIdx = seq.length - 1;
      seq.slice(0, keep).forEach(function (s, idx) {
        var np = stopPoemCount(p, s);
        feats.push({
          type: "Feature",
          properties: {
            pid: p.id, si: s._i, year: s.year, poet: p.name,
            place: s.place, modern: s.modern || "", event: s.event || "", color: p.color,
            np: np, hp: np > 0 ? 1 : 0,
            /* kind：1=生涯首站 2=生涯末站 0=中途站；末站只在生长到该站后才出现 */
            kind: idx === 0 ? 1 : (idx === lastIdx ? 2 : 0)
          },
          geometry: { type: "Point", coordinates: [s.lon, s.lat] }
        });
      });
    });
    dotCache = { key: key, fc: { type: "FeatureCollection", features: feats } };
    return dotCache.fc;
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
  /* 拖动中不做每帧钳制：一帧一个 jumpTo 会把拖拽打断成"回弹/粘滞"，
   * 因此仅在交互结束后钳制，并允许视口边沿小幅越出图幅，手感更松 */
  var PAD_RATIO = 0.10;
  function clampCenter() {
    if (!map || !mapShell || clamping) return;
    var w = mapShell.clientWidth, h = mapShell.clientHeight;
    if (!w || !h) return;
    var scale = 512 * Math.pow(2, map.getZoom());
    var halfLng = (w / scale) * 180;
    var halfMerc = (h / scale) / 2;
    var padLng = halfLng * PAD_RATIO, padMerc = halfMerc * PAD_RATIO;
    var c = map.getCenter();
    var yTop = mercY(BOUNDS[1][1]), yBottom = mercY(BOUNDS[0][1]);
    var minLng = BOUNDS[0][0] + halfLng - padLng, maxLng = BOUNDS[1][0] - halfLng + padLng;
    var lng = minLng > maxLng ? (BOUNDS[0][0] + BOUNDS[1][0]) / 2 : Math.min(maxLng, Math.max(minLng, c.lng));
    var minY = yTop + halfMerc - padMerc, maxY = yBottom - halfMerc + padMerc;
    var cy = mercY(c.lat);
    var y = minY > maxY ? (yTop + yBottom) / 2 : Math.min(maxY, Math.max(minY, cy));
    var lat = Math.abs(y - cy) < 1e-9 ? c.lat : invMercY(y);
    if (Math.abs(lng - c.lng) > 1e-7 || Math.abs(lat - c.lat) > 1e-7) {
      /* 松手后越界回位用缓动，避免瞬跳造成的“拖完被弹一下” */
      clamping = true;
      map.easeTo({ center: [lng, lat], duration: 240 });
      window.setTimeout(function () { clamping = false; }, 320);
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
    window.__tsMap = map;
    map.on("load", function () {
      ready = true;
      addSources();
      addLayers();
      ensureSatLayer();
      applySkin();
      fitHome();
      refresh();
      syncMarkers();
      startFlow();
    });
    map.on("error", function () { /* 静默 */ });
    map.on("movestart", function () { applyMoveLite(true); tooltipEl.hidden = true; });
    /* 移动中不再逐帧 jumpTo 钳制相机（拖动顿挫的主因），只在 moveend 钳一次；
     * 移动期间顺带卸掉大模糊图层的填充开销 */
    map.on("moveend", function () {
      applyMoveLite(false);
      clampCenter();
      /* 手势结束后视野变了，标注必须按新投影重算一次 */
      decorDone = "";
      decorDirty = true;
      flushDecor();
    });

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(function () { applyBounds(); }).observe(mapShell);
    }
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applyBounds, 160);
    });
  }

  /* ---------- 卫星影像底图（在线瓦片） ----------
   * 参考 locus-earth 的多底图思路：影像作为独立底图垫底，矢量层转为轻量叠加。
   * 默认用 Esri World Imagery（公开、无需密钥）。若改用天地图影像，把 SAT_TILES 换成：
   *   https://t0.tianditu.gov.cn/img_w/wmts?service=wmts&request=GetTile&version=1.0.0
   *   &LAYER=img&tileMatrixSet=w&TileMatrix={z}&TileRow={y}&TileCol={x}&style=default&format=tiles&tk=你的KEY
   * 注记可另加一层 LAYER=cia 的瓦片；天地图密钥有域名白名单，需在控制台登记本站域名。 */
  var SAT_TILES = ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"];

  function ensureSatLayer() {
    if (!map.getSource("sat")) {
      map.addSource("sat", {
        type: "raster", tiles: SAT_TILES, tileSize: 256, maxzoom: 16,
        attribution: "Esri · World Imagery"
      });
    }
    if (!map.getLayer("sat-img")) {
      var before = map.getLayer("geo-fill") ? "geo-fill" : null;
      var layer = {
        id: "sat-img", type: "raster", source: "sat",
        paint: { "raster-opacity": 1, "raster-fade-duration": 120 }
      };
      if (before) map.addLayer(layer, before); else map.addLayer(layer);
    }
    applySatVisibility();
  }

  /* 卫星模式开关：影像铺底时，纸面底色、晕渲底图、地形分区与雾状山影退场，
   * 唐制分区只留极淡填色，河网、标注、轨迹照常叠加。 */
  function satOn() { return state.base === "sat"; }

  /* 卫星影像自带真实的山川、河流、海洋与地形起伏。矢量绘制的自然要素若继续叠加，
     会与影像错位、互相打架（截图里蓝色河网压在真实河道上、锯齿山脊盖住真实山体）。
     因此卫星模式下让"自然层"整体退场，只保留人文层：行政区界、地名、轨迹与点位。 */
  /* ---------- 古代行政区「道 / 路」分色 ----------
   * 纸本沿用各皮肤的低饱和色板；卫星影像底色深且杂，另用一套明亮、
   * 色相彼此拉开的分色并抬高不透明度，让唐十五道 / 宋二十四路成为
   * 一眼可辨的色块区域；非本朝辖域（吐蕃、南诏、辽、西夏等）保持中性暗色。 */
  /* 24 色：唐十五道取前 15，北宋二十四路正好用满，彼此不撞色。
     前 15 色为已校色的成套配色，后 9 色续以同饱和度的其余色相。 */
  var SAT_DAO_PAL = [
    "#38b2e0", "#b07ad6", "#57c98a", "#e8a54c", "#5b8ce8",
    "#d9c75a", "#43c2bd", "#e07a86", "#8fce6b", "#e0a06a",
    "#7f8ee0", "#6fc0d8", "#d98b5a", "#4bb3a0", "#a8bf63",
    "#c77ad0", "#4fb8e8", "#d9a0b8", "#7fc9a0", "#e8c06a",
    "#6a9ad8", "#c48f6b", "#9ad06a", "#d97a6a"
  ];
  /* 边界线取同色系的提亮版：每个「道」的面色与边线同调，划分连成整体，
     不再是一片与内容无关的白色省界网 */
  var SAT_DAO_LINE_PAL = [
    "#8fdcff", "#dcb6f2", "#9ae8ba", "#ffd08a", "#a9c2ff",
    "#f2e49a", "#8ceae4", "#ffb3bc", "#c4ecab", "#ffc9a0",
    "#b3c0ff", "#a8e4f2", "#ffbd95", "#8ce0d0", "#d6e6a8",
    "#eeb0f2", "#8edcf5", "#f2c2d6", "#b0ecc6", "#ffe09a",
    "#a2c6f0", "#f0bd97", "#c6ec9a", "#ffab9c"
  ];

  function daoFillExpr(pal, outColor, fallback) {
    var ex = ["match", ["get", "dao"]];
    adminSet().dao.forEach(function (d, i) {
      ex.push(d.n);
      ex.push(d.out ? outColor : pal[i % pal.length]);
    });
    ex.push(fallback);
    return ex;
  }

  /* 单一入口：切换底图 / 皮肤 / 朝代 / 显示开关后都由此重设分区填色，
     避免纸本 applySkin 与卫星适配互相覆盖 */
  function applyAdminPaint() {
    if (!map || !ready || !map.getLayer("geo-fill")) return;
    if (satOn()) {
      if (state.showTang) {
        map.setPaintProperty("geo-fill", "fill-color",
          daoFillExpr(SAT_DAO_PAL, "rgba(40,48,56,.62)", "rgba(120,140,160,.4)"));
        map.setPaintProperty("geo-fill", "fill-opacity", 0.36);
      } else {
        map.setPaintProperty("geo-fill", "fill-color", skin.land);
        map.setPaintProperty("geo-fill", "fill-opacity", 0.08);
      }
    } else {
      map.setPaintProperty("geo-fill", "fill-color",
        state.showTang ? daoFillExpr(skin.daoPal, skin.daoOut, skin.land) : skin.land);
      map.setPaintProperty("geo-fill", "fill-opacity",
        state.showTang ? (skin.light ? 0.44 : 0.6) : 0.16);
    }
  }

  function applySatVisibility() {
    if (!map || !ready) return;
    var on = satOn();
    var vis = function (id, v) { if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", v ? "visible" : "none"); };
    vis("sat-img", on);
    /* 自然层：卫星下退场（纸本下恢复，河网另按开关控制） */
    var natural = !on;
    vis("terrain", natural);
    vis("paper-fill", natural);
    vis("paper-grain", natural);
    vis("sea-ripple", natural);
    vis("region-fill", natural);
    vis("range-haze-1", natural);
    vis("range-haze-2", natural);
    vis("range-line", natural);
    /* 水系另外受「河网湖泊」开关约束：切皮肤 / 朝代后重新执行本函数时，
       已关闭的河网不能被 natural 一股脑恢复 */
    var water = natural && state.showRivers;
    vis("river-glow", water);
    vis("river-casing", water);
    vis("river-fill", water);
    vis("river-shine", water);
    vis("lake-fill", water);
    vis("lake-line", water);
    /* 经纬网在影像上只作极淡参照，避免切割画面 */
    if (map.getLayer("grid-line")) map.setPaintProperty("grid-line", "line-opacity", on ? 0.12 : 1);
    if (map.getLayer("bg")) map.setPaintProperty("bg", "background-color", on ? "#0a1016" : skin.sea);
    /* 分区填色：卫星 / 纸本各自取色（见 applyAdminPaint 单一入口） */
    applyAdminPaint();

    /* 人文层：卫星上「道 / 路」的边线取该道的提亮同色，与面色合成一块
       完整可辨的色块区域；非本朝辖域与未匹配处用中性灰白。
       南海断续线（主权线）保持金色醒目，不参与压淡。 */
    if (on) {
      if (map.getLayer("geo-line")) {
        map.setPaintProperty("geo-line", "line-color", state.showTang
          ? daoFillExpr(SAT_DAO_LINE_PAL, "rgba(200,210,220,.5)", "rgba(220,230,240,.55)")
          : "#cfd9e3");
        map.setPaintProperty("geo-line", "line-opacity", state.showTang ? 0.9 : 0.42);
        map.setPaintProperty("geo-line", "line-width", state.showTang ? 1.6 : 1.0);
      }
      if (map.getLayer("prov-line")) {
        map.setPaintProperty("prov-line", "line-color", "#dfe8f0");
        map.setPaintProperty("prov-line", "line-opacity", 0.18);
        map.setPaintProperty("prov-line", "line-width", 0.8);
      }
      if (map.getLayer("jd-line")) {
        map.setPaintProperty("jd-line", "line-color", "#ffe0a8");
        map.setPaintProperty("jd-line", "line-opacity", 0.8);
      }
      if (map.getLayer("zhou-dot")) {
        map.setPaintProperty("zhou-dot", "circle-stroke-color", "#fff2cf");
        map.setPaintProperty("zhou-dot", "circle-stroke-opacity", state.showTang ? 0.7 : 0);
      }
      /* 行迹在斑驳影像上要够醒目：加深暗描边、提亮线身 */
      if (map.getLayer("route-casing")) {
        map.setPaintProperty("route-casing", "line-color", "rgba(3,8,14,.9)");
        map.setPaintProperty("route-casing", "line-opacity", 0.9);
      }
      if (map.getLayer("route-line")) map.setPaintProperty("route-line", "line-opacity", 1);
    } else {
      /* 切回纸本时复位行迹 paint */
      if (map.getLayer("route-casing")) {
        map.setPaintProperty("route-casing", "line-color", "rgba(4,9,14,.72)");
        map.setPaintProperty("route-casing", "line-opacity", 0.62);
      }
      if (map.getLayer("route-line")) map.setPaintProperty("route-line", "line-opacity", 0.96);
      /* 从卫星切回纸本：恢复被卫星模式改写过的图层 paint（applySkin 在卫星下沿用 skin 取色，
         这里的显式复位确保 geo-line/prov-line/jd-line 配色与纸本皮肤完全一致）。 */
      if (map.getLayer("geo-line")) {
        map.setPaintProperty("geo-line", "line-color", state.showTang ? (skin.daoLine || skin.landStroke) : skin.landStroke);
        map.setPaintProperty("geo-line", "line-opacity", state.showTang ? (skin.light ? 0.5 : 0.62) : 0.95);
        map.setPaintProperty("geo-line", "line-width", state.showTang ? 1.3 : 1);
      }
      if (map.getLayer("prov-line")) {
        map.setPaintProperty("prov-line", "line-color", skin.adminEdge);
        map.setPaintProperty("prov-line", "line-opacity", state.showTang ? (skin.light ? 0.26 : 0.3) : (skin.light ? 0.42 : 0.5));
        map.setPaintProperty("prov-line", "line-width", ["interpolate", ["linear"], ["zoom"], 2.5, 0.45, 5, 0.9, 8, 1.6]);
      }
      if (map.getLayer("jd-line")) map.setPaintProperty("jd-line", "line-color", skin.adminEdge);
    }
    if (mapShell) mapShell.classList.toggle("sat", on);
    if (ready) drawLegend();   /* 卫星模式下图例要列出「道 / 路」分色对照 */
  }

  function addSources() {
    map.addSource("geo", { type: "geojson", data: geoFC(), tolerance: 0.35 });
    map.addSource("grid", { type: "geojson", data: gridFC(), tolerance: 0.5 });
    var water = waterFC();
    map.addSource("water-line", { type: "geojson", data: water.lines, tolerance: 0.4 });
    map.addSource("water-poly", { type: "geojson", data: water.polys, tolerance: 0.3 });
    map.addSource("ranges", { type: "geojson", data: mountainFC(), tolerance: 0.4 });
    map.addSource("region", { type: "geojson", data: regionFC(), tolerance: 0.2 });
    map.addSource("dao", { type: "geojson", data: daoFC(), tolerance: 0.2 });
    map.addSource("zhou", { type: "geojson", data: zhouFC(), tolerance: 0.2 });
    map.addSource("route", { type: "geojson", data: emptyFC(), tolerance: 0.5, lineMetrics: true });
    map.addSource("route-seg", { type: "geojson", data: emptyFC(), tolerance: 0.5 });
    map.addSource("route-flow", { type: "geojson", data: emptyFC() });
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
    if (!map.hasImage("route-tip")) {
      map.addImage("route-tip", make(28, function (g) {
        g.beginPath(); g.arc(14, 14, 9.5, 0, Math.PI * 2);
        g.strokeStyle = "rgba(255,255,255,.94)"; g.lineWidth = 3.2; g.stroke();
        g.beginPath(); g.arc(14, 14, 3.2, 0, Math.PI * 2);
        g.fillStyle = "rgba(255,255,255,.94)"; g.fill();
      }), { pixelRatio: 2 });
    }
    /* 流动光点已改为 circle 图层，颜色直接取行迹线色，不再逐人生成渐变贴图 */
  }

  function addLayers() {
    addRouteImages();
    addSurfaceTextures();
    /* 真实地形晕渲底图：Natural Earth II 1:50m 陆面晕渲（公有领域），铺在整幅地图最底层，
       取代原先"陆块单色矢量填充"，海底与山脉起伏、荒漠、高原都是真实地形色 */
    if (!map.getSource("terrain")) {
      map.addSource("terrain", {
        type: "image",
        url: "assets/terrain-cn.webp",
        coordinates: [[63, 61], [151, 61], [151, 1], [63, 1]]
      });
    }
    if (!map.getLayer("terrain")) {
      map.addLayer({
        id: "terrain", type: "raster", source: "terrain",
        paint: {
          "raster-opacity": 1,
          "raster-fade-duration": 0
        }
      });
    }
    /* 陆块：省界多边形合并填色，海面即纸面底色，全部为矢量色块 */
    map.addLayer({
      id: "geo-fill", type: "fill", source: "geo",
      paint: { "fill-color": skin.land, "fill-opacity": 0.92 }
    });
    /* 海面程序化波纹垫在陆块之下，被陆块盖住后只留海域可见 */
    map.addLayer({
      id: "sea-ripple", type: "fill", source: "frame",
      paint: { "fill-pattern": "sea-ripple", "fill-opacity": 0.12 }
    }, "geo-fill");
    map.addLayer({
      id: "geo-line", type: "line", source: "geo",
      paint: { "line-color": skin.landStroke, "line-width": 1, "line-opacity": 0.95 }
    });
    /* 山脉主线先入栈：分区填色与雾状山影都以它为锚、插入其下，
       beforeId 必须指向已存在的图层，否则 MapLibre 会静默丢弃整层 */
    map.addLayer({
      id: "range-line", type: "line", source: "ranges",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": skin.range,
        "line-width": ["get", "w"],
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 2.5, 0.55, 5, 0.85, 8, 0.95]
      }
    });
    /* 地形分区：高原 / 盆地 / 平原 / 沙漠 / 丘陵分层设色，压在省界之上、山脉之下 */
    map.addLayer({
      id: "region-fill", type: "fill", source: "region",
      paint: {
        "fill-color": ["match", ["get", "t"],
          "plateau", "#000000", "basin", "#000000", "plain", "#000000",
          "desert", "#000000", "hill", "#000000", "#000000"],
        "fill-opacity": 0.42
      }
    }, "range-line");
    /* 山脉晕染：两层由宽到窄的模糊线，做山体起伏的雾状阴影 */
    map.addLayer({
      id: "range-haze-1", type: "line", source: "ranges",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "rgba(0,0,0,.5)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 64, 6, 34, 9, 20],
        "line-blur": 26,
        "line-opacity": 0.14
      }
    }, "range-line");
    map.addLayer({
      id: "range-haze-2", type: "line", source: "ranges",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "rgba(0,0,0,.5)",
        "line-width": ["interpolate", ["linear"], ["zoom"], 2, 30, 6, 18, 9, 11],
        "line-blur": 10,
        "line-opacity": 0.18
      }
    }, "range-line");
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
    /* 唐制州府：仅唐模式可见，年代早于诗人活动期，作行迹落点参照 */
    map.addLayer({
      id: "zhou-dot", type: "circle", source: "zhou",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 2.6, 1.8, 6, 3.2],
        "circle-color": "rgba(0,0,0,0)",
        "circle-stroke-color": "rgba(0,0,0,.45)",
        "circle-stroke-width": 0.9,
        "circle-opacity": 0.9
      }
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
    /* 河流三层绘法：柔和水晕（大河）→ 暗岸描边 → 青碧主河道 → 内芯水光（近景）。
       由宽到窄层层收束，远看是一条淡青水脉，近看有岸、有面、有粼光，避免单线生硬。 */
    map.addLayer({
      id: "river-glow", type: "line", source: "water-line",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": skin.hydro || skin.water,
        "line-width": wW(5.0),
        "line-blur": 8,
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 2.5, 0.08, 6, 0.2, 9, 0.28]
      }
    });
    map.addLayer({
      id: "river-casing", type: "line", source: "water-line",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": skin.waterEdge, "line-width": wW(3.2), "line-opacity": 0.5 }
    });
    map.addLayer({
      id: "river-fill", type: "line", source: "water-line",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": ["interpolate", ["linear"], ["zoom"],
          2.5, skin.water, 7, skin.hydro || skin.water],
        "line-width": wW(1.9),
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 2.5, 0.62, 6, 0.88, 9, 0.96]
      }
    });
    map.addLayer({
      id: "river-shine", type: "line", source: "water-line",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": skin.hydro || "#cdeeff",
        "line-width": wW(0.5),
        "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0, 7, 0.22, 10, 0.4]
      }
    });
    /* 纸纹：程序化颗粒罩全图，压住矢量色块的"塑料感" */
    map.addLayer({
      id: "paper-grain", type: "fill", source: "frame",
      paint: { "fill-pattern": "paper-grain", "fill-opacity": 0.5 }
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
      /* 轨迹流动光点：沿弧线由起点流向终点，流动方向即行程方向；颜色跟随本人行迹线色 */
      id: "route-flow", type: "circle", source: "route-flow",
      paint: {
        "circle-color": ["get", "color"],
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3.5, 2.0, 6, 2.8, 9, 3.8],
        "circle-blur": 0.28,
        "circle-opacity": ["get", "op"]
      }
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
    /* 轨迹命中层：透明不可见，只用于鼠标悬停判定"压在哪一段行迹上" */
    map.addLayer({
      id: "route-hit", type: "line", source: "route-seg",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": "#ffffff",
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, 12, 8, 18],
        "line-opacity": 0.01
      }
    });
    map.addLayer({
      id: "dot-halo", type: "circle", source: "dot",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 6, 7, 11],
        "circle-color": ["get", "color"],
        "circle-opacity": 0.18
      }
    });
    /* 有诗词的落点：金环外圈 + 淡金晕，与普通行迹点区分（hp=1 由 dotFC 计算） */
    map.addLayer({
      id: "dot-poem-glow", type: "circle", source: "dot",
      filter: ["==", ["get", "hp"], 1],
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 9, 7, 18],
        "circle-color": "#e8c66a",
        "circle-opacity": 0.2,
        "circle-blur": 0.7
      }
    });
    map.addLayer({
      id: "dot-poem", type: "circle", source: "dot",
      filter: ["==", ["get", "hp"], 1],
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 5.4, 7, 9],
        "circle-color": "rgba(0,0,0,0)",
        "circle-stroke-color": "#e8c66a",
        "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 3, 1.6, 7, 2.6],
        "circle-stroke-opacity": 1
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
    /* 生涯首站：青绿水滴点，盖在诗人自身色点之上，一眼可辨起点 */
    map.addLayer({
      id: "dot-start", type: "circle", source: "dot",
      filter: ["==", ["get", "kind"], 1],
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 4.6, 6, 6, 9, 8],
        "circle-color": "#3ce0c0",
        "circle-stroke-color": "rgba(255,255,255,.92)",
        "circle-stroke-width": 1.5
      }
    });
    /* 生涯末站：暖红点，与起点、与诗人自身色都区分开 */
    map.addLayer({
      id: "dot-end", type: "circle", source: "dot",
      filter: ["==", ["get", "kind"], 2],
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, 4.6, 6, 6, 9, 8],
        "circle-color": "#ff6a52",
        "circle-stroke-color": "rgba(255,255,255,.92)",
        "circle-stroke-width": 1.5
      }
    });
  }

  /* ---------- 纸本皮肤（纯矢量，无瓦片/无贴图） ---------- */
  /* 地形底图按皮肤调色：暗皮压暗降饱和、赭石偏暖、素纸提亮去色，四套皮肤共用一张真彩底图 */
  function reliefTint(skin) {
    if (!map.getLayer("terrain")) return;
    var map4 = {
      ink: { hi: 0.40, lo: 0.04, sat: -0.62, con: 0.30, hue: 0 },
      celadon: { hi: 0.46, lo: 0.05, sat: -0.52, con: 0.26, hue: 24 },
      ochre: { hi: 0.66, lo: 0.10, sat: -0.40, con: 0.24, hue: 10 },
      paper: { hi: 1.00, lo: 0.42, sat: -0.30, con: 0.04, hue: 16 }
    }[state.base] || { hi: 0.85, lo: 0.10, sat: -0.35, con: 0.12, hue: 0 };
    map.setPaintProperty("terrain", "raster-brightness-max", map4.hi);
    map.setPaintProperty("terrain", "raster-brightness-min", map4.lo);
    map.setPaintProperty("terrain", "raster-saturation", map4.sat);
    map.setPaintProperty("terrain", "raster-contrast", map4.con);
    map.setPaintProperty("terrain", "raster-hue-rotate", map4.hue);
  }

  function applySkin() {
    if (!map || !ready) return;
    /* 卫星影像是底图选项之一，此时纸本配色沿用上次所选皮肤，用于界线/河网/标注取色 */
    var baseId = satOn() ? state.skin : state.base;
    var found = null;
    SKINS.forEach(function (x) { if (x.id === baseId) found = x; });
    skin = found || SKINS[0];
    if (!satOn()) state.skin = skin.id;
    var set = function (id, k, v) { if (map.getLayer(id)) map.setPaintProperty(id, k, v); };
    set("bg", "background-color", skin.sea);
    set("paper-fill", "fill-color", skin.paper);
    /* 古代分区：陆块按当前朝代的道/路填色；纸本 / 卫星各自取色，统一走单一入口 */
    applyAdminPaint();
    set("geo-line", "line-color", state.showTang ? (skin.daoLine || skin.landStroke) : skin.landStroke);
    set("geo-line", "line-opacity", state.showTang ? (skin.light ? 0.5 : 0.62) : 0.95);
    set("geo-line", "line-width", state.showTang ? 1.3 : 1);
    set("region-fill", "fill-color", ["match", ["get", "t"],
      "plateau", skin.terr.plateau, "basin", skin.terr.basin, "plain", skin.terr.plain,
      "desert", skin.terr.desert, "hill", skin.terr.hill, skin.land]);
    set("region-fill", "fill-opacity", skin.light ? 0.06 : 0.07);
    set("range-haze-1", "line-color", skin.light ? "rgba(150,120,70,.9)" : "rgba(120,160,190,.75)");
    set("range-haze-2", "line-color", skin.light ? "rgba(150,120,70,.9)" : "rgba(120,160,190,.75)");
    set("sea-ripple", "fill-opacity", skin.light ? 0.14 : 0.10);
    set("paper-grain", "fill-opacity", skin.light ? 0.55 : 0.4);
    reliefTint(skin);
    set("zhou-dot", "circle-stroke-color", skin.adminEdge);
    set("zhou-dot", "circle-stroke-opacity", state.showTang ? 0.75 : 0);
    ensureAdminLayer();
    ensureNineDash();
    set("jd-line", "line-color", skin.adminEdge);
    set("prov-line", "line-color", skin.adminEdge);
    /* 显示古代行政区划时，现代省界仅作淡底纹但仍可见（名称一律保留显示） */
    set("prov-line", "line-opacity", state.showTang ? (skin.light ? 0.26 : 0.3) : (skin.light ? 0.42 : 0.5));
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
    set("river-glow", "line-color", skin.hydro || skin.water);
    set("river-fill", "line-color", ["interpolate", ["linear"], ["zoom"],
      2.5, skin.water, 7, skin.hydro || skin.water]);
    set("river-shine", "line-color", skin.hydro || "#cdeeff");
    set("river-casing", "line-color", skin.waterEdge);
    set("lake-fill", "fill-color", skin.lake);
    set("lake-line", "line-color", skin.water);
    /* 浅色纸上水要更实一点才能看清，深色底则压低亮度避免抢眼 */
    set("river-fill", "line-opacity", skin.light
      ? ["interpolate", ["linear"], ["zoom"], 2.5, 0.76, 6, 0.93]
      : ["interpolate", ["linear"], ["zoom"], 2.5, 0.62, 6, 0.88, 9, 0.96]);
    set("lake-fill", "fill-opacity", skin.light ? 0.9 : 0.82);
    applySatVisibility();
    if (map.getLayer("dot")) {
      map.setPaintProperty("dot", "circle-stroke-color", skin.light ? "#3a2c20" : "#06101a");
    }
    /* 诗词点金环：浅色纸用深金保证对比，深色底用亮金 */
    var poemInk = skin.light ? "#96701c" : "#ffd873";
    set("dot-poem", "circle-stroke-color", poemInk);
    set("dot-poem-glow", "circle-color", poemInk);
    /* 首末站点：浅色纸用沉一档的青/红，深色底用亮一档，保证两种底都看得清 */
    set("dot-start", "circle-color", skin.light ? "#0e9d84" : "#3ce0c0");
    set("dot-end", "circle-color", skin.light ? "#d9412a" : "#ff6a52");
    if (mapShell) {
      if (skin.light) mapShell.classList.add("light"); else mapShell.classList.remove("light");
    }
  }

  /* ---------- 刷新画面 ---------- */
  /* 同一帧内多次 refresh（快速勾选、拖时间轴、播放）合并为一次绘制 */
  var refreshRaf = null;

  function refresh() {
    if (!map || !ready) return;
    if (refreshRaf !== null) return;
    refreshRaf = requestAnimationFrame(function () {
      refreshRaf = null;
      doRefresh();
    });
  }

  function doRefresh() {
    if (!map || !ready) return;
    /* 第一层：轨迹线、分段、光点、图层显隐——切换人物时要求立刻可见，先画 */
    paintRoute();
    /* 第二层：地名标注、行政区切换、图例与时间轴——稍后补齐，不挡住轨迹出现 */
    scheduleDecor();
  }

  function paintRoute() {
    /* 轨迹要素来自缓存：命中缓存时是同一数组对象，pushSrc 会跳过重复上传 */
    pushSrc("route", routeFeatures(state.grow));
    pushSrc("route-seg", segFeatures(state.grow));
    pushSrc("tip", tipFeatures(state.grow));
    var dfc = dotFC(state.grow);
    if (srcLast["dot"] !== dfc) {
      srcLast["dot"] = dfc;
      if (map.getSource("dot")) map.getSource("dot").setData(dfc);
    }
    ["route-glow", "route-casing", "route-line", "route-hi", "route-sheen", "route-flow", "route-tip", "route-hit"].forEach(function (id) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", state.showRoute ? "visible" : "none");
    });
    if (map.getLayer("grid-line")) map.setLayoutProperty("grid-line", "visibility", state.showGrid ? "visible" : "none");
    if (map.getLayer("zhou-dot")) map.setLayoutProperty("zhou-dot", "visibility", state.showTang ? "visible" : "none");
    ["lake-fill", "lake-line", "river-glow", "river-casing", "river-fill", "river-shine"].forEach(function (id) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", (state.showRivers && !satOn()) ? "visible" : "none");
    });
  }

  /* 第二层的合并调度：多次 refresh 只补一次；拖动/缩放手势进行中不排标注，
     等手势停下（moveend / zoomend）再一次性补齐，避免每一帧都算一遍碰撞检测 */
  var decorRaf = null, decorDirty = false;

  function decorSig() {
    return [
      poolSig(visiblePoets()),
      Math.round((map ? map.getZoom() : 0) * 100),
      state.adminDyn,
      state.showLabels ? 1 : 0,
      state.showRivers ? 1 : 0,
      state.showTang ? 1 : 0,
      state.showGrid ? 1 : 0,
      state.showRoute ? 1 : 0,
      satOn() ? 1 : 0,
      state.onlyRange ? state.from + "-" + state.to : "0",
      state.grow
    ].join("|");
  }
  var decorDone = "";

  function scheduleDecor() {
    decorDirty = true;
    if (decorRaf !== null) return;
    decorRaf = requestAnimationFrame(function () {
      decorRaf = null;
      flushDecor();
    });
  }

  function flushDecor() {
    if (!decorDirty || !map || !ready) return;
    if (map.isMoving() || map.isZooming()) return; /* 等手势结束，moveend 会再来一次 */
    decorDirty = false;
    var sig = decorSig();
    if (sig === decorDone) return; /* 与上次完全相同则不重算标注 */
    decorDone = sig;
    paintDecor();
  }

  function paintDecor() {
    syncAdminDyn();
    updateStat();
    syncMarkers();
    tuneZoom();
    drawLegend();
    drawReadout();
    drawTimeline();
  }

  /* 按当前可见诗人朝代切换古代行政区划（唐道 / 宋路），切换后重灌道名、州府与分区填色 */
  function syncAdminDyn() {
    var next = computeAdminDyn(visiblePoets());
    var hintEl = $("adminHint");
    if (next !== state.adminDyn) {
      state.adminDyn = next;
      if (map.getSource("geo")) map.getSource("geo").setData(geoFC());
      if (map.getSource("dao")) map.getSource("dao").setData(daoFC());
      if (map.getSource("zhou")) map.getSource("zhou").setData(zhouFC());
      applySkin();
    }
    if (hintEl) {
      var a = ADMIN[state.adminDyn] || ADMIN["唐"];
      hintEl.textContent = "当前按「" + a.key + " · " + a.label + "」着色" +
        (state.showTang ? "（显示中）" : "（已关闭，可勾选上方开关）") + "。";
    }
  }

  function updateStat() {
    var shown = 0;
    visiblePoets().forEach(function (p) {
      p.stops.forEach(function (s) { if (stopVisible(s)) shown += 1; });
    });
    var total = 0;
    DATA.poets.forEach(function (p) { total += p.stops.length; });
    $("statLine").textContent = "已选 " + visiblePoets().length + " 位文学家 · 显示 " + shown + " / " + total + " 个点位";
    $("globalMeta").textContent = "年份 " + fmtYear(state.from) + " — " + fmtYear(state.to) + " · 文学家 " + DATA.poets.length + " 位";
  }

  /* ---------- 地名标注（DOM Marker，增量更新 + 按缩放分级显隐 + 防重叠） ---------- */
  /* 已放置标注的位置缓存，用于碰撞检测 */
  var placedBoxes = [];
  
  /* 检测两个矩形是否重叠 */
  function boxesOverlap(a, b) {
    return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
  }
  
  /* 各类标注的实际排版尺寸。碰撞盒必须按 CSS 的真实值估算：
     卫星下道名放大到 19px + 7px 字距 + 内边距，若仍按 11px 估算，
     大标注会被严重低估，压住周围一堆小地名（这正是此前重叠的主因）。 */
  function labelMetrics(cls) {
    var sat = satOn(), c = String(cls || ""), m;
    if (c.indexOf("lbl-dao-out") >= 0)        m = { charW: 17,   lineH: 18, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-dao") >= 0)       m = sat ? { charW: 26, lineH: 23, padX: 20, padY: 6 }
                                                      : { charW: 20, lineH: 20, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-admin-dim") >= 0) m = { charW: 13,   lineH: 16, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-admin") >= 0)     m = { charW: 15.5, lineH: 18, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-zhou") >= 0)      m = { charW: 10.6, lineH: 14, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-sea") >= 0)       m = { charW: 17,   lineH: 18, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-water") >= 0)     m = { charW: 12,   lineH: 15, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-range") >= 0)     m = { charW: 14.5, lineH: 16, padX: 0,  padY: 0 };
    else if (c.indexOf("lbl-peak") >= 0)      m = { charW: 11,   lineH: 14, padX: 0,  padY: 0 };
    else                                       m = { charW: 11.4, lineH: 15, padX: 0,  padY: 0 };
    /* 卫星下带墨底衬的标注（1px 内边距 + 1px 边框）计入碰撞盒；
       现代省名已去掉底色与内边距，按纯文字尺寸估算 */
    if (sat && !m.padX && c.indexOf("lbl-admin") < 0) { m.padX = 12; m.padY += 4; }
    return m;
  }

  /* 自动错开：在锚点周围按「由近到远」找不与已放标注重叠的位置。
     anchor 参与反算，使 DOM 元素的实际占据严格等于碰撞盒，避免半行高的系统偏差。 */
  function findNonOverlappingPosition(lon, lat, text, cls, anchor) {
    if (!map) return { lon: lon, lat: lat, ok: true };
    var m = labelMetrics(cls);
    var w = String(text || "").length * m.charW + m.padX + 4;
    var h = m.lineH + m.padY;
    var center = map.project(new maplibregl.LngLat(lon, lat));
    var g = 3;
    /* box 左上角相对锚点的偏移：中心 → 四正 → 四角 → 更远一圈 */
    var offs = [
      [-w/2, -h/2],
      [-w/2, -h-g], [-w/2, g], [-w-g, -h/2], [g, -h/2],
      [g, -h-g], [g, g], [-w-g, -h-g], [-w-g, g],
      [-w/2, -2*h-2*g], [-w/2, 2*h+2*g], [-2*w-2*g, -h/2], [2*w+2*g, -h/2],
      [g, -2*h-2*g], [g, 2*h+2*g], [-w-g, -2*h-2*g], [-w-g, 2*h+2*g],
      [-2*w-2*g, -h-g], [2*w+2*g, -h-g], [-2*w-2*g, g], [2*w+2*g, g],
      [-w/2, -3*h-3*g], [-w/2, 3*h+3*g], [-3*w-3*g, -h/2], [3*w+3*g, -h/2],
      [g, -3*h-3*g], [g, 3*h+3*g], [-w-g, -3*h-3*g], [-w-g, 3*h+3*g]
    ];
    function boxAt(dx, dy) { return { x: center.x + dx, y: center.y + dy, w: w, h: h }; }
    function overlapCost(box) {
      var sum = 0;
      for (var j = 0; j < placedBoxes.length; j++) {
        var b = placedBoxes[j];
        var ox = Math.min(box.x + box.w, b.x + b.w) - Math.max(box.x, b.x);
        var oy = Math.min(box.y + box.h, b.y + b.h) - Math.max(box.y, b.y);
        if (ox > 0 && oy > 0) sum += ox * oy;
      }
      return sum;
    }
    var best = null, bestCost = Infinity;
    for (var i = 0; i < offs.length; i++) {
      var box = boxAt(offs[i][0], offs[i][1]);
      var cost = overlapCost(box);
      if (cost === 0) { best = box; bestCost = 0; break; }
      if (cost < bestCost) { bestCost = cost; best = box; }
    }
    if (!best) best = boxAt(-w/2, -h/2);
    var px = best.x + w/2;
    var py = (anchor === "top") ? best.y : best.y + h/2;
    var ll = map.unproject({ x: px, y: py });
    /* 碰撞盒交由调用方提交：密集处次要标注可直接退场，不留幽灵占位 */
    return { lon: ll.lng, lat: ll.lat, ok: bestCost === 0, box: best };
  }

  function markerSpecs() {
    var out = [], seen = {};
    placedBoxes = []; /* 重置碰撞检测缓存 */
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
        var pos = findNonOverlappingPosition(st.lon, st.lat, st.place, 'map-label', 'top');
        placedBoxes.push(pos.box);
        out.push({ place: st.place, lon: pos.lon, lat: pos.lat });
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

  /* 把地点、山川、行政区名归一为去重用的核心名：去箭头与括号注、去行政后缀 */
  function coreName(n) {
    var s = String(n || "").replace(/^▲\s*/, "");
    s = s.replace(/（[^）]*）|\([^)]*\)/g, "");
    s = s.replace(/(维吾尔|壮族|回族|特别行政区|自治区|省|市|府|州|路|道|县|郡|军|京)$/, "");
    return s || String(n || "").trim();
  }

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
  function geoLabelSpecs(skip) {
    var out = [];
    if (!map || !ready || !state.showLabels) return out;
    var z = map.getZoom();
    var shown = {};
    if (skip) { Object.keys(skip).forEach(function (k) { shown[k] = 1; }); }
    /* 同一地名只出一处标注：地点、山川、行政区（含古今同名）归一后去重 */
    function push(sp) {
      var k = coreName(sp.text || sp.place);
      if (!k || shown[k]) return;
      shown[k] = 1;
      var pos = findNonOverlappingPosition(sp.lon, sp.lat, sp.text || sp.place, sp.cls, sp.anchor || "top");
      /* 密集处让低优先级标注（现代省名 / 州府 / 山川 / 水系 / 名山 / 非本朝辖域）
         自动退场，把版面留给行迹地点与道 / 路名，避免挤在一起 */
      if (!pos.ok && /(lbl-admin-dim|lbl-zhou|lbl-range|lbl-water|lbl-peak|lbl-sea|lbl-dao-out)/.test(String(sp.cls || ""))) return;
      placedBoxes.push(pos.box);
      sp.lon = pos.lon;
      sp.lat = pos.lat;
      out.push(sp);
    }
    if (z >= 2.2 && state.showTang) {
      /* 古代行政区模式：以道/路名与州府名为主，现代省名保留但压低字号 */
      adminSet().dao.forEach(function (d) {
        push({
          place: "@d:" + d.n, lon: d.c[0], lat: d.c[1], text: d.n,
          cls: d.out ? "lbl-dao-out" : "lbl-dao", anchor: "center"
        });
      });
      if (z < 6 && state.showRivers) {
        SEA_LABELS.forEach(function (s) {
          push({ place: "@s:" + s.n, lon: s.lon, lat: s.lat, text: s.n, cls: "lbl-sea", anchor: "center" });
        });
      }
      if (z >= 4.2) {
        adminSet().zhou.forEach(function (zz) {
          push({
            place: "@z:" + zz.n, lon: zz.p[0], lat: zz.p[1], text: zz.n,
            cls: "lbl-zhou", anchor: "center"
          });
        });
      }
    }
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
      /* 现代省名始终显示，古代行政区模式下也保留，只压低字号让古代道/路名居前；
         古今同名（如河南府与河南省）经 coreName 归一后只出一次。 */
      provs.forEach(function (q) {
        push({
          place: "@p:" + q.nm, lon: q.c[0], lat: q.c[1], text: q.nm,
          cls: state.showTang ? "lbl-admin lbl-admin-dim" : "lbl-admin", anchor: "center"
        });
      });
      if (z < 6 && state.showRivers) {
        SEA_LABELS.forEach(function (s) {
          push({ place: "@s:" + s.n, lon: s.lon, lat: s.lat, text: s.n, cls: "lbl-sea", anchor: "center" });
        });
      }
    }
    /* 卫星影像已真实呈现山脉水系，这些矢量文字标注只作点睛：卫星下只留大尺度、
       最有代表性的几条，避免与影像纹理叠加成一片噪音。 */
    if (z >= 2.9) {
      RANGES.forEach(function (r, ri) {
        if (satOn() && ri % 2) return;
        var mid = r.pts[Math.floor(r.pts.length / 2)];
        push({ place: "@m:" + r.n, lon: mid[0], lat: mid[1], text: r.n, cls: "lbl-range", anchor: "center" });
      });
    }
    if (z >= 3.1 && state.showRivers) {
      var majorRiver = { "黄河": 1, "长江": 1, "珠江": 1, "黑龙江": 1, "雅鲁藏布": 1, "大运河": 1, "钱塘江": 1 };
      RIVER_LABELS.forEach(function (r) {
        if (satOn() && !majorRiver[r.n]) return;
        push({ place: "@w:" + r.n, lon: r.lon, lat: r.lat, text: r.n, cls: "lbl-water", anchor: "center" });
      });
      LAKE_LABELS.forEach(function (l) {
        if (satOn()) return; /* 卫星影像上湖泊轮廓清晰，无需再标名 */
        push({ place: "@l:" + l.n, lon: l.lon, lat: l.lat, text: l.n, cls: "lbl-water", anchor: "center" });
      });
    }
    if (z >= 3.6) {
      PEAK_LABELS.forEach(function (k, ki) {
        if (satOn() && ki % 2) return;
        push({ place: "@k:" + k.n, lon: k.lon, lat: k.lat, text: "▲ " + k.n, cls: "lbl-peak", anchor: "center" });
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
    /* 行迹地点优先占位，山河与行政名与地点同名时不再重复出标注 */
    var base = markerSpecs();
    var used = {};
    base.forEach(function (sp) { var k = coreName(sp.text || sp.place); if (k) used[k] = 1; });
    var specs = base.concat(geoLabelSpecs(used));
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
  }

  /* 按缩放层级裁剪高开销图层：小比例尺下省掉光晕等，缩放更跟手 */
  function tuneZoom() {
    if (!map || !ready) return;
    var z = map.getZoom();
    if (map.getLayer("dot-halo")) {
      map.setLayoutProperty("dot-halo", "visibility", z >= 3.6 ? "visible" : "none");
    }
    if (map.getLayer("dot-poem-glow")) {
      map.setLayoutProperty("dot-poem-glow", "visibility", z >= 3.6 ? "visible" : "none");
    }
    if (map.getLayer("prov-line")) {
      /* 卫星影像底图下省界由 applySatVisibility 统一给白色细线，此处不再按缩放改写 */
      if (!satOn()) map.setPaintProperty("prov-line", "line-opacity", z < 3 ? 0.34 : (z >= 6 ? 0.6 : 0.46));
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
    /* 光点：太远的比例尺下线路挤成一团，光点只会变成噪点，故 4.0 以下不显示 */
    if (map.getLayer("route-flow")) {
      map.setLayoutProperty("route-flow", "visibility", (state.showRoute && z >= 4.0) ? "visible" : "none");
    }
    /* 河网分级：远景只留大河大湖，近景放出支流与小湖，避免顶点爆炸 */
    var kLimit = z < 3.2 ? 2 : z < 4.2 ? 3 : z < 5.5 ? 5 : z < 7 ? 7 : 9;
    ["river-glow", "river-fill", "river-casing", "river-shine", "lake-fill", "lake-line"].forEach(function (id) {
      if (map.getLayer(id)) map.setFilter(id, ["<=", ["get", "k"], kLimit]);
    });
  }

  /* 移动期间的轻量档：超大模糊的雾状山影、行迹光晕与水系细描边每帧都要重做填充，
   * 拖动时先卸掉，停下立即恢复，肉眼几乎无感但帧率明显回升 */
  var moveLite = false;
  function applyMoveLite(on) {
    if (!map || !ready || moveLite === on) return;
    moveLite = on;
    ["range-haze-1", "range-haze-2"].forEach(function (id) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", (on || satOn()) ? "none" : "visible");
    });
    /* 水系描边顶点最多，拖动中省掉，水体面色仍在，观感几乎不破 */
    ["river-glow", "river-casing", "lake-line"].forEach(function (id) {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, "visibility", (on || satOn() || !state.showRivers) ? "none" : "visible");
      }
    });
    if (on) {
      ["route-glow", "route-sheen", "route-flow", "dot-poem-glow"].forEach(function (id) {
        if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
      });
    } else {
      tuneZoom();
    }
  }

  /* ---------- 悬停与点击 ---------- */
  function bindHover() {
    map.on("mousemove", "dot", function (e) {
      /* 移动/缩放中跳过命中查询：每次 mousemove 都要做一遍要素拾取，拖动时纯属浪费 */
      if (map.isMoving() || map.isZooming()) { tooltipEl.hidden = true; return; }
      var f = e.features && e.features[0];
      if (!f) return;
      var pr = f.properties;
      var r = mapShell.getBoundingClientRect();
      tooltipEl.innerHTML =
        '<div style="color:#c9a24a;font-size:12px">' + fmtYear(pr.year) + " 年 · " + esc(pr.poet) + "</div>" +
        "<div>" + esc(pr.place) + (pr.modern ? "（" + esc(pr.modern) + "）" : "") + "</div>" +
        (pr.event ? '<div style="color:#8aa0b4;margin-top:2px">' + esc(pr.event) + "</div>" : "") +
        (pr.hp ? '<div style="color:#e8c66a;margin-top:3px;font-size:11px">此地存诗 ' + pr.np + " 篇</div>" : "") +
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
    /* 悬停轨迹线：显示是谁、哪一年、当时多少岁、从哪到哪 */
    map.on("mousemove", "route-hit", function (e) {
      if (map.isMoving() || map.isZooming() || state.playing) { tooltipEl.hidden = true; return; }
      /* 点位优先：压在站点上时交给 dot 的 tooltip */
      var onDot = map.queryRenderedFeatures(e.point, { layers: ["dot"] }).length > 0;
      if (onDot) return;
      var f = e.features && e.features[0];
      if (!f) return;
      var pr = f.properties;
      var y0 = pr.y0, y1 = pr.y1, a0 = pr.a0, a1 = pr.a1;
      var yr = (y0 === y1 || !y1) ? (y0 + " 年") : (y0 + " — " + y1 + " 年");
      var age = "";
      if (a0 !== null && a0 !== undefined && a0 > 0 && a0 < 120) {
        age = (a1 !== null && a1 !== undefined && a1 > 0 && a1 < 120 && a1 !== a0)
          ? ("时年 " + a0 + " → " + a1 + " 岁")
          : ("时年 " + a0 + " 岁");
      }
      var r = mapShell.getBoundingClientRect();
      tooltipEl.innerHTML =
        '<div style="color:' + esc(pr.color || "#c9a24a") + ';font-size:12px;font-weight:600">' +
        esc(pr.name) + (pr.dyn ? '　<span style="color:#8aa0b4;font-weight:400">' + esc(pr.dyn) + "</span>" : "") + "</div>" +
        '<div style="color:#e8c66a">' + esc(yr) + (age ? "　" + age : "") + "</div>" +
        '<div style="color:#c8d2dc;margin-top:2px">' + esc(pr.from) + " → " + esc(pr.to) + "</div>" +
        '<div style="color:#8aa0b4;margin-top:3px;font-size:11px">点击该段线可看两站详情</div>';
      tooltipEl.hidden = false;
      var left = e.point.x + 14;
      if (left > r.width - 250) left = Math.max(6, e.point.x - 240);
      tooltipEl.style.left = left + "px";
      tooltipEl.style.top = Math.max(e.point.y - 62, 6) + "px";
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", "route-hit", function () {
      tooltipEl.hidden = true;
      map.getCanvas().style.cursor = "";
    });
    map.on("click", "route-hit", function (e) {
      var f = e.features && e.features[0];
      if (!f) return;
      var p = byId[f.properties.pid];
      if (!p) return;
      openPath(f.properties.pid, f.properties.from, f.properties.to);
    });
  }

  /* ---------- 诗人弹窗 ---------- */
  function lifeText(life) {
    if (life && Object.prototype.toString.call(life) === "[object Array]") {
      return fmtYear(life[0]) + " — " + fmtYear(life[1]);
    }
    return life ? String(life) : "";
  }

  /* 只返回真正命中题名的诗，不再用"同作者前两首"顶替，避免张冠李戴 */
  function poemsSplit(p, works) {
    var lib = (POEMS && POEMS.poets) ? POEMS.poets[p.name] : null;
    var poems = [], miss = [], seen = {};
    (works || []).forEach(function (t) {
      var isObj = t && Object.prototype.toString.call(t) === "[object Object]";
      var raw = isObj ? (t.title || t.name || "") : t;
      var key = String(raw).replace(/[《》]/g, "").trim();
      if (!key || key === "undefined" || seen[key]) return;
      seen[key] = 1;
      /* 行迹数据自带全文时直接采用，不再依赖诗库匹配 */
      if (isObj && t.text) { poems.push({ title: key, text: t.text }); return; }
      var found = null;
      if (lib && lib.poems) {
        for (var i = 0; i < lib.poems.length; i++) {
          if (String(lib.poems[i].title).replace(/[《》]/g, "").trim() === key) { found = lib.poems[i]; break; }
        }
      }
      if (!found) {
        /* 诗库未收录时，回落到补全文库（按诗人名 + 题名精确匹配） */
        var pool = TEXTS[p.name] || null;
        if (pool && pool[key]) found = { title: key, text: pool[key] };
      }
      /* 特别部分（伟人）以题名系年，正文统一从古籍全文库按题名回取，直呈全篇 */
      if (!found && p.special) {
        var ft0 = fullTextOf(key);
        if (ft0 && ft0.t) found = { title: key, text: ft0.t };
      }
      if (found) poems.push(found); else miss.push(key);
    });
    return { poems: poems, miss: miss };
  }

  function poemsOf(p, works) { return poemsSplit(p, works).poems; }

  /* 诗 / 文的粗分：这些篇名尾字多为散文、赋、书、记之类，不冒充诗 */
  function workKind(t) {
    return /(记|赋|序|表|书|论|说|铭|传|赞|颂|碑|状|启|行|吟序)$/.test(String(t).replace(/[《》]/g, "")) ? "文" : "诗";
  }

  var TRANS = window.TANGSHI_TRANS || {};

  /* ---------- 古籍全文库：每篇作品的「查看全文」入口 ---------- */
  var FULLTEXT = window.GUJI_FULL || {};

  function fullKeyOf(t) {
    return String(t == null ? "" : t).replace(/[《》]/g, "")
      .replace(/[（(][^）)]{0,12}[）)]/g, "").replace(/\s+/g, "").trim();
  }

  function fullTextOf(title) {
    var k = fullKeyOf(title);
    if (!k) return null;
    if (FULLTEXT[k]) return FULLTEXT[k];
    if (k.indexOf("·") > 0) {
      var p = k.split("·");
      var cand = [p[p.length - 1], p[0], p.slice(1).join("·"), p.slice(0, -1).join("·"), p[0] + "·" + p[p.length - 1]];
      for (var i = 0; i < cand.length; i++) {
        if (cand[i] && FULLTEXT[cand[i]]) return FULLTEXT[cand[i]];
      }
    }
    return null;
  }

  function fullChars(o) {
    return o ? String(o.t || "").replace(/\s/g, "").length : 0;
  }

  /* 诗人索引：按姓名取回诗人对象，供「当时境遇」与全文页复用 */
  function poetByName(name) {
    if (!name) return null;
    var ps = DATA.poets || [];
    for (var i = 0; i < ps.length; i++) if (ps[i].name === name) return ps[i];
    return null;
  }

  /* 作者当时境遇：年份 + 年岁 + 所在 + 当年事件 */
  function situHTML(poetName, year, stop) {
    var p = poetByName(poetName);
    if (!p) return "";
    var bits = [];
    var y = stop && stop.year != null ? stop.year : (year || 0);
    if (y) {
      var age = ageAt(p, y);
      bits.push("时值 " + fmtYear(y) + " 年" + (age != null && age > 0 ? "，年 " + age + " 岁" : ""));
    }
    if (stop && stop.place) var pl = String(stop.place || "").replace(/\s+/g, ""), md = String(stop.modern || "").replace(/\s+/g, "");
      bits.push("身在 " + pl + (md && md !== pl ? "（今 " + md + "）" : ""));
    var ev = stop ? String(stop.event || "").trim() : "";
    if (!bits.length && (!ev || ev === "—")) return "";
    return '<div class="sit"><div class="sit-hd"><i>境</i>作者当时境遇</div>' +
      (bits.length ? '<div class="sit-l">' + esc(bits.join("，")) + "</div>" : "") +
      (ev && ev !== "—" ? '<div class="sit-t">' + esc(ev) + "</div>" : "") +
      "</div>";
  }

  function fullLinkHTML(title, poetName, year) {
    var k = fullKeyOf(title);
    if (!k) return "";
    var it = fullTextOf(k), n = fullChars(it);
    return '<a class="full-link' + (it ? "" : " pending") + '" data-full="' + esc(k) +
      '" data-full-poet="' + esc(poetName || "") + '" data-full-year="' + esc(year || "") +
      '" href="javascript:void(0)">' + (it ? "查看全文" : "全文待补") +
      (n ? '<i class="fl-n">' + n + " 字</i>" : "") + "</a>";
  }

  function poemHTML(w, poetName, year, stop) {
    if (!w || !w.title || String(w.title).trim() === "undefined") return "";
    var raw = String(w.title).replace(/[《》]/g, "").trim();
    var key = raw;
    var ft = fullTextOf(key), fn = fullChars(ft);
    var disp = ft ? raw.replace(/[（(][^）)]*(节选|选段|摘录|摘)[^）)]*[）)]/g, "").trim() : raw;
    var tr = TRANS[key] || TRANS[disp] || TRANS[w.title] || "";
    var trLen = String(tr || "").replace(/\s/g, "").length;
    var by = poetName ? '<span class="by">' + esc(poetName) + (year ? " · " + fmtYear(year) + " 年" : "") + "</span>" : "";
    var body = String(w.text || "").replace(/\s/g, "").length;
    var origText = ft ? String(ft.t) : String(w.text || "");
    var note = "";
    if (ft && body < fn * 0.5) {
      note = '<div class="excerpt-note">原录仅节选（' + body + " 字），已据全文库补全，此处直呈全篇（" + fn + " 字）。</div>";
    }
    if (ft && ft.n) note += '<div class="excerpt-note">' + esc(ft.n) + "</div>";
    return '<div class="poem">' +
      '<div class="ttl">《' + esc(disp) + "》" + by + fullLinkHTML(key, poetName, year) + "</div>" +
      '<div class="orig">' + escLines(origText) + "</div>" + note + situHTML(poetName, year, stop) +
      (tr ? '<div class="trans"><i>译</i>' +
            (ft && trLen && trLen < fn * 0.6 ? '<em class="tr-hint">（此段译文对应原节选，全篇译文待补）</em>' : "") +
            escLines(tr) + "</div>"
          : '<div class="trans none">此篇译文待补</div>') +
      "</div>";
  }

  function titleOf(t) {
    if (t && Object.prototype.toString.call(t) === "[object Object]") return String(t.title || t.name || t.t || "");
    return String(t == null ? "" : t);
  }

  function missHTML(titles, poetName, year) {
    if (!titles || !titles.length) return "";
    var rows = titles.map(function (t) {
      var nm = titleOf(t).replace(/[《》]/g, "").trim();
      if (!nm || nm === "undefined") return "";
      var tr = TRANS[nm] || "";
      var it = fullTextOf(nm);
      return '<div class="miss-row"><b>《' + esc(nm) + "》</b>" +
        '<em>' + workKind(nm) + "</em>" + fullLinkHTML(nm) +
        (tr ? '<div class="miss-tr"><i>大 意</i>' + esc(tr) + "</div>"
            : (it ? '<span class="note ok">全文已收录（' + fullChars(it) + " 字），点击「查看全文」阅读</span>"
                  : '<span class="note">本库暂未收录全文，仅见篇名</span>')) + "</div>";
    }).join("");
    if (!rows) return "";
    return '<div class="miss"><div class="miss-hd">' + esc(poetName || "") +
      (year ? " · " + year + " 年" : "") + " 其他相关篇目</div>" + rows + "</div>";
  }

  /* 点击轨迹段：这一段是从哪一站走到哪一站 */
  function openPath(pid, from, to) {
    var p = byId[pid];
    if (!p) return;
    var stops = (p.stops || []).slice().sort(function (x, y) { return x.year - y.year; });
    var k = -1;
    for (var i = 1; i < stops.length; i++) {
      if (stops[i - 1].place === from && stops[i].place === to) { k = i; break; }
    }
    if (k < 0) {
      if (stops.length) {
        if (!stops[0]._poet) stops[0]._poet = p;
        if (stops[0]._i === undefined) stops[0]._i = 0;
        openPoet(stops[0]);
      }
      return;
    }
    var a = stops[k - 1], b = stops[k];
    var aa = ageAt(p, a.year), ab = ageAt(p, b.year);
    var html = "<h3>" + esc(p.name) + " · " + esc(a.place) + " → " + esc(b.place) + "</h3>" +
      '<div class="sub">' + esc(p.dynasty) + " · " + esc(lifeText(p.life)) + " · 第 " + k + " 程</div>" +
      '<div class="kv"><b>行 程</b><span>' + esc(a.place) + " → " + esc(b.place) + "</span></div>" +
      '<div class="kv"><b>时 间</b><span>' + fmtYear(a.year) + (b.year !== a.year ? " — " + fmtYear(b.year) : "") + " 年</span></div>";
    if (aa !== null) {
      html += '<div class="kv"><b>年 龄</b><span>启程 ' + aa + " 岁" +
        (ab !== null && ab !== aa ? "，抵达 " + ab + " 岁" : "") + "</span></div>";
    }
    [[a, "启 程"], [b, "抵 达"]].forEach(function (pair) {
      var s = pair[0];
      html += '<div class="kv"><b>' + pair[1] + "</b><span>" + fmtYear(s.year) + " 年 · " + esc(s.place) +
        "（今 " + esc(s.modern || s.place) + "）<br>" + esc(s.event || "—") + "<br>" +
        '<button class="place-link" data-place="' + esc(s.place) + '">看「' + esc(s.place) + "」全部诗词</button></span></div>";
    });
    [a, b].forEach(function (s) {
      var sp = poemsSplit(p, s.works);
      sp.poems.forEach(function (w) { html += poemHTML(w, p.name, s.year, s); });
      html += missHTML(sp.miss, fmtYear(s.year) + " 年 · " + s.place, 0);
    });
    $("modalBody").innerHTML = html;
    $("modal").hidden = false;
  }

  function openPoet(s) {
    var p = s._poet;
    if (!p) return;
    var html = "<h3>" + esc(p.name) + " · " + esc(s.place) + "</h3>" +
      '<div class="sub">' + esc(p.dynasty) + " · " + esc(lifeText(p.life)) + " · 行迹第 " + (s._i + 1) + " 站</div>" +
      '<div class="kv"><b>年份</b><span>' + fmtYear(s.year) + " 年</span></div>" +
      '<div class="kv"><b>今地</b><span>' + esc(s.modern || s.place) + "</span></div>" +
      '<div class="kv"><b>事略</b><span>' + esc(s.event || "—") + "</span></div>" +
      '<div class="kv"><b>此地</b><span><button class="place-link" data-place="' + esc(s.place) + '">看「' +
      esc(s.place) + "」全部诗词（" + placeIndex(s.place).length + " 次行迹）</button></span></div>";

    var sp = poemsSplit(p, s.works);
    sp.poems.forEach(function (w) { html += poemHTML(w, "", 0); });
    html += missHTML(sp.miss, "", 0);
    if (!sp.poems.length && !sp.miss.length) {
      html += '<div class="kv"><b>诗作</b><span>此行迹无系年诗作</span></div>';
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
      fmtYear(Math.min.apply(null, years)) + "—" + fmtYear(Math.max.apply(null, years)) + " 年</div>";
    var shown = 0, LIMIT = 18;
    rows.forEach(function (r) {
      if (shown >= LIMIT) return;
      var sp = poemsSplit(r.poet, r.stop.works);
      sp.poems.forEach(function (w) {
        if (shown >= LIMIT) return;
        shown += 1;
        html += poemHTML(w, r.poet.name, r.stop.year, r.stop);
      });
      if (sp.miss.length) {
        html += missHTML(sp.miss, r.poet.name, fmtYear(r.stop.year));
        shown += 1;
      }
      if (!sp.poems.length && !sp.miss.length) {
        shown += 1;
        html += '<div class="kv"><b>' + esc(r.poet.name) + " · " + fmtYear(r.stop.year) + " 年</b><span>" +
          esc(r.stop.event || "—") + "</span></div>";
      }
    });
    if (shown >= LIMIT) html += '<div class="sub" style="margin-top:10px">已列前 ' + LIMIT + ' 组，点侧栏诗人可看其完整行迹</div>';
    $("modalBody").innerHTML = html;
    $("modal").hidden = false;
  }

  function closeModal() { $("modal").hidden = true; }

  /* ---------- 侧栏 ---------- */
  var poetFilter = "";

  /* 拼音检索：数据里只有汉字，姓名首字母与全拼取自 js/data-pinyin.js */
  var PYNAME = window.PINYIN_INDEX || {};
  /* 特别部分（伟人）成员索引：供列表重绘时保留专属样式 */
  var SPECIAL_IDS = {};
  DATA.poets.forEach(function (p) { if (p && p.special) SPECIAL_IDS[p.id] = true; });
  function pyHit(name, kw) {
    var pk = String(kw || "").replace(/[^a-z]/g, "");
    if (!pk) return false;
    var py = PYNAME[name];
    if (!py) return false;
    var parts = String(py).split("|");
    /* 全拼、首字母均支持「/」分隔的多读法，如「岑参 censhen/cencan|cs」 */
    var fulls = String(parts[0] || "").split("/").filter(Boolean);
    var inis = String(parts[1] || "").split("/").filter(Boolean);
    if (!fulls.length && !inis.length) return false;
    var i;
    if (pk.length === 1) {
      for (i = 0; i < fulls.length; i++) if (fulls[i].indexOf(pk) === 0) return true;
      for (i = 0; i < inis.length; i++) if (inis[i].indexOf(pk) === 0) return true;
      return false;
    }
    for (i = 0; i < inis.length; i++) if (inis[i].indexOf(pk) === 0) return true;
    for (i = 0; i < fulls.length; i++) if (fulls[i].indexOf(pk) >= 0) return true;
    return false;
  }

  function matchPoet(p, kw) {
    if (!kw) return true;
    var hay = p.name + " " + (p.dynasty || "") + " " + kindMeta(p).t + " " + (p.intro || "") + " " + (p.stops || []).map(function (s) {
      return (s.place || "") + " " + (s.modern || "") + " " + (s.event || "");
    }).join(" ");
    if (hay.toLowerCase().indexOf(kw) >= 0) return true;
    return pyHit(p.name, kw);
  }

  function poetRow(p) {
    var km = kindMeta(p);
    var row = document.createElement("div");
    row.className = "poet-item" + (state.sel[p.id] ? " on" : "") + (p.special ? " special" : "");
    row.setAttribute("data-id", p.id);
    row.innerHTML = '<span class="dot" style="background:' + p.color + ';color:' + p.color + '"></span>' +
      '<span class="nm">' + esc(p.name) + '</span>' +
      '<span class="kind-tag" style="--kt:' + km.c + '">' + esc(km.t) + '</span>' +
      '<span class="plife">' + esc(lifeText(p.life)) + "</span>" +
      '<button class="loc" type="button" title="定位足迹" aria-label="定位足迹">◎</button>';
    row.addEventListener("click", function () {
      state.sel[p.id] = !state.sel[p.id];
      row.className = "poet-item" + (state.sel[p.id] ? " on" : "") + (p.special ? " special" : "");
      refresh();
    });
    var locBtn = row.querySelector(".loc");
    if (locBtn) locBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!state.sel[p.id]) { state.sel[p.id] = true; row.className = "poet-item on" + (p.special ? " special" : ""); refresh(); }
      fitPoet(p);
    });
    return row;
  }

  function renderPoetList() {
    var box = $("poetList");
    if (!box) return;
    var kw = (poetFilter || "").trim().toLowerCase();
    box.innerHTML = "";
    /* 按朝代分桶：先按预设顺序，未列出的朝代并入「其他」 */
    var buckets = {}, order = DYN_ORDER.slice();
    order.forEach(function (g) { buckets[g] = []; });
    buckets["其他"] = [];
    var specials = [];
    DATA.poets.forEach(function (p) {
      if (!matchPoet(p, kw)) return;
      if (p.special) { specials.push(p); return; }
      var g = buckets[p.dynasty] ? p.dynasty : "其他";
      buckets[g].push(p);
    });
    order.push("其他");
    var shown = 0;
    /* 特别部分 · 伟人的诗词及轨迹：独立成组，始终置顶 */
    if (specials.length) {
      specials.sort(function (a, b) {
        var ya = Array.isArray(a.life) ? a.life[0] : 9999;
        var yb = Array.isArray(b.life) ? b.life[0] : 9999;
        return ya - yb;
      });
      var shd = document.createElement("div");
      shd.className = "group-h group-special";
      shd.innerHTML = '<span class="gh-dyn">特别部分</span><span class="gh-era">伟人的诗词及轨迹</span>' +
        '<span class="gh-count">' + specials.length + " 位</span>";
      box.appendChild(shd);
      specials.forEach(function (p) {
        shown++;
        box.appendChild(poetRow(p));
      });
    }
    order.forEach(function (g) {
      var arr = buckets[g];
      if (!arr.length) return;
      /* 组内先按体裁、再按生年排序，同朝代里诗/词/曲各自成组 */
      arr.sort(function (a, b) {
        var ka = kindMeta(a).t, kb = kindMeta(b).t;
        if (ka !== kb) return ka < kb ? -1 : 1;
        var ya = Array.isArray(a.life) ? a.life[0] : 9999;
        var yb = Array.isArray(b.life) ? b.life[0] : 9999;
        return ya - yb;
      });
      var hd = document.createElement("div");
      hd.className = "group-h";
      var era = DYN_ERA[g] || "历代";
      hd.innerHTML = '<span class="gh-dyn">' + esc(g) + '</span><span class="gh-era">' + esc(era) +
        '</span><span class="gh-count">' + arr.length + " 位</span>";
      box.appendChild(hd);
      arr.forEach(function (p) {
        shown++;
        box.appendChild(poetRow(p));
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
      /* 保留 special 标记，避免重绘时丢掉「特别部分」的专属样式 */
      var on = state.sel[id] ? " on" : "";
      var sp = el.classList.contains("special") || SPECIAL_IDS[id] ? " special" : "";
      el.className = "poet-item" + on + sp;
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
    /* 卫星影像与纸本底图并列，作为同一个下拉里的一个选项，不再叠加开关 */
    var satOpt = document.createElement("option");
    satOpt.value = "sat";
    satOpt.textContent = "卫星影像（在线 · Esri）";
    if (state.base === "sat") satOpt.selected = true;
    sel.appendChild(satOpt);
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
    if ($("showTang")) {
      $("showTang").addEventListener("change", function (e) {
        state.showTang = e.target.checked;
        applySkin();
        refresh();
      });
    }
    $("baseSelect").addEventListener("change", function (e) {
      var v = e.target.value;
      if (v === "sat") {
        state.base = "sat";
        ensureSatLayer();
      } else {
        state.base = v;
        state.skin = v;
      }
      applySkin();
      refresh();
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
    if (!box) return;
    var fixed = [
      { c: "var(--c-admin,#e8c479)", t: "行政区名" },
      { c: "var(--c-hydro,#7fc9ec)", t: "江河湖海" },
      { c: "var(--c-ridge,#93c9a6)", t: "山脉" },
      { c: "var(--c-peak,#e99368)", t: "名山" },
      { c: "#e8c66a", t: "金环＝此地存诗" },
      { c: "#3ce0c0", t: "青点＝生涯首站" },
      { c: "#ff6a52", t: "红点＝生涯末站" }
    ].map(function (f) {
      return '<span class="lg"><i style="background:' + f.c + ';color:' + f.c + '"></i>' + f.t + "</span>";
    }).join("");
    /* 卫星底图 + 古代行政区开启：列出当前朝代各「道 / 路」的分色对照，
       让影像上的色块有名可查，是读懂古代划分的索引 */
    var daoLegend = "";
    if (satOn() && state.showTang) {
      var cells = adminSet().dao.map(function (d, i) {
        if (d.out) return "";
        return '<span><i style="background:' + SAT_DAO_PAL[i % SAT_DAO_PAL.length] + '"></i>' + esc(d.n) + "</span>";
      }).join("");
      daoLegend = '<div class="lg-dao"><div class="lg-dao-hd">' + esc(adminLabel()) + ' · 分色对照</div>' +
        '<div class="lg-dao-grid">' + cells + "</div></div>";
    }
    var ps = visiblePoets().slice(0, 10);
    if (!ps.length) { box.innerHTML = fixed + daoLegend + '<span class="none">未选诗人</span>'; return; }
    box.innerHTML = fixed + daoLegend + ps.map(function (p) {
      return '<span class="lg"><i style="background:' + p.color + ';color:' + p.color + '"></i>' + esc(p.name) + "</span>";
    }).join("");
  }

  function drawReadout() {
    $("yearFrom").textContent = fmtYear(state.from);
    $("yearTo").textContent = fmtYear(state.to);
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
    [
      { n: "西周·春秋", s: -1046, e: -476 }, { n: "战国", s: -475, e: -221 },
      { n: "秦汉", s: -221, e: 220 }, { n: "魏晋南北朝", s: 220, e: 589 },
      { n: "隋唐", s: 581, e: 907 }, { n: "五代", s: 907, e: 960 },
      { n: "宋", s: 960, e: 1279 }, { n: "元", s: 1271, e: 1368 },
      { n: "明", s: 1368, e: 1644 }, { n: "清", s: 1644, e: 1840 },
      { n: "近现代", s: 1840, e: 1990 }
    ].forEach(function (era) {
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
      o.push('<text x="' + xx.toFixed(1) + '" y="' + (axisY + 20) + '" fill="#aec2d4" font-size="12" text-anchor="middle">' + fmtYear(yr) + "</text>");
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

  /* 某个地点落在哪一个十年：分桶以数据起点为原点，与 drawTimeline 的柱体一致 */
  function tlBinInfo(year) {
    var a0 = DATA.range[0];
    var d0 = a0 + Math.floor((year - a0) / TL_STEP) * TL_STEP, d1 = d0 + TL_STEP;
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
    var label = fmtYear(yr) + " 年 · " + info.points + " 点位 / " + info.poets + " 位";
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
  var playRaf = null;
  var PLAY_MS = 30000;
  /* 播放中行迹缓存按「可见站点数」失效：年份推进只会让站点逐批进入区间，
     计数一变即重建轨迹；其余帧只更新点位与读数，避免每帧重算全部曲线 */
  var playVisCount = -1;

  function countVisibleStops() {
    var n = 0;
    visiblePoets().forEach(function (p) {
      p.stops.forEach(function (s) { if (stopVisible(s)) n += 1; });
    });
    return n;
  }

  function togglePlay() {
    if (state.playing) { stopPlay(); return; }
    state.playing = true;
    state._t = performance.now();
    playVisCount = -1;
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
      var visN = countVisibleStops();
      if (visN !== playVisCount) {
        playVisCount = visN;
        pushSrc("route", routeFeatures(1));
        pushSrc("route-seg", segFeatures(1));
        pushSrc("tip", tipFeatures(1));
        var pfc = dotFC(1);
        if (srcLast["dot"] !== pfc) {
          srcLast["dot"] = pfc;
          if (map.getSource("dot")) map.getSource("dot").setData(pfc);
        }
      }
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
    state.skin = "ink";
    state.adminDyn = "唐";
    DATA.poets.forEach(function (p) { state.sel[p.id] = false; });
    $("rangeFrom").value = state.from;
    $("rangeTo").value = state.to;
    $("onlySelectedRange").checked = true;
    $("showRoute").checked = true;
    $("showLabels").checked = true;
    $("showGrid").checked = true;
    $("showRivers").checked = true;
    if ($("showTang")) $("showTang").checked = state.showTang;
    $("baseSelect").value = state.base;
    refreshList();
    if (map && ready) { applySkin(); fitHome(); }
    refresh();
  }

  /* ---------- 初始化 ---------- */
  function init() {
    timeline = $("timeline");
    /* 诗人默认一个不选：打开地图先看底图与山河，再自行勾选诗人 */
    DATA.poets.forEach(function (p) {
      state.sel[p.id] = false;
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

  /* ---------- 全文阅读面板 ---------- */
  function ensureReader() {
    var el = $("fullReader");
    if (el) return el;
    el = document.createElement("div");
    el.id = "fullReader";
    el.className = "reader-mask";
    el.innerHTML =
      '<div class="reader">' +
      '<div class="reader-hd"><b id="readerTitle"></b>' +
      '<a id="readerClose" class="reader-x" href="javascript:void(0)">×</a></div>' +
      '<div class="reader-src" id="readerSrc"></div>' +
      '<div class="reader-body" id="readerBody"></div>' +
      "</div>";
    document.body.appendChild(el);
    el.addEventListener("click", function (e) {
      if (e.target === el || (e.target && e.target.id === "readerClose")) closeReader();
    });
    return el;
  }

  function closeReader() {
    var el = $("fullReader");
    if (el) el.style.display = "none";
  }

  function openFullText(title, poetName, year) {
    var nm = fullKeyOf(title) || String(title || "");
    var item = fullTextOf(title);
    var tr = TRANS[nm] || TRANS[String(title || "")] || "";
    var y = Number(year) || 0;
    ensureReader();
    $("readerTitle").textContent = "《" + nm + "》" + (poetName ? "　" + poetName : "");
    $("readerSrc").textContent = item
      ? ("全文据 " + (item.s || "通行本") + " 校录，共 " + fullChars(item) + " 字")
      : "";
    var body = $("readerBody");
    var html = "";
    if (!item) {
      html = '<p class="reader-none">本文库暂收该篇节选或仅存篇名，全文正在据通行本补录。</p>';
    } else {
      html = String(item.t).split(/\n+/).filter(function (x) { return x.trim(); })
        .map(function (x) { return "<p>" + esc(x.trim()) + "</p>"; }).join("");
    }
    var p = poetByName(poetName);
    if (p && y) {
      var st = null, ps = p.stops || [];
      for (var i = 0; i < ps.length; i++) if (ps[i].year === y) { st = ps[i]; break; }
      html += situHTML(poetName, y, st);
    } else if (p) {
      html += '<div class="sit"><div class="sit-hd"><i>境</i>作者生平</div><div class="sit-t">' +
        esc(p.dynasty || "") + "　" + esc(p.life || "") + (p.intro ? "　" + esc(p.intro) : "") + "</div></div>";
    }
    if (item && item.n) html = '<div class="excerpt-note">' + esc(item.n) + "</div>" + html;
    if (tr) {
      var trLen = String(tr).replace(/\s/g, "").length;
      var fnAll = item ? fullChars(item) : 0;
      html += '<div class="trans"><i>译</i>' +
        (fnAll && trLen < fnAll * 0.6 ? '<em class="tr-hint">（此段译文对应原节选，全篇译文待补）</em>' : "") +
        escLines(tr) + "</div>";
    } else {
      html += '<div class="trans none">此篇译文待补</div>';
    }
    body.innerHTML = html;
    var el = $("fullReader");
    el.style.display = "flex";
    body.scrollTop = 0;
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest("[data-full]") : null;
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    openFullText(a.getAttribute("data-full"), a.getAttribute("data-full-poet"), a.getAttribute("data-full-year"));
  }, true);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeReader();
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
