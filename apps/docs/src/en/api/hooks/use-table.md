# useTable

> Package: [@mengxi-ark/hooks](/en/api/hooks) (installation and a quick index of all hooks are in the package overview).

## When to Use

Use it to manage list query state (pagination / sorting / filters / extra query conditions) and fire queries automatically. Data is fetched asynchronously from the business-injected source; the hook binds to no backend
fields or UI library.

## Signature

```ts
useTable<T, P>(source: (params: TableQueryParams<P>) => Promise<TableSourceResult<T>>, options?: UseTableOptions<P>): UseTableResult<T, P>
```

`TableQueryParams<P> = P & { currentPage: number; pageSize: number; sortField: string; sortOrder: string; filters: Record<string, unknown> }`.

### options

| Option          | Type      | Default | Description                                                   |
| --------------- | --------- | ------- | ------------------------------------------------------------- |
| `defaultParams` | `P`       | `{}`    | Default query conditions (the baseline restored by `reset()`) |
| `pageSize`      | `number`  | `10`    | Initial page size                                             |
| `immediate`     | `boolean` | `true`  | Whether to fire the first query immediately                   |

### Returns

| Field        | Type                                     | Description                                                                                                      |
| ------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `dataSource` | `Ref<T[]>`                               | Current page data                                                                                                |
| `loading`    | `Ref<boolean>`                           | Whether a query is in flight                                                                                     |
| `error`      | `Ref<unknown>`                           | The most recent query failure (reset to `undefined` on success or a new query)                                   |
| `pagination` | `TablePaginationState`                   | Pagination state (`current` / `size` / `total` / `onChange`)                                                     |
| `sort`       | `TableSortState`                         | Sort state (`field` / `order`; call `run()` after changing it)                                                   |
| `filters`    | `Record<string, unknown>`                | Filter state (call `run()` after changing it)                                                                    |
| `run`        | `(params?: Partial<P>) => Promise<void>` | Merges params and queries at the current page; `params` are merged incrementally into the extra query conditions |
| `search`     | `(params?: Partial<P>) => Promise<void>` | Merges params, returns to page 1 and queries                                                                     |
| `reset`      | `() => Promise<void>`                    | Restores the default conditions, clears sorting and filters, returns to page 1 and queries                       |

`pagination.onChange(current, pageSize)` follows the antdv onChange semantics and re-queries with the new pagination.

## Example

Query parameter merging = extra filters + pagination (currentPage / pageSize) + sorting (sortField / sortOrder) + filters; data is fetched asynchronously from the business-injected source:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useTable } from '@mengxi-ark/hooks'
import type { TableQueryParams, TableSourceResult } from '@mengxi-ark/hooks'

interface UserRow {
	id: number
	name: string
	dept: string
}

type UserQuery = { keyword: string }

const tableRows: UserRow[] = Array.from({ length: 23 }, (_, index) => ({
	id: index + 1,
	name: `成员 ${index + 1}`,
	dept: index % 2 === 0 ? '平台组' : '工具组'
}))

function fetchUserPage(params: TableQueryParams<UserQuery>): Promise<TableSourceResult<UserRow>> {
	return new Promise(resolve => {
		setTimeout(() => {
			const keyword = params.keyword.trim()
			const matched = keyword === '' ? tableRows : tableRows.filter(row => row.name.includes(keyword))
			const start = (params.currentPage - 1) * params.pageSize
			resolve({
				list: matched.slice(start, start + params.pageSize),
				total: matched.length
			})
		}, 300)
	})
}

const {
	dataSource,
	loading: tableLoading,
	pagination,
	search,
	reset
} = useTable(fetchUserPage, {
	defaultParams: { keyword: '' }
})

const keywordInput = ref('')
</script>

<template>
	<input v-model="keywordInput" type="text" placeholder="按姓名搜索" />
	<button :disabled="tableLoading" type="button" @click="search({ keyword: keywordInput })">查询 search()</button>
	<button :disabled="tableLoading" type="button" @click="reset()">重置 reset()</button>
	<table>
		<tbody>
			<tr v-for="row in dataSource" :key="row.id">
				<td>{{ row.id }}</td>
				<td>{{ row.name }}</td>
				<td>{{ row.dept }}</td>
			</tr>
		</tbody>
	</table>
	<button type="button" @click="pagination.onChange(pagination.current - 1, pagination.size)">上一页</button>
	<button type="button" @click="pagination.onChange(pagination.current + 1, pagination.size)">下一页</button>
</template>
```

Notes: the source returns `{ list, total }`; `search` returns to page 1 and queries with merged conditions; `pagination.onChange` follows the antdv onChange semantics and re-queries automatically on page change; `reset`
restores the default conditions, clears sorting and filters, and returns to page 1.

## Notes

- Built-in race protection: the query sequence is compared before write-back, so stale results are always discarded.
- `sort` / `filters` are `reactive` state and require `run()` after changes to take effect; `pagination.onChange` re-queries automatically.
- `search` always returns to page 1; `reset` restores `defaultParams`, clears `sort` and `filters`, then re-queries.
- On unmount in-flight queries are invalidated; calls outside components (no component instance) skip cleanup without throwing.
- With `immediate: true` the first query fires on creation.

## Related

- [Back to the hooks package overview](/en/api/hooks)
- [useRequest](/en/api/hooks/use-request): state management for a single request
- [useForm](/en/api/hooks/use-form): form data layer and validation
