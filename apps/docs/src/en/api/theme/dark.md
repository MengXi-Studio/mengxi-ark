# Dark Mode

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

Attach `data-theme="dark"` (or `.mx-theme-dark`) to the host root node to switch to dark mode: only semantic-layer variables and shadows are overridden, while the base palette stays unchanged.

## When to Use

Use it for night mode or a dark workbench; the host decides when to switch — theme exposes no JS theming API, switching is just adding a marker to the root node.

## Enabling Dark Mode

```ts
document.documentElement.dataset.theme = 'dark' // pass '' to restore light mode
```

```html
<body data-theme="dark">
	<!-- or <body class="mx-theme-dark"> -->
</body>
```

## Overridden Tokens

Dark mode only overrides the semantic layer and shadows; the table lists the dark values (`dark.scss`):

| Token                       | Dark value                   | Notes                            |
| --------------------------- | ---------------------------- | -------------------------------- |
| `--mx-color-primary-hover`  | `#3c89e8`                    | Brand hover state                |
| `--mx-color-primary-active` | `#1554ad`                    | Brand active state               |
| `--mx-color-primary-bg`     | `#111a2e`                    | Primary tint (selected row background) |
| `--mx-color-success`        | `#49aa19`                    | Success                          |
| `--mx-color-warning`        | `#d89614`                    | Warning                          |
| `--mx-color-danger`         | `#d32029`                    | Danger / error                   |
| `--mx-color-info`           | `#1668dc`                    | Info                             |
| `--mx-color-text-primary`   | `rgba(255, 255, 255, 0.85)`  | Primary body text                |
| `--mx-color-text-secondary` | `rgba(255, 255, 255, 0.65)`  | Secondary text                   |
| `--mx-color-text-disabled`  | `rgba(255, 255, 255, 0.25)`  | Disabled text                    |
| `--mx-color-text-inverse`   | `#ffffff`                    | Inverse text                     |
| `--mx-color-bg-container`   | `#141414` (gray-12)          | Container background             |
| `--mx-color-bg-layout`      | `#000000`                    | Page layout background           |
| `--mx-color-bg-hover`       | `#1f1f1f` (gray-11)          | Hover background                 |
| `--mx-color-bg-disabled`    | `rgba(255, 255, 255, 0.08)`  | Disabled background              |
| `--mx-color-border-base`    | `#424242`                    | Regular border                   |
| `--mx-color-border-split`   | `#333333`                    | Divider / light border           |
| `--mx-shadow-sm`            | Deepened light version       | Light elevation                  |
| `--mx-shadow-base`          | Deepened light version       | Overlays                         |
| `--mx-shadow-lg`            | Deepened light version       | High overlays                    |

Unchanged in dark mode: `--mx-color-primary`, `--mx-color-primary-1..10`, `--mx-gray-1..14`, and all spacing / radius / font-size / z-index tokens.

## Example

```css
.panel {
	background-color: var(--mx-color-bg-container);
	color: var(--mx-color-text-primary);
	border: 1px solid var(--mx-color-border-split);
	box-shadow: var(--mx-shadow-sm);
}

/* Dark-specific tweaks live in the same selector scope — no JS checks */
[data-theme='dark'] .panel {
	border-color: var(--mx-color-border-base);
}
```

Styles that use `var(--mx-*)` need no theme awareness — switching between light and dark just works. If you hardcode colors or compose custom shadows, provide values separately inside the dark selector.

## Related

- [Back to package overview](/en/api/theme)
- [Overriding the Theme](/en/api/theme/override)
- [Shadow](/en/api/theme/shadow)
