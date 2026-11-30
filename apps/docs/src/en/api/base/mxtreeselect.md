# MxTreeSelect Tree Select

A tree-select control from `@mengxi-ark/components`: a thin, unified wrapper over the UI adapter's `TreeSelect` capability. It renders an Ant Design Vue tree-select control by default and can switch wholesale to Element Plus via `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` (see [Core Concepts](/en/guide/core-concepts)). Tree nodes share the unified `MxTreeNode` structure (`{ key, title, children? }`), and the selected value is the node `key`.

Import `@mengxi-ark/components/style.css` in your entry file (see [Installation](/en/guide/installation)).

## Use Cases

**When to use**: single or multiple selection over hierarchical data (org charts, regions, category trees) without coupling business code to a specific UI library; you also want the unified `sm | md | lg` size semantics and clearable interaction.

**When not to use**: flat option lists are fine with the `select` field of [SearchForm](/en/api/advanced/searchform); picking master data from a popup table belongs to [Lov](/en/api/advanced/lov).

## Example 1: Basic Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxTreeSelect } from '@mengxi-ark/components'
import type { MxTreeNode } from '@mengxi-ark/components'

const value = ref<string | number | null>(null)

const treeData: MxTreeNode[] = [
	{
		key: 'zhejiang',
		title: '浙江省',
		children: [
			{ key: 'hangzhou', title: '杭州市' },
			{ key: 'ningbo', title: '宁波市' }
		]
	},
	{
		key: 'jiangsu',
		title: '江苏省',
		children: [
			{ key: 'nanjing', title: '南京市' },
			{ key: 'suzhou', title: '苏州市' }
		]
	}
]
</script>

<template>
	<MxTreeSelect v-model="value" :tree-data="treeData" placeholder="请选择地区" />
	<p>选中值：{{ value ?? '无' }}</p>
</template>
```

## Example 2: Multiple Selection & Disabled Nodes

With `multiple` enabled, `v-model` binds an array of keys; a node is disabled via `MxTreeNode.disabled` and cannot be selected. `size` and `allow-clear` are shared interaction options.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxTreeSelect } from '@mengxi-ark/components'
import type { MxTreeNode } from '@mengxi-ark/components'

const values = ref<Array<string | number>>([])

const treeData: MxTreeNode[] = [
	{
		key: 'frontend',
		title: '前端',
		children: [
			{ key: 'vue', title: 'Vue' },
			{ key: 'react', title: 'React' }
		]
	},
	{
		key: 'backend',
		title: '后端',
		children: [
			{ key: 'java', title: 'Java' },
			{ key: 'go', title: 'Go', disabled: true }
		]
	}
]
</script>

<template>
	<MxTreeSelect v-model="values" :tree-data="treeData" multiple size="lg" :allow-clear="true" placeholder="可多选技术栈" />
	<p>已选：{{ values.join('、') || '无' }}</p>
</template>
```

## API

### MxTreeSelectProps

| Prop        | Type                                               | Default    | Description                                                    |
| ----------- | -------------------------------------------------- | ---------- | -------------------------------------------------------------- |
| modelValue  | `string \| number \| (string \| number)[] \| null` | `null`     | Selected value (single: key; `multiple`: key array), `v-model` |
| treeData    | `MxTreeNode[]`                                     | `[]`       | Tree data (`{ key, title, children? }`, value is `key`)        |
| size        | `'sm' \| 'md' \| 'lg'`                             | `'md'`     | Size semantics                                                 |
| placeholder | `string`                                           | `'请选择'` | Placeholder                                                    |
| disabled    | `boolean`                                          | `false`    | Disabled                                                       |
| allowClear  | `boolean`                                          | `true`     | Whether the value can be cleared                               |
| multiple    | `boolean`                                          | `false`    | Multiple selection                                             |

### Events

| Event             | Payload                                                      | Description                       |
| ----------------- | ------------------------------------------------------------ | --------------------------------- |
| update:modelValue | `(value: string \| number \| Array<string \| number> \| null)` | Selected value changed (`v-model`) |

### Slots

| Slot    | Description                                                                                                                                                             |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| default | Custom node content, forwarded to the underlying tree select. Effective only with the Element Plus adapter (`el-tree-select` default slot); Ant Design Vue's TreeSelect has no equivalent slot, so it does not change node rendering there |

## Related Tutorials

- [Core Concepts](/en/guide/core-concepts): the UI adapter mechanism and how to switch with `UI_ADAPTER_KEY`;
- [Component Walkthrough](/en/guide/components-guide): compose components into a list page;
- [SearchForm API](/en/api/advanced/searchform): place the tree-select control in the query area through the `extra` slot.
