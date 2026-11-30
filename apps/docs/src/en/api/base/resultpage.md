# ResultPage Result Page

A result page from `@mengxi-ark/components`: renders a symbol circle in the tone matching `status` (success / error / warning / info), together with a title, sub-title and action-area slot; the illustration can be swapped entirely via the default slot. A purely presentational piece that depends on no UI library. Styles ship with the package (a standalone css artifact that is not auto-injected), so import `@mengxi-ark/components/style.css` at your app entry — see [Installation](/en/guide/installation) for the full setup.

```bash
pnpm add @mengxi-ark/components
```

## Use Cases

**When to use**: terminal pages for submit / payment / approval flows; a unified layout of "status illustration + title + sub-title + back / retry buttons"; standalone result pages reached by routing.

**When not to use**: lightweight feedback inside overlays (message / notification fit better); empty-list placeholders (use EmptyState); pages needing forms or detail content (hand-write the SFC).

## Example 1: Basic Usage

```vue
<script setup lang="ts">
import { ResultPage } from '@mengxi-ark/components'
</script>

<template>
	<ResultPage title="提交成功" sub-title="审批单已提交，可在「我的审批」中查看进度" />
</template>
```

`status` defaults to `success`; the sub-title row is not rendered when `sub-title` is omitted.

## Example 2: Status Branches + Back Action

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { ResultPage } from '@mengxi-ark/components'

type DemoStatus = 'success' | 'error'

const status = ref<DemoStatus>('error')

const content = computed(() =>
	status.value === 'success'
		? { title: '支付成功', subTitle: '款项将在一到三个工作日内到账' }
		: { title: '支付失败', subTitle: '订单已保留 30 分钟，可稍后重试' }
)
</script>

<template>
	<ResultPage :status="status" :title="content.title" :sub-title="content.subTitle">
		<template #extra>
			<button type="button" @click="status = status === 'error' ? 'success' : 'error'">切换状态</button>
			<button type="button">返回列表</button>
		</template>
	</ResultPage>
</template>
```

The `extra` slot hosts the back / retry buttons; the default slot can replace the symbol circle entirely (e.g. with a business icon).

## API

### ResultPageProps

| Prop     | Type               | Default     | Description                                                 |
| -------- | ------------------ | ----------- | ----------------------------------------------------------- |
| status   | `ResultPageStatus` | `'success'` | Result status; decides the illustration symbol and tone     |
| title    | `string`           | `''`        | Main title                                                  |
| subTitle | `string`           | `''`        | Sub-title (extra note); not rendered when empty             |

### Related Types

| Type             | Definition                                    | Description                                   |
| ---------------- | --------------------------------------------- | --------------------------------------------- |
| ResultPageStatus | `'success' \| 'error' \| 'warning' \| 'info'` | Result status; symbol ✓ / ✕ / ! / i           |

### Slots

| Slot    | Description                                                                |
| ------- | -------------------------------------------------------------------------- |
| default | Custom top illustration (replaces the default symbol circle)               |
| extra   | Action area (back / continue buttons); not rendered when omitted           |

The component is purely presentational and emits no events.

## Related Tutorials

- [EnhanceTable API](/en/api/advanced/enhancetable): navigate to a result page after a list action, then return to the list;
- [Installation](/en/guide/installation): importing component styles and preparing theme tokens.
