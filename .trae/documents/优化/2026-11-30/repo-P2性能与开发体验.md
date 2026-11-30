# P2 性能与开发体验 实施方案

## 需求

按《packages 全包优化建议》P2「性能与开发体验」推进：

1. `useRequest` 缓存治理：模块级缓存 Map 目前无 TTL、无上限，长期运行存在内存增长风险；
2. `dsl-render` 组件映射惰性化：只用一个渲染器也会静态引入 components / biz-components 的全部跨组件实体；
3. 评估 `components` / `biz-components` / `dsl-render` 按需产物（preserveModules 或 per-entry），先测量体积再决定是否落地。

## 需求分析

- **hooks**：`useRequest` 的 `requestCache` 为模块级 `Map`，`cacheKey` 写入后永不过期、无容量上限；需补 TTL、容量上限与手动清理 API，且「未传 cacheKey 默认不缓存」语义保持不变。
- **dsl-render**：`componentMap` 静态 import `Lov / DocumentTable / SearchForm / EnhanceTable / MxDialog / StatusTag / EmptyState`，任一渲染器都会把这些实体带进初始包；适配器原子（input / select 等）已由 `adapter` 参数提供，无需静态实体导入。
- **按需产物**：当前各包已 external 化 vue / @mengxi-ark/* / UI 库，dist 仅含框架自身逻辑（components 31.7KB、biz-components 16.3KB、dsl-render 12.0KB，均未压缩前 JS）。改造 preserveModules / per-entry 收益有限，且会改变全部包的产物形态与 d.ts 路径，风险高于收益。
- 影响面：hooks、dsl-render 源码与单测；docs（useRequest / DSL 页中英）；changeset；demo 双工程回归。

## 伪代码设计

```text
useRequest
  requestCache: Map<string, { value, time }>
  DEFAULT_CACHE_TIME = 5 * 60 * 1000   // cacheTime 默认 5 分钟；0 = 永不过期
  DEFAULT_CACHE_SIZE = 50              // 上限，超出按 LRU（读取续期）淘汰最旧
  options.cacheTime?: number
  命中：未过期才回填 data；读取时 delete + set 续期
  写入：delete + set 最新，超上限淘汰首个 key
  export clearRequestCache(cacheKey?: string): void   // 不传清空全部

dsl-render componentMap
  const lazyEntity = (loader) => rawEntry(defineAsyncComponent(loader))  // 模块级单例
  默认表 = 适配器原子（同步）+ 跨组件实体（异步，import('@mengxi-ark/{components|biz-components}')）
  SchemaMapEntry / SchemaComponentMap / createComponentMap 契约不变
  渲染器无需改动（<component :is> 天然支持异步组件）
```

## 疑问清单

无（按 P2 分析直接实施；按需产物依据体积测量结论不落地，记录在实施记录）。

## 实施记录

### 方案落地

- **useRequest 缓存治理**：缓存记录改为 `{ value, time }`；新增 `cacheTime`（默认 5 分钟，`0` 永不过期）、50 条上限（读取续期、写入超限淘汰最旧）与导出 `clearRequestCache(cacheKey?)`。未传 `cacheKey` 仍完全不缓存，命中写入语义不变。
- **dsl-render 映射惰性化**：跨组件实体（lov / searchForm / enhanceTable / documentTable / dialog / statusTag / emptyState）改为模块级单例的 `defineAsyncComponent` + 动态 `import()` 条目；适配器原子保持同步；`SchemaMapEntry` / `SchemaComponentMap` / `createComponentMap` 契约不变，渲染器无需改动。单例避免 computed 重算导致异步包装器换引用重挂载。
- **按需产物评估（不落地）**：实测各包 dist 体积（构建输出，非压缩）：components 32.44KB（gzip 6.86）、biz-components 16.71KB（5.64）、dsl-render 12.62KB（4.15）、hooks 9.98KB（3.97）、utils 6.13KB（2.45）、runtime 2.40KB + 分包。vue / UI 库 / @mengxi-ark/* 均已 external，preserveModules 或 per-entry 会改变全部包产物形态与 d.ts 路径，收益不足以覆盖风险，故不落地；改用 dsl 惰性映射直接解决「用一个渲染器带入全部实体」的问题。已核对 dsl 产物：仅 `getDefaultAdapter` / `useUiAdapter` 为静态导入，7 个实体均为动态导入。
- **配套**：useRequest / DSL 文档中英四页同步（cacheTime、clearRequestCache、惰性加载说明）；新增 changeset `p2-performance-dx.md`（hooks minor + dsl-render minor）；渲染器测试以 `vi.dynamicImportSettled()` + `flushPromises()` 等待异步实体。

### 验证方式与结果

- `pnpm --filter @mengxi-ark/hooks test`：51 passed（useRequest 15）；`test:coverage` 91.71 / 82.62 / 91.07 / 94.31。
- `pnpm --filter @mengxi-ark/dsl-render test`：41 passed；`test:coverage` 88.83 / 85.63 / 84.37 / 94.15（阈值 84 / 78 / 78 / 88）。
- `pnpm typecheck` / `pnpm build`：14 包全绿（含 demo-light / demo-platform / docs，VitePress 渲染完成）。
- `pnpm test:coverage`：14 任务全绿（utils 100 / hooks 91.71 / components 43.41 / biz 83.48 / runtime 95.61 / dsl 88.83 / cli 88.18）。
- `pnpm deps:check`：131 个文件依赖链路通过；改动文件 `eslint` 无告警。
- `pnpm test:e2e`：2 passed，轻量 / 中台双 demo 零控制台报错（覆盖 DSL 查询区与平台 DSL 页，异步实体渲染正常）。

### 遗留 TODO

- demo-light 构建出现 `INEFFECTIVE_DYNAMIC_IMPORT` 提示：demo 自身静态 import components / biz-components 所致，不影响真实按需场景；如需在演示中体现拆包效果，可拆分 demo 的静态依赖（位置：`apps/demo-light/src/demos/*`）。
- components 覆盖率基线偏低（函数 19.47%，两套 UI 适配器影响），沿用 P1 遗留，后续补适配器行为测试后上调阈值。

