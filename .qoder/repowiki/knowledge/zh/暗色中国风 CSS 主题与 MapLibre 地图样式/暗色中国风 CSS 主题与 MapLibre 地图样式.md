---
kind: frontend_style
name: 暗色中国风 CSS 主题与 MapLibre 地图样式
category: frontend_style
scope:
    - '**'
source_files:
    - css/style.css
    - index.html
---

## 1. 系统/方法

本项目是一个纯前端静态站点，UI 样式完全由一份原生 CSS 文件 `css/style.css` 提供，没有使用任何 CSS 框架（Tailwind、Bootstrap 等）、预处理器（Sass/Less）或组件库。样式通过 `<link rel="stylesheet" href="css/style.css">` 在 `index.html` 中引入，并叠加第三方 `vendor/maplibre-gl.css`（MapLibre GL JS 的默认控件样式）。

视觉风格定位为**暗色 + 中国古典元素**：
- 深色背景 `--bg: #0a1017` / `--bg2: #101821`，配合径向渐变光晕营造“纸本”氛围。
- 强调色 `--gold: #d3aa54`（金）、`--jade: #4f9c86`（玉）、`--cinnabar: #c05b4d`（朱砂），用于印章、标题线、进度条、按钮高亮等。
- 字体以 `PingFang SC` / `Microsoft YaHei` / `Noto Sans SC` 作为正文，`Songti SC` / `Noto Serif SC` 作为标题与诗词展示，形成宋体+黑体的古典对比。

## 2. 关键文件

- `css/style.css`（401 行）——唯一的全局样式源，集中定义设计令牌、布局、组件、响应式断点与地图标注样式。
- `index.html` ——页面骨架，仅包含语义化 HTML 结构（`header.topbar`、`main.layout`、`aside.sidebar`、`section.stage`、`footer.foot`、`.modal`），不内联任何 style。
- `vendor/maplibre-gl.css` ——第三方地图控件样式，被项目覆盖部分默认外观（如 `.map-ctrl button`、`.map-label` 颜色）。

## 3. 架构与约定

### 设计令牌（Design Tokens）
全部集中在 `:root` 伪类上，采用 CSS 自定义属性（CSS Variables）组织：
- 背景层：`--bg`、`--bg2`、`--panel`、`--panel-solid`、`--line`、`--line2`
- 文字层：`--ink`、`--ink2`、`--ink3`
- 强调色：`--gold`、`--gold-dim`、`--jade`、`--cinnabar`、`--shadow`
- 地图标注动态色：`--c-admin`、`--c-hydro`、`--c-ridge`、`--c-peak`（由 JS 注入，见 `style.css` 第 209–224 行的 `var(--c-*)` 引用）

### 命名约定
- BEM 风格的单级 class 命名：`.topbar`、`.brand`、`.seal`、`.sidebar`、`.panel`、`.poet-item`、`.btn`、`.timeline`、`.modal`、`.tooltip`、`.legend`、`.stage`、`.map-shell`、`.map-ctrl`、`.map-label`。
- 地图标注按类别加后缀：`.lbl-admin`、`.lbl-dao`、`.lbl-zhou`、`.lbl-sea`、`.lbl-water`、`.lbl-range`、`.lbl-peak`、`.lbl-admin-dim`。
- 状态修饰符：`.on`（选中）、`.light`（浅色底图模式）、`.sat`（卫星影像模式）。

### 布局策略
- 整体为 Flexbox 纵向布局：`body { display:flex; flex-direction:column }`。
- 主区域 `.layout` 横向 Flex：左侧固定宽度 `.sidebar`（`width:252px; flex:0 0 252px`）+ 右侧弹性 `.stage`（`flex:1`）。
- 地图容器 `.map-shell` 相对定位，内部 `#map` 绝对定位铺满，四角暗角通过 `::after` 径向渐变实现。

### 组件样式
- **面板** `.panel`：半透明背景 + `backdrop-filter: blur(6px)` 毛玻璃效果 + 金色标题下划线（`h2::after` 渐变）。可折叠面板使用原生 `<details>` + `.panel-fold` 包装。
- **搜索框** `.search`、**下拉** `.sel`、**按钮** `.btn`（含 `.primary` 变体）、**复选框** `.chk`、**进度条** `.progress` + `.progress-bar`、**滑块** `input[type=range]` 均统一用 `border-radius`、`transition`、`box-shadow` 保持暗色一致性。
- **时间轴** `.timeline`：SVG 绘制，通过 `pointer-events:none` 让文字/轴线不参与命中，仅 `rect.bin` 接收点击。
- **弹窗** `.modal` + `.modal-box`：固定遮罩 + 毛玻璃 + 滚动条统一样式。
- **地图标注** `.map-label`：按类别分色（行政区金黄、水系青蓝、山脉青绿、名山赭红），并通过 `.map-shell.light` / `.map-shell.sat` 两个父级修饰类切换明/暗/卫星三套配色方案。

### 响应式策略
- 使用 `@media (max-width: ...)` 断点：`1080px`（侧栏收进抽屉）、`760px`（移动端定位按钮常驻）、`640px`（进一步压缩字号/间距）。
- 小屏时 `.sidebar` 变为 `position:fixed; transform:translateX(-102%)`，通过 `body.side-open` 切换滑出；`.side-toggle` 按钮在小屏显示。
- 全局 `html,body { max-width:100%; overflow-x:hidden }` 防止横向溢出。

### 无障碍与交互补充
- 使用 `aria-label`、`role`（隐含于语义标签）提升可访问性。
- 使用 `:focus-visible` 提供键盘焦点环（`.poet-item .loc:focus-visible`、`.map-ctrl button:focus-visible`）。
- 滚动条统一提亮（`scrollbar-width:thin` + `scrollbar-color` + `::-webkit-scrollbar-*`），避免深底上不可见。

## 4. 约定与约束

- **单一样式入口**：所有 UI 样式集中在 `css/style.css`，HTML 中不出现内联 `style=` 属性（`index.html` 中无内联样式）。
- **设计令牌优先**：颜色、阴影、边框等视觉值一律通过 `var(--*)` 引用，禁止硬编码散落的颜色字面量（除少数注释说明的 fallback 场景）。
- **地图标注分色通过 CSS 变量注入**：`.map-label.lbl-admin` 等使用 `var(--c-admin, #e8c479)`，JS 负责设置 `--c-admin` 等变量，CSS 只消费。
- **三套地图主题通过父类切换**：`.map-shell.light`、`.map-shell.sat` 分别覆盖 `.map-label` 及 `.map-ctrl button` 的颜色，新增主题需同时维护这两处覆盖。
- **响应式断点固定为 1080 / 760 / 640 px**，新增断点需与现有断点顺序一致（从小到大）。
- **地图控件样式覆盖第三方默认**：对 `.map-ctrl button`、`.map-label` 的样式写在 `css/style.css` 中，而非修改 `vendor/maplibre-gl.css`。
- **字体栈固定**：正文使用 `PingFang SC, Microsoft YaHei, Noto Sans SC, system-ui, sans-serif`，标题/诗词使用 `Songti SC, Noto Serif SC, serif`，不得随意替换。
- **暗色基调不变**：`--bg`、`--panel`、`--line` 等基础令牌构成暗色基线，新增组件应沿用该基色体系。