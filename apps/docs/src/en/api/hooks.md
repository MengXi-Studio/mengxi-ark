# @mengxi-ark/hooks

General composables package: depends only on the Vue ecosystem (peerDependencies: vue / pinia / vue-router), runs in standalone mode, ready to use right after installation. Every hook's `options` is always an object with
all-optional fields; cleanup happens automatically on unmount (calls outside components skip cleanup without throwing).

## Use Cases

**When to use**: request state management (loading / race protection / cancel / retry / caching) → useRequest; paged / sorted / filtered table query state → useTable; permission checks for buttons and page blocks →
useAuth + v-permission; lightweight token storage and refresh scheduling → useSession; message internationalization → useI18n; form value echo / reset / validation wrapping → useForm.

**When not to use**: query areas / tables with a UI form (leave them to [components](/en/api/advanced/searchform) — hooks manage state only); hardcoding business API endpoints or dictionaries inside hooks (request
instances and data sources are always injected by the business); route-navigation logic (hooks never hijack native router APIs — guards are registered by the business or the base).

```bash
pnpm add @mengxi-ark/hooks
```

## Hook Overview

| Hook                                    | Signature                                                                                                              | Core options                                                                                                                 | Returns                                                                                            |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [useRequest](/en/api/hooks/use-request) | `useRequest<T, P>(source: (params: P) => Promise<T>, options?: UseRequestOptions<T, P>)`                               | `immediate` (default true), `cacheKey` (no caching by default), `retry` (count / interval / backoff), `onSuccess`, `onError` | `data / error / loading / run / cancel / refresh / retry`                                          |
| [useAuth](/en/api/hooks/use-auth)       | `useAuth(adapter?: AuthAdapter, options?: UseAuthOptions)`                                                             | `silentWarn` (fallback warning, default false)                                                                               | `hasPermission(code, mode?)`; plus `setAuthAdapter` and the `vPermission` directive                |
| [useSession](/en/api/hooks/use-session) | `useSession(options?: UseSessionOptions)`                                                                              | `storage` (localStorage / cookie), `autoRefreshInterval` (default 0), `refreshFn`, `onSessionExpired`                        | `token / getToken / setToken / clearToken / startAutoRefresh / stopAutoRefresh`                    |
| [useI18n](/en/api/hooks/use-i18n)       | `useI18n(instance?: I18nInstance)`                                                                                     | Create the instance via `createI18n({ messages, locale?, fallbackLocale? })`, then `app.provide(MX_I18N_KEY, instance)`      | `locale / t / setLocale`; degrades to a default instance when none is detected (t returns the key) |
| [useTable](/en/api/hooks/use-table)     | `useTable<T, P>(source: (params: TableQueryParams<P>) => Promise<TableSourceResult<T>>, options?: UseTableOptions<P>)` | `defaultParams`, `pageSize` (default 10), `immediate` (default true)                                                         | `dataSource / loading / error / pagination / sort / filters / run / search / reset`                |
| [useForm](/en/api/hooks/use-form)       | `useForm<T extends Record<string, unknown>>(options?: UseFormOptions<T>)`                                              | `initialValues`, `rules`                                                                                                     | `values / errors / setFieldsValue / getFieldValue / resetFields / validate`                        |

## Common Conventions

- **options is always an object**: signatures follow `(source, options?)`, every field is optional, and positional booleans are never used; defaults are documented on each hook page.
- **State and methods are returned side by side**: the return value is an object containing reactive state (refs / reactive) and side-effect methods (`run` / `cancel` / `reset`), never a bare Promise.
- **Automatic cleanup on unmount**: `onUnmounted` cancels requests, clears timers and invalidates in-flight queries; calls outside components (no component instance) skip cleanup without throwing.
- **Default behaviors can be turned off**: e.g. `immediate` on useRequest / useTable and `silentWarn` on useAuth, explicitly disabled as needed.
- **Permission-source fallback chain**: explicit adapter → inject probing → module-level registration via `setAuthAdapter` → safe default (`hasPermission` always false) with a single warning.
- **Never hijacks the router**: hooks never call native APIs such as `router.push`; session expiry, logout and navigation are decided by the business or the runtime.

## Learning Path

1. **Beginner: [useRequest](/en/api/hooks/use-request)** — start with request state, race protection, cancel and retry; it underpins the other hooks.
2. **Intermediate: [useTable](/en/api/hooks/use-table) / [useForm](/en/api/hooks/use-form)** — extract query state and the form data layer out of pages, and assemble screens with the components package's query area,
   table and form items.
3. **Advanced: [useAuth](/en/api/hooks/use-auth) / [useSession](/en/api/hooks/use-session) / [useI18n](/en/api/hooks/use-i18n)** — permissions, session and internationalization, working with components / runtime: the
   runtime provides the permission source and i18n instance via `provide`, and the `onSessionExpired` hook takes over the logout policy.

## Related Tutorials

- [Core Concepts](/en/guide/core-concepts): the common hooks conventions (the `(source, options?)` signature, automatic cleanup on unmount, switchable default behaviors, the three-level permission-source fallback);
- [Migration Guide](/en/guide/migration): replacing hand-written axios and pagination-state boilerplate with useRequest / useTable.
