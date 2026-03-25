# 主壳构建优化

## 本次优化范围

为降低 `saas-portal-shell` 首次构建产物体积，本阶段引入了两项基础优化：

- `Element Plus` 按需自动引入
- 路由视图懒加载与 vendor 手动分包

## Element Plus

主壳不再通过 `app.use(ElementPlus)` 和全量样式文件注册组件库。

当前方案：

- 使用 `unplugin-auto-import`
- 使用 `unplugin-vue-components`
- 使用 `ElementPlusResolver`
- 样式按组件 `css` 方式按需引入

这样可以避免把完整组件库和样式一次性塞进主入口。

## 路由分包

当前主壳页面采用动态导入：

- `HomeView`
- `LegacyRuntimeView`

这一步的目标不是追求极致拆分，而是先让非首屏页面离开主入口。

## 手动分包

在 `vite.config.ts` 中增加 `manualChunks` 规则：

- `element-plus` 单独分包
- `vue / pinia / vue-router` 归到 `vue-vendor`
- 其他第三方归到 `vendor`

## 后续优化方向

- 继续收紧 `Element Plus` 使用范围，避免页面随意引入大组件
- 如果后续接入图表、地图、媒体能力，单独拆业务域 chunk
- 在进入旧运行时集成前，再做一次 bundle 分析，决定是否引入可视化分析工具
