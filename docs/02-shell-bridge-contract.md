# ShellBridge 宿主桥接契约

## 1. 目标

桥接层用于隔离遗留页面工程对宿主环境的直接依赖，统一以下能力：

- 路径与网关配置
- 当前应用信息
- 当前登录用户
- tabs 打开、切换、关闭
- 登录跳转
- 会话级状态读写

桥接层存在的意义：

- 兼容旧页面运行时
- 支持新主壳和旧壳并行过渡
- 为后续抽离 `page-engine` 提供稳定接口

## 2. 需要替换的遗留耦合

遗留项目中存在如下直接依赖：

- `top.pathConfig`
- `top.user`
- `window.top.tab.addTab(...)`
- `sessionStorage.current_app`
- `sessionStorage.menu`
- `sessionStorage.curmenu`
- `frameElement.dataset.app`

新代码不得再直接依赖这些宿主对象。

## 3. 契约定义

```ts
interface ShellBridge {
  getPathConfig(): PathConfig | null
  getCurrentApp(): string | null
  getCurrentUser(): CurrentUser | null
  openTab(tab: OpenTabPayload): void
  replaceTab(tab: OpenTabPayload): void
  closeTab(key: string): void
  redirectToLogin(reason?: string): void
  getSessionState<T>(key: string): T | null
  setSessionState<T>(key: string, value: T | null): void
}
```

## 4. 兼容策略

### 4.1 过渡阶段

- 新主壳优先从自身 store 提供数据
- 若没有 store 数据，可按兼容策略回退读取 `sessionStorage`
- 若旧页面仍在 iframe 中运行，由桥接层在入口适配 `frameElement.dataset`

### 4.2 收敛阶段

- 逐步删除对 `top.*` 和旧 `sessionStorage` key 的读取
- 所有页面能力改为从主壳 store 和桥接接口读取
- tabs 完全由主壳 store + router 管理

## 5. 数据模型建议

```ts
interface PathConfig {
  application: string
  gateway: string
  homePageNo?: string
}

interface CurrentUser {
  user_no?: string
  user_disp?: string
  dept_no?: string
  dept_name?: string
}

interface OpenTabPayload {
  key: string
  title: string
  route: string
  app?: string
  closable?: boolean
}
```

## 6. 实施要求

- 桥接层对外暴露纯函数和明确类型
- 不在桥接层里耦合具体页面逻辑
- 不在桥接层中引入业务域模块
- 每次桥接契约扩展都必须同步更新本文档
