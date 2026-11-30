# MxTreeSelect 树选择

`@mengxi-ark/components` 树选择控件：UI 适配器 `TreeSelect` 能力的统一薄封装，默认渲染 Ant Design Vue 树选择控件，可通过 `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` 整体切换到 Element Plus（详见 [核心概念](/guide/core-concepts)）。树节点统一结构 `MxTreeNode`（`{ key, title, children? }`），选中值即节点 `key`。

入口需引入 `@mengxi-ark/components/style.css`（见 [安装](/guide/installation)）。

## 适用场景

**何时用**：层级数据单选 / 多选（组织架构、地区、分类树等），且希望业务代码不耦合具体 UI 库；需要统一的尺寸语义 `sm | md | lg` 与可清除交互。

**何时不用**：扁平选项用 [SearchForm](/api/advanced/searchform) 的 `select` 字段即可；需要弹窗表格选择主数据时交给 [Lov](/api/advanced/lov)。

## 示例一：基础用法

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

## 示例二：多选与节点禁用

`multiple` 开启多选后 `v-model` 绑定 key 数组；节点 `disabled` 由 `MxTreeNode.disabled` 声明，不可选中。`size` 与 `allow-clear` 为通用交互配置。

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

| 属性        | 类型                                                          | 默认值    | 说明                                                    |
| ----------- | ------------------------------------------------------------- | --------- | ------------------------------------------------------- |
| modelValue  | `string \| number \| (string \| number)[] \| null`            | `null`    | 选中值（单选为 key，`multiple` 为 key 数组），`v-model` |
| treeData    | `MxTreeNode[]`                                                | `[]`      | 树数据（`{ key, title, children? }`，value 即 key）     |
| size        | `'sm' \| 'md' \| 'lg'`                                        | `'md'`    | 尺寸语义                                                |
| placeholder | `string`                                                      | `'请选择'`| 占位提示                                                |
| disabled    | `boolean`                                                     | `false`   | 是否禁用                                                |
| allowClear  | `boolean`                                                     | `true`    | 是否可清除                                              |
| multiple    | `boolean`                                                     | `false`   | 是否多选                                                |

### Events

| 事件              | 载荷                                                                   | 说明                    |
| ----------------- | ---------------------------------------------------------------------- | ----------------------- |
| update:modelValue | `(value: string \| number \| Array<string \| number> \| null)`          | 选中值变更（`v-model`） |

### Slots

| 插槽    | 说明                                                                                                                                   |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| default | 自定义节点内容：透传到底层树选择。仅 Element Plus 适配器生效（`el-tree-select` 的 default 插槽）；Ant Design Vue 的 TreeSelect 无同名语义，该适配器下传入不会改变节点渲染 |

## 相关教程

- [核心概念](/guide/core-concepts)：UI 适配器机制与 `UI_ADAPTER_KEY` 切换方式；
- [组件实战](/guide/components-guide)：组合组件完成列表页；
- [SearchForm API](/api/advanced/searchform)：经 `extra` 插槽把树选择控件放进查询区。
