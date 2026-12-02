# API参考

<cite>
**本文引用的文件**   
- [index.html](file://index.html)
- [app.js](file://js/app.js)
- [data.js](file://js/data.js)
- [regions.js](file://js/regions.js)
- [tangdao.js](file://js/tangdao.js)
- [songdao.js](file://js/songdao.js)
- [trans.js](file://js/trans.js)
</cite>

## 目录
1. [引言](#引言)
2. [项目结构与全局暴露对象](#项目结构与全局暴露对象)
3. [核心数据接口：window.TANGSHI_DATA](#核心数据接口windowtangshi_data)
4. [地理与行政区划接口](#地理与行政区划接口)
5. [地图与交互事件系统](#地图与交互事件系统)
6. [工具函数与辅助API](#工具函数与辅助api)
7. [集成示例与最佳实践](#集成示例与最佳实践)
8. [错误处理与兼容性说明](#错误处理与兼容性说明)
9. [性能与扩展建议](#性能与扩展建议)
10. [结论](#结论)

## 引言
本API参考文档面向第三方开发者，说明“唐宋诗人编年足迹地图”对外暴露的公共接口。重点包括：
- 全局数据对象 `window.TANGSHI_DATA` 的结构、字段含义与访问方式。
- 地理边界数据接口 `window.TANGSHI_GEO`。
- 唐代与宋代行政区划数据接口 `window.TANGSHI_TANG` 与 `window.TANGSHI_SONG`。
- 地图事件与用户交互行为，包括悬停、点击、键盘控制、时间轴交互等。
- 工具函数与辅助能力，如年份格式化、坐标相关计算、诗作匹配与翻译查找等。
- 参数说明、返回值类型、使用示例和常见错误处理。

该地图基于 MapLibre GL JS 渲染，默认依赖 WebGL；同时提供离线矢量底图方案，并在部分场景下支持在线卫星影像。

**章节来源**
- [index.html:1-127](file://index.html#L1-L127)
- [app.js:1-12](file://js/app.js#L1-L12)

## 项目结构与全局暴露对象
页面通过脚本顺序加载多个模块，其中关键全局对象由不同文件定义或注入：
- `window.TANGSHI_DATA`：诗人编年行迹数据。
- `window.TANGSHI_GEO`：省级边界数据（供地图绘制省界）。
- `window.TANGSHI_POEMS`：可选诗库，用于按题名匹配全文。
- `window.TANGSHI_REGIONS`：示意地形分区多边形。
- `window.TANGSHI_TANG`：唐代行政区划示意层。
- `window.TANGSHI_SONG`：宋代行政区划示意层。
- `window.TANGSHI_TRANS`：诗作白话译文映射。
- `window.TANGSHI_WATER`：河网与湖泊数据（由 water.js 注入）。

```mermaid
graph TB
HTML["index.html<br/>页面入口"] --> APP["app.js<br/>地图引擎与交互"]
DATA["data.js<br/>TANGSHI_DATA"] --> APP
GEO["外部数据<br/>TANGSHI_GEO"] --> APP
TANG["tangdao.js<br/>TANGSHI_TANG"] --> APP
SONG["songdao.js<br/>TANGSHI_SONG"] --> APP
REGIONS["regions.js<br/>TANGSHI_REGIONS"] --> APP
TRANS["trans.js<br/>TANGSHI_TRANS"] --> APP
POEMS["可选诗库<br/>TANGSHI_POEMS"] --> APP
WATER["water.js<br/>TANGSHI_WATER"] --> APP
```

**图表来源**
- [index.html:103-124](file://index.html#L103-L124)
- [app.js:1-12](file://js/app.js#L1-L12)

**章节来源**
- [index.html:103-124](file://index.html#L103-L124)
- [app.js:1-12](file://js/app.js#L1-L12)

## 核心数据接口：window.TANGSHI_DATA
`window.TANGSHI_DATA` 是诗人编年行迹的主数据源，结构如下：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `range` | `[number, number]` | 年代区间，例如 `[起始年, 结束年]`。 |
| `poets` | `Poet[]` | 诗人列表，每个诗人包含若干行迹站点。 |

### 诗人对象 Poet
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 诗人唯一标识，用于选择状态与缓存键。 |
| `name` | `string` | 诗人姓名。 |
| `dynasty` | `string` | 朝代，通常为“唐”或“宋”，也可含其他值。 |
| `life` | `number[] \| string` | 生卒年数组 `[出生年, 去世年]`，或字符串形式。 |
| `color` | `string` | 行迹颜色，十六进制色值。 |
| `intro` | `string` | 诗人简介。 |
| `stops` | `Stop[]` | 行迹站点列表，按年份排序后用于轨迹生成。 |

### 站点对象 Stop
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `year` | `number` | 纪年，可为公元前负数。 |
| `place` | `string` | 古地名。 |
| `modern` | `string` | 现代地名。 |
| `lon` | `number` | 经度，近似GCJ坐标，仅作相对位置参考。 |
| `lat` | `number` | 纬度。 |
| `event` | `string` | 事件简述。 |
| `works` | `(string \| WorkObj)[]` | 与该站相关的诗作文本或题名。 |

### 工作对象 WorkObj
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `title` | `string` | 作品标题。 |
| `text` | `string` | 作品正文；若存在则优先采用，不再依赖外部诗库匹配。 |

### 访问示例
```javascript
// 获取诗人总数
const poetCount = window.TANGSHI_DATA.poets.length;

// 遍历李白的所有站点
for (const stop of window.TANGSHI_DATA.poets.find(p => p.id === "libai")?.stops || []) {
  console.log(stop.year, stop.place, stop.modern);
}

// 读取某站点的作品标题
const works = stops[0].works;
for (const w of works) {
  const title = typeof w === "object" ? w.title : String(w);
  console.log(title);
}
```

### 注意事项
- 坐标为现代地名取点，近似值，不保证历史地理精确性。
- 若 `life` 不是数组或缺失，年龄计算会返回空值。
- `works` 可混合字符串与对象，代码会兼容两种形式。

**章节来源**
- [data.js:1-127](file://js/data.js#L1-L127)
- [app.js:463-471](file://js/app.js#L463-L471)
- [app.js:1781-1804](file://js/app.js#L1781-L1804)

## 地理与行政区划接口

### 省级边界数据：window.TANGSHI_GEO
`window.TANGSHI_GEO` 是地图绘制省界的基础数据。应用内部将其转换为 GeoJSON 多边形并作为图层数据源。典型结构为省份名称与多环坐标集合：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `n` | `string` | 省份名称。 |
| `r` | `number[][][]` | 多环坐标集合，每个环为经纬度点序列。 |

应用内部会：
- 将每个环闭合。
- 构建 `MultiPolygon` 几何。
- 附加属性 `n`（省名）与 `dao`（所属道/路）。

```mermaid
flowchart TD
Start["读取 window.TANGSHI_GEO"] --> Validate["校验 n 与 r"]
Validate --> BuildRing["闭合坐标环"]
BuildRing --> MakeFeature["构造 Feature"]
MakeFeature --> AddDao["附加 dao 属性"]
AddDao --> Output["输出 GeoJSON FeatureCollection"]
```

**图表来源**
- [app.js:128-148](file://js/app.js#L128-L148)

**章节来源**
- [app.js:128-148](file://js/app.js#L128-L148)

### 唐代行政区划：window.TANGSHI_TANG
`window.TANGSHI_TANG` 提供唐代（及北宋）行政区划示意层，包含：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `note` | `string` | 说明文本。 |
| `dao` | `DaoItem[]` | 道/路列表，含名称、治所坐标、是否非辖域。 |
| `prov` | `Record<string, string>` | 今省域到道/路的映射。 |
| `zhou` | `ZhouItem[]` | 州府治所列表，含古名、今地、坐标。 |

#### DaoItem
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `n` | `string` | 道/路名称。 |
| `c` | `[number, number]` | 治所坐标 `[经度, 纬度]`。 |
| `out?` | `number` | 非唐/宋辖域标记。 |

#### ZhouItem
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `n` | `string` | 州名。 |
| `m` | `string` | 现代地名。 |
| `p` | `[number, number]` | 坐标 `[经度, 纬度]`。 |

**章节来源**
- [tangdao.js:1-154](file://js/tangdao.js#L1-L154)
- [app.js:150-193](file://js/app.js#L150-L193)

### 宋代行政区划：window.TANGSHI_SONG
`window.TANGSHI_SONG` 提供宋代行政区划示意层，结构与唐代类似：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `note` | `string` | 说明文本。 |
| `dao` | `DaoItem[]` | 路列表，含名称、治所坐标、是否非辖域。 |
| `prov` | `Record<string, string>` | 今省域到路的映射，支持全称与简称。 |
| `zhou` | `ZhouItem[]` | 州府治所列表。 |

**章节来源**
- [songdao.js:1-104](file://js/songdao.js#L1-L104)
- [app.js:150-193](file://js/app.js#L150-L193)

### 地形分区：window.TANGSHI_REGIONS
`window.TANGSHI_REGIONS` 提供宏观地貌示意多边形，用于陆地分层设色：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `note` | `string` | 说明文本。 |
| `regions` | `RegionItem[]` | 区域列表。 |

#### RegionItem
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `n` | `string` | 区域名称。 |
| `t` | `string` | 类型，如高原、盆地、平原、沙漠、丘陵。 |
| `p` | `number[][]` | 多边形坐标环。 |

**章节来源**
- [regions.js:1-24](file://js/regions.js#L1-L24)
- [app.js:210-226](file://js/app.js#L210-L226)

## 地图与交互事件系统

### 地图初始化与生命周期
地图在 `initMap` 中创建，并在 `load` 事件中完成数据源与图层添加、皮肤应用、初始视图设置与刷新。

```mermaid
sequenceDiagram
participant Page as "页面"
participant App as "app.js"
participant Map as "MapLibre Map"
Page->>App : 调用 initMap()
App->>Map : new maplibregl.Map(...)
Map-->>App : load 事件
App->>Map : addSources()
App->>Map : addLayers()
App->>Map : ensureSatLayer()
App->>App : applySkin()
App->>Map : fitHome()
App->>App : refresh()
App->>App : syncMarkers()
App->>App : startFlow()
```

**图表来源**
- [app.js:721-754](file://js/app.js#L721-L754)

**章节来源**
- [app.js:721-754](file://js/app.js#L721-L754)

### 地图事件
应用监听以下地图事件：
- `load`：完成数据源与图层初始化。
- `error`：静默处理错误。
- `movestart`：移动开始时隐藏提示框并轻量降级渲染。
- `moveend`：移动结束时恢复高开销图层、钳制相机中心、同步标注、调整缩放。

此外，还监听窗口 `resize` 事件以重新计算视口边界。

**章节来源**
- [app.js:744-773](file://js/app.js#L744-L773)

### 用户交互事件

#### 点位悬停与点击
- 鼠标悬停在点位图层上时显示年份、诗人、地点、事件与诗词数量。
- 点击点位打开诗人弹窗，展示站点详情与作品。

```mermaid
sequenceDiagram
participant User as "用户"
participant Map as "MapLibre Map"
participant Tooltip as "tooltip"
participant Modal as "modal"
User->>Map : mousemove on dot
Map-->>Tooltip : 更新 tooltip 内容
User->>Map : click on dot
Map-->>Modal : openPoet(stop)
```

**图表来源**
- [app.js:1696-1728](file://js/app.js#L1696-L1728)
- [app.js:1887-1907](file://js/app.js#L1887-L1907)

#### 轨迹段悬停与点击
- 鼠标悬停轨迹命中层时显示诗人、朝代、年份区间、年龄、起止地点。
- 点击轨迹段打开路径弹窗，展示两站详情与作品。

**章节来源**
- [app.js:1729-1770](file://js/app.js#L1729-L1770)
- [app.js:1845-1885](file://js/app.js#L1845-L1885)

#### 键盘控制
支持的键盘操作：
- `Escape`：关闭弹窗。
- `+` / `-`：放大/缩小。
- `0`：回到全图。
- `空格`：播放/暂停。
- 方向键：平移地图。

**章节来源**
- [app.js:2146-2159](file://js/app.js#L2146-L2159)

#### 侧栏与时间轴交互
- 搜索诗人姓名、地名、朝代。
- 全选/清空诗人选择。
- 拖动年份区间滑块。
- 点击时间轴分布柱跳转到十年区间。
- 点击定位按钮聚焦某位诗人足迹范围。

**章节来源**
- [app.js:1954-2026](file://js/app.js#L1954-L2026)
- [app.js:2053-2136](file://js/app.js#L2053-L2136)
- [app.js:2366-2399](file://js/app.js#L2366-L2399)

## 工具函数与辅助API

### 年份格式化
`fmtYear` 将数字年份格式化为人类可读文本，公元前显示为“前XXX”。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `y` | `number` | 年份，可为负数。 |
| 返回值 | `string` | 格式化后的年份字符串。 |

**章节来源**
- [app.js:120-124](file://js/app.js#L120-L124)

### 当年年龄计算
`ageAt` 根据诗人出生年与目标年份计算当时年龄。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `p` | `Poet` | 诗人对象。 |
| `year` | `number` | 目标年份。 |
| 返回值 | `number \| null` | 年龄或空值。 |

**章节来源**
- [app.js:463-471](file://js/app.js#L463-L471)

### 诗作匹配与拆分
`poemsSplit` 将站点作品列表拆分为已匹配全文的诗与未收录篇名。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `p` | `Poet` | 诗人对象。 |
| `works` | `(string \| WorkObj)[]` | 作品列表。 |
| 返回值 | `{ poems: Poem[], miss: string[] }` | 已匹配诗与缺失篇名。 |

**章节来源**
- [app.js:1781-1804](file://js/app.js#L1781-L1804)

### 诗作HTML渲染
`poemHTML` 将单首诗渲染为HTML片段，包含标题、作者、年份、原文与译文。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `w` | `WorkObj` | 作品对象。 |
| `poetName` | `string` | 作者名。 |
| `year` | `number` | 年份。 |
| 返回值 | `string` | HTML片段。 |

**章节来源**
- [app.js:1813-1824](file://js/app.js#L1813-L1824)

### 诗作分类
`workKind` 根据标题尾字粗分“诗”或“文”。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `t` | `string` | 标题。 |
| 返回值 | `string` | “诗”或“文”。 |

**章节来源**
- [app.js:1806-1809](file://js/app.js#L1806-L1809)

### 地点索引
`placeIndex` 返回某地点在所有诗人中的行迹记录，按年份升序。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `place` | `string` | 地点名。 |
| 返回值 | `Row[]` | 行迹记录数组。 |

**章节来源**
- [app.js:1909-1919](file://js/app.js#L1909-L1919)

### 坐标转换与距离
应用内部提供墨卡托投影正逆变换与平面距离计算，主要用于相机约束与轨迹光点定位。

| 函数 | 输入 | 输出 | 用途 |
| --- | --- | --- | --- |
| `mercY(lat)` | 纬度 | y坐标 | 墨卡托纵坐标。 |
| `invMercY(y)` | y坐标 | 纬度 | 反解纬度。 |
| `distPlane(a, b, kx)` | 两点与经度压缩系数 | 距离 | 平面距离估算。 |

**章节来源**
- [app.js:628-647](file://js/app.js#L628-L647)
- [app.js:492-495](file://js/app.js#L492-L495)

### 诗作译文查找
`window.TANGSHI_TRANS` 提供标题到白话译文的映射。

| 键 | 类型 | 说明 |
| --- | --- | --- |
| `title` | `string` | 作品标题。 |
| 值 | `string` | 白话译文。 |

**章节来源**
- [trans.js:1-144](file://js/trans.js#L1-L144)
- [app.js:1811-1824](file://js/app.js#L1811-L1824)

## 集成示例与最佳实践

### 读取诗人数据
```javascript
const data = window.TANGSHI_DATA;
if (!data || !Array.isArray(data.poets)) {
  console.error("TANGSHI_DATA 结构异常");
  return;
}

// 统计诗人数量
console.log("诗人数量:", data.poets.length);

// 筛选唐朝诗人
const tangPoets = data.poets.filter(p => p.dynasty === "唐");
console.log("唐朝诗人数量:", tangPoets.length);
```

### 查询省级边界
```javascript
const geo = window.TANGSHI_GEO;
if (!Array.isArray(geo)) {
  console.error("TANGSHI_GEO 应为数组");
  return;
}

// 查找某个省份的多环坐标
const province = geo.find(g => g.n === "四川省");
if (province && Array.isArray(province.r)) {
  console.log("四川省环数:", province.r.length);
}
```

### 切换古代行政区划
```javascript
// 当前可见诗人决定朝代
function computeAdminDyn(poets) {
  let nTang = 0, nSong = 0;
  poets.forEach(p => {
    if ((p.dynasty || "唐").indexOf("宋") >= 0) nSong++; else nTang++;
  });
  if (nSong && !nTang) return "宋";
  if (nTang && !nSong) return "唐";
  return "唐"; // 默认唐
}

const visiblePoets = window.TANGSHI_DATA.poets.filter(p => /* 选择逻辑 */ true);
const dyn = computeAdminDyn(visiblePoets);
console.log("当前行政区划朝代:", dyn);
```

### 使用诗作译文
```javascript
const trans = window.TANGSHI_TRANS || {};
const title = "春晓";
const translation = trans[title];
if (translation) {
  console.log("译文:", translation);
} else {
  console.warn("暂未收录译文");
}
```

### 地图事件监听
```javascript
// 假设 window.__map 或 window.__tsMap 指向 MapLibre Map 实例
const map = window.__map || window.__tsMap;
if (map) {
  map.on("click", function(e) {
    console.log("地图点击事件", e.point, e.lngLat);
  });
}
```

**章节来源**
- [app.js:742-743](file://js/app.js#L742-L743)
- [app.js:196-208](file://js/app.js#L196-L208)

## 错误处理与兼容性说明

### WebGL 缺失
若浏览器不支持 WebGL，应用会在状态栏提示并跳过地图初始化。

**章节来源**
- [app.js:724-727](file://js/app.js#L724-L727)

### 地图错误静默处理
地图 `error` 事件被静默捕获，避免控制台频繁报错影响体验。

**章节来源**
- [app.js:755](file://js/app.js#L755)

### 数据缺失容错
- `window.TANGSHI_DATA` 缺失时使用默认空结构。
- `window.TANGSHI_GEO` 缺失时使用空数组。
- `window.TANGSHI_POEMS` 缺失时不影响基本功能。
- `window.TANGSHI_REGIONS` 缺失时使用空数组。
- `window.TANGSHI_TANG` 与 `window.TANGSHI_SONG` 缺失时使用默认空结构。
- `window.TANGSHI_TRANS` 缺失时使用空对象。
- `window.TANGSHI_WATER` 缺失时使用空河网与湖泊。

**章节来源**
- [app.js:7-10](file://js/app.js#L7-L10)
- [app.js:150-152](file://js/app.js#L150-L152)
- [app.js:210-211](file://js/app.js#L210-L211)
- [app.js:68-69](file://js/app.js#L68-L69)
- [app.js:1811](file://js/app.js#L1811)

### 坐标与历史地理精度
- 坐标为现代地名取点，近似值，仅供示意。
- 唐道、宋路为示意性分区，按今省域近似归属，不作历史地理精确复原。

**章节来源**
- [data.js:1-6](file://js/data.js#L1-L6)
- [tangdao.js:1-9](file://js/tangdao.js#L1-L9)
- [songdao.js:1-8](file://js/songdao.js#L1-L8)

## 性能与扩展建议

### 渲染优化
- 移动/缩放中禁用高开销图层（山影、水系细描边、轨迹光晕、流动光点）。
- 按缩放层级裁剪高开销图层，减少远景观噪点。
- 河网分级过滤，远景只保留大河大湖。

**章节来源**
- [app.js:1666-1688](file://js/app.js#L1666-L1688)
- [app.js:1631-1664](file://js/app.js#L1631-L1664)

### 标注防重叠
- 使用矩形碰撞检测与候选偏移位置算法，避免标注重叠。
- 地点标注优先于山川与行政区标注。

**章节来源**
- [app.js:1304-1353](file://js/app.js#L1304-L1353)
- [app.js:1607-1629](file://js/app.js#L1607-L1629)

### 扩展建议
- 新增诗人数据时，确保 `id` 唯一，`stops` 按年份排序。
- 新增行政区划时，保持 `dao`、`prov`、`zhou` 结构一致。
- 新增诗作译文时，使用标准标题键名。
- 自定义地图事件时，注意移动端与键盘操作的兼容性。

## 结论
本API参考文档系统说明了唐宋诗人编年足迹地图的全局数据接口、地理与行政区划数据、地图与交互事件、工具函数与辅助方法。开发者可基于 `window.TANGSHI_DATA`、`window.TANGSHI_GEO`、`window.TANGSHI_TANG`、`window.TANGSHI_SONG` 等对象进行数据访问与界面扩展，并结合地图事件与工具函数实现个性化功能。建议在集成时关注数据容错、性能优化与历史地理精度的限制说明。