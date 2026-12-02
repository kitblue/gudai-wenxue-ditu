---
kind: external_dependency
name: Natural Earth 公共领域地理数据集
slug: natural-earth
category: external_dependency
category_hints:
    - migration_status
scope:
    - '**'
---

### 身份与角色
项目使用的公共领域地理数据来源，包含两套：
- **Natural Earth II with Shaded Relief and Water, 1:50m**（10800×5400 原图）→ 裁剪经度 63°–151°E、纬度 1°–61°N 后转 WebP 为 `assets/terrain-cn.webp`，作为 `terrain` 栅格源铺在最底层。
- **Natural Earth 1:10m rivers / lakes** → 提供 517 条河流、263 个湖泊，由 `js/water.js` 转为 GeoJSON 供矢量绘制。

### 迁移状态
- 早期版本依赖中研院 CCTS 历史瓦片（raster 图层 + `applyBasemap` + `addImage` 位图箭头），已在 v1.8.0 前移除，底图改为纯代码矢量绘制 + 可选卫星影像。
- 南海断续线由同一 DataV.GeoAtlas China 100000 数据集的独立几何转为虚线单独描边。

### 稳定用法要点
- 江河湖海图层在关闭「河网湖泊」时水名与海名一并收起。
- 省级行政边界取自 DataV.GeoAtlas China 100000（Douglas-Peucker 容差 0.006），与 Natural Earth 来源不同，不要混淆。