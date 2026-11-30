# CLI 模板版本按包绑定 修复方案

## 需求

P0 版本绑定问题：脚手架模板中所有 `@mengxi-ark/*` 依赖统一写 `__ARK_VERSION__`，生成时取 cli 自身版本。当前 cli 为 `1.0.0-beta.1`，而 `theme` / `runtime` 已到 `1.0.0-beta.2`，生成工程会把新版包误钉到旧版本，与文档「版本自动对齐」的表述不一致。

目标：生成工程时按各包真实版本逐包注入，并建立防漂移检查。

## 需求分析

- 影响包：`packages/cli`（模板版本注入、测试、README）、根 `package.json`（发版脚本）、`apps/docs` 安装文档。
- 不改动：模板目录结构、能力 overlay 管线、其他包源码。
- 兼容性：`__ARK_VERSION__` 占位符保留为初值（渲染为 cli 版本），最终由逐包注入覆盖，避免模板大改。
- 发布流程：`changeset version` 后自动同步版本映射；`build` 前再次同步，保证发布产物正确。

## 伪代码设计

```text
scripts/sync-versions.mjs
  读取 packages/{utils,theme,hooks,components,biz-components,runtime,dsl-render}/package.json
  -> 生成 src/versions.generated.ts（ARK_PACKAGE_VERSIONS）
  --check 时仅比对，不一致退出码 1

scaffold.pinArkDependencies(destDir, versions)
  读取目标 package.json 的 dependencies / devDependencies
  对每个 @mengxi-ark/* 依赖写入真实版本
  映射缺失 -> 抛错，避免残留错误版本

run()
  copyTemplate -> applyFeatures -> pinArkDependencies(ARK_PACKAGE_VERSIONS)

根 version-packages
  changeset version && node packages/cli/scripts/sync-versions.mjs

CI 防漂移
  versions.spec：ARK_PACKAGE_VERSIONS 与各包 package.json 版本一致
```

## 疑问清单

无（按 P0 分析建议直接实施）。

## 实施记录

### 方案落地

- 新增 `packages/cli/scripts/sync-versions.mjs`：读取 7 个框架包 `package.json` 版本，生成 `src/versions.generated.ts`；`--check` 仅校验不写入。
- 新增 `packages/cli/src/versions.generated.ts`（入库，构建前自动重新生成）。
- `scaffold.ts` 新增 `pinArkDependencies`：遍历 `dependencies` / `devDependencies`，逐包覆写 `@mengxi-ark/*`；映射缺失直接抛错。
- `index.ts` 在 `applyFeatures` 之后调用 `pinArkDependencies`，确保能力追加的 `@mengxi-ark/dsl-render` 也被覆盖。
- CLI scripts：`build` 前执行 sync；新增 `sync:versions` / `versions:check`。
- 根 `version-packages`：`changeset version` 后自动同步版本映射。
- 测试：`scaffold.spec` 新增 3 例；`run.spec` 改为断言逐包真实版本；新增 `versions.spec` 防漂移（映射与各包 `package.json` 不一致即失败）。
- 文档：CLI README、中英安装文档更正「与脚手架版本对齐」的表述。
- changeset：`@mengxi-ark/cli` patch。

### 验证方式与结果

- `pnpm --filter @mengxi-ark/cli versions:check`：通过。
- `pnpm --filter @mengxi-ark/cli test`：47 用例通过。
- `pnpm --filter @mengxi-ark/cli typecheck` / `build`：通过。
- 真实 CLI 生成 `platform + persist-tabs + auth + dsl`：`runtime` / `theme` 为 `1.0.0-beta.2`，其余为 `1.0.0-beta.1`，无 `__ARK_VERSION__` 残留。
- `pnpm templates:check`：三组合构建 + vue-tsc 类型检查通过。
- `pnpm --filter docs build`：通过。
- ESLint（改动文件）：通过。

### 遗留 TODO

- 无。

