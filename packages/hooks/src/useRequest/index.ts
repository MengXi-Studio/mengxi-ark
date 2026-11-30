/**
 * useRequest —— 通用请求 hook（独立模式运行，不依赖任何基座）。
 *
 * 内置：loading / error 状态、竞态保护（旧响应丢弃）、取消、重试（次数 + 间隔 + 指数退避）、
 * 显式 cacheKey 缓存（TTL + 容量上限 + clearRequestCache 手动清理）。
 * 卸载时自动取消在途请求；组件外调用仅跳过清理，不报错。
 */
import { getCurrentInstance, onUnmounted, ref } from 'vue'
import type { Ref } from 'vue'

/** 默认创建即发起首次请求（immediate: true） */
const DEFAULT_IMMEDIATE = true
/** 默认重试次数：0 表示失败后不自动重试 */
const DEFAULT_RETRY_COUNT = 0
/** 默认重试基础间隔（毫秒） */
const DEFAULT_RETRY_INTERVAL = 1000
/** 默认关闭指数退避 */
const DEFAULT_RETRY_BACKOFF = false
/** 默认缓存有效期（毫秒）：5 分钟，避免过期数据长期驻留 */
const DEFAULT_CACHE_TIME = 5 * 60 * 1000
/** 缓存条目上限：超出按最近最少使用淘汰（读取续期） */
const DEFAULT_CACHE_SIZE = 50

/** 缓存条目：值 + 写入时间（用于 TTL 判定） */
interface CacheRecord {
	value: unknown
	time: number
}

/** 模块级请求缓存：仅当 options.cacheKey 显式传入时启用，默认不缓存 */
const requestCache = new Map<string, CacheRecord>()

/**
 * 清空请求缓存。
 *
 * @param cacheKey - 指定缓存键时仅清除该条；缺省清空全部
 */
export function clearRequestCache(cacheKey?: string): void {
	if (cacheKey === undefined) requestCache.clear()
	else requestCache.delete(cacheKey)
}

/** 读取缓存：过期立即删除并视为未命中；命中时续期（LRU 语义） */
function readCache(cacheKey: string, cacheTime: number): { hit: true; value: unknown } | { hit: false } {
	const record = requestCache.get(cacheKey)
	if (!record) return { hit: false }
	if (cacheTime > 0 && Date.now() - record.time > cacheTime) {
		requestCache.delete(cacheKey)
		return { hit: false }
	}
	requestCache.delete(cacheKey)
	requestCache.set(cacheKey, record)
	return { hit: true, value: record.value }
}

/** 写入缓存：刷新时间戳并置于最新位，超出上限淘汰最旧条目 */
function writeCache(cacheKey: string, value: unknown): void {
	requestCache.delete(cacheKey)
	requestCache.set(cacheKey, { value, time: Date.now() })
	while (requestCache.size > DEFAULT_CACHE_SIZE) {
		const oldest = requestCache.keys().next().value
		if (oldest === undefined) break
		requestCache.delete(oldest)
	}
}

/**
 * 重试配置。
 */
export interface UseRequestRetryOptions {
	/** 最大重试次数，默认 0（不重试） */
	count?: number
	/** 重试基础间隔（毫秒），默认 1000；开启 backoff 后逐次翻倍 */
	interval?: number
	/** 是否指数退避（每次重试间隔翻倍），默认 false */
	backoff?: boolean
}

/**
 * useRequest 配置项（全部可选）。
 */
export interface UseRequestOptions<T, P = void> {
	/** 是否创建时立即发起一次请求，默认 true */
	immediate?: boolean
	/** 显式缓存键：命中缓存时先同步回填 data 再发起请求，成功结果写入缓存；默认不缓存 */
	cacheKey?: string
	/** 缓存有效期（毫秒），默认 5 分钟；0 表示永不过期（需自行调用 clearRequestCache 清理） */
	cacheTime?: number
	/** 失败自动重试配置，默认不重试 */
	retry?: UseRequestRetryOptions
	/** 请求成功回调（重试后成功同样触发） */
	onSuccess?: (data: T, params: P | undefined) => void
	/** 请求失败回调（重试耗尽后的最终失败） */
	onError?: (error: unknown, params: P | undefined) => void
}

/**
 * useRequest 返回值（响应式状态 + 副作用方法并列）。
 */
export interface UseRequestResult<T, P = void> {
	/** 响应数据（成功后回写，初始 null） */
	data: Ref<T | null>
	/** 最近一次失败的错误（成功或重新发起请求时复位为 undefined） */
	error: Ref<unknown>
	/** 是否请求中（cancel / 完成后自动复位） */
	loading: Ref<boolean>
	/**
	 * 手动发起请求；params 为 source 入参。
	 * @param params - 请求参数
	 */
	run: (params?: P) => Promise<void>
	/** 取消在途请求并复位 loading；被取消请求的响应回写将被丢弃 */
	cancel: () => void
	/** 以最近一次 run 的参数重放请求 */
	refresh: () => Promise<void>
	/** 手动重试：以最近一次参数重新发起请求（重置重试预算） */
	retry: () => Promise<void>
}

/**
 * 通用请求 hook。
 *
 * @param source - 请求源函数（业务注入请求实例，本 hook 不绑定任何后端字段）
 * @param options - 配置项，全部可选
 * @returns 响应式状态与 run / cancel / refresh / retry 方法
 *
 * @example
 * ```ts
 * const { data, loading, run, cancel } = useRequest(() => fetchUser(id));
 * ```
 */
export function useRequest<T, P = void>(source: (params: P) => Promise<T>, options: UseRequestOptions<T, P> = {}): UseRequestResult<T, P> {
	const { immediate = DEFAULT_IMMEDIATE, cacheKey, cacheTime = DEFAULT_CACHE_TIME, retry: retryOptions, onSuccess, onError } = options
	const retryCount = retryOptions?.count ?? DEFAULT_RETRY_COUNT
	const retryInterval = retryOptions?.interval ?? DEFAULT_RETRY_INTERVAL
	const retryBackoff = retryOptions?.backoff ?? DEFAULT_RETRY_BACKOFF

	const data = ref<T | null>(null) as Ref<T | null>
	const error = ref<unknown>(undefined)
	const loading = ref(false)

	/** 请求序号（竞态保护）：响应回写前比对，旧序号一律丢弃 */
	let requestSeq = 0
	let lastParams: P | undefined
	let retryTimer: ReturnType<typeof setTimeout> | undefined

	function clearRetryTimer(): void {
		if (retryTimer !== undefined) {
			clearTimeout(retryTimer)
			retryTimer = undefined
		}
	}

	async function run(params?: P): Promise<void> {
		requestSeq += 1
		const seq = requestSeq
		lastParams = params
		clearRetryTimer()
		loading.value = true
		error.value = undefined
		if (cacheKey !== undefined) {
			const cached = readCache(cacheKey, cacheTime)
			if (cached.hit) data.value = cached.value as T
		}
		let attempt = 0
		let interval = retryInterval
		while (true) {
			try {
				const result = await source(params as P)
				if (seq !== requestSeq) return
				loading.value = false
				data.value = result
				if (cacheKey !== undefined) {
					writeCache(cacheKey, result)
				}
				onSuccess?.(result, params)
				return
			} catch (err) {
				if (seq !== requestSeq) return
				if (attempt >= retryCount) {
					loading.value = false
					error.value = err
					onError?.(err, params)
					return
				}
				attempt += 1
				await new Promise<void>(resolve => {
					retryTimer = setTimeout(resolve, interval)
				})
				if (seq !== requestSeq) return
				if (retryBackoff) {
					interval *= 2
				}
			}
		}
	}

	function cancel(): void {
		requestSeq += 1
		clearRetryTimer()
		loading.value = false
	}

	function refresh(): Promise<void> {
		return run(lastParams)
	}

	function retry(): Promise<void> {
		return run(lastParams)
	}

	if (immediate) {
		void run()
	}

	// 卸载自动清理：组件外调用（无组件实例）跳过，不报错
	if (getCurrentInstance()) {
		onUnmounted(() => {
			cancel()
		})
	}

	return { data, error, loading, run, cancel, refresh, retry }
}
