# 数组（array）

> 所属包：[@mengxi-ark/utils](/api/utils)（安装与全量分类见包概览）。

## 何时使用

列表数据需要去重、按字段分组或分批处理时（如表格数据按状态分组、长列表分块渲染、按 id 去重）。

## API

| 函数    | 签名                                                                                        | 说明                                                                      |
| ------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| unique  | `<T>(arr: T[], keyField?: string) => T[]`                                                   | 数组去重；不传 keyField 按原始值（Set），传入则按对象字段保留首个出现元素 |
| groupBy | `<T>(arr: T[], keyFn: (item: T, index: number) => string \| number) => Record<string, T[]>` | 按 keyFn 返回键分组（键统一转字符串）                                     |
| chunk   | `<T>(arr: T[], size: number) => T[][]`                                                      | 按指定长度分块；size 非正数返回 `[]`，末块可短于 size                     |

## 示例

```ts
import { chunk, unique } from '@mengxi-ark/utils'

unique([1, 2, 2, 3]) // [1, 2, 3]
chunk([1, 2, 3, 4, 5], 2) // [[1, 2], [3, 4], [5]]
```

## 相关

- [包概览](/api/utils)：安装与全量分类；
- [数据格式化（format）](/api/utils/format)：展示前的金额 / 日期 / 字典文案格式化；
- [对象（object）](/api/utils/object)：深拷贝、深合并与键筛选。
