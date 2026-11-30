# Data Formatting (format)

> Package: [@mengxi-ark/utils](/en/api/utils) (installation and the full category list live in the package overview).

## When to Use

When money, dates and dictionary values must be rendered according to a unified presentation spec: currency symbols and thousands separators for list amounts, a fixed date-time pattern, and dictionary values translated into readable text.

## API

| Function     | Signature                                                                                           | Description                                                                                                                                      |
| ------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| formatDate   | `(input: number \| Date \| string, pattern?: string) => string`                                     | Formats a date; placeholders YYYY/MM/DD/HH/mm/ss/SSS/S, default `'YYYY-MM-DD HH:mm:ss'`; returns `''` when unparseable                           |
| formatMoney  | `(value: number \| string, options?: FormatMoneyOptions) => string`                                 | Currency symbol + thousands separators + fixed decimals; `precision` defaults to 2, `symbol` to `'¥'`, `separator` to true                       |
| formatNumber | `(value: number \| string, options?: FormatNumberOptions) => string`                                | Thousands separators + optional fixed decimals; `thousandSeparator` defaults to `','`; keeps the original decimals when precision is unspecified |
| formatDict   | `(value: string \| number, dictMap: Record<string \| number, string>, fallback?: string) => string` | Translates a dictionary value into text; keys are compared as strings; returns `fallback` (default `'-'`) on miss                                |

## Example

```ts
import { formatDict, formatMoney } from '@mengxi-ark/utils'

formatMoney(1234567.891) // '¥1,234,567.89'
formatMoney(-1234.5, { precision: 1 }) // '-¥1,234.5'
formatDict(1, { 1: '启用', 0: '禁用' }) // '启用'
```

## Related

- [Package Overview](/en/api/utils): installation and the full category list;
- [Array (array)](/en/api/utils/array): deduplication, grouping and chunking;
- [Validation (validate)](/en/api/utils/validate): phone / email / ID card and empty-value checks.
