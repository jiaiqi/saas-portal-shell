# 遗留宿主桥接

## 目标

为了让 `saas-portal-shell` 逐步替代旧 `saas` 壳，需要在新壳中向遗留页面暴露一层兼容宿主对象。

本阶段补齐的是：

- `window.__SAAS_SHELL_BRIDGE__`
- `window.pathConfig`
- `window.user`
- `window.tab.addTab / replaceTab / closeTab`

这些对象只在新主壳内部暴露，不修改旧 `saas` 工程。

## 兼容点

遗留页面目前大量依赖：

- `top.pathConfig`
- `top.user`
- `top.tab.addTab(...)`
- `frameElement.dataset.app`

新主壳已通过两种方式开始兼容：

1. 在窗口对象上同步桥接能力和宿主状态
2. 在遗留运行时 iframe 上写入：
   - `data-app`
   - `data-menu-no`

## 当前局限

- 这一步只提供“宿主对象兼容”，还没有把 `l-pc-front` 内部所有 `top.*` 调用彻底改为桥接调用
- 真正的融合还需要继续改造：
  - `http.js`
  - `vue_init.js`
  - `vue_util.js`

## tabs 持久化

本阶段同时新增：

- tabs 状态写入 `sessionStorage`
- 刷新后恢复已打开的 tabs 和当前激活项

这让新壳更接近旧壳作为“宿主容器”的使用习惯
