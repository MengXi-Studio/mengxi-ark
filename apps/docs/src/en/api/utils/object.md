# Object (object)

> Package: [@mengxi-ark/utils](/en/api/utils) (installation and the full category list live in the package overview).

## When to Use

When you need to safely copy or merge config objects, select fields by allow-list for submission, or drop fields that only exist on the frontend.

## API

| Function  | Signature                                                                | Description                                                                                                                |
| --------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| deepClone | `<T>(value: T) => T`                                                     | Deep clone: prefers `structuredClone`, falls back to JSON when unsupported (Dates don't degrade into strings)              |
| merge     | `<T extends object>(target: T, ...sources) => T`                         | Deep merge (pure function returning a new object); arrays and Dates are overwritten directly, undefined fields are skipped |
| omit      | `<T extends object, K extends keyof T>(obj: T, keys: K[]) => Omit<T, K>` | Removes the given keys and returns a new object                                                                            |
| pick      | `<T extends object, K extends keyof T>(obj: T, keys: K[]) => Pick<T, K>` | Picks the given keys; only keys that actually exist are copied                                                             |

## Example

```ts
import { deepClone, merge, omit, pick } from '@mengxi-ark/utils'

const form = { id: 1, name: '订单 A', tags: ['vip'], extra: { source: 'api' } }

const copy = deepClone(form) // deep clone; mutating copy leaves form untouched
merge({ a: 1 }, { b: 2 }, { a: undefined }) // { a: 1, b: 2 }
omit(form, ['extra']) // removes extra, returns a new object
pick(form, ['id', 'name']) // keeps only id and name
```

## Related

- [Package Overview](/en/api/utils): installation and the full category list;
- [Array (array)](/en/api/utils/array): deduplication, grouping and chunking;
- [Tree Operations (tree)](/en/api/utils/tree): traversal, mapping, lookup and filtering for recursive structures.
