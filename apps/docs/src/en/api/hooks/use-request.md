# useRequest

> Package: [@mengxi-ark/hooks](/en/api/hooks) (installation and a quick index of all hooks are in the package overview).

## When to Use

Use it when an async request needs state management (loading / error / race protection / cancel / retry / caching) and you do not want to repeat the boilerplate on every page. The request instance is injected by the
business — the hook binds to no backend fields.

## Signature

```ts
useRequest<T, P = void>(source: (params: P) => Promise<T>, options?: UseRequestOptions<T, P>): UseRequestResult<T, P>
```

### options

| Option      | Type                                               | Default    | Description                                                                                                 |
| ----------- | -------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------- |
| `immediate` | `boolean`                                          | `true`     | Whether to fire the first request immediately on creation                                                   |
| `cacheKey`  | `string`                                           | no caching | Explicit cache key: a hit backfills `data` synchronously before the request, and a success writes the cache |
| `cacheTime` | `number`                                           | `300000` (5 min) | Cache TTL in ms; `0` means never expire                                                               |
| `retry`     | `UseRequestRetryOptions`                           | no retry   | Automatic retry configuration on failure                                                                    |
| `onSuccess` | `(data: T, params: P \| undefined) => void`        | -          | Success callback (also fires after a successful retry)                                                      |
| `onError`   | `(error: unknown, params: P \| undefined) => void` | -          | Failure callback (the final failure after retries are exhausted)                                            |

`retry` sub-fields:

| Option     | Type      | Default | Description                                                         |
| ---------- | --------- | ------- | ------------------------------------------------------------------- |
| `count`    | `number`  | `0`     | Maximum retry count; 0 means no automatic retry after a failure     |
| `interval` | `number`  | `1000`  | Base retry interval (ms); doubles each time when backoff is enabled |
| `backoff`  | `boolean` | `false` | Whether to use exponential backoff (interval doubles per retry)     |

### Returns

| Field     | Type                            | Description                                                                          |
| --------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| `data`    | `Ref<T \| null>`                | Response data (written back on success, initial value `null`)                        |
| `error`   | `Ref<unknown>`                  | The most recent failure (reset to `undefined` on success or a new request)           |
| `loading` | `Ref<boolean>`                  | Whether a request is in flight (reset by cancel / on completion)                     |
| `run`     | `(params?: P) => Promise<void>` | Fires a request manually; `params` is the source argument                            |
| `cancel`  | `() => void`                    | Cancels the in-flight request and resets loading; the canceled response is discarded |
| `refresh` | `() => Promise<void>`           | Replays the request with the parameters of the last `run`                            |
| `retry`   | `() => Promise<void>`           | Retries with the last parameters (resets the retry budget)                           |

## Example

Built-in race protection (stale responses are discarded), cancel and retry; the request instance is injected by the business — the hook binds to no backend fields:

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

Automatic retry on failure: `useRequest(fetchUser, { retry: { count: 2, interval: 1000, backoff: true } })`.

Invalidate the cache (e.g. refresh a detail view right after a successful submit): `clearRequestCache('user:1')`; call it without arguments to clear everything.

## Notes

- Race protection: every `run` increments a request sequence; the sequence is compared before write-back and stale responses are always discarded.
- `cancel` also clears the pending retry timer and resets `loading`.
- The cache is a module-level `Map`, enabled only when `cacheKey` is passed explicitly; nothing is cached by default. Entries expire after 5 minutes by default, capped at 50 (least-recently-used eviction beyond that).
- Expired entries are not backfilled into `data` but the request still fires; reading a live entry refreshes its recency.
- On unmount the in-flight request is canceled automatically; calls outside components (no component instance) skip cleanup without throwing.
- With `immediate: true` the first request fires on creation, with `undefined` as its argument.

## Related

- [Back to the hooks package overview](/en/api/hooks)
- [useTable](/en/api/hooks/use-table): table query state (also with built-in race protection)
- [useSession](/en/api/hooks/use-session): token management and refresh scheduling
