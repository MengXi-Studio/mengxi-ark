# useSession

> 所属包：[@mengxi-ark/hooks](/api/hooks)（安装与全部 hook 速查见包概览）。

## 何时使用

需要轻量的 token 存取（localStorage / cookie）与自动刷新调度，但不想把登出、跳转等策略写死在通用层时使用。刷新失败仅回调，登出与否交给业务或 runtime 决定。

## 签名

```ts
useSession(options?: UseSessionOptions): UseSessionResult
```

### options

| 选项                  | 类型                         | 默认值           | 说明                                                                                 |
| --------------------- | ---------------------------- | ---------------- | ------------------------------------------------------------------------------------ |
| `storage`             | `'localStorage' \| 'cookie'` | `'localStorage'` | token 存储介质                                                                       |
| `autoRefreshInterval` | `number`                     | `0`              | 自动刷新间隔（毫秒）；大于 0 且配置了 `refreshFn` 时创建即自动启动，0 表示不自动刷新 |
| `refreshFn`           | `() => Promise<string>`      | -                | 刷新函数（业务注入）：返回新 token；返回空串视为会话过期，抛错视为刷新失败           |
| `onSessionExpired`    | `(error: unknown) => void`   | -                | 会话过期回调：刷新失败或返回空 token 时触发；登出逻辑由业务 / runtime 决定           |

### 返回值

| 字段               | 类型                          | 说明                                                                        |
| ------------------ | ----------------------------- | --------------------------------------------------------------------------- |
| `token`            | `Ref<string \| null>`         | 当前 token（响应式，创建时从存储介质恢复）                                  |
| `getToken`         | `() => string \| null`        | 读取当前 token                                                              |
| `setToken`         | `(token: string) => void`     | 写入 token（同步到存储介质）                                                |
| `clearToken`       | `() => void`                  | 清除 token（内存与存储介质）                                                |
| `startAutoRefresh` | `(interval?: number) => void` | 启动自动刷新；`interval` 未传时使用 `options.autoRefreshInterval`，需大于 0 |
| `stopAutoRefresh`  | `() => void`                  | 停止自动刷新                                                                |

## 示例

```ts
import { useSession } from '@mengxi-ark/hooks'

/** 业务注入的刷新实现：返回新 token，返回空串表示会话过期 */
async function refreshSessionToken(): Promise<string> {
	const response = await fetch('/api/auth/refresh', { method: 'POST' })
	if (!response.ok) {
		throw new Error('刷新 token 失败')
	}
	const payload = (await response.json()) as { token?: string }
	return payload.token ?? ''
}

const { token, getToken, setToken, clearToken, startAutoRefresh, stopAutoRefresh } = useSession({
	storage: 'localStorage',
	autoRefreshInterval: 5 * 60 * 1000,
	refreshFn: refreshSessionToken,
	onSessionExpired: error => {
		// 登出与跳转由业务或 runtime 决定，本 hook 不跳转路由
		console.warn('会话已过期', error)
	}
})

setToken('your-token')
getToken()
clearToken()
startAutoRefresh(10 * 60 * 1000)
stopAutoRefresh()
```

## 注意事项

- **hook 不跳转路由**：刷新失败或返回空 token 时仅停止自动刷新、清除本地 token 并回调 `onSessionExpired`，是否登出、跳转哪个页面由业务或 runtime 决定。
- `refreshFn` 返回空串视为会话过期（清除 token 并回调）；抛错视为刷新失败（停止刷新并回调）。
- `startAutoRefresh` 在未配置 `refreshFn` 或间隔不大于 0 时不会启动，并输出一次 `console.warn`。
- token 与 cookie 共用固定存储键 `mx_session_token`，cookie 作用路径固定为 `/`。
- 卸载时自动停止定时器；组件外调用（无组件实例）仅跳过清理，不报错。
- SSR / 无 `window` 环境下存储与定时器操作安全跳过；隐私模式等存储不可用时静默降级为仅内存。

## 相关

- [返回 hooks 包概览](/api/hooks)
- [useAuth](/api/hooks/use-auth)：权限判断与 `v-permission`
- [useRequest](/api/hooks/use-request)：请求状态管理
