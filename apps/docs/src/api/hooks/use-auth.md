# useAuth

> 所属包：[@mengxi-ark/hooks](/api/hooks)（安装与全部 hook 速查见包概览）。

## 何时使用

需要做按钮级 / 页面块级权限判断，或用 `v-permission` 指令控制元素显隐时使用。权限源可由业务、Pinia store 或 runtime 注入，未注入时降级为安全默认。

## 签名

```ts
useAuth(adapter?: AuthAdapter, options?: UseAuthOptions): UseAuthResult
```

### options

| 选项         | 类型      | 默认值  | 说明                                                       |
| ------------ | --------- | ------- | ---------------------------------------------------------- |
| `silentWarn` | `boolean` | `false` | 降级（未找到权限源）时是否静默不警告，默认每次调用警告一次 |

### 返回值

| 字段                         | 类型                                                       | 说明                                                     |
| ---------------------------- | ---------------------------------------------------------- | -------------------------------------------------------- |
| `hasPermission(code, mode?)` | `(code: PermissionCode, mode?: PermissionMode) => boolean` | 权限判断；`mode` 默认 `some`；未找到权限源时恒为 `false` |

`PermissionCode` 为 `string | string[]`，`PermissionMode` 为 `'some' | 'every'`。

### 配套导出

| 导出                       | 说明                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------- |
| `setAuthAdapter(adapter?)` | 注册 / 清除模块级权限源（覆盖式），`v-permission` 只能读取此源；传 `undefined` 清除 |
| `MX_AUTH_ADAPTER_KEY`      | inject key，`app.provide(MX_AUTH_ADAPTER_KEY, adapter)` 下发权限源                  |
| `vPermission`              | `v-permission` 指令                                                                 |

## 示例

权限判断降级链：显式传入 adapter → inject 探测 → `setAuthAdapter` 模块级注册源 → 安全默认（`hasPermission` 恒为 false）并警告一次（`silentWarn: true` 可关）。
`v-permission` 指令无法 inject，只能读取 `setAuthAdapter` 注册的权限源，应用初始化时注册一次即可：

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

app.directive('permission', vPermission) // 注册 v-permission 指令
```

```vue
<template>
	<!-- 无权限时从 DOM 移除元素（权限恢复后自动插回原位） -->
	<button v-permission="'user:add'" type="button">新增</button>
	<!-- .disabled 修饰符：无权限时置灰而非移除 -->
	<button v-permission.disabled="'user:delete'" type="button">删除</button>
</template>
```

```vue
<script setup lang="ts">
import { useAuth } from '@mengxi-ark/hooks'

const { hasPermission } = useAuth()

hasPermission('user:add') // true
hasPermission(['user:add', 'user:delete'], 'every') // false：every 模式需全部满足
</script>
```

## 注意事项

- `v-permission` 运行于渲染周期之外、无法 inject，只读取 `setAuthAdapter` 注册的模块级权限源；未注册时所有元素视为无权限，并只警告一次。
- 默认模式下无权限会从 DOM 移除元素（留下占位注释节点，权限恢复后插回原位）；使用 `.disabled` 修饰符时改为设置 `disabled` 属性置灰而不移除。
- 指令的 `updated` 钩子会随组件重渲染重新判断，可响应权限源变化。
- 未找到任何权限源时 `hasPermission` 恒为 `false`，并 `console.warn` 一次，`options.silentWarn` 可关闭该警告。
- 支持基座联动：runtime 经 `app.provide(MX_AUTH_ADAPTER_KEY)` 或 `setAuthAdapter` 下发权限源后自动复用。

## 相关

- [返回 hooks 包概览](/api/hooks)
- [useSession](/api/hooks/use-session)：会话与 token 管理
- [useI18n](/api/hooks/use-i18n)：国际化读取与切换
