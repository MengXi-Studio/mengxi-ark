# @mengxi-ark/theme

纯样式层 Design Token 包：不含 Vue 组件、不含 JS 逻辑，全部以 `--mx-*` CSS Variables 输出，业务项目只需引入一个入口文件。

## 适用场景

**何时用**：需要全站统一的色板 / 间距 / 圆角 / 阴影 / 层级规范；需要开箱即用的暗色模式；需要不 fork 源码的品牌换肤（覆盖同名变量）；组件与页面样式需要与 UI 库视觉一致（配合 adapters 桥接）。

**何时不用**：只需要单点样式微调、不想引入全量变量体系（直接写项目自有 CSS 即可）；需要 JS 运行时动态改主题（theme 不提供 JS API，换肤一律走 CSS Variables 覆盖）。

```bash
pnpm add @mengxi-ark/theme
```

## 引入方式

应用入口引入一次（ESM 产物即 CSS 文件）：

```ts
import '@mengxi-ark/theme'
```

## Token 类目

| 类目         | 子页                                       | 一句话说明                                                                                       |
| ------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| 色板与语义色 | [色板与语义色](/api/theme/color)           | 品牌色梯度 `--mx-color-primary-1..10`、灰阶 `--mx-gray-1..14`，以及文本 / 背景 / 边框 / 功能色语义 |
| 间距         | [间距](/api/theme/spacing)                 | `--mx-spacing-xs / sm / md / lg / xl` 五档间距梯度                                                |
| 圆角         | [圆角](/api/theme/radius)                  | `--mx-radius-sm / base / lg / round` 四档圆角                                                     |
| 阴影         | [阴影](/api/theme/shadow)                  | `--mx-shadow-sm / base / lg` 三级阴影，暗色下自动加深                                             |
| 字体排版     | [字体排版](/api/theme/typography)          | 字号 `--mx-font-size-xs..xl`、行高、字重与字体族 token                                            |
| 层级         | [z-index 层级](/api/theme/z-index)         | 全库统一的浮层层级表与「基准 + 10」叠加微调约定                                                   |
| 暗色模式     | [暗色模式](/api/theme/dark)                | `data-theme="dark"` / `.mx-theme-dark` 下的语义层与阴影覆盖值                                     |
| 业务覆盖     | [业务覆盖](/api/theme/override)            | 重定义同名 `--mx-*` 变量完成品牌换肤，无需 fork                                                   |

> 入口 `index.scss` 还会引入 `base.scss`（reset、排版、`.mx-empty` 空状态、`.mx-loading` 加载范式），随包自动生效，无独立子页。

分层约定：基础层（色板 / 梯度）与语义层两级，语义层变量引用基础层，禁止直写色值；组件样式只允许消费 `var(--mx-*)`。

## 学习路径

按「先能写页面 → 再做细节 → 最后做换肤与桥接」推进：

1. **入门**：[色板与语义色](/api/theme/color) → [间距](/api/theme/spacing) → [圆角](/api/theme/radius)：覆盖日常页面绝大多数取色、留白与形状需求。
2. **进阶**：[阴影](/api/theme/shadow) → [字体排版](/api/theme/typography) → [z-index 层级](/api/theme/z-index)：处理浮层抬升、排版节奏与叠放顺序。
3. **精通**：[暗色模式](/api/theme/dark) → [业务覆盖](/api/theme/override)：掌握亮暗两套语义取值，并通过覆盖 token 完成品牌换肤；配合 `adapters/` 把 `--ant-*` / `--el-*` 桥接到 `--mx-*`，保证 UI 库组件与自研样式视觉一致。

## 使用示例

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

组件与页面样式均按此方式引用 token，禁止硬编码色值 / 字号 / 间距字面量。

## 相关教程

- [核心概念](/guide/core-concepts)：两级 token（基础层 → 语义层）、暗色切换与 UI 库变量桥接的体系说明；
- [迁移指南](/guide/migration)：`--mx-*` 与 `--ant-*` / `--el-*` 的映射关系与存量样式替换落点。
