# Array (array)

> Package: [@mengxi-ark/utils](/en/api/utils) (installation and the full category list live in the package overview).

## When to Use

When list data needs deduplication, field-based grouping or batch processing (e.g. grouping table data by status, chunking a long list for rendering, deduplicating by id).

## API

| Function | Signature                                                                                   | Description                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| unique   | `<T>(arr: T[], keyField?: string) => T[]`                                                   | Deduplicates an array; without keyField it compares raw values (Set), with keyField it keeps the first occurrence per object field |
| groupBy  | `<T>(arr: T[], keyFn: (item: T, index: number) => string \| number) => Record<string, T[]>` | Groups by the key returned from keyFn (keys are normalized to strings)                                                             |
| chunk    | `<T>(arr: T[], size: number) => T[][]`                                                      | Splits into chunks of the given length; returns `[]` for non-positive size; the last chunk may be shorter than size                |

## Example

```ts
import { chunk, unique } from '@mengxi-ark/utils'

unique([1, 2, 2, 3]) // [1, 2, 3]
chunk([1, 2, 3, 4, 5], 2) // [[1, 2], [3, 4], [5]]
```

## Related

- [Package Overview](/en/api/utils): installation and the full category list;
- [Data Formatting (format)](/en/api/utils/format): money / date / dictionary text formatting before rendering;
- [Object (object)](/en/api/utils/object): deep clone, deep merge and key selection.
