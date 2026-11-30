# MxDrawer Drawer

A unified drawer shell from `@mengxi-ark/components`: it only forwards props and re-emits events, while the actual rendering is done through the UI adapter's Drawer capability (Ant Design Vue by default; switch to Element Plus via `provide(UI_ADAPTER_KEY, ...)` — see [Core Concepts: UI Adapter](/en/guide/core-concepts)). Visibility is fully controlled from the outside (`v-model:open`), and the close signal is carried solely by `update:open`.

> **Styles**: import `import '@mengxi-ark/components/style.css'` once at the app entry; see [Installation](/en/guide/installation).

## Use Cases

**When to use**: side panels for details or editing that slide in from the edge (keeping the main list context visible); drawers that need unified width, title and destroy-on-close semantics; when you need to switch between Ant Design Vue and Element Plus without touching business code.

**When not to use**: confirmation dialogs that need strong focus (use MxDialog); complex workspace flows spanning routes inside a drawer (leave those to business pages or the runtime tab workspace).

## Example 1: Basic Usage (Controlled with v-model:open)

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

## Example 2: Custom Width + Close Event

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

| Prop           | Type               | Default | Description                 |
| -------------- | ------------------ | ------- | --------------------------- |
| open           | `boolean`          | `false` | Visibility (`v-model:open`) |
| title          | `string`           | `''`    | Title                       |
| width          | `number \| string` | `520`   | Width                       |
| destroyOnClose | `boolean`          | `true`  | Destroy the content when closed |

### Events

| Event       | Payload           | Description                                         |
| ----------- | ----------------- | --------------------------------------------------- |
| update:open | `(open: boolean)` | Visibility changed (`v-model:open` controlled sync) |

> The drawer exposes no separate `cancel` / `close` event; read the close signal from `update:open(false)`.

### Slots

| Slot    | Description    |
| ------- | -------------- |
| default | Drawer content |

## Adapter Notes

MxDrawer is a thin wrapper over the UI adapter: without injection it uses the default Ant Design Vue adapter, and you can switch the whole app to Element Plus with `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` while keeping the props / events / slots contract unchanged. See [Core Concepts](/en/guide/core-concepts) for the adapter mechanism.

## Related Links

- [SearchForm API](/en/api/advanced/searchform): a common pairing for query forms inside drawers;
- [Component Walkthrough](/en/guide/components-guide): common composition patterns;
- [Core Concepts: UI Adapter](/en/guide/core-concepts): the default adapter and how to switch it.
