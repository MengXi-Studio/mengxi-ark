# Get Started (Lightweight Mode)

The lightweight mode depends on no base at all: install packages → import styles → write business code, and any Vue 3 project is up and running. Installing packages, choosing a UI library and wiring entry styles are all covered in [Installation](/en/guide/installation); this page starts from your first line of business code. All examples stay consistent with the `apps/demo-light` project — copy and they run.

> Prerequisite: finish the [Installation](/en/guide/installation) steps for the foundation trio (pure utilities) or the component packages (including ant-design-vue), and import `@mengxi-ark/theme`, each package's `style.css` and the antd reset in `src/main.ts`.

## Step 1: utils & hooks (Inside Components)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { formatMoney } from '@mengxi-ark/utils'
import { useRequest } from '@mengxi-ark/hooks'

const price = ref('1234567.891')

function fetchUser(): Promise<{ name: string }> {
	return new Promise(resolve => {
		setTimeout(() => resolve({ name: '曦舟' }), 500)
	})
}

// 默认创建即发起请求；内置竞态保护，retry 重试
const { data, loading, error, retry } = useRequest(fetchUser)
</script>

<template>
	<p>金额：{{ formatMoney(price) }}</p>
	<p v-if="loading">加载中…</p>
	<p v-else-if="error">加载失败，可调用 retry() 重试</p>
	<p v-else-if="data">用户：{{ data.name }}</p>
</template>
```

The signature conventions of the full hooks family (useTable / useForm / useAuth / useSession / useI18n) are documented in [Hooks API](/en/api/hooks).

## Step 2: Use Components (Optional)

props-driven first, slots as the fallback. SearchForm + EnhanceTable render a complete search area and table with only the minimal props passed:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { SearchForm, EnhanceTable } from '@mengxi-ark/components'
import type { SearchField, MxColumn } from '@mengxi-ark/components'

const fields: SearchField[] = [
	{ name: 'keyword', label: '关键字', type: 'input', placeholder: '按姓名搜索' },
	{
		name: 'status',
		label: '状态',
		type: 'select',
		options: [
			{ label: '启用', value: '1' },
			{ label: '停用', value: '0' }
		]
	}
]

const columns: MxColumn[] = [
	{ dataIndex: 'id', title: '编号' },
	{ dataIndex: 'name', title: '姓名' },
	{ dataIndex: 'status', title: '状态' }
]

const dataSource = ref([
	{ id: 1, name: '曦舟', status: '启用' },
	{ id: 2, name: '梦曦', status: '停用' }
])

function handleSearch(values: Record<string, unknown>): void {
	console.log(values) // 未填项为 undefined，业务自行过滤
}
</script>

<template>
	<SearchForm :fields="fields" @search="handleSearch" />
	<EnhanceTable :columns="columns" :data-source="dataSource" />
</template>
```

Business components (Lov / DocumentTable) in standalone mode issue requests themselves once you pass props such as `lovApi` / `lovOptions` / `permissions` — no base needed at all. For the complete progressive walkthrough (slot customization → Lov standalone mode → DocumentTable row editing → base-linked mode), see [Component Walkthrough](/en/guide/components-guide); for each component's full props / events / slots, see the [API docs](/en/api/advanced/searchform).

## Dark Mode

Attach `data-theme="dark"` to the host root node to switch the whole app to dark mode — no style reload needed:

```ts
document.documentElement.dataset.theme = 'dark' // 传 '' 恢复亮色
```

You can also attach the `.mx-theme-dark` class; both approaches are equivalent.

## Overriding the Theme

Redefine the same-named `--mx-*` variables in your own stylesheet (CSS Variable overrides take effect at runtime) — no need to fork theme:

```css
:root {
	--mx-color-primary: #0958d9;
	--mx-radius-base: 4px;
}
```

## Next Steps

- [Core Concepts](/en/guide/core-concepts): build the mental model of the layered architecture, the dual-mode contract, the theme system and the hooks conventions;
- [Component Walkthrough](/en/guide/components-guide): five progressive steps, from the simplest props usage all the way to base-linked mode;
- Foundation package API reference: [@mengxi-ark/utils](/en/api/utils) · [@mengxi-ark/theme](/en/api/theme) · [@mengxi-ark/hooks](/en/api/hooks);
- When you need the Tab workbench / menus / module registration, move on to [Mid-Platform (Runtime Base)](/en/platform/).
