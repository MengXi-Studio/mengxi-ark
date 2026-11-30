/**
 * 认证接口占位实现（由 --with auth 生成）。
 *
 * TODO：把路径 / 字段对齐到你的后端；接口前缀通过 `.env` 的 VITE_API_BASE 配置。
 * 约定：登录返回 { token, user, permissions? }；刷新返回 { token }。
 */
const API_BASE = import.meta.env.VITE_API_BASE ?? ''

/** 登录入参 */
export interface LoginPayload {
	username: string
	password: string
}

/** 登录返回 */
export interface LoginResult {
	token: string
	user: { id?: string | number; name?: string; [key: string]: unknown }
	permissions?: string[]
}

/** 统一请求封装：非 2xx 抛出带后端 message 的错误 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const response = await fetch(`${API_BASE}${path}`, {
		credentials: 'include',
		...init,
		headers: {
			'Content-Type': 'application/json',
			...init?.headers
		}
	})
	if (!response.ok) {
		let detail = `请求失败（${response.status}）`
		try {
			const body = (await response.json()) as { message?: string }
			if (body.message) detail = body.message
		} catch {
			// 非 JSON 响应，保留状态码提示
		}
		throw new Error(detail)
	}
	if (response.status === 204) return undefined as T
	return (await response.json()) as T
}

/** 登录 */
export function loginApi(payload: LoginPayload): Promise<LoginResult> {
	return request<LoginResult>('/auth/login', { method: 'POST', body: JSON.stringify(payload) })
}

/** 刷新 token（返回新 token） */
export async function refreshTokenApi(): Promise<string> {
	const result = await request<{ token: string }>('/auth/refresh', { method: 'POST' })
	return result.token
}

/** 登出（失败不阻塞本地清理） */
export function logoutApi(): Promise<void> {
	return request<void>('/auth/logout', { method: 'POST' })
}
