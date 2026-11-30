# EmptyState Empty State

A unified empty-state component from `@mengxi-ark/components`: a pure presentational piece that renders the default `'暂无数据'` description, with optional custom top illustration and bottom action area — it depends on no UI library. Styles ship with the package (a standalone css artifact that is not auto-injected), so import `@mengxi-ark/components/style.css` at your app entry — see [Installation](/en/guide/installation) for the full setup.

```bash
pnpm add @mengxi-ark/components
```

## Use Cases

**When to use**: empty placeholders for lists / tables ([EnhanceTable](/en/api/advanced/enhancetable) renders this component by default for empty data); a unified "description + action button" empty pattern; replacing the default text or adding a custom illustration.

**When not to use**: full-page terminal results (submit success / failure — use ResultPage); loading placeholders (skeletons or loading states); neither is the "no data" semantic.

## Example 1: Basic Usage

```vue
<script setup lang="ts">
import { EmptyState } from '@mengxi-ark/components'
</script>

<template>
	<EmptyState />
</template>
```

Renders `'暂无数据'` by default; pass `description` when only the text needs to change.

## Example 2: Custom Illustration + Action Button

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

The default slot renders above the description (no illustration by default — just text), and the `action` slot renders in the bottom action area; with neither slot, only the description shows.

## API

### EmptyStateProps

| Prop        | Type     | Default      | Description              |
| ----------- | -------- | ------------ | ------------------------ |
| description | `string` | `'暂无数据'` | Empty-state description  |

### Slots

| Slot    | Description                                                          |
| ------- | -------------------------------------------------------------------- |
| default | Custom top area (illustration); only the description renders if omitted |
| action  | Bottom action area (e.g. a "create" button); hidden if omitted        |

The component is purely presentational and emits no events.

## Related Tutorials

- [EnhanceTable API](/en/api/advanced/enhancetable): renders EmptyState by default for empty data, replaceable as a whole via the `empty` slot;
- [Installation](/en/guide/installation): importing component styles and preparing theme tokens.
