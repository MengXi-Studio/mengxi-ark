# Shadow

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

Three shadow levels expressing how far an element is elevated above the page; dark mode automatically swaps in a deepened version, so business code never needs to check the theme.

## When to Use

Use them for cards, dropdown panels, modals and other surfaces that need to "float"; prefer borders when a border expresses the separation, to avoid overusing shadows.

## Token Table

| Token              | Default (light, three stacked layers)                                                                                                                                                                                | Notes                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `--mx-shadow-sm`   | `0 1px 2px 0 rgba(0, 0, 0, 0.03)`<br>`0 1px 6px -1px rgba(0, 0, 0, 0.02)`<br>`0 2px 4px 0 rgba(0, 0, 0, 0.02)`                                                                                                       | Light elevation: cards, inputs       |
| `--mx-shadow-base` | `0 3px 6px -4px rgba(0, 0, 0, 0.12)`<br>`0 6px 16px 0 rgba(0, 0, 0, 0.08)`<br>`0 9px 28px 8px rgba(0, 0, 0, 0.05)`                                                                                                    | Overlays: dropdowns, popovers, floating panels |
| `--mx-shadow-lg`   | `0 6px 16px -8px rgba(0, 0, 0, 0.32)`<br>`0 9px 28px 0 rgba(0, 0, 0, 0.24)`<br>`0 12px 48px 16px rgba(0, 0, 0, 0.16)`                                                                                                 | High overlays: modals, drawers       |

In dark mode all three tokens are replaced with higher-opacity (deepened) versions; the palette and spacing are unaffected. See [Dark Mode](/en/api/theme/dark).

## Example

```css
.card {
	background-color: var(--mx-color-bg-container);
	border-radius: var(--mx-radius-lg);
	box-shadow: var(--mx-shadow-sm);
}

.dropdown-panel {
	background-color: var(--mx-color-bg-container);
	border-radius: var(--mx-radius-base);
	box-shadow: var(--mx-shadow-base);
}

.modal {
	background-color: var(--mx-color-bg-container);
	border-radius: var(--mx-radius-lg);
	box-shadow: var(--mx-shadow-lg);
}
```

Reference shadow tokens only — never hand-write `rgba(0, 0, 0, …)` combinations, because hand-written values do not switch with dark mode.

## Related

- [Back to package overview](/en/api/theme)
- [Radius](/en/api/theme/radius)
- [Dark Mode](/en/api/theme/dark)
