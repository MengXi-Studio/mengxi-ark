# CLI 脚手架能力开关 实施方案

## 需求

脚手架 `create-mengxi-ark` 当前只有 `light` / `platform` 两套固定模板，无法按需启用平台侧能力；CI / 脚本场景也无法跳过交互。需要：

1. 支持非交互创建：`--template` / `--with` / `--yes` / `--list-features` / `--help`。
2. 以 overlay 方式提供可选能力，不生成模板变体：
   - `persist-tabs`：页签 sessionStorage 持久化；
   - `auth`：完整登录页 + 路由守卫 + token 刷新 + 登出（占位接口）；
   - `dsl`：DSL 渲染示例页 + 路由 / 菜单接入。
3. v1 范围：仅 `platform` 模板支持上述三项能力；`light` 保持零 runtime。

## 需求分析

- 涉及包与文件：
  - `packages/cli`：参数解析、能力清单、叠加管线、交互流程、模板锚点、能力资产、README、单测；
  - `packages/runtime`：公开路由（`meta.layout === false`）不补页签；
  - `internal/build-scripts/check-templates.mjs`：模板 / 能力组合构建 + vue-tsc 类型检查；
  - `apps/docs`：中英安装文档补非交互示例、platform 文档补公开路由说明；
  - `.changeset`：`@mengxi-ark/cli` minor。
- 依赖边界：CLI 只操作模板文本与 `package.json`，不引入 runtime / dsl-render 运行时依赖；能力资产内代码遵循模板既有分层。
- 双模式契约：`auth` / `dsl` 为业务示例代码，不修改框架包契约。
- 失败策略：未知能力、模板不兼容、锚点缺失 / 重复、注入重复、目标文件冲突均直接失败，不产出半成品工程。

## 伪代码设计

```text
parseCliArgs(argv) -> { projectName?, template?, features[], yes, listFeatures, help }
  --template/-t        light | platform
  --with/-w            可重复，逗号分隔，去重
  --yes/-y             非交互；必须搭配 --template
  --list-features      输出能力矩阵后退出
  --help/-h            帮助

FEATURES: FeatureManifest[]
  id / label / description / templates / dependencies / files / injections
  persist-tabs: 注入 runtime-options（persistTabs + persistKey）
  auth:        files(api/auth、auth/index、views/LoginPage) + 6 处锚点注入
  dsl:         dependency(dsl-render) + files(DslDemoPage) + 4 处锚点注入

applyFeatures(destDir, template, features, vars)
  for feature in FEATURES(顺序固定):
    copy files（冲突即失败）
    mergeDependencies（__ARK_VERSION__ 替换）
    injectCode（锚点必须恰好出现一次；marker 已存在则失败）

run()
  parse -> help/list 早退 -> 交互选模板 -> resolve/校验能力 -> 可选多选
  -> projectName 默认 my-ark-app（--yes）-> copyTemplate -> applyFeatures -> 输出能力清单
```

模板锚点：`// @ark-feature:<name>`；注入块用 `// <ark-feature:<id>:<slug>>` … `// </ark-feature:<id>:<slug>>` 包裹，保证可重复执行检测与多能力同锚点共存。

## 疑问清单

### Q1 v1 支持哪些能力？是否两套模板都支持？

回答：仅 platform 三项（persist-tabs / auth / dsl）；light 保持无 runtime。

### Q2 auth 做到什么深度？

回答：完整登录页 + 占位接口（`VITE_API_BASE`）+ 路由守卫 + token 刷新 + 登出；不接真实后端。

### Q3 模板定位漂移如何处理？

回答：补能力地图并修正漂移：两套模板 README 标注「最小骨架 + 能力地图」，能力以 npm 包与可选开关提供。

## 实施记录

### 阶段 0：模板锚点与公开路由

- `packages/cli/templates/platform/src/main.ts`：新增 `imports` / `user-menu` / `session-expired` / `runtime-options` / `after-runtime` 锚点。
- `src/router/index.ts`：新增 `imports` / `routes` / `guards` 锚点。
- `src/modules/systemModule.ts`：新增 `imports` / `routes` / `menus` 锚点。
- `src/App.vue`：`meta.layout === false` 时只渲染 `<router-view>`，不套工作台 Layout。
- `packages/runtime/src/services/tabService/index.ts`：`syncCurrentRoute` 跳过 `meta.layout === false` 的公开路由，避免登录页被补成页签；补单测。
- 无能力选择时锚点仅为注释，模板行为不变。

### 阶段 1：参数与能力管线

- 新增 `packages/cli/src/args.ts`：`parseCliArgs` + `HELP_TEXT`，未知模板 / 多余位置参数 / `-y` 缺模板直接报错。
- 新增 `packages/cli/src/features/catalog.ts`：`FeatureId`、`FeatureManifest`、`FEATURES`、`resolveFeatures`、`formatFeatureMatrix`。
- 新增 `packages/cli/src/features/apply.ts`：文件叠加、依赖合并、锚点注入、marker 重复检测。
- 改造 `packages/cli/src/index.ts`：非交互参数、能力多选、默认目录名、输出已应用能力。
- `packages/cli/package.json` 的 `files` 增加 `features`。
- 新增 `args.spec.ts`（7 例）、`apply.spec.ts`（8 例，含真实 platform 组合与依赖合并）。

### 阶段 2：auth / dsl 能力

- `features/auth/files`：`src/api/auth.ts`、`src/auth/index.ts`、`src/views/LoginPage.vue`；登录成功写入 runtime 上下文，守卫跳转 `/login?redirect=...`。
- `features/auth` 注入：main 导入、登出菜单、会话过期清理、`startTokenRefresh`；router 登录路由 + `beforeEach` 守卫。
- `features/dsl/files/src/views/DslDemoPage.vue` + 依赖 `@mengxi-ark/dsl-render` + 路由 / 菜单注入。
- `packages/runtime` 公开路由页签单测；`apps/docs` platform 页补 `meta.layout === false` 说明。
- 浏览器静态预览验证：`/` → `/login?redirect=/home`，登录页渲染且无工作台 Layout（PASS）。

### 阶段 3：验证矩阵与文档

- `internal/build-scripts/check-templates.mjs`：新增 `typecheckProject`，通过 runtime 包解析 `vue-tsc`，对 `light`、`platform`、`platform + persist-tabs + auth + dsl` 组合执行 `--noEmit`。
- 类型检查发现并修复真实缺陷：`light` 模板与 `apps/demo-light` 的 `StatusTag` 使用了不存在的 `tone: 'danger'`，改为合法值 `error`。
- `apps/docs/src/guide/installation.md` 与 `src/en/guide/installation.md`：新增「非交互创建与可选能力」参数表与示例。
- `.changeset/cli-feature-flags.md`：`@mengxi-ark/cli` minor。

### 变更文件清单（本任务）

- `packages/cli/src/args.ts`、`src/index.ts`、`src/scaffold.ts`、`src/features/{catalog,apply}.ts`
- `packages/cli/src/__tests__/{args,run}.spec.ts`、`src/features/__tests__/{catalog,apply}.spec.ts`
- `packages/cli/features/{auth,dsl}/files/**`
- `packages/cli/templates/platform/src/{App.vue,main.ts,router/index.ts,modules/systemModule.ts}`
- `packages/cli/templates/light/src/App.vue`（tone 修正）
- `packages/cli/{README.md,package.json}`
- `packages/runtime/src/services/tabService/{index.ts,__tests__/tabService.spec.ts}`
- `internal/build-scripts/check-templates.mjs`
- `apps/demo-light/src/demos/DslDemo.vue`（tone 修正）
- `apps/docs/src/{guide/installation.md,platform/index.md}` 与 `src/en/**` 对应页
- `.changeset/cli-feature-flags.md`

### 验证方式与结果

- `pnpm --filter @mengxi-ark/cli typecheck`：通过。
- `pnpm --filter @mengxi-ark/cli test`：43 用例通过（args 7 / catalog 7 / apply 14 / scaffold 7 / run 8）。
- `pnpm --filter @mengxi-ark/cli build`：通过。
- `pnpm templates:check`：`light`、`platform`、`platform + persist-tabs + auth + dsl` 三组合构建 + vue-tsc 类型检查全部通过。
- `pnpm --filter docs build`：VitePress 构建与死链检查通过。
- ESLint（改动源码）：通过。

### 遗留 TODO

- 无。
