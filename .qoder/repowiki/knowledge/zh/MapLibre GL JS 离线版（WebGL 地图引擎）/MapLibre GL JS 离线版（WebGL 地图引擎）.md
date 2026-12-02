---
kind: external_dependency
name: MapLibre GL JS 离线版（WebGL 地图引擎）
slug: maplibre-gl-js
category: external_dependency
category_hints:
    - framework_behavior
scope:
    - '**'
---

### 身份与角色
项目使用 MapLibre GL JS 作为 WebGL 地图渲染引擎，坐标系统为 Web 墨卡托；源码以本地文件形式随仓库分发，无构建、无需密钥，双击 index.html 即可离线运行。

### 集成点
- CSS：`vendor/maplibre-gl.css`
- JS：`vendor/maplibre-gl.js`（在 `js/geo.js` 等数据脚本之后、`js/app.js` 之前引入）

### 稳定用法要点
- 所有图层（省界、河网、山脉、道/路分区、轨迹线、流动光点、标注）均以 GeoJSON source + symbol/circle/line 样式表达式驱动，不加载任何瓦片或贴图（卫星模式除外）。
- 投影与坐标系固定为 Web 墨卡托，点位直接以经纬度入图。
- 拖动期间通过 `movestart`/`moveend` 切换轻量档，避免每帧 `jumpTo` 造成的卡顿。
- 注意 `region-fill`、`range-haze-1/2` 三个图层因 `beforeId: "range-line"` 早于目标图层创建，实际从未渲染（v1.5.1 起即如此），启用需调整 `addLayer` 顺序。

verify exact API/params against official docs.