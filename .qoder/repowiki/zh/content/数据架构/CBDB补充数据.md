# CBDB补充数据

<cite>
**本文引用的文件**   
- [README.md](file://README.md)
- [index.html](file://index.html)
- [js/data.js](file://js/data.js)
- [js/cbdb.js](file://js/cbdb.js)
- [js/app.js](file://js/app.js)
</cite>

## 目录
1. [引言](#引言)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖关系分析](#依赖关系分析)
7. [性能与扩展性](#性能与扩展性)
8. [故障排查](#故障排查)
9. [结论](#结论)

## 引言
本文面向希望将“中国历代人物传记资料库（CBDB）”补充数据整合进“唐宋诗人·词人编年足迹地图”的研究者与开发者，系统说明：
- CBDB 数据结构与字段含义；
- 与项目主数据的映射关系与 ID 关联方式；
- 数据融合策略（清洗、冲突解决、完整性校验）；
- 如何扩展 CBDB 数据并添加自定义字段，以支持深度学术研究。

本项目为纯前端离线站点，默认不联网；CBDB/CHGIS 数据以本地脚本形式注入，不影响原有站点诗作与叙述。

## 项目结构
与 CBDB 整合直接相关的文件组织如下：
- 入口 HTML 按顺序引入数据与逻辑脚本，确保 CBDB 补充在 `data*.js` 之后、`app.js` 之前加载；
- 主数据由 `data.js` 及多个 `dataN.js` 共同构建全局对象；
- CBDB 补充数据位于独立脚本，仅追加站点，不修改原站点；
- 渲染与交互逻辑统一在 `app.js`，对新增站点透明。

```mermaid
graph TB
A["index.html<br/>脚本加载顺序"] --> B["data.js / dataN.js<br/>构建 TANGSHI_DATA"]
B --> C["cbdb.js<br/>读取 TANGSHI_DATA.poets 并追加站点"]
C --> D["app.js<br/>读取 TANGSHI_DATA 进行渲染与交互"]
```

**图表来源**
- [index.html:109-124](file://index.html#L109-L124)
- [js/data.js:7-127](file://js/data.js#L7-L127)
- [js/cbdb.js:417-432](file://js/cbdb.js#L417-L432)
- [js/app.js:8-10](file://js/app.js#L8-L10)

**章节来源**
- [index.html:109-124](file://index.html#L109-L124)
- [README.md:40-64](file://README.md#L40-L64)

## 核心组件
- 主数据模型：`window.TANGSHI_DATA`，包含全局年份区间与诗人数组，每位诗人含标识、姓名、朝代、生卒、颜色、简介与编年站点列表。
- CBDB 补充模块：独立 IIFE，读取 `TANGSHI_DATA.poets`，按诗人 `id` 匹配补充站点，去重后合并并按年份排序。
- 渲染引擎：`app.js` 从 `TANGSHI_DATA` 读取数据，生成轨迹、点位、标注与动画，对 CBDB 新增站点完全兼容。

**章节来源**
- [js/data.js:1-6](file://js/data.js#L1-L6)
- [js/data.js:7-127](file://js/data.js#L7-L127)
- [js/cbdb.js:1-9](file://js/cbdb.js#L1-L9)
- [js/app.js:8-10](file://js/app.js#L8-L10)

## 架构总览
下图展示 CBDB 数据从“静态补充表”到“全局数据对象”，再到“地图渲染”的完整链路。

```mermaid
sequenceDiagram
participant H as "index.html"
participant D as "data*.js"
participant C as "cbdb.js"
participant A as "app.js"
H->>D : 加载并构建 window.TANGSHI_DATA
H->>C : 加载 cbdb.js
C->>C : 读取 SUPP[id] 补充站点
C->>D : 向 poets[].stops 追加站点并排序
H->>A : 加载 app.js
A->>D : 读取 TANGSHI_DATA 渲染轨迹/点位/标注
```

**图表来源**
- [index.html:109-124](file://index.html#L109-L124)
- [js/cbdb.js:417-432](file://js/cbdb.js#L417-L432)
- [js/app.js:8-10](file://js/app.js#L8-L10)

## 详细组件分析

### CBDB 数据结构与字段含义
CBDB 补充数据以“诗人 id → 站点数组”的形式定义，每个站点包含以下字段：
- year：纪年（整数）
- place：历史地名
- modern：现代地名
- lon/lat：经纬度坐标
- event：事略或出处摘录
- src：数据来源标记（如“CBDB/CHGIS”或“年谱/百科”）

这些字段与主数据站点结构一致，因此可直接并入 `poets[].stops`，无需改动渲染层。

```mermaid
classDiagram
class 诗人 {
+string id
+string name
+string dynasty
+array life
+string color
+string intro
+array stops
}
class 站点 {
+number year
+string place
+string modern
+number lon
+number lat
+string event
+string src
+array works
}
诗人 "1" o-- "many" 站点
```

**图表来源**
- [js/data.js:1-6](file://js/data.js#L1-L6)
- [js/data.js:7-127](file://js/data.js#L7-L127)
- [js/cbdb.js:11-416](file://js/cbdb.js#L11-L416)

**章节来源**
- [js/cbdb.js:11-416](file://js/cbdb.js#L11-L416)
- [js/data.js:1-6](file://js/data.js#L1-L6)

### 与主数据的映射关系与 ID 关联
- 主数据通过 `poets[].id` 唯一标识一位诗人；
- CBDB 补充表以相同 `id` 键名组织，例如李白对应 `libai`；
- 合并时遍历 `TANGSHI_DATA.poets`，若存在 `SUPP[p.id]`，则将其站点追加到该诗人的 `stops` 中。

```mermaid
flowchart TD
Start(["开始"]) --> ReadPoets["读取 TANGSHI_DATA.poets"]
ReadPoets --> ForEach{"遍历每位诗人 p"}
ForEach --> |有| Match["查找 SUPP[p.id]"]
Match --> |找到| Merge["合并站点并去重"]
Match --> |未找到| Next["跳过"]
Merge --> Sort["按 year 升序排序"]
Sort --> Next
Next --> End(["结束"])
```

**图表来源**
- [js/cbdb.js:417-432](file://js/cbdb.js#L417-L432)

**章节来源**
- [js/cbdb.js:417-432](file://js/cbdb.js#L417-L432)

### 数据融合策略：清洗、冲突解决与完整性验证
- 名称归一化：对历史地名去除末尾行政后缀（市/县/府/郡/州等），避免同名异写导致重复。
- 去重规则：以“年份 + 归一化地名”作为键，已存在的站点不再重复录入。
- 排序保证：合并后按 `year` 升序排序，确保轨迹方向与时间轴一致。
- 兼容性：新增站点的 `works` 为空数组，`event` 采用类型+引文片段，`src` 标记来源；渲染链路无需改动。

```mermaid
flowchart TD
S(["输入站点"]) --> N["名称归一化 norm(place)"]
N --> K["构造键 year|norm(place)"]
K --> D{"是否已存在？"}
D --> |是| Skip["跳过"]
D --> |否| Push["推入 p.stops"]
Push --> Sort["按 year 升序排序"]
Sort --> E(["输出"])
```

**图表来源**
- [js/cbdb.js:418-431](file://js/cbdb.js#L418-L431)

**章节来源**
- [js/cbdb.js:418-431](file://js/cbdb.js#L418-L431)

### 扩展方法与自定义字段指南
- 扩展新诗人：在 `cbdb.js` 的 `SUPP` 对象中添加新的 `id` 键，值为站点数组；确保 `id` 与 `data*.js` 中的 `poets[].id` 一致。
- 自定义字段：可在站点对象中增加任意字段（如 `type`、`source_id`、`confidence` 等），并在 `app.js` 中按需读取用于展示或过滤。
- 数据来源标注：建议保留 `src` 字段，便于区分“CBDB/CHGIS”与“年谱/百科”等不同来源。

**章节来源**
- [js/cbdb.js:11-416](file://js/cbdb.js#L11-L416)
- [js/data.js:7-127](file://js/data.js#L7-L127)
- [js/app.js:8-10](file://js/app.js#L8-L10)

## 依赖关系分析
- 加载顺序：`data*.js` 先于 `cbdb.js`，`cbdb.js` 先于 `app.js`；HTML 中显式声明了该顺序。
- 数据依赖：`cbdb.js` 依赖 `window.TANGSHI_DATA.poets`；`app.js` 依赖同一全局对象进行渲染。
- 无外部运行时依赖：CBDB 数据以静态 JSON 形式内联，不发起网络请求。

```mermaid
graph LR
H["index.html"] --> D["data*.js"]
H --> C["cbdb.js"]
H --> A["app.js"]
C --> |读取| D
A --> |读取| D
```

**图表来源**
- [index.html:109-124](file://index.html#L109-L124)
- [js/cbdb.js:417-432](file://js/cbdb.js#L417-L432)
- [js/app.js:8-10](file://js/app.js#L8-L10)

**章节来源**
- [index.html:109-124](file://index.html#L109-L124)

## 性能与扩展性
- 数据规模：CBDB 补充仅追加站点，不改变主数据结构，渲染层保持 O(n) 复杂度。
- 去重与排序：仅在合并阶段执行一次，成本可控。
- 可扩展性：新增诗人只需在 `SUPP` 中追加条目；如需更复杂融合（如同年多点择优、距离约束），可在 `cbdb.js` 中扩展算法。

[本节为通用指导，不直接分析具体文件]

## 故障排查
- 页面空白或轨迹不显示：确认 `data*.js` 已正确构建 `window.TANGSHI_DATA`，且 `cbdb.js` 在 `app.js` 之前加载。
- 站点未出现：检查 `SUPP` 中的 `id` 是否与 `poets[].id` 一致；确认站点 `year/place` 未被去重规则剔除。
- 坐标异常：核对 `lon/lat` 是否在合理范围；必要时参考 CHGIS 标准地名坐标。

**章节来源**
- [index.html:109-124](file://index.html#L109-L124)
- [js/cbdb.js:417-432](file://js/cbdb.js#L417-L432)

## 结论
通过将 CBDB 补充数据以独立脚本注入的方式整合进项目，既保留了原有诗人行迹与作品叙述，又显著提升了六位重点诗人的编年站点密度。该方案具备清晰的 ID 映射、稳健的去重与排序机制，并可轻松扩展至更多诗人或自定义字段，满足学术研究的深度定制需求。