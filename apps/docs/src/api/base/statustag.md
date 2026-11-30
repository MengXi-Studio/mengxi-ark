# StatusTag 状态标签

`@mengxi-ark/components` 状态标签：由「圆点 + 文案」组成的纯展示件，`value` 传入状态值，`mapping` 提供业务状态字典（值 → 文案 + 色调），同一组件即可渲染多种状态；未命中映射时降级展示原始值（default 色调）。不依赖任何 UI 库。样式随包产出（独立 css 产物，不自动注入），需在应用入口引入 `@mengxi-ark/components/style.css`，完整步骤见 [安装](/guide/installation)。

```bash
pnpm add @mengxi-ark/components
```

## 适用场景

**何时用**：列表 / 详情页展示单据状态、任务状态等业务状态；状态文案与色调需要集中维护为字典（`value` + `mapping`）；同一字段有多种取值，希望统一用「圆点 + 文案」渲染。

**何时不用**：需要点击切换或筛选的交互（交给 Select / Tabs）；全页结果展示（交给 ResultPage）；需要自定义图标或复杂内容的标签（手写 SFC）。

## 示例一：基础用法

```vue
<script setup lang="ts">
import { StatusTag } from '@mengxi-ark/components'
</script>

<template>
	<StatusTag value="已完成" />
</template>
```

未传 `mapping` 时直接展示原始值，圆点使用 default（灰）色调。

## 示例二：状态字典映射（同一组件渲染多种状态）

```vue
<script setup lang="ts">
import { StatusTag } from '@mengxi-ark/components'
import type { StatusTagMapping } from '@mengxi-ark/components'

const statusMapping: StatusTagMapping = {
	draft: { label: '草稿', tone: 'default' },
	pending: { label: '审批中', tone: 'processing' },
	approved: { label: '已通过', tone: 'success' },
	rejected: { label: '已驳回', tone: 'error' },
	expired: { label: '已过期', tone: 'warning' }
}

const orders = [
	{ id: 'A001', status: 'draft' },
	{ id: 'A002', status: 'pending' },
	{ id: 'A003', status: 'approved' },
	{ id: 'A004', status: 'rejected' },
	{ id: 'A005', status: 'expired' }
]
</script>

<template>
	<ul>
		<li v-for="order in orders" :key="order.id">
			{{ order.id }}：<StatusTag :value="order.status" :mapping="statusMapping" />
		</li>
	</ul>
</template>
```

映射未命中的 `value` 会原样展示，圆点为 default 色调；色调只映射 theme 的功能色 token，业务侧无需关心具体色值。

## API

### StatusTagProps

| 属性    | 类型                        | 默认值 | 说明                                                                       |
| ------- | --------------------------- | ------ | -------------------------------------------------------------------------- |
| value   | `string \| number \| null`  | `null` | 状态值；命中 mapping 时取映射文案与色调，未命中降级展示原始值（default 色调） |
| mapping | `StatusTagMapping`          | `{}`   | 状态映射表（`value → { label, tone }`）                                     |

### 相关类型

| 类型             | 定义                                                              | 说明                              |
| ---------------- | ----------------------------------------------------------------- | --------------------------------- |
| StatusTagItem    | `{ label: string; tone: StatusTagTone }`                          | 单个状态映射项                    |
| StatusTagMapping | `Record<string \| number, StatusTagItem>`                         | 状态值 → 映射项                   |
| StatusTagTone    | `'success' \| 'processing' \| 'warning' \| 'error' \| 'default'`  | 色调，映射 theme 功能色 token     |

组件不提供插槽，也不派发任何事件（纯展示件）。

## 相关教程

- [EnhanceTable API](/api/advanced/enhancetable)：在 `bodyCell` 插槽里用 StatusTag 渲染状态列；
- [安装](/guide/installation)：组件样式引入与主题 token 准备。
