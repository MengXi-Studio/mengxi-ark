# Typography

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

Four groups of tokens — font size, line height, font weight and font family — covering page titles, body text, hints and code. Font-family tokens keep the quotes around multi-word family names and can be used directly as `font-family`.

## When to Use

Use them to set sizes and weights for titles, body and hints, or to switch to a monospace family for code blocks and inline code; use explicit values only for unusual letter-spacing or non-standard sizes.

## Token Table

### Font Size

| Token               | Default | Notes                                |
| ------------------- | ------- | ------------------------------------ |
| `--mx-font-size-xs` | `12px`  | Hints, tags, badges                  |
| `--mx-font-size-sm` | `14px`  | Default body size                    |
| `--mx-font-size-md` | `16px`  | Larger body text, card titles        |
| `--mx-font-size-lg` | `20px`  | Block titles                         |
| `--mx-font-size-xl` | `24px`  | Page main title                      |

### Line Height

Unitless values, resolved against the current font size:

| Token                   | Default  | Notes                    |
| ----------------------- | -------- | ------------------------ |
| `--mx-line-height-sm`   | `1.4`    | Tight line height        |
| `--mx-line-height-base` | `1.5715` | Default body line height |
| `--mx-line-height-lg`   | `1.8`    | Large title line height  |

### Font Weight

| Token                     | Default | Notes          |
| ------------------------- | ------- | -------------- |
| `--mx-font-weight-normal` | `400`   | Regular text   |
| `--mx-font-weight-medium` | `500`   | Emphasized text |
| `--mx-font-weight-bold`   | `600`   | Titles         |

### Font Family

| Token                   | Default           | Notes                              |
| ----------------------- | ----------------- | ---------------------------------- |
| `--mx-font-family-base` | System font stack | Body text and titles (full value below) |
| `--mx-font-family-code` | Monospace stack   | Code, keyboard keys, numeric columns |

Full values (`tokens/typography.scss`):

```css
:root {
	--mx-font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
		'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans', sans-serif, 'Apple Color Emoji',
		'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
	--mx-font-family-code: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}
```

Base styles (`base.scss`) already bind `body`'s font family, size and line height to these tokens, so business code only needs to override local elements such as titles and code.

## Example

```css
.page-title {
	font-family: var(--mx-font-family-base);
	font-size: var(--mx-font-size-xl);
	font-weight: var(--mx-font-weight-bold);
	line-height: var(--mx-line-height-lg);
	color: var(--mx-color-text-primary);
}

.section-title {
	font-size: var(--mx-font-size-lg);
	font-weight: var(--mx-font-weight-medium);
	line-height: var(--mx-line-height-base);
}

.hint {
	font-size: var(--mx-font-size-xs);
	color: var(--mx-color-text-secondary);
}

.inline-code {
	font-family: var(--mx-font-family-code);
	font-size: var(--mx-font-size-sm);
}
```

## Related

- [Back to package overview](/en/api/theme)
- [Z-Index](/en/api/theme/z-index)
- [Color Palette & Semantic Colors](/en/api/theme/color)
