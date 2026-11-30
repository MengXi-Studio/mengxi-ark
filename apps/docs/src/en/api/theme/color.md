# Color Palette & Semantic Colors

> Package: [@mengxi-ark/theme](/en/api/theme) (see the package overview for installation and the category index).

The base layer provides the brand color ramp and the neutral gray scale; the semantic layer names them by purpose. Business styles consume semantic-layer tokens rather than raw ramp steps.

## When to Use

Use these tokens for brand colors, functional colors (success / warning / danger / info) and text, background and border colors; if you only need a one-off color that is not part of the theme, write your own CSS.

## Token Table

### Brand Ramp (Base Layer)

`--mx-color-primary` is the brand color (identical to `--mx-color-primary-6`, seed `#1677ff`); `--mx-color-primary-1..10` is the full ramp from lightest to darkest. This group stays unchanged in dark mode.

| Token                   | Default   | Notes                                  |
| ----------------------- | --------- | -------------------------------------- |
| `--mx-color-primary`    | `#1677ff` | Brand color (= primary-6)              |
| `--mx-color-primary-1`  | `#e6f4ff` | Lightest step, often used as selection background |
| `--mx-color-primary-2`  | `#bae0ff` | Ramp step 2                            |
| `--mx-color-primary-3`  | `#91caff` | Ramp step 3                            |
| `--mx-color-primary-4`  | `#69b1ff` | Ramp step 4                            |
| `--mx-color-primary-5`  | `#4096ff` | Source of semantic `primary-hover`     |
| `--mx-color-primary-6`  | `#1677ff` | Seed color                             |
| `--mx-color-primary-7`  | `#0958d9` | Source of semantic `primary-active`    |
| `--mx-color-primary-8`  | `#003eb3` | Ramp step 8                            |
| `--mx-color-primary-9`  | `#002c8c` | Ramp step 9                            |
| `--mx-color-primary-10` | `#001d66` | Darkest step                           |

### Neutral Gray Scale (Base Layer)

`--mx-gray-1..14` runs from lightest to darkest and stays unchanged across themes.

| Token          | Default   | Notes                      |
| -------------- | --------- | -------------------------- |
| `--mx-gray-1`  | `#ffffff` | Lightest (white)           |
| `--mx-gray-2`  | `#fafafa` | Gray step 2                |
| `--mx-gray-3`  | `#f5f5f5` | Common page background     |
| `--mx-gray-4`  | `#f0f0f0` | Common divider color       |
| `--mx-gray-5`  | `#d9d9d9` | Common border color        |
| `--mx-gray-6`  | `#bfbfbf` | Gray step 6                |
| `--mx-gray-7`  | `#8c8c8c` | Gray step 7                |
| `--mx-gray-8`  | `#595959` | Gray step 8                |
| `--mx-gray-9`  | `#434343` | Gray step 9                |
| `--mx-gray-10` | `#262626` | Gray step 10               |
| `--mx-gray-11` | `#1f1f1f` | Gray step 11               |
| `--mx-gray-12` | `#141414` | Dark container background  |
| `--mx-gray-13` | `#0a0a0a` | Gray step 13               |
| `--mx-gray-14` | `#000000` | Darkest (black)            |

### Functional Color Base Values

These are SCSS base values (`tokens/color.scss`), not CSS variables; only the semantic layer references them:

| Base value    | Value     | Emitted semantic token                   |
| ------------- | --------- | ---------------------------------------- |
| `$mx-success` | `#52c41a` | `--mx-color-success`                     |
| `$mx-warning` | `#faad14` | `--mx-color-warning`                     |
| `$mx-danger`  | `#ff4d4f` | `--mx-color-danger`                      |
| `$mx-info`    | `#1677ff` | `--mx-color-info` (references `$mx-primary-6`) |

### Semantic Layer

Semantic-layer variables are emitted by `semantic.scss` and only reference the base layer — no raw color values. Values below are the light-mode defaults; see [Dark Mode](/en/api/theme/dark) for dark values.

| Token                        | Light value                        | Notes                                       |
| ---------------------------- | ---------------------------------- | ------------------------------------------- |
| `--mx-color-primary-hover`   | `$mx-primary-5` (`#4096ff`)        | Brand hover state (one step lighter)        |
| `--mx-color-primary-active`  | `$mx-primary-7` (`#0958d9`)        | Brand active state (one step darker)        |
| `--mx-color-primary-bg`      | `$mx-primary-1` (`#e6f4ff`)        | Primary tint: selected row / item background |
| `--mx-color-success`         | `#52c41a`                          | Success                                     |
| `--mx-color-warning`         | `#faad14`                          | Warning                                     |
| `--mx-color-danger`          | `#ff4d4f`                          | Danger / error                              |
| `--mx-color-info`            | `#1677ff`                          | Info                                        |
| `--mx-color-text-primary`    | `rgba(0, 0, 0, 0.88)`              | Primary body text                           |
| `--mx-color-text-secondary`  | `rgba(0, 0, 0, 0.65)`              | Secondary text, hints                       |
| `--mx-color-text-disabled`   | `rgba(0, 0, 0, 0.25)`              | Disabled text                               |
| `--mx-color-text-inverse`    | `#ffffff`                          | Inverse text on primary / functional fills  |
| `--mx-color-bg-container`    | `$mx-gray-1` (`#ffffff`)           | Container background (cards, panels)        |
| `--mx-color-bg-layout`       | `$mx-gray-3` (`#f5f5f5`)           | Page layout background                      |
| `--mx-color-bg-hover`        | `rgba(0, 0, 0, 0.06)`              | Hover background                            |
| `--mx-color-bg-disabled`     | `rgba(0, 0, 0, 0.04)`              | Disabled background                         |
| `--mx-color-border-base`     | `$mx-gray-5` (`#d9d9d9`)           | Regular border                              |
| `--mx-color-border-split`    | `$mx-gray-4` (`#f0f0f0`)           | Divider / light border                      |

## Example

```css
.notice {
	padding: var(--mx-spacing-md);
	background-color: var(--mx-color-bg-container);
	border-left: 3px solid var(--mx-color-primary);
	border-radius: var(--mx-radius-base);
	color: var(--mx-color-text-secondary);
}

.notice--success {
	border-left-color: var(--mx-color-success);
	color: var(--mx-color-text-primary);
}

.table-row--selected {
	background-color: var(--mx-color-primary-bg);
}

.badge {
	background-color: var(--mx-color-danger);
	color: var(--mx-color-text-inverse);
}
```

## Related

- [Back to package overview](/en/api/theme)
- [Spacing](/en/api/theme/spacing)
- [Overriding the Theme](/en/api/theme/override)
