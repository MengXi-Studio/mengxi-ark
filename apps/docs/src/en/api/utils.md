# @mengxi-ark/utils

Pure utility function library: native TypeScript only — no Vue dependency, no UI, no side effects, compatible with Web and Node script imports, Tree-Shaking friendly (import a single function on demand).

## Use Cases

**When to use**: presentation formatting of money / dates / dictionary values; traversal, filtering and mapping of tree data (menus / org structures); deep clone and object merging; lightweight local validation of phone
numbers / emails / ID cards; CSV export and URL parameter reading — all pure logic unrelated to Vue should converge into utils so it can be reused on Web / Node / in unit tests.

**When not to use**: request / table / permission logic that needs reactive state (leave it to [hooks](/en/api/hooks)); capabilities with a UI form (leave them to components); complex scenarios depending on browser DOM
side effects (utils' browser utilities are only light wrappers and degrade safely in Node).

```bash
pnpm add @mengxi-ark/utils
```

```ts
import { formatMoney, unique } from '@mengxi-ark/utils'

formatMoney(1234567.891) // '¥1,234,567.89'
unique([1, 2, 2, 3]) // [1, 2, 3]
```

## Category Index

| Feature           | Page                                              | Description                                                                                                                     |
| ----------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Data Formatting   | [Data Formatting (format)](/en/api/utils/format)  | formatDate / formatMoney / formatNumber / formatDict: date, money, thousands separators and dictionary text formatting          |
| Array             | [Array (array)](/en/api/utils/array)              | unique / groupBy / chunk: deduplication, grouping and chunking                                                                  |
| Object            | [Object (object)](/en/api/utils/object)           | deepClone / merge / omit / pick: deep clone, deep merge and key selection                                                       |
| Tree Operations   | [Tree Operations (tree)](/en/api/utils/tree)      | forEachTree / mapTree / findTree / filterTree: traversal, mapping, lookup and filtering for menu / org trees                    |
| Browser Utilities | [Browser Utilities (browser)](/en/api/utils/browser) | download / exportCsv / getUrlParam: downloads, CSV export and URL parameter reading (safe degradation in Node)              |
| Validation        | [Validation (validate)](/en/api/utils/validate)   | isPhone / isEmail / isIdCard / isEmpty: phone, email, ID card and empty-value checks                                            |

## Learning Path

Follow the "beginner → intermediate → advanced" order: start with high-frequency presentation formatting and data transformations, move on to recursive structures and browser utilities with environment differences, and finish by wiring validation together with the upper layers.

1. **Beginner**: start with [Data Formatting](/en/api/utils/format), then [Array](/en/api/utils/array) and [Object](/en/api/utils/object) — money / date display in lists, deduplication and grouping, deep clone and merge, the most frequently used parts in day-to-day work.
2. **Intermediate**: read [Tree Operations](/en/api/utils/tree) and [Browser Utilities](/en/api/utils/browser) — traversal and filtering of recursive structures such as menus / org trees, plus downloads, CSV export and URL parameter reading with environment differences (browser utilities degrade safely in Node).
3. **Advanced**: master [Validation](/en/api/utils/validate) and combine it with the upper layers — put validation rules ahead of form flows ([hooks](/en/api/hooks) useForm) and feed formatted output straight into table columns ([EnhanceTable](/en/api/advanced/enhancetable)).

## Related Tutorials

- [Core Concepts](/en/guide/core-concepts): where utils sits in the layered architecture (the bottommost pure-function layer, depending on no upper package);
- [Get Started](/en/guide/getting-started): the minimal runnable combination of the three foundation packages.
