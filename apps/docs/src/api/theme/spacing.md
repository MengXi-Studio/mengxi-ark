# 间距

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

五档间距梯度，用于 `padding` / `margin` / `gap`，保证全站留白节奏一致。

## 何时使用

布局留白、组件内边距、元素间隔需要统一取值时使用；不要在业务样式里写 `padding: 13px` 这类字面量。

## Token 表

| Token             | 默认值 | 说明                                     |
| ----------------- | ------ | ---------------------------------------- |
| `--mx-spacing-xs` | `4px`  | 紧凑间距：标签与图标、相邻小元素         |
| `--mx-spacing-sm` | `8px`  | 小间距：按钮组、表单项内部元素           |
| `--mx-spacing-md` | `12px` | 中间距：卡片内边距、表单行距             |
| `--mx-spacing-lg` | `16px` | 大间距：容器内边距、区块内元素           |
| `--mx-spacing-xl` | `24px` | 特大间距：页面分区间隔、区块外边距       |

间距与颜色无关，不区分亮暗主题。

## 使用示例

```css
.toolbar {
	display: flex;
	align-items: center;
	gap: var(--mx-spacing-sm);
	padding: var(--mx-spacing-md) var(--mx-spacing-lg);
}

.card {
	padding: var(--mx-spacing-lg);
}

.section + .section {
	margin-top: var(--mx-spacing-xl);
}

.tag {
	margin-right: var(--mx-spacing-xs);
}
```

## 相关

- [返回包概览](/api/theme)
- [色板与语义色](/api/theme/color)
- [圆角](/api/theme/radius)
