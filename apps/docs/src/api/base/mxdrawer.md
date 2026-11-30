# MxDrawer 抽屉

`@mengxi-ark/components` 的抽屉统一外壳：本身只做 props 透传与事件回抛，具体渲染经 UI 适配器 Drawer 能力完成（默认 Ant Design Vue，可通过 `provide(UI_ADAPTER_KEY, ...)` 切换 Element Plus，详见[核心概念：UI 适配器](/guide/core-concepts)）。开合状态完全受控于外部（`v-model:open`），关闭信号统一由 `update:open` 承载。

> **样式引入**：使用前需在应用入口引入一次 `import '@mengxi-ark/components/style.css'`，详见[安装](/guide/installation)。

## 适用场景

**何时用**：侧边滑出的详情面板 / 编辑面板（不遮挡主列表上下文）；需要统一宽度、标题、关闭销毁语义的抽屉；需要在 Ant Design Vue 与 Element Plus 之间切换而不改业务代码。

**何时不用**：需要强聚焦的确认弹窗（用 MxDialog）；抽屉内包含跨路由的复杂工作台流程（应交给业务页面或 runtime 的 Tab 工作台）。

## 示例一：基础用法（v-model:open 受控开合）

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxDrawer } from '@mengxi-ark/components'

const open = ref(false)
</script>

<template>
	<button type="button" @click="open = true">打开抽屉</button>
	<MxDrawer v-model:open="open" title="基础抽屉">
		<p>受控开合：open 由父组件持有，抽屉内部只负责回抛 update:open。</p>
	</MxDrawer>
</template>
```

## 示例二：自定义宽度 + 关闭事件

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxDrawer } from '@mengxi-ark/components'

const open = ref(false)
const closeCount = ref(0)

// 抽屉仅抛出 update:open，关闭信号统一由它承载
function handleOpenChange(value: boolean): void {
	open.value = value
	if (!value) closeCount.value += 1
}
</script>

<template>
	<button type="button" @click="open = true">打开宽抽屉</button>
	<MxDrawer :open="open" title="自定义宽度" :width="720" @update:open="handleOpenChange">
		<p>width 取 720，关闭时触发 update:open(false)。</p>
	</MxDrawer>
	<p>已关闭 {{ closeCount }} 次</p>
</template>
```

## API

### MxDrawerProps

| 属性           | 类型               | 默认值  | 说明                       |
| -------------- | ------------------ | ------- | -------------------------- |
| open           | `boolean`          | `false` | 是否可见（`v-model:open`） |
| title          | `string`           | `''`    | 标题                       |
| width          | `number \| string` | `520`   | 宽度                       |
| destroyOnClose | `boolean`          | `true`  | 关闭时销毁内容             |

### Events

| 事件        | 载荷              | 说明                                |
| ----------- | ----------------- | ----------------------------------- |
| update:open | `(open: boolean)` | 开合变化（`v-model:open` 受控回抛） |

> 抽屉不提供独立的 `cancel` / `close` 事件，关闭信号统一从 `update:open(false)` 读取。

### Slots

| 插槽    | 说明     |
| ------- | -------- |
| default | 抽屉内容 |

## 适配说明

MxDrawer 是 UI 适配器的薄封装：未注入时使用默认适配器 Ant Design Vue，业务可 `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` 整体切换到 Element Plus，props / events / slots 契约保持不变。适配器机制见[核心概念](/guide/core-concepts)。

## 相关链接

- [SearchForm 高级查询区](/api/advanced/searchform)：抽屉内嵌查询表单的常见组合；
- [组件实战](/guide/components-guide)：常用组件组合范式；
- [核心概念：UI 适配器](/guide/core-concepts)：讲清默认适配器与切换方式。
