# Radius

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

A four-step radius ramp covering everything from tags to pill buttons; `round` uses a very large value that the browser resolves to a half-circle / circle based on element size.

## When to Use

Use it for containers, buttons, tags and avatars; write explicit pixel values only when matching a bespoke design.

## Token Table

| Token               | Default  | Notes                              |
| ------------------- | -------- | ---------------------------------- |
| `--mx-radius-sm`    | `4px`    | Small: tags, elements inside inputs |
| `--mx-radius-base`  | `6px`    | Base: buttons, inputs, dropdown panels |
| `--mx-radius-lg`    | `8px`    | Large: cards, modals, drawers      |
| `--mx-radius-round` | `9999px` | Pill / circle: avatars, pill buttons |

## Example

```css
.button {
	border-radius: var(--mx-radius-base);
}

.card {
	border-radius: var(--mx-radius-lg);
}

.tag {
	border-radius: var(--mx-radius-sm);
}

.avatar {
	width: 32px;
	height: 32px;
	border-radius: var(--mx-radius-round);
}
```

## Related

- [Back to package overview](/en/api/theme)
- [Spacing](/en/api/theme/spacing)
- [Shadow](/en/api/theme/shadow)
