# useTable

> 所属包：[@mengxi-ark/hooks](/api/hooks)（安装与全部 hook 速查见包概览）。

## 何时使用

需要管理列表查询状态（分页 / 排序 / 筛选 / 额外查询条件）并自动发起查询时使用。数据由业务注入的 source 异步获取，hook 不绑定任何后端字段与 UI 库。

## 签名

```ts
useTable<T, P>(source: (params: TableQueryParams<P>) => Promise<TableSourceResult<T>>, options?: UseTableOptions<P>): UseTableResult<T, P>
```

`TableQueryParams<P> = P & { currentPage: number; pageSize: number; sortField: string; sortOrder: string; filters: Record<string, unknown> }`。

### options

| 选项            | 类型      | 默认值 | 说明                                 |
| --------------- | --------- | ------ | ------------------------------------ |
| `defaultParams` | `P`       | `{}`   | 默认查询条件（`reset()` 恢复的基准） |
| `pageSize`      | `number`  | `10`   | 初始每页条数                         |
| `immediate`     | `boolean` | `true` | 是否立即发起首次查询                 |

### 返回值

| 字段         | 类型                                     | 说明                                                             |
| ------------ | ---------------------------------------- | ---------------------------------------------------------------- |
| `dataSource` | `Ref<T[]>`                               | 当页数据                                                         |
| `loading`    | `Ref<boolean>`                           | 是否查询中                                                       |
| `error`      | `Ref<unknown>`                           | 最近一次查询失败的错误（成功或重新发起查询时复位为 `undefined`） |
| `pagination` | `TablePaginationState`                   | 分页状态（`current` / `size` / `total` / `onChange`）            |
| `sort`       | `TableSortState`                         | 排序状态（`field` / `order`，修改后调用 `run()` 生效）           |
| `filters`    | `Record<string, unknown>`                | 筛选状态（修改后调用 `run()` 生效）                              |
| `run`        | `(params?: Partial<P>) => Promise<void>` | 合并参数并按当前页码发起查询，`params` 增量合并进额外查询条件    |
| `search`     | `(params?: Partial<P>) => Promise<void>` | 合并参数、回到第 1 页并发起查询                                  |
| `reset`      | `() => Promise<void>`                    | 恢复默认查询条件、清空排序与筛选、回到第 1 页并发起查询          |

`pagination.onChange(current, pageSize)` 为 antdv onChange 语义，触发按新分页重新查询。

## 示例

查询参数合并 = 额外查询条件 + 分页（currentPage / pageSize）+ 排序（sortField / sortOrder）+ 筛选（filters）；数据由业务注入的 source 异步获取：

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

说明：source 返回 `{ list, total }`；`search` 回到第 1 页并合并条件查询；`pagination.onChange` 为 antdv onChange 语义，翻页自动重新查询；`reset` 恢复默认条件、清空排序筛选并回到第 1 页。

## 注意事项

- 内置竞态保护：响应回写前比对查询序号，旧查询结果一律丢弃。
- `sort` / `filters` 为 `reactive` 状态，修改后需调用 `run()` 才生效；`pagination.onChange` 会自动重新查询。
- `search` 总是回到第 1 页；`reset` 恢复 `defaultParams`、清空 `sort` 与 `filters` 后重新查询。
- 卸载时使在途查询失效；组件外调用（无组件实例）仅跳过清理，不报错。
- `immediate: true` 时创建即发起首次查询。

## 相关

- [返回 hooks 包概览](/api/hooks)
- [useRequest](/api/hooks/use-request)：单次请求的状态管理
- [useForm](/api/hooks/use-form)：表单数据层与校验
