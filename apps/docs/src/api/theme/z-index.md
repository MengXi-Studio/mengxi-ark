# z-index 层级

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

全库统一的浮层层级表，组件禁止自造层级；叠加场景按「上层 = 基准 + 10」微调。

## 何时使用

吸顶头部、下拉、气泡、抽屉、模态框、全局消息等需要 `z-index` 的场景一律取对应 token；不要写 `z-index: 9999` 这类魔法数字。

## Token 表

| 层级      | Token             | 基准值 | 说明                     |
| --------- | ----------------- | ------ | ------------------------ |
| 基础内容  | `--mx-z-base`     | `0`    | 常规文档流内容           |
| 吸顶/吸底 | `--mx-z-sticky`   | `100`  | sticky 头部、底部操作栏  |
| 下拉/浮层 | `--mx-z-dropdown` | `1000` | 下拉菜单、气泡、Popover  |
| 抽屉      | `--mx-z-drawer`   | `1200` | 侧边抽屉                 |
| 模态框    | `--mx-z-modal`    | `2000` | Dialog / Modal           |
| 消息/通知 | `--mx-z-message`  | `3000` | 全局 Message / Notification |

## 叠放微调约定

组件叠加场景（如弹窗内再弹下拉）按「上层 = 基准 + 10」微调，例如弹窗内的下拉 `calc(var(--mx-z-modal) + 10)`；继续叠加依次 +10，禁止直接跳到 9999 之类的值。

## 使用示例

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

/* 弹窗内部再开下拉：基准 + 10 */
.modal-dropdown {
	position: absolute;
	z-index: calc(var(--mx-z-modal) + 10);
}

.global-message {
	position: fixed;
	z-index: var(--mx-z-message);
}
```

## 相关

- [返回包概览](/api/theme)
- [阴影](/api/theme/shadow)
- [字体排版](/api/theme/typography)
