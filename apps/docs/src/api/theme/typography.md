# 字体排版

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

字号 / 行高 / 字重 / 字体族四类 token，覆盖页面标题、正文、辅助文字与代码。字体族 token 保留多词字体名的引号，可直接用于 `font-family`。

## 何时使用

设置标题、正文、辅助文字的字号与字重，或为代码块、内联代码切换等宽字体时使用；需要特殊字距、非常规字号再写具体值。

## Token 表

### 字号

| Token              | 默认值 | 说明                     |
| ------------------ | ------ | ------------------------ |
| `--mx-font-size-xs`| `12px` | 辅助说明、标签、角标     |
| `--mx-font-size-sm`| `14px` | 正文默认字号             |
| `--mx-font-size-md`| `16px` | 稍大正文、卡片标题       |
| `--mx-font-size-lg`| `20px` | 区块标题                 |
| `--mx-font-size-xl`| `24px` | 页面主标题               |

### 行高

无单位数值，按当前字号计算：

| Token                  | 默认值   | 说明             |
| ---------------------- | -------- | ---------------- |
| `--mx-line-height-sm`  | `1.4`    | 紧凑行高         |
| `--mx-line-height-base`| `1.5715` | 正文默认行高     |
| `--mx-line-height-lg`  | `1.8`    | 大字号标题行高   |

### 字重

| Token                      | 默认值 | 说明           |
| -------------------------- | ------ | -------------- |
| `--mx-font-weight-normal`  | `400`  | 常规文本       |
| `--mx-font-weight-medium`  | `500`  | 强调文本       |
| `--mx-font-weight-bold`    | `600`  | 标题           |

### 字体族

| Token                  | 默认值         | 说明                     |
| ---------------------- | -------------- | ------------------------ |
| `--mx-font-family-base`| 系统字体栈     | 正文与标题（完整值见下） |
| `--mx-font-family-code`| 等宽字体栈     | 代码、快捷键、数字列     |

完整取值（`tokens/typography.scss`）：

```css
:root {
	--mx-font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
		'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans', sans-serif, 'Apple Color Emoji',
		'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
	--mx-font-family-code: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;
}
```

基础样式（`base.scss`）已把 `body` 的字体族、字号、行高绑定到上述 token，业务只需为标题、代码等局部元素覆盖。

## 使用示例

```css
.page-title {
	font-family: var(--mx-font-family-base);
	font-size: var(--mx-font-size-xl);
	font-weight: var(--mx-font-weight-bold);
	line-height: var(--mx-line-height-lg);
	color: var(--mx-color-text-primary);
}

.section-title {
	font-size: var(--mx-font-size-lg);
	font-weight: var(--mx-font-weight-medium);
	line-height: var(--mx-line-height-base);
}

.hint {
	font-size: var(--mx-font-size-xs);
	color: var(--mx-color-text-secondary);
}

.inline-code {
	font-family: var(--mx-font-family-code);
	font-size: var(--mx-font-size-sm);
}
```

## 相关

- [返回包概览](/api/theme)
- [z-index 层级](/api/theme/z-index)
- [色板与语义色](/api/theme/color)
