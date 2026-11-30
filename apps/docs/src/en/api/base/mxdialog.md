# MxDialog Modal

A unified modal shell from `@mengxi-ark/components`: it only forwards props and re-emits events, while the actual rendering is done through the UI adapter's Modal capability (Ant Design Vue by default; switch to Element Plus via `provide(UI_ADAPTER_KEY, ...)` — see [Core Concepts: UI Adapter](/en/guide/core-concepts)). Visibility is fully controlled from the outside (`v-model:open`).

> **Styles**: import `import '@mengxi-ark/components/style.css'` once at the app entry; see [Installation](/en/guide/installation).

## Use Cases

**When to use**: standard confirmation dialogs (title + content + OK / Cancel footer); when dialog z-index, mask and destroy-on-close behavior must stay consistent across the library; when you need to switch between Ant Design Vue and Element Plus without touching business code.

**When not to use**: large panels sliding in from the side (use MxDrawer); complex layered interactions such as drawer forms or multi-step flows (compose handwritten SFC + MxDialog instead of pushing business state into the modal component).

## Example 1: Basic Usage (Controlled with v-model:open)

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

## Example 2: Custom Footer (footer=false)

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

| Prop           | Type               | Default | Description                                                          |
| -------------- | ------------------ | ------- | -------------------------------------------------------------------- |
| open           | `boolean`          | `false` | Visibility (`v-model:open`)                                          |
| title          | `string`           | `''`    | Title                                                                |
| width          | `number \| string` | `520`   | Width                                                                |
| footer         | `boolean`          | `true`  | Show the footer button area (`false` hides it; the footer slot wins) |
| maskClosable   | `boolean`          | `true`  | Whether clicking the mask closes the dialog                          |
| destroyOnClose | `boolean`          | `true`  | Destroy the content when closed                                      |

### Events

| Event       | Payload           | Description                                         |
| ----------- | ----------------- | --------------------------------------------------- |
| update:open | `(open: boolean)` | Visibility changed (`v-model:open` controlled sync) |
| ok          | `()`              | OK clicked (built-in footer button)                 |
| cancel      | `()`              | Cancel / mask / close button clicked                |

### Slots

| Slot    | Description                                                 |
| ------- | ----------------------------------------------------------- |
| default | Dialog content                                              |
| footer  | Custom footer area (takes precedence over `footer` buttons) |

## Adapter Notes

MxDialog is a thin wrapper over the UI adapter: without injection it uses the default Ant Design Vue adapter, and you can switch the whole app to Element Plus with `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` while keeping the props / events / slots contract unchanged. See [Core Concepts](/en/guide/core-concepts) for the adapter mechanism.

## Related Links

- [EnhanceTable API](/en/api/advanced/enhancetable): a common pairing for lists inside dialogs;
- [Component Walkthrough](/en/guide/components-guide): common composition patterns;
- [Core Concepts: UI Adapter](/en/guide/core-concepts): the default adapter and how to switch it.
