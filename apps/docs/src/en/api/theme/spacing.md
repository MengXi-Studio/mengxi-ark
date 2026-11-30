# Spacing

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

A five-step spacing ramp for `padding` / `margin` / `gap`, keeping whitespace rhythm consistent across the site.

## When to Use

Use it for layout whitespace, component padding and element gaps; do not write literals such as `padding: 13px` in business styles.

## Token Table

| Token             | Default | Notes                                         |
| ----------------- | ------- | --------------------------------------------- |
| `--mx-spacing-xs` | `4px`   | Tight: labels with icons, adjacent small items |
| `--mx-spacing-sm` | `8px`   | Small: button groups, elements inside form items |
| `--mx-spacing-md` | `12px`  | Medium: card padding, form row gaps           |
| `--mx-spacing-lg` | `16px`  | Large: container padding, elements inside a block |
| `--mx-spacing-xl` | `24px`  | Extra large: gaps between page sections, block margins |

Spacing is theme-agnostic — it does not differ between light and dark mode.

## Example

```css
.toolbar {
	display: flex;
	align-items: center;
	gap: var(--mx-spacing-sm);
	padding: var(--mx-spacing-md) var(--mx-spacing-lg);
}

.card {
	padding: var(--mx-spacing-lg);
}

.section + .section {
	margin-top: var(--mx-spacing-xl);
}

.tag {
	margin-right: var(--mx-spacing-xs);
}
```

## Related

- [Back to package overview](/en/api/theme)
- [Color Palette & Semantic Colors](/en/api/theme/color)
- [Radius](/en/api/theme/radius)
