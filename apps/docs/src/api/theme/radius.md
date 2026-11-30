# 圆角

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

四档圆角梯度，覆盖从标签到胶囊按钮的常见形状；`round` 取极大值，由浏览器按元素尺寸收敛为半圆 / 圆形。

## 何时使用

给容器、按钮、标签、头像设置圆角时使用；需要与设计稿完全一致的异形圆角再写具体像素。

## Token 表

| Token               | 默认值   | 说明                             |
| ------------------- | -------- | -------------------------------- |
| `--mx-radius-sm`    | `4px`    | 小圆角：标签、输入框内元素       |
| `--mx-radius-base`  | `6px`    | 基础圆角：按钮、输入框、下拉面板 |
| `--mx-radius-lg`    | `8px`    | 大圆角：卡片、弹窗、抽屉         |
| `--mx-radius-round` | `9999px` | 胶囊 / 圆形：头像、胶囊按钮      |

## 使用示例

```css
.button {
	border-radius: var(--mx-radius-base);
}

.card {
	border-radius: var(--mx-radius-lg);
}

.tag {
	border-radius: var(--mx-radius-sm);
}

.avatar {
	width: 32px;
	height: 32px;
	border-radius: var(--mx-radius-round);
}
```

## 相关

- [返回包概览](/api/theme)
- [间距](/api/theme/spacing)
- [阴影](/api/theme/shadow)
