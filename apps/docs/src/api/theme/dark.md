# 暗色模式

> 所属包：[@mengxi-ark/theme](/api/theme)（安装与分类总览见包概览）。

宿主根节点挂 `data-theme="dark"`（或 `.mx-theme-dark`）即切换暗色：只覆盖语义层变量与阴影，基础色板保持不变。

## 何时使用

需要夜间模式或深色工作台时使用；由宿主决定何时切换，theme 不提供 JS 主题 API，切换只是给根节点加标记。

## 开启方式

```ts
document.documentElement.dataset.theme = 'dark' // 传 '' 恢复亮色
```

```html
<body data-theme="dark">
	<!-- 或 <body class="mx-theme-dark"> -->
</body>
```

## 覆盖的 token

暗色只覆盖语义层与阴影，下表为暗色取值（`dark.scss`）：

| Token                      | 暗色取值                     | 说明                             |
| -------------------------- | ---------------------------- | -------------------------------- |
| `--mx-color-primary-hover` | `#3c89e8`                    | 品牌色 hover 态                  |
| `--mx-color-primary-active`| `#1554ad`                    | 品牌色 active 态                 |
| `--mx-color-primary-bg`    | `#111a2e`                    | primary 浅底（选中行背景）       |
| `--mx-color-success`       | `#49aa19`                    | 成功                             |
| `--mx-color-warning`       | `#d89614`                    | 警告                             |
| `--mx-color-danger`        | `#d32029`                    | 危险 / 错误                      |
| `--mx-color-info`          | `#1668dc`                    | 提示 / 信息                      |
| `--mx-color-text-primary`  | `rgba(255, 255, 255, 0.85)`  | 正文主文本                       |
| `--mx-color-text-secondary`| `rgba(255, 255, 255, 0.65)`  | 次要文本                         |
| `--mx-color-text-disabled` | `rgba(255, 255, 255, 0.25)`  | 禁用文本                         |
| `--mx-color-text-inverse`  | `#ffffff`                    | 反白文字                         |
| `--mx-color-bg-container`  | `#141414`（gray-12）         | 容器背景                         |
| `--mx-color-bg-layout`     | `#000000`                    | 页面布局底色                     |
| `--mx-color-bg-hover`      | `#1f1f1f`（gray-11）         | 悬停背景                         |
| `--mx-color-bg-disabled`   | `rgba(255, 255, 255, 0.08)`  | 禁用背景                         |
| `--mx-color-border-base`   | `#424242`                    | 常规边框                         |
| `--mx-color-border-split`  | `#333333`                    | 分割线 / 浅边框                  |
| `--mx-shadow-sm`           | 亮色版本加深透明度           | 轻量抬升                         |
| `--mx-shadow-base`         | 亮色版本加深透明度           | 浮层                             |
| `--mx-shadow-lg`           | 亮色版本加深透明度           | 高层浮层                         |

不随暗色变化：`--mx-color-primary`、`--mx-color-primary-1..10`、`--mx-gray-1..14`、间距 / 圆角 / 字号 / 层级全部 token。

## 使用示例

```css
.panel {
	background-color: var(--mx-color-bg-container);
	color: var(--mx-color-text-primary);
	border: 1px solid var(--mx-color-border-split);
	box-shadow: var(--mx-shadow-sm);
}

/* 需要针对暗色补充的样式，用同一选择器作用域，不要 JS 判断 */
[data-theme='dark'] .panel {
	border-color: var(--mx-color-border-base);
}
```

业务样式写 `var(--mx-*)` 时无需感知主题：亮暗切换自动生效。若自写了固定色值或自定义阴影，需要在暗色选择器内单独给出取值。

## 相关

- [返回包概览](/api/theme)
- [业务覆盖](/api/theme/override)
- [阴影](/api/theme/shadow)
