# @mengxi-ark/cli

> 曦舟脚手架：`pnpm create mengxi-ark`，双模板开箱即用——轻量模式（无基座）与中台模式（runtime 工作台）。

[![npm version](https://img.shields.io/npm/v/@mengxi-ark/cli?style=flat-square)](https://www.npmjs.com/package/@mengxi-ark/cli)
[![license](https://img.shields.io/npm/l/@mengxi-ark/cli?style=flat-square)](https://github.com/MengXi-Studio/mengxi-ark/blob/master/LICENSE)

[MengXi Ark｜曦舟](https://github.com/MengXi-Studio/mengxi-ark) 的脚手架包。模板尽量薄：业务能力全部通过 npm 包引入，不写死在模板内；每个模板内置面向使用者的精简 AI 规则（`.trae/rules/` 用法速查），装完即获得、随包分档「可拿走」。

## 使用

```bash
pnpm create mengxi-ark
```

交互式选择：

1. **模板**：`light`（轻量模式）或 `platform`（中台基座）；
2. **可选能力**：按模板过滤后的能力多选（默认不启用）；
3. **目录名**：目标工程目录（非空目录需二次确认）。

### 命令参数（CI / 脚本化）

```bash
pnpm create mengxi-ark my-app --template platform --with persist-tabs -y
```

| 参数 | 说明 |
| --- | --- |
| `-t, --template <light\|platform>` | 指定模板，跳过交互选择 |
| `-w, --with <能力[,能力]>` | 启用可选能力，可重复传参 |
| `-y, --yes` | 非交互模式；必须同时指定 `--template` |
| `--list-features` | 输出能力与兼容模板矩阵后退出 |
| `-h, --help` | 显示帮助 |

无参数时与原交互流程一致；`--yes` 下目录名缺省为 `my-ark-app`，目标目录非空会直接报错而不覆盖。

### 可选能力

| 能力 | 兼容模板 | 说明 |
| --- | --- | --- |
| `persist-tabs` | `platform` | 注入 `persistTabs: true` + `persistKey`，刷新后恢复已打开页签 |
| `auth` | `platform` | 登录页 + 路由守卫 + token 刷新 + 登出；接口占位走 `VITE_API_BASE` |
| `dsl` | `platform` | 新增 `@mengxi-ark/dsl-render` 与 Schema 示例页，路由 / 菜单一并接入 |

能力采用 overlay 叠加（新增文件 + 模板锚点注入），不生成模板变体；未知能力、模板不兼容、锚点缺失或重复注入都会直接失败，避免产出半成品工程。

## 模板说明

| 模板       | 内含                                                                                  |
| ---------- | ------------------------------------------------------------------------------------- |
| `light`    | utils / theme / hooks / components / biz-components 直装直用，无 runtime；适合普通页面与组件开发 |
| `platform` | 在 light 基础上增加 `createArkRuntime` 基座 + systemModule 示例模块 + 工作台 Layout   |

内置规则文件：

- `light/.trae/rules/ark-light.md`：轻量模式用法速查（主题覆盖、双模式 props、按需导入）
- `platform/.trae/rules/ark-platform.md`：中台模式用法速查（模块注册、上下文探测、Tab 工作台）

> 模板内 `__ARK_VERSION__` 只是占位初值；生成结束前会按各包真实版本逐包覆写 `@mengxi-ark/*` 依赖（版本映射由 `scripts/sync-versions.mjs` 在构建 / 发版时同步），避免 cli 与 theme / runtime 等独立发版造成错位。

## 仓库内开发模板

`templates/*` 是随包发布的静态脚手架目录（含 `__PROJECT_NAME__` / `__ARK_VERSION__` 占位符，不是 workspace 包），
目录内没有 `node_modules`。为了让 IDE 能解析模板源码的 `vue` / `vite` / `@mengxi-ark/*` 等依赖，
仓库根 `package.json` 的 `devDependencies` 声明了模板所需的这些包（根为 private，不参与发布与 changesets）。
清理根依赖时请勿删除它们，否则模板目录会重新出现「找不到模块」的 TS 报错；生成工程由 `pnpm install` 自行安装，不受影响。

## 文档

- 完整文档：<https://mengxi-studio.github.io/mengxi-ark/>
- 快速上手：<https://mengxi-studio.github.io/mengxi-ark/guide/getting-started.html>

## 协议

[MIT](https://github.com/MengXi-Studio/mengxi-ark/blob/master/LICENSE)
