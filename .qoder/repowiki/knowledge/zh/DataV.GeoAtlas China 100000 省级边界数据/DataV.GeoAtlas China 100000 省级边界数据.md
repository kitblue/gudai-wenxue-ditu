---
kind: external_dependency
name: DataV.GeoAtlas China 100000 省级边界数据
slug: datav-geoatlas
category: external_dependency
category_hints:
    - migration_status
scope:
    - '**'
---

### 身份与角色
现代中国省级行政边界数据来源，经 Douglas-Peucker 简化（容差 0.006）后生成 `js/geo.js` 中的 `window.TANGSHI_GEO`，含 34 个省级单元 + 南海断续线，约 23 500 顶点、约 383 KB。

### 迁移状态
- 旧版使用较粗边界（约 5 100 顶点 / 0.045 容差），已升级为 China 100000 高精度版本。
- 该数据仅用于表示相对位置，不是测绘用边界；属性仅保留省名，不含任何商业地图服务的瓦片、API 或密钥。

### 稳定用法要点
- 新增独立图层 `prov-line` 描边，陆块轮廓与省界分色；缩放时按层级调透明度。
- 唐制模式下 `prov-line` 透明度降到 0.16 只作极淡底纹，现代省名 `lbl-admin` 直接不生成；关闭唐制开关后省界与省名恢复原状。