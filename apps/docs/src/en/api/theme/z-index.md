# Z-Index

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

The library-wide overlay layer table; components must not invent their own layers. For stacked scenarios, adjust by "upper layer = baseline + 10".

## When to Use

Any `z-index` need — sticky headers, dropdowns, popovers, drawers, modals, global messages — takes the matching token; never write magic numbers such as `z-index: 9999`.

## Token Table

| Layer             | Token             | Baseline | Notes                        |
| ----------------- | ----------------- | -------- | ---------------------------- |
| Base content      | `--mx-z-base`     | `0`      | Regular document-flow content |
| Sticky            | `--mx-z-sticky`   | `100`    | Sticky headers, bottom action bars |
| Dropdown / popover | `--mx-z-dropdown` | `1000`   | Dropdown menus, popovers     |
| Drawer            | `--mx-z-drawer`   | `1200`   | Side drawers                 |
| Modal             | `--mx-z-modal`    | `2000`   | Dialog / Modal               |
| Message / notice  | `--mx-z-message`  | `3000`   | Global Message / Notification |

## Stacking Convention

For nested overlays (for example a dropdown opened inside a modal), adjust by "upper layer = baseline + 10" — e.g. a dropdown inside a modal uses `calc(var(--mx-z-modal) + 10)`; keep adding 10 for further nesting, and never jump to values like 9999.

## Example

```css
.app-header {
	position: sticky;
	top: 0;
	z-index: var(--mx-z-sticky);
}

.select-dropdown {
	position: absolute;
	z-index: var(--mx-z-dropdown);
}

.modal-mask {
	position: fixed;
	inset: 0;
	z-index: var(--mx-z-modal);
}

/* A dropdown opened inside a modal: baseline + 10 */
.modal-dropdown {
	position: absolute;
	z-index: calc(var(--mx-z-modal) + 10);
}

.global-message {
	position: fixed;
	z-index: var(--mx-z-message);
}
```

## Related

- [Back to package overview](/en/api/theme)
- [Shadow](/en/api/theme/shadow)
- [Typography](/en/api/theme/typography)
