# useForm

> Package: [@mengxi-ark/hooks](/en/api/hooks) (installation and a quick index of all hooks are in the package overview).

## When to Use

Use it to manage form values, run validation rules and maintain field-level error state without being tied to any UI library's form API. It is a data layer only — it creates and couples to no UI library Form instance.

## Signature

```ts
useForm<T extends Record<string, unknown>>(options?: UseFormOptions<T>): UseFormResult<T>
```

### options

| Option          | Type           | Default | Description                                                                   |
| --------------- | -------------- | ------- | ----------------------------------------------------------------------------- |
| `initialValues` | `T`            | `{}`    | Initial values (the baseline restored by `resetFields`)                       |
| `rules`         | `FormRules<T>` | -       | Field-level validation rules (`validate(rules?)` can override them per field) |

### Returns

| Field            | Type                                                | Description                                                                              |
| ---------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `values`         | `T`                                                 | Form values (reactive)                                                                   |
| `errors`         | `Record<string, string>`                            | Field-level error map (reactive, only failing fields, cleared by `resetFields`)          |
| `setFieldsValue` | `(partial: Partial<T>) => void`                     | Merges echoed values (shallow merge, no validation)                                      |
| `getFieldValue`  | `<K extends keyof T>(key: K) => T[K]`               | Reads a single field value                                                               |
| `resetFields`    | `() => void`                                        | Resets to `initialValues` and clears errors                                              |
| `validate`       | `(rules?: FormRules<T>) => Promise<ValidateResult>` | Runs validation, returns `{ valid, errors }`; `rules` override `options.rules` per field |

### FormRule

| Field       | Type                                                                  | Description                                                                                                          |
| ----------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `required`  | `boolean`                                                             | Required (`undefined` / `null` / empty string / empty array count as empty)                                          |
| `min`       | `number`                                                              | Minimum: length for strings / arrays, magnitude for numbers                                                          |
| `max`       | `number`                                                              | Maximum: length for strings / arrays, magnitude for numbers                                                          |
| `pattern`   | `RegExp \| string`                                                    | Regex validation (runs `test` on `String(value)`)                                                                    |
| `validator` | `(value: unknown) => boolean \| string \| Promise<boolean \| string>` | Custom validation: `true` passes; `string` is the error message; `false` uses the default message; Promise supported |
| `message`   | `string`                                                              | Error message on failure (overrides the default message)                                                             |

## Example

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
		// result.errors is in sync with errors and can be rendered directly on the form items
		return
	}
	// validation passed — submit values
}

resetFields()
```

## Notes

- Data layer only: the form instance is supplied from outside (produced by the UI adapter); the hook never couples to a UI library Form API directly.
- `setFieldsValue` is a shallow merge and triggers no validation; `getFieldValue` reads `values` directly.
- Validation stops at the first failing rule per field; `errors` keeps only the failing fields.
- Non-required fields with an empty value (`undefined` / `null` / empty string / empty array) skip the remaining rules.
- Rules passed to `validate(rules?)` override `options.rules` per field without mutating the original configuration.
- `resetFields` restores a shallow copy of `initialValues` and clears `errors`.

## Related

- [Back to the hooks package overview](/en/api/hooks)
- [useTable](/en/api/hooks/use-table): list query state
- [useRequest](/en/api/hooks/use-request): request state management
