# useRequest

> 所属包：[@mengxi-ark/hooks](/api/hooks)（安装与全部 hook 速查见包概览）。

## 何时使用

需要对异步请求做状态管理（loading / error / 竞态 / 取消 / 重试 / 缓存），又不想在每个页面重复手写样板时使用。请求实例由业务注入，hook 不绑定任何后端字段。

## 签名

```ts
useRequest<T, P = void>(source: (params: P) => Promise<T>, options?: UseRequestOptions<T, P>): UseRequestResult<T, P>
```

### options

| 选项        | 类型                                               | 默认值 | 说明                                                           |
| ----------- | -------------------------------------------------- | ------ | -------------------------------------------------------------- |
| `immediate` | `boolean`                                          | `true` | 是否创建时立即发起一次请求                                     |
| `cacheKey`  | `string`                                           | 不缓存 | 显式缓存键：命中时先同步回填 `data` 再发起请求，成功后写入缓存 |
| `cacheTime` | `number`                                           | `300000`（5 分钟） | 缓存有效期（毫秒）；`0` 表示永不过期                             |
| `retry`     | `UseRequestRetryOptions`                           | 不重试 | 失败自动重试配置                                               |
| `onSuccess` | `(data: T, params: P \| undefined) => void`        | -      | 请求成功回调（重试后成功同样触发）                             |
| `onError`   | `(error: unknown, params: P \| undefined) => void` | -      | 请求失败回调（重试耗尽后的最终失败）                           |

`retry` 子字段：

| 选项       | 类型      | 默认值  | 说明                                          |
| ---------- | --------- | ------- | --------------------------------------------- |
| `count`    | `number`  | `0`     | 最大重试次数，0 表示失败后不自动重试          |
| `interval` | `number`  | `1000`  | 重试基础间隔（毫秒）；开启 backoff 后逐次翻倍 |
| `backoff`  | `boolean` | `false` | 是否指数退避（每次重试间隔翻倍）              |

### 返回值

| 字段      | 类型                            | 说明                                                         |
| --------- | ------------------------------- | ------------------------------------------------------------ |
| `data`    | `Ref<T \| null>`                | 响应数据（成功后回写，初始 `null`）                          |
| `error`   | `Ref<unknown>`                  | 最近一次失败的错误（成功或重新发起请求时复位为 `undefined`） |
| `loading` | `Ref<boolean>`                  | 是否请求中（cancel / 完成后自动复位）                        |
| `run`     | `(params?: P) => Promise<void>` | 手动发起请求，`params` 为 source 入参                        |
| `cancel`  | `() => void`                    | 取消在途请求并复位 loading；被取消请求的响应回写将被丢弃     |
| `refresh` | `() => Promise<void>`           | 以最近一次 run 的参数重放请求                                |
| `retry`   | `() => Promise<void>`           | 以最近一次参数重新发起请求（重置重试预算）                   |

## 示例

内置竞态保护（旧响应丢弃）、取消与重试；请求实例由业务注入，hook 不绑定任何后端字段：

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRequest } from '@mengxi-ark/hooks'

interface MockUser {
	id: number
	name: string
	role: string
}

const shouldFail = ref(false)

function fetchUser(): Promise<MockUser> {
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			if (shouldFail.value) {
				reject(new Error('模拟请求失败：网络异常'))
				return
			}
			resolve({ id: 1, name: '曦舟', role: '前端框架' })
		}, 500)
	})
}

const { data, error, loading, run, cancel, retry } = useRequest(fetchUser)

const requestErrorMessage = computed(() => (error.value instanceof Error ? error.value.message : String(error.value ?? '')))
</script>

<template>
	<p v-if="loading">请求中…</p>
	<p v-else-if="error">请求失败：{{ requestErrorMessage }}</p>
	<p v-else-if="data">请求成功：{{ data.name }}（{{ data.role }}）</p>
	<button :disabled="loading" type="button" @click="retry()">重试 retry()</button>
</template>
```

失败自动重试：`useRequest(fetchUser, { retry: { count: 2, interval: 1000, backoff: true } })`。

缓存失效（如提交成功后需要立即刷新详情）：`clearRequestCache('user:1')`；不传参数清空全部缓存。

## 注意事项

- 竞态保护：每次 `run` 递增请求序号，响应回写前比对，旧响应一律丢弃。
- `cancel` 同时清除待执行的重试定时器并复位 `loading`。
- 缓存为模块级 `Map`，仅在显式传入 `cacheKey` 时启用，默认不缓存；条目默认 5 分钟过期，上限 50 条（超出按最近最少使用淘汰）。
- 过期缓存不会回填 `data`，但仍会正常发起请求；命中缓存时读取即续期。
- 卸载时自动 `cancel()` 在途请求；组件外调用（无组件实例）仅跳过清理，不报错。
- `immediate: true` 时创建即发起首次请求，此时参数为 `undefined`。

## 相关

- [返回 hooks 包概览](/api/hooks)
- [useTable](/api/hooks/use-table)：列表查询状态（内部同样带竞态保护）
- [useSession](/api/hooks/use-session)：token 管理与刷新调度
