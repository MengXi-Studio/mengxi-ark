# __PROJECT_NAME__

基于 [曦舟 MengXi Ark](https://github.com/MengXi-Studio/mengxi-ark) 的轻量模式工程（无 runtime 基座）。

## 定位说明

本模板是**最小可运行骨架 + 接入点示例**，不是框架能力全集：只演示每个包最基础的用法，方便直接删改后写业务。
完整能力（组件全量 Props/Slots、hooks 选项、双模式降级、登录会话等）以**文档站**与仓库 `apps/demo-light` 为准：

- 文档站：<https://mengxi-studio.github.io/mengxi-ark/>
- 完整示例：仓库 `apps/demo-light`

## 快速开始

```bash
pnpm install
pnpm dev
```

## 能力地图

| 能力                        | 模板现状                                      | 接入 / 文档                                                                       |
| --------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------- |
| 工具函数 `utils`            | ✅ 示例页使用 `formatMoney`                   | 日期/金额/数组/对象/树/校验/浏览器：[utils API](https://mengxi-studio.github.io/mengxi-ark/api/utils/) |
| Design Token `theme`        | ✅ 入口引入，示例样式全部使用 `--mx-*`        | Token 清单：[theme API](https://mengxi-studio.github.io/mengxi-ark/api/theme/)     |
| 主题覆盖 / 暗色             | ⚪ 仅演示 token 覆盖写法，未做切换器          | [主题覆盖](https://mengxi-studio.github.io/mengxi-ark/api/theme/override) · [暗色](https://mengxi-studio.github.io/mengxi-ark/api/theme/dark) |
| hooks                       | ✅ `useRequest`（loading / error / retry）    | `useTable` / `useForm` / `useAuth` / `useSession` / `useI18n`：[hooks API](https://mengxi-studio.github.io/mengxi-ark/api/hooks/) |
| 通用组件 `components`       | ✅ `EnhanceTable` + `StatusTag`               | `SearchForm` / `MxTreeSelect` / `MxUpload` / `MxDialog` / `MxDrawer` / `EmptyState` / `ResultPage`：[基础组件](https://mengxi-studio.github.io/mengxi-ark/api/base/) |
| 业务组件 `biz-components`   | ✅ `Lov` 独立模式（静态值集）                 | Lov 远程 `lovApi` / `DocumentTable`：[Lov](https://mengxi-studio.github.io/mengxi-ark/api/advanced/lov) · [DocumentTable](https://mengxi-studio.github.io/mengxi-ark/api/advanced/documenttable) |
| 登录 / 会话 / token 刷新    | ❌ 未包含（模板不带账号体系）                 | 用 `useSession` 存取 token + 自有登录页：[useSession](https://mengxi-studio.github.io/mengxi-ark/api/hooks/use-session) |
| UI 适配器（Element Plus）   | ✅ 默认 Ant Design Vue                        | `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())`：[核心概念](https://mengxi-studio.github.io/mengxi-ark/guide/core-concepts) |
| DSL 配置渲染                | ❌ 未包含（需另装 `@mengxi-ark/dsl-render`）   | [DSL 渲染](https://mengxi-studio.github.io/mengxi-ark/dsl/)                        |
| 中台能力（Tab/菜单/模块）   | ❌ 本模板明确不含 runtime                     | 新建时选择「中台基座模板」：[中台指南](https://mengxi-studio.github.io/mengxi-ark/platform/) |

## 入口样式引入（重要）

组件布局样式随包独立 css 产物（Vite lib mode 抽离，不自动注入），需在 `src/main.ts` 按用到的包显式引入：

```ts
import '@mengxi-ark/theme' // Design Token（--mx-* CSS Variables）
import '@mengxi-ark/components/style.css' // 使用 components 组件时
import '@mengxi-ark/biz-components/style.css' // 使用 Lov / DocumentTable 时
import 'ant-design-vue/dist/reset.css' // UI 库 reset 基线（控件样式经 CSS-in-JS 注入）
```

## 主题覆盖

在自有样式表中重定义同名 `--mx-*` 变量即可（运行时覆盖，无需 fork）：

```css
:root {
	--mx-color-primary: #1677ff;
}
```

暗色模式：宿主根节点挂 `data-theme="dark"`。

## 接入建议

1. **登录与会话**：先补登录页与路由守卫，用 `useSession` 保存 token、配置 `refreshFn` 自动刷新。
2. **请求实例注入**：`useRequest` 的 source 由业务传入，把 axios / fetch 封装接到自己的请求层。
3. **按需替换示例页**：`src/App.vue` 只是接入演示，可直接删除页面内容，保留 `main.ts` 的样式引入与 `app.mount`。
4. 需要中台基座（Tab 工作台 / 菜单 / 模块注册）时，改用 `pnpm create mengxi-ark` 选择「中台基座模板」。

## 后续

- AI 用法速查见 `.trae/rules/ark-light.md`；
- 文档站与组件 API 见官方文档；
- 本模板不会随框架能力扩张而堆叠演示代码，能力发现以本文件「能力地图」为入口。
