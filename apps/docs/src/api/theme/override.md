# 业务覆盖

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

在自有样式表中重定义同名 `--mx-*` 变量即可完成品牌换肤，CSS Variables 运行时覆盖生效，无需 fork theme，也没有 JS 改主题的 API。

## 何时使用

品牌主色、功能色、圆角等需要按项目定制时使用；只是页面局部样式差异，不要改全局 token，直接写局部样式。

## 覆盖方式

```css
/* 业务样式表：放在 import '@mengxi-ark/theme' 之后 */
:root {
	--mx-color-primary: #0958d9;
	--mx-color-success: #00b42a;
	--mx-radius-base: 4px;
}
```

## 覆盖注意事项

1. **只影响语义层与基础变量取值**：覆盖 `--mx-color-primary` 不会改动 `--mx-color-primary-1..10` 梯度与 `--mx-gray-1..14` 灰阶的定义。
2. **不支持 JS 运行时改 token**：theme 不提供 JS API，换肤一律走 CSS Variables 覆盖。
3. **派生态要一并覆盖**：hover / active / 选中浅底是独立 token（`--mx-color-primary-hover / active / bg`），只改主色不会自动联动，如需一致请一并覆盖。
4. **暗色是另一套取值**：`dark.scss` 以 `[data-theme='dark'], .mx-theme-dark` 覆盖语义层，选择器特异性与 `:root` 相同；覆盖样式请放在 theme 之后引入，需要亮暗不同品牌色时分别在 `:root` 与暗色选择器下各写一份。
5. **覆盖 `--mx-*` 即可影响 UI 库组件**：`adapters/` 已把 `--ant-*` / `--el-*` 映射到 `--mx-*`，覆盖 token 后 UI 库组件与自研样式同步变色；不要反向去改 UI 库变量。
6. **不要覆盖组件内部类名**：组件样式只消费 `var(--mx-*)`，覆盖 token 是全站唯一正确落点。

## 使用示例

```html
<div class="card">曦舟 MengXi Ark</div>
```

```css
/* 1. 品牌换肤：重定义同名变量 */
:root {
	--mx-color-primary: #0958d9;
	--mx-color-primary-hover: #003eb3;
	--mx-color-primary-active: #002c8c;
}

/* 2. 暗色下单独给一套品牌派生色（dark.scss 默认值会被这里覆盖） */
[data-theme='dark'] {
	--mx-color-primary-hover: #3c89e8;
	--mx-color-primary-active: #1554ad;
}

/* 3. 业务样式继续消费 token，不做任何主题判断 */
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

组件与页面样式均按此方式引用 token，禁止硬编码色值 / 字号 / 间距字面量。

## 相关

- [返回包概览](/api/theme)
- [暗色模式](/api/theme/dark)
- [色板与语义色](/api/theme/color)
