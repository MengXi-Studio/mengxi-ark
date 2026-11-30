# 阴影

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

三级阴影，用于表达元素相对页面的抬升层级；暗色模式下自动换成加深版本，无需业务判断主题。

## 何时使用

卡片、下拉面板、弹窗等需要「浮起来」的容器使用；分隔关系能用边框表达时优先用边框，避免阴影滥用。

## Token 表

| Token             | 默认值（亮色三层叠加）                                                                                                                                                                          | 说明                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `--mx-shadow-sm`  | `0 1px 2px 0 rgba(0, 0, 0, 0.03)`<br>`0 1px 6px -1px rgba(0, 0, 0, 0.02)`<br>`0 2px 4px 0 rgba(0, 0, 0, 0.02)`                                                                                 | 轻量抬升：卡片、输入框       |
| `--mx-shadow-base`| `0 3px 6px -4px rgba(0, 0, 0, 0.12)`<br>`0 6px 16px 0 rgba(0, 0, 0, 0.08)`<br>`0 9px 28px 8px rgba(0, 0, 0, 0.05)`                                                                              | 浮层：下拉、气泡、悬浮面板   |
| `--mx-shadow-lg`  | `0 6px 16px -8px rgba(0, 0, 0, 0.32)`<br>`0 9px 28px 0 rgba(0, 0, 0, 0.24)`<br>`0 12px 48px 16px rgba(0, 0, 0, 0.16)`                                                                          | 高层浮层：模态框、抽屉       |

暗色下三个 token 分别被替换为透明度更高的版本（阴影加深），色板与间距不受影响，详见[暗色模式](/api/theme/dark)。

## 使用示例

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

阴影只引用 token，不要手写 `rgba(0, 0, 0, …)` 组合——手写值不会随暗色模式切换。

## 相关

- [返回包概览](/api/theme)
- [圆角](/api/theme/radius)
- [暗色模式](/api/theme/dark)
