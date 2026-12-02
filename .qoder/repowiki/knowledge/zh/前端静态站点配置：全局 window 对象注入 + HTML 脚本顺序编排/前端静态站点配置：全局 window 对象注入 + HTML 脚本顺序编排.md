---
kind: configuration_system
name: 前端静态站点配置：全局 window 对象注入 + HTML 脚本顺序编排
category: configuration_system
scope:
    - '**'
source_files:
    - index.html
    - js/app.js
    - js/data.js
    - js/data-ancient.js
    - js/cbdb.js
    - js/water.js
    - js/regions.js
    - js/tangdao.js
    - js/songdao.js
    - js/app-svg-legacy.js
---

## 1. 使用的系统/方式

本项目是纯前端静态站点，**没有后端、没有配置文件格式（无 .yaml/.toml/.env）、没有构建期配置加载器**。运行时“配置”通过以下三种机制组合实现：

- **全局变量注入**：所有数据与运行时开关都挂载到 `window` 上，由 `index.html` 中 `<script>` 标签的加载顺序决定。
- **HTML 脚本顺序编排**：`index.html` 中 `<script src=...>` 的顺序即依赖顺序，是唯一的“装配”手段。
- **硬编码常量 + 状态对象**：地图边界、缩放范围、默认皮肤等以模块内 `var` 常量与 `state` 对象形式存在。

## 2. 关键文件

- `index.html` — 唯一入口，负责引入 vendor 库、CSS、以及按固定顺序加载全部 `js/*.js`。
- `js/app.js` — 主应用逻辑，读取 `window.TANGSHI_DATA` / `window.TANGSHI_GEO` / `window.TANGSHI_POEMS` / `window.TANGSHI_WATER` / `window.TANGSHI_TANG` / `window.TANGSHI_SONG` 并初始化 MapLibre 地图。
- `js/data.js` ~ `js/data12.js` — 诗人行迹数据，每个文件向 `window.TANGSHI_DATA.poets` 追加条目。
- `js/data-ancient.js` — 向 `window.TANGSHI_DATA` 追加古代诗人（诗经/楚辞等）。
- `js/cbdb.js` — 补充数据，同样基于 `window.TANGSHI_DATA` 做二次加工。
- `js/water.js` — 河网湖泊数据，挂载为 `window.TANGSHI_WATER`。
- `js/regions.js`、`js/tangdao.js`、`js/songdao.js` — 省界与唐道/宋路行政区划数据，分别挂载为 `window.TANGSHI_GEO`、`window.TANGSHI_TANG`、`window.TANGSHI_SONG`。
- `js/trans.js` — 坐标转换工具。
- `js/app-svg-legacy.js` — SVG 兼容版本，复用同一套 `window.TANGSHI_*` 约定。

## 3. 架构与约定

### 3.1 数据契约（`window.TANGSHI_*` 命名空间）

各数据模块通过注释声明其对外暴露的全局键名，形成隐式契约。例如 `js/data.js` 顶部注释写明结构：

```
window.TANGSHI_DATA = { poets: [ { id, name, dynasty, life, color, intro,
      stops: [ { year, place, modern, lon, lat, event, works:[{title, text}] } ] } ] }
```

消费端（`app.js`）用 `||` 提供默认值，保证离线/缺失时不崩溃：

```js
var DATA = window.TANGSHI_DATA || { range: [700, 1210], poets: [] };
var GEO = window.TANGSHI_GEO || [];
var POEMS = window.TANGSHI_POEMS || null;
var WATER = window.TANGSHI_WATER || { rivers: [], lakes: [] };
var TANG = window.TANGSHI_TANG || { note: "", dao: [], prov: {}, zhou: [] };
var SONG = window.TANGSHI_SONG || { note: "", dao: [], prov: {}, zhou: [] };
```

### 3.2 数据拼装模式

- `data.js` 直接赋值 `window.TANGSHI_DATA = {...}`。
- `data2.js` ~ `data12.js` 先判断 `if (!window.TANGSHI_DATA || !window.TANGSHI_DATA.poets) return;`，再 `window.TANGSHI_DATA.poets.push(...)` 追加。
- `data-ancient.js`、`cbdb.js` 同理对 `window.TANGSHI_DATA.poets` 做 push 或补充。

因此 `data.js` 必须排在最前，其余 `data*.js` 顺序可互换（只要都在 `app.js` 之前）。`index.html` 中的加载顺序正是这一约定的体现。

### 3.3 运行时开关

`js/app.js` 内部维护一个 `state` 对象作为运行时配置中心：

```js
var state = {
  sel: {}, from: DATA.range[0], to: DATA.range[1], onlyRange: true,
  showRoute: true, showLabels: true, showGrid: true, showRivers: true, showTang: true,
  playing: false, timer: null, base: "ink", skin: "ink",
  adminDyn: "唐", grow: 1
};
```

UI 控件（`#showRoute`、`#showLabels`、`#showGrid`、`#showRivers`、`#showTang` 等 checkbox）在 `index.html` 中定义，JS 侧通过 `document.getElementById(id)` 绑定事件来修改 `state`，从而控制渲染层行为。

### 3.4 底图/皮肤配置

`SKINS` 数组定义了四套纸本配色（`ink`、`celadon`、`ochre`、`paper`），每套含 sea/paper/land/grid/river/frame/water/lake/admin/hydro/ridge/peak/terr/daoPal 等字段；`base` 状态还支持第五个值 `sat`（卫星影像，需联网）。切换底图即切换 `state.base` 与对应 `skin`。

### 3.5 地理边界与视图参数

`app.js` 中硬编码了地图边界与初始视图：

```js
var BOUNDS = [[66, 4], [148, 58]];
var PAPER = [[38, -18], [178, -18], [178, 84], [38, 84]];
var ZOOM_SLACK = 0.42;
var HOME = { center: [107, 31], zoom: 2.4 };
var MAX_ZOOM = 9;
```

这些常量决定了地图平移约束、纸张背景、最大缩放等视觉行为。

## 4. 约定与约束

- **数据必须挂载到 `window.TANGSHI_*` 命名空间**：这是模块间通信的唯一通道，被 `app.js`、`app-svg-legacy.js`、`cbdb.js`、`data-ancient.js` 共同消费。
- **`data.js` 必须在 `data2.js`~`data12.js` 之前加载**：后者依赖 `window.TANGSHI_DATA.poets` 已存在，否则 `push` 会抛错。
- **所有数据脚本必须在 `app.js` 之前加载**：`app.js` 在 IIFE 启动时立即读取 `window.TANGSHI_*`。
- **可选数据允许缺失**：消费端统一使用 `||` 默认值，因此 `TANGSHI_POEMS`、`TANGSHI_WATER`、`TANGSHI_TANG`、`TANGSHI_SONG` 均可省略而不影响基础功能。
- **运行时开关集中在 `state` 对象**：新增显示选项应同时更新 `state` 默认值与 `index.html` 中的 checkbox 元素 ID。
- **无外部配置源**：项目不使用 `.env`、`.yaml`、`.toml`、`application.properties` 等任何配置文件格式；也不存在环境变量读取逻辑。所有“配置”均以源码内联常量或 `window` 全局变量的形式存在。