# useAuth

> Package: [@mengxi-ark/hooks](/en/api/hooks) (installation and a quick index of all hooks are in the package overview).

## When to Use

Use it for button-level / page-block-level permission checks, or to control element visibility with the `v-permission` directive. The permission source can be injected by the business, a Pinia store or the runtime; a
safe default is used when none is available.

## Signature

```ts
useAuth(adapter?: AuthAdapter, options?: UseAuthOptions): UseAuthResult
```

### options

| Option       | Type      | Default | Description                                                                                     |
| ------------ | --------- | ------- | ----------------------------------------------------------------------------------------------- |
| `silentWarn` | `boolean` | `false` | Whether to stay silent on fallback (no permission source found); warns once per call by default |

### Returns

| Field                        | Type                                                       | Description                                                                                    |
| ---------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `hasPermission(code, mode?)` | `(code: PermissionCode, mode?: PermissionMode) => boolean` | Permission check; `mode` defaults to `some`; always `false` when no permission source is found |

`PermissionCode` is `string | string[]`; `PermissionMode` is `'some' | 'every'`.

### Companion exports

| Export                     | Description                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `setAuthAdapter(adapter?)` | Registers / clears the module-level permission source (overwriting); `v-permission` can only read this source; pass `undefined` to clear |
| `MX_AUTH_ADAPTER_KEY`      | Injection key; provide the source with `app.provide(MX_AUTH_ADAPTER_KEY, adapter)`                                                       |
| `vPermission`              | The `v-permission` directive                                                                                                             |

## Example

Permission-check fallback chain: explicit adapter → inject probing → a module-level source registered via `setAuthAdapter` → safe default (`hasPermission` always false) with a single warning (disable it with
`silentWarn: true`). The `v-permission` directive cannot inject, so it can only read the permission source registered via `setAuthAdapter`; registering once at application initialization is enough:

```ts
import { setAuthAdapter, vPermission } from '@mengxi-ark/hooks'

setAuthAdapter({
	hasPermission: (code, mode = 'some') => {
		const codes = Array.isArray(code) ? code : [code]
		const granted = ['user:add', 'user:edit']
		const hits = codes.filter(item => granted.includes(item))
		return mode === 'every' ? hits.length === codes.length : hits.length > 0
	}
})
```

```ts
const app = createApp(App)

app.directive('permission', vPermission) // register the v-permission directive
```

```vue
<template>
	<!-- removes the element from the DOM when unauthorized (reinserted in place once permission is granted) -->
	<button v-permission="'user:add'" type="button">新增</button>
	<!-- the .disabled modifier: grays out instead of removing when unauthorized -->
	<button v-permission.disabled="'user:delete'" type="button">删除</button>
</template>
```

```vue
<script setup lang="ts">
import { useAuth } from '@mengxi-ark/hooks'

const { hasPermission } = useAuth()

hasPermission('user:add') // true
hasPermission(['user:add', 'user:delete'], 'every') // false: every mode requires all codes to match
</script>
```

## Notes

- `v-permission` runs outside the render cycle and cannot inject; it only reads the module-level source registered via `setAuthAdapter`. When none is registered, every element is treated as unauthorized and a single
  warning is logged.
- In the default mode unauthorized elements are removed from the DOM (a placeholder comment is left behind and the element is reinserted in place once permission is granted); with the `.disabled` modifier the element is
  grayed out by setting the `disabled` attribute instead.
- The directive's `updated` hook re-evaluates on every component re-render, so it reacts to permission-source changes.
- When no permission source is found at all, `hasPermission` always returns `false` and `console.warn` fires once; `options.silentWarn` disables that warning.
- Base integration is supported: once the runtime provides a source via `app.provide(MX_AUTH_ADAPTER_KEY)` or `setAuthAdapter`, it is reused automatically.

## Related

- [Back to the hooks package overview](/en/api/hooks)
- [useSession](/en/api/hooks/use-session): session and token management
- [useI18n](/en/api/hooks/use-i18n): reading and switching locales
