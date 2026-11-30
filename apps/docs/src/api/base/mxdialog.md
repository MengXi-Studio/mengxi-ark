# MxDialog 模态框

`@mengxi-ark/components` 的模态框统一外壳：本身只做 props 透传与事件回抛，具体渲染经 UI 适配器 Modal 能力完成（默认 Ant Design Vue，可通过 `provide(UI_ADAPTER_KEY, ...)` 切换 Element Plus，详见[核心概念：UI 适配器](/guide/core-concepts)）。开合状态完全受控于外部（`v-model:open`）。

> **样式引入**：使用前需在应用入口引入一次 `import '@mengxi-ark/components/style.css'`，详见[安装](/guide/installation)。

## 适用场景

**何时用**：需要标准确认弹窗（标题 + 内容 + 确定 / 取消底部按钮）；希望弹窗层级、遮罩、销毁行为全库统一；需要在 Ant Design Vue 与 Element Plus 之间切换而不改业务代码。

**何时不用**：从侧边滑出的大面板（用 MxDrawer）；需要抽屉式表单或多步交互的复杂弹层（手写 SFC + MxDialog 组合，不要把业务状态塞进弹窗组件）。

## 示例一：基础用法（v-model:open 受控开合）

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxDialog } from '@mengxi-ark/components'

const open = ref(false)
</script>

<template>
	<button type="button" @click="open = true">打开弹窗</button>
	<MxDialog v-model:open="open" title="基础弹窗" @ok="open = false" @cancel="open = false">
		<p>受控开合：open 由父组件持有，弹窗内部只负责回抛 update:open。</p>
	</MxDialog>
</template>
```

## 示例二：自定义底部按钮（footer=false）

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxDialog } from '@mengxi-ark/components'

const open = ref(false)

function handleSave(): void {
	// 业务提交逻辑，成功后关闭
	open.value = false
}
</script>

<template>
	<button type="button" @click="open = true">打开自定义底部弹窗</button>
	<MxDialog v-model:open="open" title="自定义底部" :width="640" :footer="false">
		<p>footer=false 隐藏默认按钮区，底部按钮由业务在默认插槽内自行组合。</p>
		<div>
			<button type="button" @click="open = false">取消</button>
			<button type="button" @click="handleSave">保存</button>
		</div>
	</MxDialog>
</template>
```

## API

### MxDialogProps

| 属性           | 类型               | 默认值  | 说明                                                |
| -------------- | ------------------ | ------- | --------------------------------------------------- |
| open           | `boolean`          | `false` | 是否可见（`v-model:open`）                          |
| title          | `string`           | `''`    | 标题                                                |
| width          | `number \| string` | `520`   | 宽度                                                |
| footer         | `boolean`          | `true`  | 是否显示底部按钮区（`false` 隐藏；footer 插槽优先） |
| maskClosable   | `boolean`          | `true`  | 点击遮罩是否关闭                                    |
| destroyOnClose | `boolean`          | `true`  | 关闭时销毁内容                                      |

### Events

| 事件        | 载荷              | 说明                                |
| ----------- | ----------------- | ----------------------------------- |
| update:open | `(open: boolean)` | 开合变化（`v-model:open` 受控回抛） |
| ok          | `()`              | 点击确定（内置底部按钮）            |
| cancel      | `()`              | 点击取消 / 遮罩 / 关闭按钮          |

### Slots

| 插槽    | 说明                                         |
| ------- | -------------------------------------------- |
| default | 弹窗内容                                     |
| footer  | 自定义底部区域（优先于 `footer` 的内置按钮） |

## 适配说明

MxDialog 是 UI 适配器的薄封装：未注入时使用默认适配器 Ant Design Vue，业务可 `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` 整体切换到 Element Plus，props / events / slots 契约保持不变。适配器机制见[核心概念](/guide/core-concepts)。

## 相关链接

- [EnhanceTable 增强表格](/api/advanced/enhancetable)：弹窗内嵌列表的常见组合；
- [组件实战](/guide/components-guide)：常用组件组合范式；
- [核心概念：UI 适配器](/guide/core-concepts)：讲清默认适配器与切换方式。
