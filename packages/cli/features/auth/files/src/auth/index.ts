/**
 * 会话状态（由 --with auth 生成）：基于 @mengxi-ark/hooks 的 useSession。
 *
 * token 默认存 localStorage（XSS 风险由业务评估；需要 HttpOnly Cookie 时改后端下发策略）。
 * 页面守卫只管路由跳转；token 定时续期由 runtime.sessionService 调度。
 */
import { useSession } from '@mengxi-ark/hooks'
import { loginApi, logoutApi, refreshTokenApi } from '../api/auth'
import type { LoginPayload, LoginResult } from '../api/auth'

/** 全局会话实例（应用级单例） */
export const session = useSession({ storage: 'localStorage' })

/** 是否已有 token（供路由守卫判断） */
export function hasToken(): boolean {
	return Boolean(session.getToken())
}

/** 清除本地会话（不触发后端） */
export function clearSession(): void {
	session.clearToken()
}

/** 登录：保存 token 并返回用户信息 */
export async function login(payload: LoginPayload): Promise<LoginResult> {
	const result = await loginApi(payload)
	session.setToken(result.token)
	return result
}

/** 登出：先通知后端，失败也清理本地 token */
export async function logout(): Promise<void> {
	try {
		await logoutApi()
	} finally {
		session.clearToken()
	}
}

/** 刷新 token：供 runtime.sessionService.startTokenRefresh 回调 */
export async function refreshSession(): Promise<string> {
	const token = await refreshTokenApi()
	session.setToken(token)
	return token
}
