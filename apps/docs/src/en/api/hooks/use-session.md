# useSession

> Package: [@mengxi-ark/hooks](/en/api/hooks) (installation and a quick index of all hooks are in the package overview).

## When to Use

Use it for lightweight token storage (localStorage / cookie) and automatic refresh scheduling when you do not want logout and navigation policies hardcoded in the shared layer. A failed refresh only triggers a callback —
whether to log out is decided by the business or the runtime.

## Signature

```ts
useSession(options?: UseSessionOptions): UseSessionResult
```

### options

| Option                | Type                         | Default          | Description                                                                                                                              |
| --------------------- | ---------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `storage`             | `'localStorage' \| 'cookie'` | `'localStorage'` | Token storage medium                                                                                                                     |
| `autoRefreshInterval` | `number`                     | `0`              | Refresh interval (ms); when greater than 0 together with `refreshFn` it starts automatically on creation; 0 means no auto refresh        |
| `refreshFn`           | `() => Promise<string>`      | -                | Refresh function (business-injected): returns the new token; an empty string means the session expired, a throw means the refresh failed |
| `onSessionExpired`    | `(error: unknown) => void`   | -                | Session-expired callback: fires on refresh failure or an empty token; the logout logic belongs to the business / runtime                 |

### Returns

| Field              | Type                          | Description                                                                                                         |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `token`            | `Ref<string \| null>`         | Current token (reactive, restored from the storage medium on creation)                                              |
| `getToken`         | `() => string \| null`        | Reads the current token                                                                                             |
| `setToken`         | `(token: string) => void`     | Writes the token (synced to the storage medium)                                                                     |
| `clearToken`       | `() => void`                  | Clears the token (memory and storage medium)                                                                        |
| `startAutoRefresh` | `(interval?: number) => void` | Starts auto refresh; falls back to `options.autoRefreshInterval` when `interval` is omitted, must be greater than 0 |
| `stopAutoRefresh`  | `() => void`                  | Stops auto refresh                                                                                                  |

## Example

```ts
import { useSession } from '@mengxi-ark/hooks'

/** Refresh implementation injected by the business: returns the new token, an empty string means the session expired */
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
		// logout and navigation are decided by the business or the runtime — this hook never navigates
		console.warn('会话已过期', error)
	}
})

setToken('your-token')
getToken()
clearToken()
startAutoRefresh(10 * 60 * 1000)
stopAutoRefresh()
```

## Notes

- **The hook never navigates**: on refresh failure or an empty token it only stops auto refresh, clears the local token and calls `onSessionExpired`; whether to log out and where to navigate is decided by the business or
  the runtime.
- An empty string from `refreshFn` means the session expired (clear the token and call back); a thrown error means the refresh failed (stop refreshing and call back).
- `startAutoRefresh` does not start when `refreshFn` is missing or the interval is not greater than 0, and logs one `console.warn`.
- Token and cookie share the fixed storage key `mx_session_token`; the cookie path is fixed to `/`.
- On unmount the timer is stopped automatically; calls outside components (no component instance) skip cleanup without throwing.
- In SSR / environments without `window`, storage and timer operations are skipped safely; when storage is unavailable (e.g. private mode) it silently degrades to memory only.

## Related

- [Back to the hooks package overview](/en/api/hooks)
- [useAuth](/en/api/hooks/use-auth): permission checks and `v-permission`
- [useRequest](/en/api/hooks/use-request): request state management
