# Installation

MengXi Ark is distributed as npm packages — there is no all-in-one entry point you must adopt. Which packages to install and how to wire styles depends on the layer you use. This page covers environment requirements, two installation paths, and entry style wiring; once done, move on to [Get Started](/en/guide/getting-started).

## Requirements

| Dependency     | Version    | Required                | Notes                                                                       |
| -------------- | ---------- | ----------------------- | --------------------------------------------------------------------------- |
| Node.js        | `>= 22`    | Required                | Required by the scaffold templates and Vite 8                               |
| pnpm           | Latest LTS | Recommended             | The scaffold command is `pnpm create`; substitute equivalents for other PMs |
| Vue            | `^3.5.0`   | Required                | peerDependency of every component and hook                                  |
| Ant Design Vue | `^4.0.0`   | When using components   | Default UI adapter (optional peer; pure utilities work without it)          |
| Element Plus   | `^2.0.0`   | Optional                | Install when switching to the Element Plus adapter                          |
| Vue Router     | `^5.5.1`   | When using the base     | peerDependency of `@mengxi-ark/runtime`                                     |

> utils / theme / hooks form a UI-free foundation layer: they work in any Vue 3 project with no UI library installed.

## Option 1: Scaffold a Project (Recommended for New Projects)

```bash
pnpm create mengxi-ark
```

Pick a template and a directory name interactively, then install and start:

```bash
cd <your-project-name>
pnpm install
pnpm dev
```

| Template   | Contents                                                                                              | Best For                                        |
| ---------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `light`    | utils / theme / hooks / components / biz-components, ready to use, no base                            | Regular business pages, component development   |
| `platform` | light plus `createArkRuntime` base, a systemModule example, and the workbench Layout                  | Tab workbench / menus / module registration     |

Templates stay intentionally thin: capabilities ship as npm packages rather than being hard-coded. Each template bundles a consumer-facing `.trae/rules/` quick reference that you get out of the box and can also take away. `@mengxi-ark/*` dependencies are pinned per package to each package's real version at generation time, so cross-package version drift cannot happen.

### Non-interactive Scaffolding & Optional Features

Scripts and CI can skip prompts and declare template and features directly:

```bash
pnpm create mengxi-ark my-app --template platform --with persist-tabs,auth,dsl -y
```

| Flag                                | Description                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `-t, --template <light\|platform>`  | Select the template and skip the prompt                                            |
| `-w, --with <feature[,feature]>`    | Enable optional features; repeatable                                               |
| `-y, --yes`                         | Non-interactive; requires `--template`, and fails instead of overwriting a non-empty directory |
| `--list-features`                   | Print the feature/compatibility matrix and exit                                    |

Optional features are currently `platform`-only: `persist-tabs` (restore open tabs after refresh), `auth` (login page + route guard + token refresh skeleton), and `dsl` (DSL rendering demo page). Features are overlaid onto the template (new files + anchor injection) rather than generating template variants; see the [CLI README](https://github.com/MengXi-Studio/mengxi-ark/tree/master/packages/cli) for details.

## Option 2: Install into an Existing Vue 3 Project

Install only the layer you need:

| Scenario                         | Command                                                                    |
| -------------------------------- | -------------------------------------------------------------------------- |
| Utilities / hooks only           | `pnpm add @mengxi-ark/utils @mengxi-ark/theme @mengxi-ark/hooks`          |
| General components               | `pnpm add @mengxi-ark/components ant-design-vue`                           |
| Dual-mode business components    | `pnpm add @mengxi-ark/biz-components ant-design-vue`                       |
| Mid-platform base                | `pnpm add @mengxi-ark/runtime vue-router`                                  |
| DSL config rendering             | `pnpm add @mengxi-ark/dsl-render`                                          |

A few notes:

- `biz-components` / `runtime` / `dsl-render` declare their lower-layer dependencies, so those come along automatically; however, **any package you `import` directly must be declared in your own `package.json`** — pnpm does not hoist, so transitive-only installs fail to resolve.
- Install the foundation trio (utils / theme / hooks) together: components and business components build on them for peers and style baselines.
- The default adapter is Ant Design Vue; see "Optional: Switch UI Library" below for Element Plus.

## Import Styles (One Rule to Remember)

**Import `@mengxi-ark/theme` by package name, the other packages via `style.css`, and finish with the antd reset**:

| Source                                                    | How to Import                            | Description                                                                      |
| --------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------- |
| `@mengxi-ark/theme`                                       | `import '@mengxi-ark/theme'`             | exports already points to `./dist/index.css`                                     |
| `components` / `biz-components` / `runtime` / `dsl-render` | `import '<package>/style.css'`          | Layout styles are standalone css artifacts, **not auto-injected**                |
| `ant-design-vue`                                          | `import 'ant-design-vue/dist/reset.css'` | UI library control styles come via CSS-in-JS; the reset sets the baseline        |

Complete `src/main.ts` template (consistent with `apps/demo-light`; delete the lines of packages you don't use):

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

## Optional: Switch UI Library

Component files never couple to a UI library directly; differences are converged in the adapter layer. The default adapter is Ant Design Vue — to switch to Element Plus, install the dependency and inject the adapter once at the entry:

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

`UI_ADAPTER_KEY` / `createAntdvAdapter` / `createElementPlusAdapter` are all exported from the `@mengxi-ark/components` main entry; the base (runtime) delivers the adapter via `UI_ADAPTER_KEY` too, so the business never injects it twice.

## Versions & Distribution

- All packages are versioned with changesets under SemVer: `utils` / `theme` release cautiously (low frequency, stable), `hooks` / `components` / `biz-components` keep growing (Minor), and the base and `dsl-render` strictly control breaking changes (Major must ship with a migration guide).
- During the beta period, beta versions ship under the npm `beta` dist-tag:

```bash
pnpm add @mengxi-ark/utils@beta
```

- When upgrading, list package names explicitly so related packages are not bumped to incompatible versions unexpectedly:

```bash
pnpm add @mengxi-ark/utils@latest @mengxi-ark/theme@latest @mengxi-ark/hooks@latest
```

> Check the [Discussions release notes](https://github.com/MengXi-Studio/mengxi-ark/discussions) and the [Migration Guide](/en/guide/migration) before upgrading; breaking changes are governed by the announcements.

## FAQ

- **peerDependencies warnings**: `ant-design-vue` / `element-plus` are optional peers — install them only when using components. Foundation packages that need no UI library are unaffected.
- **Component styles missing**: usually a missing `<package>/style.css` import — component layout styles are standalone css artifacts and are not injected with JS.
- **Duplicate Vue instance errors**: make sure the dependency tree contains a single `vue` (`pnpm list vue`); avoid link / multi-version coexistence.
- **Component behavior differs from the docs**: if `@mengxi-ark/runtime` is installed, business components automatically enter base-linked mode; remove the base or use standalone-mode props to fall back.

## Next Steps

- [Get Started (Lightweight Mode)](/en/guide/getting-started): write your first utils / hooks / component code after installation;
- [Core Concepts](/en/guide/core-concepts): understand the layered architecture, the dual-mode contract and the theme system;
- Back to [Introduction](/en/guide/introduction) for the package list and learning path.
