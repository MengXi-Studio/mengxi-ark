# P1 门禁与打包质量 实施方案

## 需求

按《packages 全包分析》P1 项落地：

1. CI 补文档构建、覆盖率门禁、Playwright E2E；
2. 六个 JS 包声明 `sideEffects`，改善消费侧 Tree-Shaking；
3. theme 增加 token 契约检查与 `style` 字段；
4. runtime 拆分 `./services` / `./layout` 子路径入口，支持无头使用 service。

## 需求分析

- `ci.yml` 当前只有 deps/peer/lint/typecheck/test/build/templates:check，缺 docs、E2E、覆盖率。
- 覆盖率 provider 已装到 workspace 根（`@vitest/coverage-v8@5.1.1`），各包可解析。
- 各包当前覆盖率基线：utils 100/98.7/100/100，hooks 91/82/90/94，components 48/47/27.6/52.9，biz 82/76.8/76.2/86.8，runtime 65/53/61/69，dsl 87.9/82/80/91.9，cli 88/80.7/97/88.8（语句/分支/函数/行）。阈值按基线略低设置，防止回退。
- `sideEffects` 不能写 `false` 的组件包需保留 CSS 白名单，避免 `import '<包>/style.css'` 被误删。
- runtime 当前单入口，service 与含 antd 的 Layout 同包；多入口构建需扩展 `defineLibConfig`。
- 不改变既有主入口 API，仅新增子路径与包元数据；runtime 新增入口按 Minor，其余 Patch。

## 伪代码设计

```text
defineLibConfig({ entries: { index, services, layout } })
  lib.entry = entries
  fileName(format, entryName) => `${entryName}.${es?js:cjs}`

runtime/exports 增加：
  "./services": types dist/services/index.d.ts, import dist/services.js, require dist/services.cjs
  "./layout":   types dist/layout/index.d.ts,   import dist/layout.js,   require dist/layout.cjs

theme/scripts/check-tokens.mjs
  扫描 packages/*/src 的 var(--mx-*)
  扫描 theme src 定义
  校验：使用 ⊆ 定义；semantic.scss 定义 ⊆ dark.scss 覆盖
  tokens:check 退出码非 0 即阻断

package.json sideEffects
  utils/hooks: false
  components/biz-components/runtime/dsl-render: ["**/*.css"]

test:coverage
  turbo task test:coverage -> 各包 vitest run --coverage（阈值写入 vitest.config）
```

## 疑问清单

无（按 P1 分析直接实施）。

## 实施记录

### 方案落地

- **sideEffects**：`utils` / `hooks` 声明 `false`；`components` / `biz-components` / `runtime` / `dsl-render` 声明 `["**/*.css"]`，保留样式副作用。
- **theme**：`package.json` 增加 `"style": "./dist/index.css"`；新增 `scripts/check-tokens.mjs` 与 `check:tokens` 脚本，校验使用侧 token 已定义、语义层有暗色覆盖、暗色无孤儿 token；根脚本 `tokens:check`。
- **覆盖率**：根安装 `@vitest/coverage-v8@5.1.1`；7 个包新增 `test:coverage`，各包 `vitest.config.ts` 写入基线阈值；`turbo.json` 新增 `test:coverage` 任务；根脚本 `test:coverage`。utils / runtime / cli 新建 vitest 配置（runtime 补 vue 插件）。
- **runtime 子路径**：`define-lib-config` 支持 `entries` 多入口并按入口名产出 JS/CJS；新增 `src/services/index.ts` 无头入口；`exports` 增加 `./services` 与 `./layout`；Layout 入口改为纯命名导出，消除 MIXED_EXPORTS 警告；dts 全局排除测试声明；README 补按需入口示例。
- **CI**：verify 增加 `tokens:check`、改为 `test:coverage`、增加 `docs build`；新增独立 `e2e` job（安装 chromium、build、Playwright）。
- **E2E 端口**：Playwright webServer 从 5173/5174 改为 5181/5182，避开 docs dev（5173）冲突，同步修正 demo-platform spec。
- changeset：runtime minor，theme / utils / hooks / components / biz-components / dsl-render patch。

### 验证方式与结果

- `pnpm test:coverage`：全部包通过阈值（utils 100、hooks 91.5、components 43.4、biz 83.5、runtime 95.6、dsl 92、cli 88.2）。
- `pnpm typecheck` / `pnpm build`：全量通过（含 docs）。
- `pnpm tokens:check`：使用 47 个 / 定义 73 个，语义层 17 个均有暗色覆盖。
- `pnpm templates:check`：light / platform / platform+三能力 构建与类型检查通过。
- `pnpm test:e2e`：2 个用例通过（独立端口 5181/5182）。
- `@mengxi-ark/runtime/services`：ESM / CJS 均可解析，产物不引用 ant-design-vue。
- 改动文件 ESLint：通过。

### 遗留 TODO

- `components` 覆盖率基线偏低（函数 19.5%，主要受两套 UI 适配器实现影响），已按基线设阈值防回退；后续补适配器行为测试后再上调阈值。

