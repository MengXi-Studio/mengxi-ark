# __PROJECT_NAME__

基于 [曦舟 MengXi Ark](https://github.com/MengXi-Studio/mengxi-ark) 的中台基座工程（runtime 工作台）。

## 定位说明

本模板是**最小可运行骨架 + 接入点示例**，不是框架能力全集：只演示 runtime 的核心装配（Layout / Tab / 菜单 / 模块 / 上下文），登录、真实接口、权限细则、DSL 等由业务按需接线。
完整能力以**文档站**与仓库 `apps/demo-platform` 为准：

- 文档站：<https://mengxi-studio.github.io/mengxi-ark/>
- 完整示例：仓库 `apps/demo-platform`

## 快速开始

```bash
pnpm install
pnpm dev
```

## 能力地图

| 能力                  | 模板现状                                                       | 接入 / 文档                                                                                     |
| --------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Tab 工作台            | ✅ 内置 `ArkWorkbenchLayout`（可整体替换 / 包装）              | 三种定制方式：[自定义 Layout](https://mengxi-studio.github.io/mengxi-ark/platform/layout)       |
| 菜单                  | ✅ 模块 `menus` 声明式汇入                                     | 运行期增删：[模块开发](https://mengxi-studio.github.io/mengxi-ark/platform/module)              |
| 模块注册              | ✅ `createArkRuntime({ modules })`                             | 延迟注册 `runtime.registerModule()`：[模块开发](https://mengxi-studio.github.io/mengxi-ark/platform/module) |
| 全局上下文            | ✅ 静态 `context`（用户 / 租户 / 权限 / 值集）                 | 真实登录后回写 + 子树上覆盖：[全局上下文](https://mengxi-studio.github.io/mengxi-ark/platform/context) |
| 生命周期              | ✅ `onSessionExpired` 占位（仅 `console.warn`）                | `onAppInit` / `onBeforeRouteChange`：[工作台概览](https://mengxi-studio.github.io/mengxi-ark/platform/) |
| Layout 品牌配置       | ✅ 示例含 `logo` / `userMenu` / `headerActions`                | `tabContextMenu` / `collapsible` / 整体替换：[自定义 Layout](https://mengxi-studio.github.io/mengxi-ark/platform/layout) |
| 页签持久化            | ⚪ 未开启（生成时可 `--with persist-tabs`）                    | `persistTabs: true` + `persistKey`（多应用隔离）：[工作台概览](https://mengxi-studio.github.io/mengxi-ark/platform/) |
| 登录 / token 刷新     | ⚪ 可用 `--with auth` 生成（登录页 + 守卫 + 刷新 + 登出）      | 手动接入：`useSession` + `sessionService.startTokenRefresh` + 路由守卫：[useSession](https://mengxi-studio.github.io/mengxi-ark/api/hooks/use-session) |
| 权限                  | ✅ `context.permissions` + 模块 `permissions` 已声明           | 页面级 `useAuth().hasPermission` / `v-permission`：[useAuth](https://mengxi-studio.github.io/mengxi-ark/api/hooks/use-auth) |
| 双模式（业务组件）    | ✅ Lov / DocumentTable 自动探测基座，缺失字段回退 props        | [Lov](https://mengxi-studio.github.io/mengxi-ark/api/advanced/lov) · [DocumentTable](https://mengxi-studio.github.io/mengxi-ark/api/advanced/documenttable) |
| 后端接口 / 值集       | ❌ 上下文为静态 mock 数据                                      | 替换 `context.user` / `lovListApi` / `lovCache`：[全局上下文](https://mengxi-studio.github.io/mengxi-ark/platform/context) |
| DSL 配置渲染          | ⚪ 可用 `--with dsl` 生成（示例页 + 路由 / 菜单）               | 手动接入：[DSL 渲染](https://mengxi-studio.github.io/mengxi-ark/dsl/)                            |
| UI 适配器（EP）       | ✅ 默认 Ant Design Vue                                         | `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())`：[核心概念](https://mengxi-studio.github.io/mengxi-ark/guide/core-concepts) |
| 主题覆盖 / 暗色       | ✅ 仅 token 覆盖写法，无切换器                                 | [主题覆盖](https://mengxi-studio.github.io/mengxi-ark/api/theme/override) · [暗色](https://mengxi-studio.github.io/mengxi-ark/api/theme/dark) |

## 内置 Layout 配置速览

全部在 `createArkRuntime(options)` 中配置（见 `src/main.ts`），均可选、不传行为不变：

| 配置项           | 说明                                                                             |
| ---------------- | -------------------------------------------------------------------------------- |
| `logo`           | 图片地址或图标组件；不传降级为 appName 首字方块                                  |
| `userMenu`       | 声明式用户下拉菜单（保留内置头像）；整体替换用户区传 `user` 自定义组件           |
| `headerActions`  | header 右侧操作区组件（消息铃铛 / 全屏等）                                       |
| `tabContextMenu` | 页签右键菜单：内置 刷新 / 关闭左侧 / 右侧 / 其他（自动禁用），`items` 追加自定义 |
| `collapsible`    | 侧栏折叠条（默认 true，传 false 隐藏并禁用收起）                                 |
| `homeTab`        | 首页页签（不可关闭常驻）                                                         |
| `persistTabs`    | 是否用 sessionStorage 持久化页签（默认 false）                                   |
| `persistKey`     | 持久化存储键（默认 `mx-ark-tabs`；同 origin 多应用需隔离）                        |

公开路由：路由 `meta.layout === false` 时不套工作台布局（用于登录页等，示例见默认 `App.vue`），刷新时也不会补成页签。

页签规则：**页签只由 `tabService.open()` 创建**（内置菜单点击内部也走它），直接 `router.push` 只跳路由不建签；
刷新 / 带路径直达时 runtime 会把当前路由补成页签。`tabService.open` 三种策略：`tab`（新页签，默认）/ `current`（当前页签原地更新）/ `dialog`（弹窗承载业务组件）。

## 登录与会话（生成时 `--with auth`）

生成 `src/views/LoginPage.vue`、`src/auth/index.ts`、`src/api/auth.ts`，并注入路由守卫、token 刷新与登出：

- 登录页路由 `meta: { public: true, layout: false }`：不套工作台，也不会被补成页签；
- 在 `.env` 配置 `VITE_API_BASE`；接口约定：`POST /auth/login` → `{ token, user, permissions? }`、`POST /auth/refresh` → `{ token }`、`POST /auth/logout`；
- token 默认存 localStorage（XSS 风险需自行评估）；如使用 HttpOnly Cookie，请调整 `src/api/auth.ts` 与后端下发策略；
- 刷新失败会清空会话并跳转登录页；页面守卫只拦未登录访问，不劫持业务路由 API。

## 模块开发

在 `src/modules/` 中声明 `ModuleDefinition`（routes / menus / permissions / lifecycle），
模块包只依赖 runtime 类型，不 import 内部实现。示例见 `src/modules/systemModule.ts`。

## 双模式降级

Lov / DocumentTable 优先探测基座上下文（值集缓存 / lovListApi / 权限）；
上下文缺失字段自动回退同名 props（独立模式），无需显式切换。

## 主题覆盖与暗色

同轻量模式：重定义 `--mx-*` 变量；暗色根节点挂 `data-theme="dark"`。

## 接入建议（顺序）

1. **登录与会话**：新增登录页与路由守卫；登录成功后回写 `runtime.context.user`，用 `sessionService.startTokenRefresh()` 调度续期，`onSessionExpired` 中清 token 并跳登录。
2. **替换静态上下文**：把 `context.user / permissions / lovListApi / lovCache` 换成真实接口；字段增删属于 Major 变更，升级前查迁移指南。
3. **拆分业务模块**：每个业务域一个 `ModuleDefinition`，路由 / 菜单 / 权限同源声明，避免散落注册。
4. **按需开启增强**：`persistTabs`、Layout 三种定制、DSL、Element Plus 适配器均按需接入，模板默认保持薄。

## 后续

- AI 用法速查见 `.trae/rules/ark-platform.md`；
- 完整能力见文档站与 `apps/demo-platform`；
- runtime 上下文字段增删按 Major 版本发布，升级前查阅迁移指南。
