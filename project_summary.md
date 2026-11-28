# 项目记忆（浏览器工作台）

> 本文件是项目的"记忆"文件。**每次开始工作前必须先完整阅读本文件**；每次调整（代码、文档、依赖、决策、进度）后必须更新本文件并随代码一起提交。

## 一、项目是什么

浏览器新标签页插件（Manifest V3，Chrome / Edge）。安装后，新建标签页即变为个人工作台，包含：搜索、快捷跳转、记账、便签、待办、体重管理、疼痛日记、食材统计、采购清单、计划菜谱（含三模块联动）。

数据全部存储在浏览器本地，不需要服务器，安装即用；插件将分享给他人使用。

## 二、关键决策（修改前先与用户确认）

1. **本地优先**：全部数据存 IndexedDB（业务数据）+ chrome.storage.local（轻量设置），无后端、无账号、无云同步。
2. **记账对齐 FinTracker**：参考 `github.com/syh190819/FinTracker`（dev 分支）的收支/分类/预算/统计逻辑，但数据层改为本地。
3. **技术栈**：Vite 5 + React 18 + TypeScript 5（strict）；图表 recharts；Manifest V3；无远程代码、无 CDN 依赖。
4. **视觉**：Apple Liquid Glass 风格（毛玻璃 + 细描边 + 柔和阴影），配色只用黑白灰；浅色为默认、支持深色与跟随系统三态（`theme`）；顶栏大标题 `MYSHY`，tab 栏为浮动玻璃胶囊 + 滑动选中指示器；设置不再占一个 tab，改为 tab 栏右侧齿轮按钮 + 液态玻璃浮窗（浮窗外下方为重置/返回/保存）。
5. **金额**：以"元"的 number 存储，展示用 `formatMoney`（两位小数）；账目删除用软删除（`deletedAt`）。
6. **食材联动**：做菜（标记已做）→ 按菜谱扣库存 → 缺口一键加入采购清单；采购勾选已买 → 确认后补回库存。
7. **种子数据**：预置记账分类与常用网站（抖音/B站/微博/知乎/淘宝/京东/百度/微信读书），只在首次运行时写入（`settings.seeded`）。
8. **权限最小化**：扩展仅申请 `storage` 权限。
9. **测试先行**：核心逻辑（数据库、统计、联动、备份校验）有 vitest 测试；本机无法跑测试时必须写明"未验证"。

## 三、仓库与远程

- 当前机器克隆路径：`D:\Repository\LULU\MYSHY`（2026-08-11 环境初始化；其他机器以实际克隆位置为准）
- GitHub：https://github.com/syh190819/MYSHY-BrowserTab （**公开**，默认分支 `main`）
- 推送：走 HTTPS（Git Credential Manager）；SSH 密钥未绑定 GitHub。2026-11-28 已推送 `main`（视觉优化三次提交 + favicon 修复）
- git 用户：syh190819 / syh190819@gmail.com

## 四、目录结构（截至 Phase 1）

```
浏览器工作台/
├─ AGENTS.md                    # 工作前必读入口（指向本文件）
├─ project_summary.md           # 本记忆文件
├─ README.md                    # 项目说明 + 安装方法 + 开发进度
├─ docs/superpowers/
│  ├─ specs/2026-08-05-browser-workbench-design.md    # 设计文档
│  └─ plans/2026-08-05-browser-workbench.md           # 实现计划（8 阶段 39 任务）
├─ public/
│  ├─ manifest.json             # MV3 扩展清单（接管新标签页）
│  └─ icons/                    # 16/48/128 图标
├─ scripts/generate-icons.mjs   # 图标生成脚本（Node）
├─ src/
│  ├─ main.tsx                  # 入口（Phase 7.2 将改为渲染前先跑种子）
│  ├─ App.tsx                   # 十页导航骨架
│  ├─ index.css                 # 全局样式（主题变量、卡片、按钮、弹窗）
│  ├─ types/index.ts            # 全部数据模型
│  ├─ db/
│  │  ├─ stores.ts              # 表清单（15 张）
│  │  ├─ db.ts                  # IndexedDB 封装（含 resetDBForTests）
│  │  ├─ settings.ts            # 设置存取（chrome.storage.local + localStorage 回退）
│  │  └─ seed.ts                # 默认数据种子
│  ├─ components/
│  │  ├─ SearchBar.tsx          # 搜索框（选引擎 + 关键词）
│  │  ├─ LinksSection.tsx       # 快捷跳转（分组/链接/拖拽/图标/过滤）
│  │  ├─ Modal.tsx              # 通用弹窗
│  │  ├─ ConfirmDialog.tsx      # 确认对话框
│  │  ├─ EmptyState.tsx         # 空状态占位
│  │  ├─ Toast.tsx              # 轻量吐司提示（ToastProvider + useToast）
│  │  ├─ FAB.tsx                # 悬浮快捷操作按钮
│  │  └─ accounting/            # 记账子组件（表单/明细/分类/预算/图表）
│  ├─ hooks/
│  │  └─ useResolvedTheme.ts    # 解析 light/dark/system 供图表配色
│  ├─ utils/
│  │  ├─ helpers.ts             # 金额/日期/搜索 URL/BMI/图标等
│  │  ├─ array.ts               # moveItem 拖拽排序
│  │  ├─ siteIcons.ts           # 内置常用站图标库 + 首字母回退
│  │  ├─ sorters.ts             # 便签/待办排序
│  │  ├─ stats.ts               # 记账统计（汇总/趋势/分类/预算）
│  │  ├─ foodLinkage.ts         # 食材/菜谱/采购联动引擎
│  │  ├─ csv.ts                 # 记账 CSV 导出（Excel 可打开）
│  │  └─ backup.ts              # 备份导出/导入/校验
│  ├─ pages/                    # 10 个页面（已全部实现）
│  ├─ theme.ts                  # 主题与背景应用（data-theme + body 背景）
│  └─ test/setup.ts             # 测试环境（fake-indexeddb）
├─ tests/                       # vitest 测试（db/seed/helpers/array/siteIcons/sorters/stats/foodLinkage/csv/backup）
├─ dist/                        # 构建产物（gitignore）
├─ node_modules/                # 依赖（gitignore）
├─ package.json / package-lock.json
├─ tsconfig.json / vite.config.ts / index.html / .gitignore
└─ dev-server.log               # 开发服务器日志（gitignore）
```

## 五、文档索引

- 设计文档：`docs/superpowers/specs/2026-08-05-browser-workbench-design.md`
- 实现计划：`docs/superpowers/plans/2026-08-05-browser-workbench.md`
  - Phase 0-7（骨架 / 数据层 / 搜索与快捷跳转 / 便签与待办 / 记账 / 体重与疼痛 / 食材采购菜谱联动 / 设置与主题）（已完成）
  - Phase 8 构建打包（已完成）；浏览器手工验收（待用户执行，见 Task 8.3）

## 六、当前进度与状态

- 已完成：设计文档、实现计划、Phase 0-7 全部功能（骨架、数据层、搜索与快捷跳转、便签与待办、记账、体重与疼痛、食材采购菜谱联动、设置与主题背景）
- 环境（2026-08-11）：依赖已安装（199 包）；测试 18/18 通过；构建通过（dist/ JS 144KB / gzip 46KB）
- 测试：**34/34 通过**（vitest run：db 4、seed 1、helpers 6、array 3、siteIcons 3、sorters 2、stats 4、foodLinkage 4、backup 4、csv 3）
- 构建：**通过**（vite 按 react/react-dom、recharts 分包；2026-11-28 实测 index 66.6KB / charts 552.7KB / CSS 10.9KB，gzip 合计约 178KB；`chunkSizeWarningLimit` 600）
- 打包：`dist/browser-workbench.zip` 已生成（约 176KB，dist 不入库）
- 验收：**自动化验收 20/20 通过**（Edge 真实浏览器引擎对 dist 走查：首页/记账/体重/疼痛/食材/菜谱/采购/便签/待办/设置主题）；手工验收清单见 Task 8.3
- 依赖：已安装（195+ 包）；另补 `@types/chrome`；tsconfig `types` 含 `chrome`
- 开发服务器：需要时再启动 `npx vite --host 127.0.0.1 --port 5173 --strictPort`（日志 dev-server.log；验证完已关闭）
- 构建产物验证（2026-11-28）：`npx vite preview` 打开 `dist`，设置浮窗滚动、保存二次确认 + 吐司均正常

### 2026-11-28 视觉优化（液态玻璃改造，已完成）

- 顶栏：`MYSHY` 大标题（22px/700/letter-spacing .12em）+ 第一行浮动玻璃胶囊 tab 栏 + 选中块用 `--ind-left/--ind-width` 左右滑动（0.28s cubic-bezier(.32,.72,0,1)）
- 设置：从 tab 栏独立为右侧 40px 圆形齿轮按钮，点击弹出 360×460 液态玻璃浮窗（`settings-panel`），浮窗内内容区独立滚动（`flex:1; min-height:0; overflow-y:auto`），浮窗外下方为「重置 / 返回 / 保存」+ 二次确认；outside-mousedown 判断已排除 `.settings-actions`，按钮点击正常
- 主题：light（默认）/ dark / system 三态，`--card-line` 单层描边消除「多层边框」（原先 border + inset `--glass-rim` 双层）
- 提示：新增 `Toast.tsx` + `ToastProvider` + `useToast`，设置项保存/校验失败/恢复备份改为吐司提示，不再整屏 loading
- 规范统一：9 个内容页统一 `page-head + page-title + page-actions`（标题在卡片外、字号 18px/600、`margin-bottom:14px`）；便签/待办/记账三页也改为同一结构（便签卡片不再嵌套在大卡里）
- 实机走查（Vite dev + Playwright，1440×900）：9 个页面 × 浅/深两套主题无横向溢出；浮窗滚动、保存二次确认 + 吐司、重置/返回均已验证
- 未解决：Google favicon 服务国内可能不稳（已有首字母回退 + 内置图标库）；页面已补 `<link rel="icon" href="/icons/icon48.png">`，控制台无 404
- 同类项目调研：已完成（详见设计文档第十二节），调整已落实到设置引擎、CSV 导出与计划新增任务
- 下一步：已推送 GitHub（2026-11-28，main `479b81d`）；如需上架商店再做发布流程

## 七、环境与注意事项

> 以下"本机"信息仅适用于 2026-08-05 开发时使用的这台电脑。**换机器 / 换克隆位置后，所有路径以实际克隆目录为准**，Node 版本、npm 缓存位置等也可能不同，不要照搬本机路径。

### 本机（这台电脑）

- Node v22.21.0、npm 10.9.4（无需再搭环境）
- **C 盘空间紧张**：node_modules 在项目内（本项目位于 D 盘）；npm 缓存指向 `D:\HuaweiMoveData\Users\11473\Documents\Repository\99_工作日志\vibe-coding\.npm-cache`；在本机执行安装命令时必须带 `--cache` 指向该目录
- 开发服务器日志：dev-server.log（已 gitignore）

### 本机 2026-11-28（D:\Repository\LULU\MYSHY）

- Node v24.18.1、npm 11.16.0
- **git 不在 PATH**：可用便携版 `C:\Users\Administrator\.workbuddy\vendor\PortableGit\bin\git.exe`（git 2.54.0.windows.1）
- 视觉优化实机验证：`npx vite --host 127.0.0.1 --port 5173 --strictPort` + Playwright（1440×900）；vite 曾因临时目录触发 EBUSY watch 崩溃，已在 `vite.config.ts` 忽略 `**/.*.tmpdir/**`、`**/*.tmp`、`node_modules`、`dist`

### 通用注意事项（所有机器）

- 沙箱限制：
  - git 写操作、npm install/test/build、启动后台进程需申请授权（esbuild 子进程在沙箱内会 EPERM）
  - `apply_patch` 修改已有文件会失败（环境 bug），新建文件可用；改已有文件用 PowerShell `[System.IO.File]` 读写（UTF-8 无 BOM）
- 常用命令：`npm run test:run`（测试）、`npm run build`（构建）、`npm run dev -- --host 127.0.0.1 --port 5173`（预览）

## 八、工作流约定

- 每个任务完成后提交；提交信息用 conventional 风格（feat/fix/docs/build/chore）
- **每次提交前更新本文件**（进度、结构、决策、注意事项）
- 核心逻辑先写测试（TDD）；无法运行测试时，明确标注"未验证"
- 中文界面文案；代码标识符一律英文
- 用户习惯：执行任务前先说"Let's goooo!"；用户问"懂我意思吗"时回答"懂你意思"
- 路径类信息一律以**实际克隆位置**为准，本机路径只作参考（见第七节）

## 九、已知问题与风险

- 网站图标走 Google favicon 服务，国内网络可能不稳定；已有"失败回退首字母 + 内置常用站图标库"兜底
- `main.tsx` 在渲染前先 `seedIfNeeded()` 并提前应用主题（避免浅色/深色闪烁），首屏依赖种子完成
- 搜索引擎默认百度/必应/谷歌，自定义引擎支持 `{q}` 占位

## 十、同类项目调研（2026-08-05 完成）

结论：同类项目（mue、mtab、tab-harbor、bento、nightTab、markdown-new-tab 等）几乎都是"导航/效率/个性化"定位，活跃维护、完成度高，但**都没有把记账、健康（体重/疼痛）、饮食（食材/菜谱/采购）整合进新标签页**——这是本项目的差异化定位。

共性不足与我们的应对：
1. 数据备份弱 → 我们有 JSON 全量备份 + 新增记账 CSV 导出（src/utils/csv.ts）
2. 图标/壁纸依赖外网 → 快捷跳转补内置常用站图标库（计划 Task 2.6），背景支持纯色/渐变/图片 URL（计划 Task 7.3）
3. 搜索引擎少 → 预置 B站/抖音/知乎/淘宝站内搜索（settings.ts 默认引擎已更新）
4. 主题单一 → 新增浅色主题与背景设置（计划 Task 7.3）
5. 首页布局 → 借鉴 bento/mtab 的清爽网格卡片（视觉调整随 Phase 2 起落地）

详细分析见设计文档第十二节；实现计划末尾附"调研调整记录"。


## 十一、换设备继续时，从这里开始

当前状态：Phase 0-7 全部功能 + Phase 8 构建打包 + 自动化验收 + 2026-11-28 液态玻璃视觉优化已完成，并已推送到 GitHub `main`（`479b81d`）。

**下一件待办**：无强制项；可选按 Task 8.3 在 Chrome / Edge 装载 `dist` 做扩展形态验收（新标签页接管、重启后数据持久化）。

**继续方式**：
1. 先读本文件（第七节环境注意事项以实际克隆位置为准，不照搬本机路径）。
2. 再读实现计划 Phase 3 各任务，按任务逐个实现、测试并提交（conventional）。
