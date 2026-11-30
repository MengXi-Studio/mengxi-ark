# 安装

曦舟以 npm 包分发，没有必须整体引入的「全家桶」入口：装哪些包、样式怎么引，取决于你要用到哪一层能力。本页覆盖环境要求、两种安装方式与入口样式接线，装完即可进入[快速上手](/guide/getting-started)。

## 环境要求

| 依赖                | 版本        | 是否必需     | 说明                                                       |
| ------------------- | ----------- | ------------ | ---------------------------------------------------------- |
| Node.js             | `>= 22`     | 必需         | 脚手架模板与 Vite 8 的运行要求                             |
| pnpm                | 最新稳定版  | 推荐         | 脚手架命令为 `pnpm create`，使用其他包管理器时自行等价替换  |
| Vue                 | `^3.5.0`    | 必需         | 所有组件与 hooks 的 peerDependency                         |
| Ant Design Vue      | `^4.0.0`    | 用组件时     | 默认 UI 适配库（optional peer，未安装时纯工具包照常工作）   |
| Element Plus        | `^2.0.0`    | 可选         | 切换到 Element Plus 适配器时安装                           |
| Vue Router          | `^5.5.1`    | 用中台基座时 | `@mengxi-ark/runtime` 的 peerDependency                    |

> utils / theme / hooks 是零 UI 依赖的基础层：不装任何 UI 库也能在 Vue 3 项目中直接使用。

## 方式一：脚手架创建（推荐新项目）

```bash
pnpm create mengxi-ark
```

交互式选择模板与目录名，生成后进入目录安装依赖并启动：

```bash
cd <你的项目名>
pnpm install
pnpm dev
```

| 模板       | 内含                                                                                                  | 适合场景                            |
| ---------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `light`    | utils / theme / hooks / components / biz-components 直装直用，无基座                                   | 普通业务页面、组件开发              |
| `platform` | 在 light 基础上增加 `createArkRuntime` 基座 + systemModule 示例模块 + 工作台 Layout                    | 需要 Tab 工作台 / 菜单 / 模块注册   |

模板尽量薄：业务能力全部通过 npm 包引入，不写死在模板内；各模板内置面向使用者的 `.trae/rules/` 用法速查，装完即获得，也可单独拿走。模板内的 `@mengxi-ark/*` 依赖在生成时按各包真实版本逐包注入，不会出现跨包版本错位。

### 非交互创建与可选能力

CI 或脚本里可关闭交互，直接声明模板与能力：

```bash
pnpm create mengxi-ark my-app --template platform --with persist-tabs,auth,dsl -y
```

| 参数                                | 说明                                                                |
| ----------------------------------- | ------------------------------------------------------------------- |
| `-t, --template <light\|platform>`  | 指定模板，跳过交互选择                                              |
| `-w, --with <能力[,能力]>`          | 启用可选能力，可重复传参                                            |
| `-y, --yes`                         | 非交互模式；必须同时指定 `--template`，目标目录非空会直接报错不覆盖 |
| `--list-features`                   | 输出能力与兼容模板矩阵后退出                                        |

可选能力目前仅 `platform` 支持：`persist-tabs`（刷新后恢复已打开页签）、`auth`（登录页 + 路由守卫 + token 刷新骨架）、`dsl`（DSL 渲染示例页）。能力以 overlay 方式叠加到模板（新增文件 + 锚点注入），不会生成模板变体；参数与实现细节见 [CLI README](https://github.com/MengXi-Studio/mengxi-ark/tree/master/packages/cli)。

## 方式二：现有 Vue 3 项目按需安装

按「用到哪一层装哪一层」：

| 场景                        | 安装命令                                                                  |
| --------------------------- | ------------------------------------------------------------------------- |
| 只用工具函数 / hooks        | `pnpm add @mengxi-ark/utils @mengxi-ark/theme @mengxi-ark/hooks`          |
| 使用通用组件                | `pnpm add @mengxi-ark/components ant-design-vue`                          |
| 使用双模式业务组件          | `pnpm add @mengxi-ark/biz-components ant-design-vue`                      |
| 接入中台基座                | `pnpm add @mengxi-ark/runtime vue-router`                                 |
| 使用 DSL 配置渲染           | `pnpm add @mengxi-ark/dsl-render`                                         |

几点说明：

- `biz-components` / `runtime` / `dsl-render` 在包内声明了对下层包的依赖，会自动连带安装；但**需要直接 `import` 的包必须写进你自己的 `package.json`**——pnpm 不做依赖提升，只依赖传递安装会在解析时报错。
- 建议把基础三件套（utils / theme / hooks）一并装齐：组件与业务组件的 peer、样式基线都建立在它们之上。
- 默认适配器为 Ant Design Vue；需要 Element Plus 时见下文「可选：切换 UI 库」。

## 引入样式（一条规则记住）

**`@mengxi-ark/theme` 引包名，其余包引 `style.css`，最后补 antd reset**：

| 来源                                                      | 引入方式                                 | 说明                                                              |
| --------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------- |
| `@mengxi-ark/theme`                                       | `import '@mengxi-ark/theme'`             | exports 已指向 `./dist/index.css`                                 |
| `components` / `biz-components` / `runtime` / `dsl-render` | `import '<包名>/style.css'`              | 布局样式为独立 css 产物，**不自动注入**，需按用到的包显式引入     |
| `ant-design-vue`                                          | `import 'ant-design-vue/dist/reset.css'` | UI 库控件样式经 CSS-in-JS 注入，reset 负责基线                     |

`src/main.ts` 完整样板（与 `apps/demo-light` 一致，用不到的包对应行删掉即可）：

```ts
import { createApp } from 'vue'
import { MX_I18N_KEY, createI18n, vPermission } from '@mengxi-ark/hooks'
import '@mengxi-ark/theme'
// 组件布局样式随包独立 css 产物（Vite lib mode 抽离，不自动注入），需按用到的包显式引入
import '@mengxi-ark/components/style.css'
import '@mengxi-ark/biz-components/style.css'
import '@mengxi-ark/dsl-render/style.css' // 仅使用 DSL 配置渲染时需要
// 默认适配器为 Ant Design Vue：引入 antd reset 基线样式（UI 库控件样式经 CSS-in-JS 注入）
import 'ant-design-vue/dist/reset.css'
import App from './App.vue'

// i18n 实例经 provide 下发，组件内 useI18n() inject 复用（不需要 i18n 可整段删除）
const i18n = createI18n({
	locale: 'zh-CN',
	fallbackLocale: 'zh-CN',
	messages: {
		'zh-CN': { demo: { greeting: '你好，{name}！' } },
		'en-US': { demo: { greeting: 'Hello, {name}!' } }
	}
})

const app = createApp(App)

app.provide(MX_I18N_KEY, i18n)
app.directive('permission', vPermission)
app.mount('#app')
```

## 可选：切换 UI 库

组件文件不直接耦合任何 UI 库，UI 差异收敛在适配层。默认适配器为 Ant Design Vue；切换到 Element Plus 时，安装依赖并在入口注入一次适配器即可全局生效：

```bash
pnpm add element-plus
```

```ts
import { createApp } from 'vue'
import { UI_ADAPTER_KEY, createElementPlusAdapter } from '@mengxi-ark/components'
import '@mengxi-ark/theme'
import '@mengxi-ark/components/style.css'
import 'element-plus/dist/index.css'
import App from './App.vue'

const app = createApp(App)

app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())
app.mount('#app')
```

`UI_ADAPTER_KEY` / `createAntdvAdapter` / `createElementPlusAdapter` 均由 `@mengxi-ark/components` 主入口导出；基座（runtime）同样经 `UI_ADAPTER_KEY` 下发适配器，业务无需重复注入。

## 版本与分发

- 全部包由 changesets 管理，按 SemVer 发版；`utils` / `theme` 谨慎发版（低频稳定），`hooks` / `components` / `biz-components` 持续新增（Minor），基座与 `dsl-render` 严格控制破坏性变更（Major 必附迁移文档）。
- 公测期 Beta 版本经 npm `beta` dist-tag 分发：

```bash
pnpm add @mengxi-ark/utils@beta
```

- 升级现有依赖时显式列出包名，避免驱动子包被意外升级到不兼容版本：

```bash
pnpm add @mengxi-ark/utils@latest @mengxi-ark/theme@latest @mengxi-ark/hooks@latest
```

> 升级前请查阅 [Discussions 版本公告](https://github.com/MengXi-Studio/mengxi-ark/discussions) 与[迁移指南](/guide/migration)，breaking 变更以公告为准。

## 常见问题

- **出现 peerDependencies 警告**：`ant-design-vue` / `element-plus` 是 optional peer，只在用组件时按需安装；不使用 UI 库的基础包不受影响。
- **组件样式不生效**：多为漏引 `<包名>/style.css`——组件布局样式是独立 css 产物，不会随 JS 自动注入。
- **Vue 实例重复报错**：确认依赖树中只有一份 `vue`（`pnpm list vue`），避免 link / 多版本共存。
- **组件行为与文档不一致**：若项目里装了 `@mengxi-ark/runtime`，业务组件会自动进入基座联动模式；卸载基座或改用独立模式 props 即可降级。

## 下一步

- [快速上手（轻量模式）](/guide/getting-started)：装好之后写第一段 utils / hooks / 组件代码；
- [核心概念](/guide/core-concepts)：理解分层架构、双模式契约与主题体系；
- 回到[介绍](/guide/introduction)查看包清单与学习路径。
