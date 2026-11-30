# Global Context & Dual-Mode Fallback

> **Prerequisites**: this page is the base-side expansion of the "dual-mode business component contract" from [Core Concepts](/en/guide/core-concepts); finish [createArkRuntime & the Workbench](/en/platform/) and
> [registerModule Module Development](/en/platform/module) first.

runtime delivers the global context via `provide(MX_RUNTIME_CONTEXT_KEY, reactive(context))`; biz-components probe the same key via `inject` (`MX_RUNTIME_CONTEXT_KEY`, with **zero import coupling** to runtime — only
contract types are shared). This contract supports both runtime forms at once:

## Context Fields & Props Fallback Mapping

| Context Field             | Component Props Fallback      | Description                                                              |
| ------------------------- | ----------------------------- | ------------------------------------------------------------------------ |
| `user` / `tenant` / `org` | —                             | Readable directly by the business via `useRuntimeContext()`              |
| `permissions`             | `permissions` (DocumentTable) | Permission source; a context hit wins, missing fields fall back to props |
| `lovListApi`              | `lovApi` (Lov)                | Value-set list API                                                       |
| `lovCache`                | `lovCache` (Lov)              | Static value-set cache (keyed by value-set code)                         |

## Three-Level Data Source Resolution

Using Lov as an example (the DocumentTable permission source follows the same rules):

1. **Base-linked**: `lovCode` hits `context.lovCache` → reuse the static value set directly;
2. **Base API linked**: cache miss → reuse `context.lovListApi` (debounced search + pagination);
3. **Standalone fallback**: context field missing → fall back to the same-named props (`lovApi` / `lovOptions` / `lovCache`); everything missing → empty data source with an empty state, **no fatal exceptions**.

## Providing and Reading Context

Only pass the fields your business actually uses; missing fields are not errors:

```ts
// main.ts
const runtime = createArkRuntime({
	router,
	context: {
		appName: 'Order Platform',
		user: { id: 1, name: 'Zhang San' },
		tenant: { id: 't-001', name: 'East China' },
		permissions: ['order:view'],
		lovCache: { ORDER_STATUS: [{ label: 'Pending', value: '0' }] },
		lovListApi: params => request.get('/api/lov/list', { params })
	}
})
```

Read it in business code via `useRuntimeContext()` (safe even without runtime installed):

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRuntimeContext } from '@mengxi-ark/biz-components'

const ctx = useRuntimeContext() // null in standalone mode (runtime absent / subtree override)
const tenantName = computed(() => ctx?.tenant?.name ?? 'Not signed in')
</script>
```

`useRuntimeContext()` returns **`null`** when probing fails (not `undefined`), so the business can detect the current form without try/catch.

## Local Override and Fallback Switching

To verify "context loss" or force a subtree into standalone mode, re-provide an empty object at the subtree root:

```vue
<!-- src/components/ContextSandbox.vue: wraps the isolated subtree -->
<script setup lang="ts">
import { provide } from 'vue'
import { MX_RUNTIME_CONTEXT_KEY } from '@mengxi-ark/biz-components'

provide(MX_RUNTIME_CONTEXT_KEY, {})
</script>

<template>
	<slot />
</template>
```

```vue
<!-- Toggle in a page: every component inside the subtree falls back to standalone mode -->
<template>
	<a-switch v-model:checked="isolated" checked-children="Simulate context loss" />
	<ContextSandbox v-if="isolated">
		<Lov lov-code="ORDER_STATUS" />
	</ContextSandbox>
	<Lov v-else lov-code="ORDER_STATUS" />
</template>
```

Notes:

- Toggle the subtree with `v-if`; **do not** mutate the same provided value to `{}` at runtime and expect components to re-resolve fields — provide is not reactive, so remounting is the reliable path.
- With an empty override, Lov first falls back to props; only when props are absent does it render the standalone empty state, never throwing.
- To update context at runtime (e.g. fill in user info after sign-in), mutate fields on `runtime.context` directly (the object is already `reactive`). Merge permission codes through module `permissions`; do not replace the whole `permissions` array, or permissions declared by other modules are lost.

## Verifying Fallback Switching

The "fallback switching demo" page in `apps/demo-platform` regresses this contract under a real base: a switch controls a subtree's `provide(MX_RUNTIME_CONTEXT_KEY, {})` (simulating context loss). Observe that:

- A Lov without props fallback inside the subtree → no data source (standalone-mode empty state);
- A Lov with the `lovApi` prop inside the subtree → automatically switches to standalone mode and fetches on its own;
- Lovs outside the subtree → unaffected, still base-linked.

## Contract Stability

- The probe key `MX_RUNTIME_CONTEXT_KEY` and its field set (`MxRuntimeContext`) are defined by biz-components and extended by runtime (`RuntimeContext` adds base fields such as `appName`);
- Adding or removing context fields is treated as a **Major** breaking change and must ship with a migration guide;
- Without runtime installed, all components work in standalone mode — runtime is a purely additive dependency.

**Next**: once base linking works, bring in [DSL Config Rendering](/en/dsl/) as needed to speed up standard CRUD pages (dual-mode probing supported as well); or read the [Migration Guide](/en/guide/migration) to plan the
rollout for existing projects.
