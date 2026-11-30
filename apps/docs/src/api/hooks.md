# @mengxi-ark/hooks

通用组合式函数包：仅依赖 Vue 生态（peerDependencies：vue / pinia / vue-router），独立模式运行，安装即用。所有 hook 的 `options` 恒为对象且字段全部可选；卸载时自动清理（组件外调用跳过清理，不报错）。

## 适用场景

**何时用**：需要请求状态管理（loading / 竞态 / 取消 / 重试 / 缓存）用 useRequest；分页 / 排序 / 筛选的表格查询状态用 useTable；按钮与页面块的权限判断用 useAuth +
v-permission；轻量 token 存取与刷新调度用 useSession；文案国际化用 useI18n；表单回显 / 重置 / 校验封装用 useForm。

**何时不用**：需要 UI 形态的查询区 / 表格（交给
[components](/api/advanced/searchform)，hooks 只管状态）；需要在 hook 内写死业务接口地址或字典（请求实例与数据源一律由业务注入）；路由跳转逻辑（hook 不劫持路由原生 API，守卫交给业务或基座注册）。

```bash
pnpm add @mengxi-ark/hooks
```

## Hook 概览

| Hook                                 | 签名                                                                                                                   | 核心 options                                                                                                      | 返回值                                                                              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [useRequest](/api/hooks/use-request) | `useRequest<T, P>(source: (params: P) => Promise<T>, options?: UseRequestOptions<T, P>)`                               | `immediate`（默认 true）、`cacheKey`（默认不缓存）、`retry`（count / interval / backoff）、`onSuccess`、`onError` | `data / error / loading / run / cancel / refresh / retry`                           |
| [useAuth](/api/hooks/use-auth)       | `useAuth(adapter?: AuthAdapter, options?: UseAuthOptions)`                                                             | `silentWarn`（降级警告，默认 false）                                                                              | `hasPermission(code, mode?)`；配套 `setAuthAdapter`、`vPermission` 指令             |
| [useSession](/api/hooks/use-session) | `useSession(options?: UseSessionOptions)`                                                                              | `storage`（localStorage / cookie）、`autoRefreshInterval`（默认 0）、`refreshFn`、`onSessionExpired`              | `token / getToken / setToken / clearToken / startAutoRefresh / stopAutoRefresh`     |
| [useI18n](/api/hooks/use-i18n)       | `useI18n(instance?: I18nInstance)`                                                                                     | 经 `createI18n({ messages, locale?, fallbackLocale? })` 创建实例后 `app.provide(MX_I18N_KEY, instance)`           | `locale / t / setLocale`；未探测到实例时降级为默认实例（t 返回 key）                |
| [useTable](/api/hooks/use-table)     | `useTable<T, P>(source: (params: TableQueryParams<P>) => Promise<TableSourceResult<T>>, options?: UseTableOptions<P>)` | `defaultParams`、`pageSize`（默认 10）、`immediate`（默认 true）                                                  | `dataSource / loading / error / pagination / sort / filters / run / search / reset` |
| [useForm](/api/hooks/use-form)       | `useForm<T extends Record<string, unknown>>(options?: UseFormOptions<T>)`                                              | `initialValues`、`rules`                                                                                          | `values / errors / setFieldsValue / getFieldValue / resetFields / validate`         |

## 通用约定

- **options 恒为对象**：签名统一为 `(source, options?)`，字段全部可选，不使用位置布尔参数；默认值见各 hook 页面。
- **状态与方法并列返回**：返回响应式状态（refs / reactive）与副作用方法（`run` / `cancel` / `reset`）同级的对象，不返回裸 Promise。
- **卸载自动清理**：`onUnmounted` 时取消请求、清除定时器、使在途查询失效；组件外调用（无组件实例）仅跳过清理，不报错。
- **默认行为可关闭**：如 useRequest / useTable 的 `immediate`、useAuth 的 `silentWarn`，按需显式关闭。
- **权限源降级链**：显式传入 adapter → inject 探测 → `setAuthAdapter` 模块级注册 → 安全默认（`hasPermission` 恒为 false）并警告一次。
- **不劫持路由**：hook 不调用 `router.push` 等原生 API；会话过期、登出与跳转由业务或 runtime 决定。

## 学习路径

1. **入门：[useRequest](/api/hooks/use-request)** —— 先掌握请求状态、竞态保护、取消与重试，这是其余 hook 的基础。
2. **进阶：[useTable](/api/hooks/use-table) / [useForm](/api/hooks/use-form)** —— 把查询状态与表单数据层从页面里抽出来，配合 components 的查询区、表格与表单项组装页面。
3. **精通：[useAuth](/api/hooks/use-auth) / [useSession](/api/hooks/use-session) / [useI18n](/api/hooks/use-i18n)** —— 权限、会话与国际化，并与 components / runtime 配合：runtime 经 `provide`
   下发权限源与 i18n 实例，`onSessionExpired` 钩子承接登出策略。

## 相关教程

- [核心概念](/guide/core-concepts)：hooks 通用约定（`(source, options?)` 签名、卸载自动清理、默认行为可关闭、权限源三级降级）；
- [迁移指南](/guide/migration)：用 useRequest / useTable 替代手写 axios 与分页状态样板。
