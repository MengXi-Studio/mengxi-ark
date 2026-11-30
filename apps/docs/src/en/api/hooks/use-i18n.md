# useI18n

> Package: [@mengxi-ark/hooks](/en/api/hooks) (installation and a quick index of all hooks are in the package overview).

## When to Use

Use it for lightweight message internationalization (reading entries, switching locales) without pulling in a full i18n dependency. The instance is created by `createI18n` and provided via `app.provide`, then reused
automatically inside components.

## Signature

```ts
createI18n(options: CreateI18nOptions): I18nInstance
useI18n(instance?: I18nInstance): I18nInstance
```

### createI18n options

| Option           | Type                                 | Default   | Description                                                                      |
| ---------------- | ------------------------------------ | --------- | -------------------------------------------------------------------------------- |
| `messages`       | `Record<string, I18nLocaleMessages>` | -         | Message tables per locale, keyed by locale id (e.g. `zh-CN` / `en-US`); required |
| `locale`         | `string`                             | `'zh-CN'` | Initial locale                                                                   |
| `fallbackLocale` | `string`                             | -         | Fallback locale: looked up when the current locale misses an entry               |

### Returns (I18nInstance)

| Field       | Type                                                                 | Description                                                                                                                                 |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `locale`    | `Ref<string>`                                                        | Current locale (reactive; `t` updates as it changes)                                                                                        |
| `t`         | `(key: string, params?: Record<string, string \| number>) => string` | Translation; `key` supports dot paths (e.g. `nav.home`), `params` are `{name}`-style interpolations; a missing entry returns the key itself |
| `setLocale` | `(locale: string) => void`                                           | Switches the locale                                                                                                                         |

### useI18n parameter

| Parameter  | Type           | Description                                    |
| ---------- | -------------- | ---------------------------------------------- |
| `instance` | `I18nInstance` | Explicit instance (highest priority, optional) |

## Example

```ts
import { MX_I18N_KEY, createI18n } from '@mengxi-ark/hooks'

const i18n = createI18n({
	locale: 'zh-CN',
	fallbackLocale: 'zh-CN',
	messages: {
		'zh-CN': { demo: { greeting: '你好，{name}！' } },
		'en-US': { demo: { greeting: 'Hello, {name}!' } }
	}
})

app.provide(MX_I18N_KEY, i18n)
```

```vue
<script setup lang="ts">
import { useI18n } from '@mengxi-ark/hooks'

const { t, locale, setLocale } = useI18n()
</script>

<template>
	<p>
		{{ t('demo.greeting', { name: '曦舟' }) }}
	</p>
	<button type="button" @click="setLocale('en-US')">English</button>
</template>
```

## Notes

- When no instance is passed and inject probing fails, it degrades to a module-level default empty instance; `t` returns the key directly.
- A missing entry returns the key itself and warns once per key; when `fallbackLocale` is configured it is looked up first.
- Entries are resolved segment by segment along the dot path; a non-string result (e.g. a group object) is also treated as missing.
- Interpolation placeholders use the `{name}` form; when the corresponding parameter is absent the placeholder is kept as-is.
- Base integration is supported: after `app.provide(MX_I18N_KEY, instance)` the instance is reused automatically inside components.

## Related

- [Back to the hooks package overview](/en/api/hooks)
- [useAuth](/en/api/hooks/use-auth): permission checks and `v-permission`
- [useSession](/en/api/hooks/use-session): session and token management
