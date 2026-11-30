# 色板与语义色

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

基础层提供品牌色梯度与中性灰阶，语义层在其上按用途命名；业务样式消费语义层 token，不直接引用梯度刻度。

## 何时使用

需要品牌色、功能色（成功 / 警告 / 危险 / 提示）以及文本、背景、边框色统一取值时使用；只想改某个元素的颜色且不参与主题体系时，直接写项目自有 CSS 即可。

## Token 表

### 品牌色梯度（基础层）

`--mx-color-primary` 是品牌主色（等同 `--mx-color-primary-6`，seed `#1677ff`）；`--mx-color-primary-1..10` 为完整梯度，由浅到深。暗色模式下该组保持不变。

| Token                   | 默认值    | 说明                         |
| ----------------------- | --------- | ---------------------------- |
| `--mx-color-primary`    | `#1677ff` | 品牌主色（= primary-6）      |
| `--mx-color-primary-1`  | `#e6f4ff` | 最浅一档，常用于选中底色     |
| `--mx-color-primary-2`  | `#bae0ff` | 梯度 2                       |
| `--mx-color-primary-3`  | `#91caff` | 梯度 3                       |
| `--mx-color-primary-4`  | `#69b1ff` | 梯度 4                       |
| `--mx-color-primary-5`  | `#4096ff` | 语义层 `primary-hover` 取值  |
| `--mx-color-primary-6`  | `#1677ff` | seed 主色                    |
| `--mx-color-primary-7`  | `#0958d9` | 语义层 `primary-active` 取值 |
| `--mx-color-primary-8`  | `#003eb3` | 梯度 8                       |
| `--mx-color-primary-9`  | `#002c8c` | 梯度 9                       |
| `--mx-color-primary-10` | `#001d66` | 最深一档                     |

### 中性灰阶（基础层）

`--mx-gray-1..14` 由浅到深，主题切换时保持不变。

| Token           | 默认值    | 说明             |
| --------------- | --------- | ---------------- |
| `--mx-gray-1`   | `#ffffff` | 最浅（白）       |
| `--mx-gray-2`   | `#fafafa` | 灰阶 2           |
| `--mx-gray-3`   | `#f5f5f5` | 页面底色常见取值 |
| `--mx-gray-4`   | `#f0f0f0` | 分割线常见取值   |
| `--mx-gray-5`   | `#d9d9d9` | 边框常见取值     |
| `--mx-gray-6`   | `#bfbfbf` | 灰阶 6           |
| `--mx-gray-7`   | `#8c8c8c` | 灰阶 7           |
| `--mx-gray-8`   | `#595959` | 灰阶 8           |
| `--mx-gray-9`   | `#434343` | 灰阶 9           |
| `--mx-gray-10`  | `#262626` | 灰阶 10          |
| `--mx-gray-11`  | `#1f1f1f` | 灰阶 11          |
| `--mx-gray-12`  | `#141414` | 暗色容器底色     |
| `--mx-gray-13`  | `#0a0a0a` | 灰阶 13          |
| `--mx-gray-14`  | `#000000` | 最深（黑）       |

### 功能色基础值

以下为 SCSS 基础值（`tokens/color.scss`），不作为 CSS 变量直接输出，仅由语义层引用：

| 基础值        | 值        | 输出的语义 token                        |
| ------------- | --------- | --------------------------------------- |
| `$mx-success` | `#52c41a` | `--mx-color-success`                    |
| `$mx-warning` | `#faad14` | `--mx-color-warning`                    |
| `$mx-danger`  | `#ff4d4f` | `--mx-color-danger`                     |
| `$mx-info`    | `#1677ff` | `--mx-color-info`（引用 `$mx-primary-6`） |

### 语义层

语义层变量由 `semantic.scss` 输出，只引用基础层，不直写色值；下图为亮色默认值，暗色取值见[暗色模式](/api/theme/dark)。

| Token                         | 亮色取值                          | 说明                                     |
| ----------------------------- | --------------------------------- | ---------------------------------------- |
| `--mx-color-primary-hover`    | `$mx-primary-5`（`#4096ff`）      | 品牌色 hover 态（浅一档）                |
| `--mx-color-primary-active`   | `$mx-primary-7`（`#0958d9`）      | 品牌色 active 态（深一档）               |
| `--mx-color-primary-bg`       | `$mx-primary-1`（`#e6f4ff`）      | primary 浅底：选中行 / 选中项背景        |
| `--mx-color-success`          | `#52c41a`                         | 成功                                     |
| `--mx-color-warning`          | `#faad14`                         | 警告                                     |
| `--mx-color-danger`           | `#ff4d4f`                         | 危险 / 错误                              |
| `--mx-color-info`             | `#1677ff`                         | 提示 / 信息                              |
| `--mx-color-text-primary`     | `rgba(0, 0, 0, 0.88)`             | 正文主文本                               |
| `--mx-color-text-secondary`   | `rgba(0, 0, 0, 0.65)`             | 次要文本、说明                           |
| `--mx-color-text-disabled`    | `rgba(0, 0, 0, 0.25)`             | 禁用文本                                 |
| `--mx-color-text-inverse`     | `#ffffff`                         | 反白文字：primary / 功能色底上的文字     |
| `--mx-color-bg-container`     | `$mx-gray-1`（`#ffffff`）         | 容器背景（卡片、面板）                   |
| `--mx-color-bg-layout`        | `$mx-gray-3`（`#f5f5f5`）         | 页面布局底色                             |
| `--mx-color-bg-hover`         | `rgba(0, 0, 0, 0.06)`             | 悬停背景                                 |
| `--mx-color-bg-disabled`      | `rgba(0, 0, 0, 0.04)`             | 禁用背景                                 |
| `--mx-color-border-base`      | `$mx-gray-5`（`#d9d9d9`）         | 常规边框                                 |
| `--mx-color-border-split`     | `$mx-gray-4`（`#f0f0f0`）         | 分割线 / 浅边框                          |

## 使用示例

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

## 相关

- [返回包概览](/api/theme)
- [间距](/api/theme/spacing)
- [业务覆盖](/api/theme/override)
