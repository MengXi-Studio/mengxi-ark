# 对象（object）

> 所属包：[@mengxi-ark/utils](/api/utils)（安装与全量分类见包概览）。

## 何时使用

需要安全地复制或合并配置对象、按白名单挑选字段提交、或剔除只在前端使用的字段时。

## API

| 函数      | 签名                                                                     | 说明                                                                          |
| --------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| deepClone | `<T>(value: T) => T`                                                     | 深拷贝：优先 `structuredClone`，环境不支持时 JSON 兜底（Date 不退化为字符串） |
| merge     | `<T extends object>(target: T, ...sources) => T`                         | 深合并（纯函数返回新对象）；数组与 Date 直接覆盖，undefined 字段跳过          |
| omit      | `<T extends object, K extends keyof T>(obj: T, keys: K[]) => Omit<T, K>` | 剔除指定键，返回新对象                                                        |
| pick      | `<T extends object, K extends keyof T>(obj: T, keys: K[]) => Pick<T, K>` | 挑选指定键，仅拷贝实际存在的键                                                |

## 示例

```ts
import { deepClone, merge, omit, pick } from '@mengxi-ark/utils'

const form = { id: 1, name: '订单 A', tags: ['vip'], extra: { source: 'api' } }

const copy = deepClone(form) // 深拷贝，修改 copy 不影响 form
merge({ a: 1 }, { b: 2 }, { a: undefined }) // { a: 1, b: 2 }
omit(form, ['extra']) // 剔除 extra，返回新对象
pick(form, ['id', 'name']) // 仅保留 id、name
```

## 相关

- [包概览](/api/utils)：安装与全量分类；
- [数组（array）](/api/utils/array)：去重、分组与分块；
- [树操作（tree）](/api/utils/tree)：递归结构的遍历、映射、查找与过滤。
