# 浏览器工作台

一个浏览器新标签页插件：安装后新建标签页即变为个人工作台，包含搜索、快捷跳转、记账、便签、待办、体重管理、疼痛日记、食材统计、采购清单、计划菜谱等功能。

数据全部存储在浏览器本地，不需要服务器，安装即用。

## 当前状态

- 设计文档：[docs/superpowers/specs/2026-08-05-browser-workbench-design.md](docs/superpowers/specs/2026-08-05-browser-workbench-design.md)
- 开发尚未开始（按计划推进中）

## 技术栈

Vite + React + TypeScript，Manifest V3 浏览器扩展（Chrome / Edge）。


## 开发进度

- [x] 设计文档、实现计划（已同步 GitHub）
- [x] Phase 0 项目骨架 + Phase 1 数据层与基础工具（代码已写入）
- [x] Phase 2 搜索与快捷跳转（搜索框、快捷跳转分组/链接/拖拽、内置图标库与链接过滤）——2026-08-11
- [x] Phase 3 便签与待办 + Phase 4 记账模块（表单/明细/分类/预算/图表）——2026-08-11
- [x] Phase 5 体重与疼痛 + Phase 6 食材/采购/菜谱联动 + Phase 7 设置与主题背景——2026-08-11
- [x] 安装依赖并运行测试（npm install、npm run test:run、npm run build）——2026-08-11 已在本机完成
- [ ] Phase 8 构建、打包与验收
