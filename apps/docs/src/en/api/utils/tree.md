# Tree Operations (tree)

> Package: [@mengxi-ark/utils](/en/api/utils) (installation and the full category list live in the package overview).

## When to Use

When recursive structures such as menus or org charts need traversal, mapping, lookup, or filtering by predicate (keeping the ancestor chain of matched nodes).

`TreeOptions`: `childrenField` (name of the child-node field, default `'children'`).

## API

| Function    | Signature                                                                                                      | Description                                                                                              |
| ----------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| forEachTree | `<T extends object>(tree: T[], callback: (node: T, parent: T \| null) => void, options?: TreeOptions) => void` | Depth-first (pre-order) traversal; the root node's parent is null                                        |
| mapTree     | `<T extends object, U extends object>(tree: T[], mapper: (node: T) => U, options?: TreeOptions) => U[]`        | Maps into a brand-new tree without mutating the input                                                    |
| findTree    | `<T extends object>(tree: T[], predicate: (node: T) => boolean, options?: TreeOptions) => T \| null`           | Finds the first node matching the predicate; returns null on miss                                        |
| filterTree  | `<T extends object>(tree: T[], predicate: (node: T) => boolean, options?: TreeOptions) => T[]`                 | Keeps matched nodes with their ancestor chains and returns a new tree; returns `[]` when nothing matches |

## Example

```ts
import { filterTree } from '@mengxi-ark/utils'

const menus = [
	{ id: 1, name: '系统管理', children: [{ id: 11, name: '用户管理' }] },
	{ id: 2, name: '订单中心', children: [] }
]
filterTree(menus, node => node.name.includes('用户'))
// [{ id: 1, name: '系统管理', children: [{ id: 11, name: '用户管理' }] }]
```

## Related

- [Package Overview](/en/api/utils): installation and the full category list;
- [Object (object)](/en/api/utils/object): deep clone, deep merge and key selection;
- [Browser Utilities (browser)](/en/api/utils/browser): downloads, CSV export and URL parameter reading.
