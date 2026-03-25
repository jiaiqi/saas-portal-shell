# 运行时配置

## 目标

新主壳在独立运行时需要能提供最小的宿主上下文，至少包括：

- 网关地址
- 默认应用编号
- 菜单视图模型
- 客户端类型

## 配置方式

本工程通过 Vite 环境变量提供独立运行时配置，示例文件见项目根目录：

- [.env.example](../.env.example)

## 关键变量

- `VITE_GATEWAY`
  - 后端网关地址
- `VITE_DEFAULT_APPLICATION`
  - 主壳启动时默认应用编号
- `VITE_HOME_PAGE_NO`
  - 可选，首页配置编号
- `VITE_MENU_VIEW_MODEL`
  - 顶部应用菜单查询条件，默认 `PC`
- `VITE_CLIENT_TYPE`
  - 左侧业务菜单查询条件，默认 `PC`

## 加载优先级

主壳对路径配置的读取顺序如下：

1. `sessionStorage.pathConfig`
2. `VITE_GATEWAY + VITE_DEFAULT_APPLICATION`
3. 手工注入的后续桥接上下文

这样可以同时兼容：

- 主壳独立开发运行
- 旧壳接入后继承历史会话
- 后续统一由主壳 store 注入上下文

## 本地开发建议

开发时建议在项目根目录创建 `.env.local`，填写本地联调环境：

```env
VITE_GATEWAY=http://192.168.0.241:8080
VITE_DEFAULT_APPLICATION=config
VITE_MENU_VIEW_MODEL=PC
VITE_CLIENT_TYPE=PC
```

如果当前环境依赖登录票据，请确保浏览器中已经存在对应 `bx_auth_ticket`。
