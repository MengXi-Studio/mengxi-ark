# EmptyState 统一空状态

`@mengxi-ark/components` 统一空状态组件：纯展示件，默认渲染「暂无数据」描述文案，可选自定义顶部图示与底部操作区，不依赖任何 UI 库。样式随包产出（独立 css 产物，不自动注入），需在应用入口引入 `@mengxi-ark/components/style.css`，完整步骤见 [安装](/guide/installation)。

```bash
pnpm add @mengxi-ark/components
```

## 适用场景

**何时用**：列表 / 表格的空数据占位（[EnhanceTable](/api/advanced/enhancetable) 空数据时默认渲染本组件）；需要「描述文案 + 操作按钮」的统一空态组合；想替换默认文案或补充自定义插画。

**何时不用**：流程终态的全页结果（提交成功 / 失败，交给 ResultPage）；加载中占位（用骨架屏或 loading 态）；这些不属于「无数据」语义。

## 示例一：基础用法

```vue
<script setup lang="ts">
import { EmptyState } from '@mengxi-ark/components'
</script>

<template>
	<EmptyState />
</template>
```

默认渲染「暂无数据」；只需改文案时传入 `description`。

## 示例二：自定义图示 + 操作按钮

```vue
<script setup lang="ts">
import { EmptyState } from '@mengxi-ark/components'
</script>

<template>
	<EmptyState description="还没有创建任何项目">
		<svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
			<circle cx="36" cy="36" r="32" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 6" />
			<path d="M24 36h24M36 24v24" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
		</svg>
		<template #action>
			<button type="button">新建项目</button>
		</template>
	</EmptyState>
</template>
```

默认插槽渲染在描述文案上方（默认无图示，纯文案），`action` 插槽渲染在底部操作区；两个插槽都不传时只显示描述文案。

## API

### EmptyStateProps

| 属性        | 类型     | 默认值       | 说明             |
| ----------- | -------- | ------------ | ---------------- |
| description | `string` | `'暂无数据'` | 空状态描述文案   |

### Slots

| 插槽    | 说明                                                     |
| ------- | -------------------------------------------------------- |
| default | 顶部自定义区域（图示 / 插画）；未提供时只渲染描述文案    |
| action  | 底部操作区（如「新建」按钮）；未提供时整块不渲染         |

组件为纯展示件，不派发任何事件。

## 相关教程

- [EnhanceTable API](/api/advanced/enhancetable)：表格空数据时默认渲染 EmptyState，可用 `empty` 插槽整体替换；
- [安装](/guide/installation)：组件样式引入与主题 token 准备。
