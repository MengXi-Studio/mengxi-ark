# 数据格式化（format）

> 所属包：[@mengxi-ark/utils](/api/utils)（安装与全量分类见包概览）。

## 何时使用

金额、日期与字典值需要按统一的展示规范输出时：列表金额加货币符号与千分位、时间统一为固定格式、字典值翻译成可读文案。

## API

| 函数         | 签名                                                                                                | 说明                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| formatDate   | `(input: number \| Date \| string, pattern?: string) => string`                                     | 格式化日期，占位符 YYYY/MM/DD/HH/mm/ss/SSS/S，默认 `'YYYY-MM-DD HH:mm:ss'`，无法解析返回 `''`  |
| formatMoney  | `(value: number \| string, options?: FormatMoneyOptions) => string`                                 | 货币符号 + 千分位 + 固定小数位；`precision` 默认 2、`symbol` 默认 `'¥'`、`separator` 默认 true |
| formatNumber | `(value: number \| string, options?: FormatNumberOptions) => string`                                | 千分位分隔 + 可选固定小数位；`thousandSeparator` 默认 `','`，不指定 precision 时保留原值小数   |
| formatDict   | `(value: string \| number, dictMap: Record<string \| number, string>, fallback?: string) => string` | 字典值翻译为文案，键按字符串比较，未命中返回 `fallback`（默认 `'-'`）                          |

## 示例

```ts
import { formatDict, formatMoney } from '@mengxi-ark/utils'

formatMoney(1234567.891) // '¥1,234,567.89'
formatMoney(-1234.5, { precision: 1 }) // '-¥1,234.5'
formatDict(1, { 1: '启用', 0: '禁用' }) // '启用'
```

## 相关

- [包概览](/api/utils)：安装与全量分类；
- [数组（array）](/api/utils/array)：去重、分组与分块；
- [校验（validate）](/api/utils/validate)：手机号 / 邮箱 / 身份证与空值判断。
