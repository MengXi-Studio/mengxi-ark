# Browser Utilities (browser)

> Package: [@mengxi-ark/utils](/en/api/utils) (installation and the full category list live in the package overview).

## When to Use

When you need to trigger a file download, export CSV (so Chinese text is not garbled when opened in Excel), or read a URL query parameter.

**Node environment**: browser utilities are only light wrappers that degrade safely — `download` silently returns `false` in Node without throwing; `getUrlParam` reads the current address when `url` is omitted, and since Node scripts have no current address you should pass a full URL explicitly.

## API

| Function    | Signature                                                                                    | Description                                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| download    | `(source: Blob \| string, filename: string) => boolean`                                      | Triggers a browser download; degrades safely in Node by silently returning `false`                                                  |
| exportCsv   | `(rows: Record<string, unknown>[], filename: string, options?: ExportCsvOptions) => boolean` | Exports CSV (leading BOM prevents garbled Chinese in Excel, with escaping); `headers` customizes the header row                     |
| getUrlParam | `(name: string, url?: string) => string \| null`                                             | Reads a URL query parameter (auto-decoded); uses the current address when url is omitted, returns null when the parameter is absent |

## Example

```ts
import { download, exportCsv, getUrlParam } from '@mengxi-ark/utils'

exportCsv(
	[
		{ name: '订单 A', amount: 100 },
		{ name: '订单 B', amount: 200 }
	],
	'orders.csv'
) // triggers a download and returns true in the browser

download(new Blob(['hello']), 'hello.txt') // triggers a browser download
getUrlParam('id') // reads the ?id parameter from the current address (auto-decoded)
```

## Related

- [Package Overview](/en/api/utils): installation and the full category list;
- [Tree Operations (tree)](/en/api/utils/tree): traversal, mapping, lookup and filtering for recursive structures;
- [Validation (validate)](/en/api/utils/validate): phone / email / ID card and empty-value checks.
