# Overriding the Theme

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

Redefine the same-named `--mx-*` variables in your own stylesheet to re-theme the project: CSS Variables take effect at runtime, no fork needed, and there is no JS theming API.

## When to Use

Use it when the brand color, functional colors or radius must be customized per project; for page-local style differences, do not touch global tokens — write local styles instead.

## How to Override

```css
/* Your business stylesheet: after import '@mengxi-ark/theme' */
:root {
	--mx-color-primary: #0958d9;
	--mx-color-success: #00b42a;
	--mx-radius-base: 4px;
}
```

## Caveats

1. **Only values change, definitions stay**: overriding `--mx-color-primary` does not redefine the `--mx-color-primary-1..10` ramp or the `--mx-gray-1..14` gray scale.
2. **No JS runtime token changes**: theme ships no JS API — re-theming always goes through CSS Variables overrides.
3. **Override derivatives too**: hover / active / selected-tint are separate tokens (`--mx-color-primary-hover / active / bg`); changing only the main color does not update them, so override them as well when they must stay consistent.
4. **Dark mode is a separate set**: `dark.scss` overrides the semantic layer via `[data-theme='dark'], .mx-theme-dark`, which has the same selector specificity as `:root`; load your overrides after theme, and when light and dark need different brand colors, write one block each under `:root` and the dark selector.
5. **Overriding `--mx-*` also affects UI-library components**: `adapters/` maps `--ant-*` / `--el-*` onto `--mx-*`, so UI-library components recolor together with hand-written styles; never edit UI-library variables in the opposite direction.
6. **Never override component-internal class names**: component styles only consume `var(--mx-*)`, so overriding tokens is the single correct hook across the whole site.

## Example

```html
<div class="card">曦舟 MengXi Ark</div>
```

```css
/* 1. Re-theme: redefine same-named variables */
:root {
	--mx-color-primary: #0958d9;
	--mx-color-primary-hover: #003eb3;
	--mx-color-primary-active: #002c8c;
}

/* 2. Provide a separate brand derivative set for dark mode (overrides dark.scss defaults) */
[data-theme='dark'] {
	--mx-color-primary-hover: #3c89e8;
	--mx-color-primary-active: #1554ad;
}

/* 3. Business styles keep consuming tokens with no theme checks */
.card {
	padding: var(--mx-spacing-lg);
	background-color: var(--mx-color-bg-container);
	border: 1px solid var(--mx-color-border-split);
	border-radius: var(--mx-radius-lg);
	box-shadow: var(--mx-shadow-sm);
	color: var(--mx-color-text-primary);
	font-size: var(--mx-font-size-md);
}

.card:hover {
	border-color: var(--mx-color-primary-hover);
}
```

Component and page styles all reference tokens this way; hardcoding color / font-size / spacing literals is forbidden.

## Related

- [Back to package overview](/en/api/theme)
- [Dark Mode](/en/api/theme/dark)
- [Color Palette & Semantic Colors](/en/api/theme/color)
