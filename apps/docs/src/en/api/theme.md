# @mengxi-ark/theme

Pure style-layer Design Token package: no Vue components, no JS logic — everything is output as `--mx-*` CSS Variables, and business projects only need to import a single entry file.

## Use Cases

**When to use**: site-wide unified color / spacing / radius / shadow / z-index conventions; dark mode out of the box; brand re-theming without forking the source (override the same-named variables); component and page
styles that must stay visually consistent with the UI library (with the adapters bridging).

**When not to use**: single-point style tweaks where you don't want the full variable system (just write your project's own CSS); dynamic theming driven from JS (theme ships no JS API — re-theming always goes through CSS
Variables overrides).

```bash
pnpm add @mengxi-ark/theme
```

## Importing

Import once at the application entry (the ESM output is the CSS file itself):

```ts
import '@mengxi-ark/theme'
```

## Token Categories

| Category                     | Page                                             | Summary                                                                                                          |
| ---------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Color palette & semantics    | [Color Palette & Semantic Colors](/en/api/theme/color) | Brand ramp `--mx-color-primary-1..10`, gray scale `--mx-gray-1..14`, plus text / background / border / functional semantics |
| Spacing                      | [Spacing](/en/api/theme/spacing)                 | The five-step `--mx-spacing-xs / sm / md / lg / xl` ramp                                                         |
| Radius                       | [Radius](/en/api/theme/radius)                   | The four-step `--mx-radius-sm / base / lg / round` ramp                                                          |
| Shadow                       | [Shadow](/en/api/theme/shadow)                   | `--mx-shadow-sm / base / lg`, automatically deepened in dark mode                                                |
| Typography                   | [Typography](/en/api/theme/typography)           | Font size `--mx-font-size-xs..xl`, line height, font weight and font family tokens                               |
| Z-index                      | [Z-Index](/en/api/theme/z-index)                 | The library-wide overlay layer table and the "baseline + 10" stacking convention                                 |
| Dark mode                    | [Dark Mode](/en/api/theme/dark)                  | Semantic-layer and shadow values under `data-theme="dark"` / `.mx-theme-dark`                                    |
| Overrides                    | [Overriding the Theme](/en/api/theme/override)   | Re-theme by redefining same-named `--mx-*` variables, no fork needed                                             |

> The entry `index.scss` also pulls in `base.scss` (reset, typography, the `.mx-empty` empty state and the `.mx-loading` loading pattern); it applies automatically and has no dedicated page.

Layering convention: two levels — the base layer (palette / ramps) and the semantic layer. Semantic-layer variables reference the base layer, and writing raw color values directly is forbidden; component styles may only
consume `var(--mx-*)`.

## Learning Path

Follow "write pages first → refine details → finish with theming and bridging":

1. **Beginner**: [Color Palette & Semantic Colors](/en/api/theme/color) → [Spacing](/en/api/theme/spacing) → [Radius](/en/api/theme/radius): covers the vast majority of everyday color, whitespace and shape needs.
2. **Intermediate**: [Shadow](/en/api/theme/shadow) → [Typography](/en/api/theme/typography) → [Z-Index](/en/api/theme/z-index): handles overlay elevation, typographic rhythm and stacking order.
3. **Advanced**: [Dark Mode](/en/api/theme/dark) → [Overriding the Theme](/en/api/theme/override): master both light and dark semantic values, re-theme by overriding tokens, and use `adapters/` to bridge `--ant-*` / `--el-*` onto `--mx-*` so UI-library components and hand-written styles stay visually consistent.

## Usage Example

```html
<div class="card">曦舟 MengXi Ark</div>
```

```css
.card {
	padding: var(--mx-spacing-lg);
	background-color: var(--mx-color-bg-container);
	border: 1px solid var(--mx-color-border-split);
	border-radius: var(--mx-radius-lg);
	box-shadow: var(--mx-shadow-sm);
	color: var(--mx-color-text-primary);
	font-size: var(--mx-font-size-md);
}
```

Component and page styles all reference tokens this way; hardcoding color / font-size / spacing literals is forbidden.

## Related Tutorials

- [Core Concepts](/en/guide/core-concepts): the two-level token system (base layer → semantic layer), dark-mode switching and UI-library variable bridging;
- [Migration Guide](/en/guide/migration): the mapping between `--mx-*` and `--ant-*` / `--el-*`, and where to replace legacy styles.
