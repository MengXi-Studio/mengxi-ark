# useI18n

> 所属包：[@mengxi-ark/hooks](/api/hooks)（安装与全部 hook 速查见包概览）。

## 何时使用

需要轻量文案国际化（读取词条、切换语言），且不引入完整 i18n 依赖时使用。实例由 `createI18n` 创建后经 `app.provide` 下发，组件内自动复用。

## 签名

```ts
createI18n(options: CreateI18nOptions): I18nInstance
useI18n(instance?: I18nInstance): I18nInstance
```

### createI18n options

| 选项             | 类型                                 | 默认值    | 说明                                                     |
| ---------------- | ------------------------------------ | --------- | -------------------------------------------------------- |
| `messages`       | `Record<string, I18nLocaleMessages>` | -         | 各语言词条表，键为语言标识（如 `zh-CN` / `en-US`），必传 |
| `locale`         | `string`                             | `'zh-CN'` | 初始语言                                                 |
| `fallbackLocale` | `string`                             | -         | 回退语言：当前语言缺词条时回退查找                       |

### 返回值（I18nInstance）

| 字段        | 类型                                                                 | 说明                                                                                          |
| ----------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `locale`    | `Ref<string>`                                                        | 当前语言（响应式，`t` 随其变化即时更新）                                                      |
| `t`         | `(key: string, params?: Record<string, string \| number>) => string` | 翻译；`key` 支持点路径（如 `nav.home`），`params` 为 `{name}` 形式插值；缺失词条返回 key 本身 |
| `setLocale` | `(locale: string) => void`                                           | 切换语言                                                                                      |

### useI18n 参数

| 参数       | 类型           | 说明                           |
| ---------- | -------------- | ------------------------------ |
| `instance` | `I18nInstance` | 显式实例（最高优先级，可不传） |

## 示例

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

## 注意事项

- 未传入实例且 inject 探测失败时，降级为模块级默认空实例，`t` 直接返回 key。
- 缺失词条时返回 key 本身，并对同一 key 只警告一次；配置了 `fallbackLocale` 时先回退查找。
- 词条按点路径逐级查找，取到的不是字符串（如取到分组对象）同样视为缺失。
- 插值占位符为 `{name}` 形式，未提供对应参数时原样保留占位符。
- 支持基座联动：`app.provide(MX_I18N_KEY, instance)` 后组件内自动复用实例。

## 相关

- [返回 hooks 包概览](/api/hooks)
- [useAuth](/api/hooks/use-auth)：权限判断与 `v-permission`
- [useSession](/api/hooks/use-session)：会话与 token 管理
