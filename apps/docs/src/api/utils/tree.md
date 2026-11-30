# 树操作（tree）

> 所属包：[@mengxi-ark/utils](/api/utils)（安装与全量分类见包概览）。

## 何时使用

菜单、组织架构等递归结构需要遍历、映射、查找或按条件过滤（并保留命中节点的祖先链）时。

`TreeOptions`：`childrenField`（子节点字段名，默认 `'children'`）。

## API

| 函数        | 签名                                                                                                           | 说明                                                  |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| forEachTree | `<T extends object>(tree: T[], callback: (node: T, parent: T \| null) => void, options?: TreeOptions) => void` | 深度优先（前序）遍历，根节点 parent 为 null           |
| mapTree     | `<T extends object, U extends object>(tree: T[], mapper: (node: T) => U, options?: TreeOptions) => U[]`        | 映射为全新的一棵树，不改入参                          |
| findTree    | `<T extends object>(tree: T[], predicate: (node: T) => boolean, options?: TreeOptions) => T \| null`           | 查找第一个满足条件的节点，未命中返回 null             |
| filterTree  | `<T extends object>(tree: T[], predicate: (node: T) => boolean, options?: TreeOptions) => T[]`                 | 保留命中节点及其祖先链，返回新树；全部未命中返回 `[]` |

## 示例

```ts
import { filterTree } from '@mengxi-ark/utils'

const menus = [
	{ id: 1, name: '系统管理', children: [{ id: 11, name: '用户管理' }] },
	{ id: 2, name: '订单中心', children: [] }
]
filterTree(menus, node => node.name.includes('用户'))
// [{ id: 1, name: '系统管理', children: [{ id: 11, name: '用户管理' }] }]
```

## 相关

- [包概览](/api/utils)：安装与全量分类；
- [对象（object）](/api/utils/object)：深拷贝、深合并与键筛选；
- [浏览器工具（browser）](/api/utils/browser)：下载、CSV 导出与 URL 参数读取。
