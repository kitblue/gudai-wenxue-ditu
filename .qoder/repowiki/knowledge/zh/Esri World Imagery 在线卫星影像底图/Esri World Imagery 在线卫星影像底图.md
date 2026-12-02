---
kind: external_dependency
name: Esri World Imagery 在线卫星影像底图
slug: esri-world-imagery
category: external_dependency
category_hints:
    - client_constraint
scope:
    - '**'
---

### 身份与角色
可选的在线卫星影像底图，仅在用户从「底图」下拉选择时才联网请求瓦片；默认纸本模式零外部请求、可断网使用。

### 集成点
- 常量 `SAT_TILES` 指向 `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`，tileSize=256、maxzoom=16。
- 侧栏选项文案为「卫星影像（在线 · Esri World Imagery）」。

### 稳定约束
- 影像版权归 © Esri、Maxar、Earthstar Geographics 及其数据提供方所有；本项目不缓存、不再分发瓦片，仅作地貌参照，不可用于测绘、导航。
- 切换卫星时纸本配色沿用上次所选皮肤（`state.skin`），切回纸本后完全恢复原皮肤。
- 天地图影像可作为替换方案（WMTS + `<你的KEY>`，需域名白名单），但非默认。

verify exact API/params against official docs.