# StatusTag Status Tag

A status tag from `@mengxi-ark/components`: a purely presentational "dot + label" piece. `value` carries the status value and `mapping` supplies the business status dictionary (value → label + tone), so a single component renders many statuses; unmapped values fall back to the raw value with the default tone. It depends on no UI library. Styles ship with the package (a standalone css artifact that is not auto-injected), so import `@mengxi-ark/components/style.css` at your app entry — see [Installation](/en/guide/installation) for the full setup.

```bash
pnpm add @mengxi-ark/components
```

## Use Cases

**When to use**: showing document / task statuses in lists and detail pages; status labels and tones maintained centrally as a dictionary (`value` + `mapping`); one field with many possible values that should render through a unified "dot + label" pattern.

**When not to use**: clickable toggling or filtering (use Select / Tabs); full-page results (use ResultPage); tags with custom icons or complex content (hand-write the SFC).

## Example 1: Basic Usage

```vue
<script setup lang="ts">
import { StatusTag } from '@mengxi-ark/components'
</script>

<template>
	<StatusTag value="已完成" />
</template>
```

Without `mapping`, the raw value is displayed with the default (gray) dot.

## Example 2: Status Dictionary Mapping (One Component, Many Statuses)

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

A `value` that misses the mapping is rendered as-is with the default tone; tones map only to the theme's functional color tokens, so the business layer never deals with raw color values.

## API

### StatusTagProps

| Prop    | Type                       | Default | Description                                                                                |
| ------- | -------------------------- | ------- | ------------------------------------------------------------------------------------------ |
| value   | `string \| number \| null` | `null`  | Status value; resolved through `mapping` when present, otherwise shown raw (default tone)  |
| mapping | `StatusTagMapping`         | `{}`    | Status dictionary (`value → { label, tone }`)                                              |

### Related Types

| Type             | Definition                                                       | Description                           |
| ---------------- | ---------------------------------------------------------------- | ------------------------------------- |
| StatusTagItem    | `{ label: string; tone: StatusTagTone }`                          | A single status mapping entry         |
| StatusTagMapping | `Record<string \| number, StatusTagItem>`                         | Status value → mapping entry          |
| StatusTagTone    | `'success' \| 'processing' \| 'warning' \| 'error' \| 'default'`  | Tone, mapped to theme functional tokens |

The component provides no slots and emits no events (purely presentational).

## Related Tutorials

- [EnhanceTable API](/en/api/advanced/enhancetable): render a status column with StatusTag inside the `bodyCell` slot;
- [Installation](/en/guide/installation): importing component styles and preparing theme tokens.
