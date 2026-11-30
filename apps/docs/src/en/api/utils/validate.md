# Validation (validate)

> Package: [@mengxi-ark/utils](/en/api/utils) (installation and the full category list live in the package overview).

## When to Use

When you need lightweight local validation of phone numbers, emails or ID cards before submitting, or need to tell whether a value is empty (to decide rendering / submission).

## API

| Function | Signature                     | Description                                                                                                |
| -------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------- |
| isPhone  | `(value: string) => boolean`  | Mainland China mobile number (starts with 1, second digit 3-9, 11 digits total)                            |
| isEmail  | `(value: string) => boolean`  | Lenient email format (must contain @ and a dotted domain)                                                  |
| isIdCard | `(value: string) => boolean`  | 18-digit ID card (format + GB 11643-1999 checksum algorithm; last digit supports X/x)                      |
| isEmpty  | `(value: unknown) => boolean` | Empty check: null / undefined / empty string / empty array / empty object (0, false and NaN are not empty) |

## Example

```ts
import { isEmail, isIdCard, isEmpty, isPhone } from '@mengxi-ark/utils'

isPhone('13812345678') // true
isEmail('dev@example.com') // true
isIdCard('11010519491231002X') // true (the last digit supports X/x)
isEmpty([]) // true
isEmpty(0) // false
```

## Related

- [Package Overview](/en/api/utils): installation and the full category list;
- [Browser Utilities (browser)](/en/api/utils/browser): downloads, CSV export and URL parameter reading;
- [Data Formatting (format)](/en/api/utils/format): date, money, thousands separators and dictionary text formatting.
