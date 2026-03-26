# saas-portal-shell 文档索引

## 文档目标

本目录用于沉淀 `saas-portal-shell` 主壳工程的架构决策、宿主桥接契约和迁移实施计划。
当前工程采用方案 B：

- 新建 Vue 3 主壳承接顶部、侧边栏、tabs、用户态与权限
- 允许过渡期以微应用或旧运行时接入遗留页面
- 最终将通用列表、表单、详情、流程能力收敛为共享页面引擎

## 文档清单

- [01-architecture-overview.md](./01-architecture-overview.md)
  - 主壳目标架构、模块边界和目录建议
- [02-shell-bridge-contract.md](./02-shell-bridge-contract.md)
  - 宿主桥接层的接口约束和兼容策略
- [03-migration-plan.md](./03-migration-plan.md)
  - 从 `saas` 与 `l-pc-front` 迁移到新主壳的分阶段计划
- [04-runtime-configuration.md](./04-runtime-configuration.md)
  - 主壳独立运行时的环境变量和上下文注入约定
- [05-build-optimization.md](./05-build-optimization.md)
  - 主壳当前的按需引入和分包策略
- [06-admin-experience-upgrade.md](./06-admin-experience-upgrade.md)
  - 主壳 UI、交互和后台通用能力增强方案
- [07-legacy-host-bridge.md](./07-legacy-host-bridge.md)
  - 新主壳向遗留页面暴露的宿主兼容对象与 tabs 持久化说明

## 当前边界

- 遗留壳项目：`E:\bx_pc_main\saas`
- 遗留页面项目：`E:\bx-gitee\l-pc-front`
- 新主壳项目：`E:\bx_pc_main\saas-portal-shell`

## 技术基线

- Vue 3
- Vite
- TypeScript
- Vue Router
- Pinia
- Vitest
- ESLint + Prettier

## 约定

- 架构变更先更新文档，再落代码
- 涉及宿主协议、路由、tabs、权限模型的修改，必须同步更新桥接文档
- 每个独立阶段保持独立 git 提交，避免大而混杂的提交
