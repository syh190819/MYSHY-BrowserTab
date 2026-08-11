# 浏览器工作台

一个浏览器新标签页插件：安装后新建标签页即变为个人工作台，包含搜索、快捷跳转、记账、便签、待办、体重管理、疼痛日记、食材统计、采购清单、计划菜谱等功能。

数据全部存储在浏览器本地，不需要服务器，安装即用。

## 当前状态

- 设计文档：[docs/superpowers/specs/2026-08-05-browser-workbench-design.md](docs/superpowers/specs/2026-08-05-browser-workbench-design.md)
- 全部功能已开发完成（Phase 0-7），构建与打包已完成（2026-08-11）；待浏览器手工验收

## 技术栈

Vite + React + TypeScript，Manifest V3 浏览器扩展（Chrome / Edge）。


## 开发进度

- [x] 设计文档、实现计划（已同步 GitHub）
- [x] Phase 0 项目骨架 + Phase 1 数据层与基础工具（代码已写入）
- [x] Phase 2 搜索与快捷跳转（搜索框、快捷跳转分组/链接/拖拽、内置图标库与链接过滤）——2026-08-11
- [x] Phase 3 便签与待办 + Phase 4 记账模块（表单/明细/分类/预算/图表）——2026-08-11
- [x] Phase 5 体重与疼痛 + Phase 6 食材/采购/菜谱联动 + Phase 7 设置与主题背景——2026-08-11
- [x] 安装依赖并运行测试（npm install、npm run test:run、npm run build）——2026-08-11 已在本机完成
- [x] Phase 8 构建与打包（34/34 测试通过、构建通过、已生成分享压缩包）——2026-08-11
- [ ] 浏览器手工验收（Task 8.3）

## 安装方法

1. 构建：`npm install && npm run build`
2. 打开 Chrome（或 Edge）的扩展管理页：`chrome://extensions`（Edge 为 `edge://extensions`）
3. 打开右上角"开发者模式"
4. 点击"加载已解压的扩展程序"，选择 `dist` 文件夹
5. 新建标签页即可看到工作台

分享给他人：把 `dist` 压缩成 zip 发过去，对方解压后按第 2-4 步安装即可。
