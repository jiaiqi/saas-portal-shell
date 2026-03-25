# 迁移实施计划

## 阶段 0：创建主壳仓库

目标：

- 创建独立 Vue 3 主壳工程
- 固化技术基线
- 落地架构文档

产出：

- `saas-portal-shell` 仓库
- `docs/` 文档目录

## 阶段 1：抽离 ShellBridge

目标：

- 统一宿主能力入口
- 切断 `l-pc-front` 对 `top.*` 的直接依赖

优先改造点：

- `src/common/http.js`
- `src/components/common/vue_init.js`
- `src/components/common/vue_util.js`
- 所有 `window.top.tab.addTab(...)` 调用点

产出：

- `shell-bridge` 契约
- 新旧壳并行可用的桥接实现

## 阶段 2：主壳承接导航与 tabs

目标：

- 用 Vue 3 主壳替换遗留 `iframe` 壳的导航能力

范围：

- 顶部应用切换
- 左侧菜单
- tabs 管理
- 当前应用上下文
- 登录态与用户信息展示

关键点：

- tabs 采用 `Pinia + Router + KeepAlive`
- 不复制旧壳的 iframe tabs 模型

## 阶段 3：旧页面接入新主壳

目标：

- 让旧页面先跑在新主壳控制下
- 保持业务页面可访问

策略：

- 先接入旧页面运行时
- 页面能力通过桥接层取宿主上下文
- 旧页面保留最小兼容层

## 阶段 4：抽出 page-engine

目标：

- 收敛通用列表/表单/详情/流程能力

应沉淀的能力：

- `list`
- `add`
- `update`
- `detail`
- `startproc`
- `procdetail`
- `reportList`

阶段结果：

- 通用能力成为共享引擎，而不是独立微应用

## 阶段 5：业务域独立化

目标：

- 仅保留真正有必要独立发布的业务域边界

候选模块：

- 地图
- 媒体
- 思维导图
- 特殊行业业务模块

## 风险与回滚

### 主要风险

- 遗留页面对宿主依赖点分散
- 老 tabs 语义和新 tabs 语义不完全一致
- 部分页面可能依赖 iframe 上下文

### 回滚策略

- 主壳上线前保留旧壳入口
- 桥接层变更保持兼容读取旧状态
- 每个阶段以独立 git 提交与可回滚版本推进
