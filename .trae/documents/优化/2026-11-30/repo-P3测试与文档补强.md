# P3 测试与文档补强 实施方案

## 需求

按《packages 全包优化建议》P3「测试与文档补强」推进，重点是 P1/P2 双双挂账的遗留 TODO：

1. components 覆盖率基线偏低（全包 43.41/43/19.47/48.48；其中 adapter 目录 26.42/24.44/8.28/30.52）——
   两套 UI 适配器（antdv / element-plus）的 `h()` 渲染层完全未测，补适配器行为测试后上调阈值；
2. 文档轻量审计 + 小修：docs 与 types.ts 偏差、双示例缺口、最近新能力文档同步情况。

## 需求分析

- 组件层测试已完备（stub 适配器挂载，EmptyState/ResultPage/EnhanceTable 100%），薄弱点集中在 adapter 渲染层。
- antdv 渲染测试可直接写：根 devDependencies 已装 ant-design-vue ^4.0.0。
- EP 渲染测试需补装 element-plus 到根 devDependencies（用户已确认；optional peer 的测试依赖，不影响发布产物）。
- 纯映射函数（mapAntdvSize / mapEpSize / mapEpUploadFiles 等）已有 adapter.spec.ts 覆盖；P3 补的是「挂载真实 UI 库组件」的渲染契约行为。
- 测试写法：以统一契约（adapter/types.ts 的 UiAdapter）为纲，对每套适配器挂载代表性组件（Input 受控、Select options、Button 事件与态、DataTable 分页/排序事件、Modal/Drawer open、TreeSelect、Upload 文件列表映射），断言「契约 props 进 → 真实 UI 库行为出 → 契约事件回」。
- 不改任何适配器源码；只增测试与 devDependency。
- 无发布包 API 变更，预计无需 changeset（阈值属工程门禁）。

## 伪代码设计

```text
packages/components/src/adapter/__tests__/antdv-render.spec.ts
  provide(UI_ADAPTER_KEY, createAntdvAdapter()) + mount 组件或直接挂适配器产出的组件
  断言：受控回显 / update 事件 / size 类名或 props 传递 / 禁用与 loading / 分页事件抛出

packages/components/src/adapter/__tests__/element-plus-render.spec.ts
  同一契约用例镜像到 EP（两套用例结构对齐，差异收敛在渲染断言）

vitest.config.ts（components）
  thresholds: 按补测后实测上调（基线 -2% 余量），目标 statements/branches/functions/lines 显著高于当前 40/40/17/45
```

## 疑问清单

### Q1 EP 适配器测试需装 element-plus 到根 devDependencies（仅测试用，不影响发布）。是否安装？

回答：安装（推荐）——用户已确认。

### Q2 文档侧做到什么程度？

回答：轻量审计 + 小修——派子代理审计 docs 与 types.ts 偏差、双示例缺口、最近新能力（Lov 选中态 / 滚动定位、useRequest cacheTime）文档同步情况，仅修实际问题。用户已确认。

## 实施记录

### 方案落地

- **适配器渲染行为测试**：新增 `antdv-render.spec.ts` / `element-plus-render.spec.ts`（各 12 用例，镜像结构），经 `createAntdvAdapter()` / `createElementPlusAdapter()` 挂载真实 UI 库组件（`vi.dynamicImportSettled()` 等待惰性加载），验证统一契约两条链路：契约 props → 真实组件映射（size / options / multiple / daterange / 分页 / 行选择 / dashed→plain / danger→type / done→success 等）、真实组件事件 → 契约事件（update:value→update:modelValue、sorter→sortChange、sort-change→sortChange、selection-change、expand-change、分页双向等）。测试通过 VTU 宽松 wrapper 视图（`LibComponentWrapper`）访问第三方组件 props/emit，不引入 any。
- **依赖**：element-plus@2.14.9 装入根 devDependencies（用户确认；optional peer 测试依赖，不影响发布产物）。
- **阈值上调**：components 覆盖率从 43.41/43/19.47/48.48 提升至 **91.31/76.5/87.36/90.9**（adapter 目录 26.42/24.44/8.28/30.52 → 91.46/74.07/90.44/89.47）；阈值 40/40/17/45 → **88/73/84/88**（实测 -3% 余量）。P1 挂账的「components 基线偏低」遗留 TODO 闭环。
- **文档审计小修**：dsl/index.md（中英）TableRenderer 行补齐 `update:modelValue`（document 模式 v-model）、`update:expandedRowKeys` emits 与 `expandedRowKeys` prop；其余核对项（lov 新能力、use-request cacheTime/clearRequestCache 中英、base 七页、advanced 两页、platform sessionService）确认一致。
- **E2E 修正**：demo-platform spec 在点击 DSL 页 Lov 触发器前先断言卡片内出现 2 个 select——P2 惰性化后 Lov 为异步实体，加载完成前第一个 select 是 countRange 字段，导致误点与 10s 超时。
- 无发布包 API 变更，未登记 changeset。

### 验证方式与结果

- components 单测 52 passed（新增 24）；`test:coverage` 新阈值下通过；改动文件 ESLint 无告警；`tsc/vue-tsc --noEmit` 通过。
- `pnpm typecheck`：14 包全过；`pnpm build`：11 任务全过（含 docs VitePress 构建，死链检查通过）。
- `pnpm deps:check`：133 个文件依赖链路通过（biz-components 未 import runtime，边界无违规）。
- `pnpm test:e2e`：2 passed，双 demo 零控制台报错。

### 发现项（不改源码，仅记录）

- antd DatePicker 传 `placeholder` 数组时 antdv 内部 Picker 触发 prop 类型警告（Expected String）——功能正常，真实 demo 未传 placeholder 未触发；后续如清理可让外壳按 `picker==='range'` 拆分传参（位置：`packages/components/src/adapter/antdv.ts` RangePicker 外壳）。
- 契约 RangePicker 的字符串受控值（`modelValue: ['2026-01-01', ...]`）在 antdv 渲染层触发 `date.locale is not a function`（antdv DatePicker 输入侧需 dayjs 对象，`valueFormat` 是否覆盖输入未验证）；demo 场景均为空值起步未触发该路径，待有字符串回显需求时再修复。

### 遗留 TODO

无（P1 遗留「components 基线」项已闭环）。

