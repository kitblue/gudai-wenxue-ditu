---
kind: dependency_management
name: 前端依赖管理：vendor 直引 + 无包管理器
category: dependency_management
scope:
    - '**'
source_files:
    - index.html
    - vendor/
    - .gitignore
---

## 1. 采用的方式

本项目是一个纯前端静态站点，**没有使用任何包管理器或构建工具**（仓库根目录不存在 `package.json`、`go.mod`、`yarn.lock`、`pnpm-lock.yaml`、`Gemfile`、`requirements.txt` 等任何依赖清单）。第三方库以“源码直拷”的方式放入 `vendor/` 目录，由 `index.html` 通过 `<script>` / `<link>` 直接引用。

## 2. 关键文件与位置

- `index.html`：唯一声明外部依赖的入口。第 8 行引入 `vendor/maplibre-gl.css`，第 103 行引入 `vendor/maplibre-gl.js`，即 MapLibre GL JS 的 CSS 与 JS 运行时。
- `vendor/`：存放第三方库的本地副本。当前该目录为空，但 `index.html` 已约定引用 `maplibre-gl.js` 与 `maplibre-gl.css`，说明部署时需要把这两个文件放入该目录。
- `.gitignore`：用于忽略生成产物（如 `output/`、`temp/`），不跟踪依赖锁定文件。

## 3. 架构与约定

- **无版本化清单**：没有 `package.json` 之类的声明式依赖描述，也没有 `node_modules/` 或 `dist/` 等构建产物目录。依赖的版本信息只存在于 `vendor/` 中实际文件的文件名或内部元数据里。
- **离线优先**：项目 README 与 `index.html` 注释强调“默认离线运行”，因此所有依赖都采用本地拷贝而非 CDN 引用，确保断网可用。
- **单入口加载**：所有业务脚本在 `index.html` 底部按固定顺序 `<script src=...>` 引入，包括 `geo.js`、`water.js`、`regions.js`、`tangdao.js`、`songdao.js`、`data*.js`、`cbdb.js`、`trans.js`、`app.js` 等；第三方库 `maplibre-gl` 位于业务脚本之前，保证全局 API 可用。
- **无私有注册表**：未发现 `.npmrc`、`.pypirc`、GOPRIVATE 等私有源配置。

## 4. 观察到的约定与约束

- 第三方库必须放置在 `vendor/` 目录下，且文件名需与 `index.html` 中的引用一致（目前为 `maplibre-gl.js` 与 `maplibre-gl.css`）。
- 新增第三方库时，应将其源码直接复制到 `vendor/`，并在 `index.html` 中添加对应的 `<link>` 或 `<script>` 标签，而不是通过包管理器安装。
- 由于没有锁文件或自动化更新脚本，依赖升级需要手动替换 `vendor/` 下的文件并核对 `index.html` 的引用路径。
- 卫星影像底图（Esri World Imagery）是唯一的在线资源，仅在用户选择后通过网络请求加载，其余地图数据（矢量陆块、山脉、河网、湖泊、经纬网）均由代码内联绘制，保持离线可用。

## 5. 适用性判断

本仓库确实存在依赖管理的实践（vendor 直拷 + HTML 直引），但属于最简形态，没有任何包管理器、锁文件或自动化机制，因此该类别适用但证据较弱。