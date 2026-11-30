# useForm

> 所属包：[@mengxi-ark/hooks](/api/hooks)（安装与全部 hook 速查见包概览）。

## 何时使用

需要管理表单值、执行校验规则并维护字段级错误状态，但不想被某一 UI 库的表单 API 绑定时使用。仅数据层，不产生、不耦合任何 UI 库 Form 实例。

## 签名

```ts
useForm<T extends Record<string, unknown>>(options?: UseFormOptions<T>): UseFormResult<T>
```

### options

| 选项            | 类型           | 默认值 | 说明                                                  |
| --------------- | -------------- | ------ | ----------------------------------------------------- |
| `initialValues` | `T`            | `{}`   | 初始值（`resetFields` 恢复基准）                      |
| `rules`         | `FormRules<T>` | -      | 字段级校验规则（`validate(rules?)` 参数可按字段覆盖） |

### 返回值

| 字段             | 类型                                                | 说明                                                                   |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------------------- |
| `values`         | `T`                                                 | 表单值（reactive）                                                     |
| `errors`         | `Record<string, string>`                            | 字段级错误信息表（reactive，仅含失败字段，`resetFields` 清空）         |
| `setFieldsValue` | `(partial: Partial<T>) => void`                     | 合并回显字段值（浅合并，不校验）                                       |
| `getFieldValue`  | `<K extends keyof T>(key: K) => T[K]`               | 读取单个字段值                                                         |
| `resetFields`    | `() => void`                                        | 重置为 `initialValues` 并清空错误                                      |
| `validate`       | `(rules?: FormRules<T>) => Promise<ValidateResult>` | 执行校验，返回 `{ valid, errors }`；`rules` 按字段覆盖 `options.rules` |

### FormRule

| 字段        | 类型                                                                  | 说明                                                                           |
| ----------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `required`  | `boolean`                                                             | 必填（`undefined` / `null` / 空串 / 空数组 视为空）                            |
| `min`       | `number`                                                              | 最小限制：字符串 / 数组为长度，数值为数值大小                                  |
| `max`       | `number`                                                              | 最大限制：字符串 / 数组为长度，数值为数值大小                                  |
| `pattern`   | `RegExp \| string`                                                    | 正则校验（对 `String(value)` 执行 `test`）                                     |
| `validator` | `(value: unknown) => boolean \| string \| Promise<boolean \| string>` | 自定义校验：`true` 通过；`string` 为错误文案；`false` 用默认文案；支持 Promise |
| `message`   | `string`                                                              | 校验失败提示文案（覆盖默认文案）                                               |

## 示例

```ts
import { useForm } from '@mengxi-ark/hooks'

interface LoginForm {
	account: string
	password: string
}

const { values, errors, setFieldsValue, getFieldValue, resetFields, validate } = useForm<LoginForm>({
	initialValues: { account: '', password: '' },
	rules: {
		account: [{ required: true, message: '请输入账号' }],
		password: [
			{ required: true, message: '请输入密码' },
			{ min: 6, message: '密码长度不能少于 6 位' }
		]
	}
})

setFieldsValue({ account: 'admin' })
getFieldValue('account')

async function submit(): Promise<void> {
	const result = await validate()
	if (!result.valid) {
		// result.errors 与 errors 同步，可直接回显到表单项
		return
	}
	// 校验通过，提交 values
}

resetFields()
```

## 注意事项

- 仅数据层：表单实例由外部传入（UI 适配器产出），hook 不直接耦合 UI 库 Form API。
- `setFieldsValue` 为浅合并且不触发校验；`getFieldValue` 直接读取 `values`。
- 校验时每个字段命中首条失败规则即停止，`errors` 只保留失败字段。
- 非必填字段为空值（`undefined` / `null` / 空串 / 空数组）时跳过其余规则。
- `validate(rules?)` 传入的规则按字段覆盖 `options.rules`，不修改原配置。
- `resetFields` 恢复为 `initialValues` 的浅拷贝并清空 `errors`。

## 相关

- [返回 hooks 包概览](/api/hooks)
- [useTable](/api/hooks/use-table)：列表查询状态
- [useRequest](/api/hooks/use-request)：请求状态管理
