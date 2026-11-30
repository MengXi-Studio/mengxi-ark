# @mengxi-ark/utils

纯函数工具库：仅原生 TypeScript，无 Vue 依赖、无 UI、无副作用，兼容 Web 与 Node 脚本导入，Tree-Shaking 友好（按需导入单一函数即可）。

## 适用场景

**何时用**：金额 / 日期 / 字典值的展示格式化，树形数据（菜单 / 组织）的遍历过滤映射，深拷贝与对象合并，手机号 / 邮箱 / 身份证的本地轻量校验，CSV 导出与 URL 参数读取——这些与 Vue 无关的纯逻辑都应收敛到 utils，保证可在 Web
/ Node / 单测中复用。

**何时不用**：需要响应式状态的请求 / 表格 / 权限逻辑（交给 [hooks](/api/hooks)）；带 UI 形态的能力（交给 components）；依赖浏览器 DOM 副作用的复杂场景（utils 的 browser 类仅做轻量封装，Node 环境安全降级）。

```bash
pnpm add @mengxi-ark/utils
```

```ts
import { formatMoney, unique } from '@mengxi-ark/utils'

formatMoney(1234567.891) // '¥1,234,567.89'
unique([1, 2, 2, 3]) // [1, 2, 3]
```

## 分类索引

| 功能点       | 页面                                          | 说明                                                                                     |
| ------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 数据格式化   | [数据格式化（format）](/api/utils/format)     | formatDate / formatMoney / formatNumber / formatDict：日期、金额、千分位与字典文案格式化 |
| 数组         | [数组（array）](/api/utils/array)             | unique / groupBy / chunk：去重、分组与分块                                               |
| 对象         | [对象（object）](/api/utils/object)           | deepClone / merge / omit / pick：深拷贝、深合并与键筛选                                  |
| 树操作       | [树操作（tree）](/api/utils/tree)             | forEachTree / mapTree / findTree / filterTree：菜单 / 组织树的遍历、映射、查找与过滤     |
| 浏览器工具   | [浏览器工具（browser）](/api/utils/browser)   | download / exportCsv / getUrlParam：下载、CSV 导出与 URL 参数读取（Node 环境安全降级）   |
| 校验         | [校验（validate）](/api/utils/validate)       | isPhone / isEmail / isIdCard / isEmpty：手机号、邮箱、身份证与空值判断                   |

## 学习路径

按「入门 → 进阶 → 精通」顺序阅读，先覆盖高频的展示层格式化与数据变换，再进入递归结构与带环境差异的浏览器工具，最后把校验与上层能力串联起来。

1. **入门**：从 [数据格式化](/api/utils/format) 开始，接着读 [数组](/api/utils/array) 与 [对象](/api/utils/object)——覆盖列表金额 / 时间展示、去重分组与深拷贝合并，是日常业务使用频率最高的部分。
2. **进阶**：阅读 [树操作](/api/utils/tree) 与 [浏览器工具](/api/utils/browser)——处理菜单 / 组织等递归结构的遍历过滤，以及下载、CSV 导出、URL 参数读取这类带环境差异的场景（browser 类在 Node 环境安全降级）。
3. **精通**：吃透 [校验](/api/utils/validate)，并与上层能力配合——把校验规则前置到表单流程（[hooks](/api/hooks) 的 useForm），把格式化结果直接喂给表格列渲染（[EnhanceTable](/api/advanced/enhancetable)）。

## 相关教程

- [核心概念](/guide/core-concepts)：utils 在分层架构中的定位（最底层纯函数层，不依赖任何上层包）；
- [快速上手](/guide/getting-started)：三个基础包的最小可运行组合。
