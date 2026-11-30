# demo-light INEFFECTIVE_DYNAMIC_IMPORT 警告修复 实施方案

## 需求

修复 P2 验证时发现的问题：demo-light 构建输出两条 `INEFFECTIVE_DYNAMIC_IMPORT` 警告——
`@mengxi-ark/components` / `@mengxi-ark/biz-components` 被 dsl-render 动态 import（P2 惰性映射），
但又被 demo 的演示文件静态 import，动态 import 无法拆出独立 chunk。

## 需求分析

- 警告源头（demo-light）：`src/demos/ComponentsDemo.vue`（静态引 EnhanceTable / Lov / DocumentTable 等全部演示组件）、
  `src/demos/DslDemo.vue`（静态引 StatusTag）、`src/demos/BaseMockProvider.vue`（静态引 MX_RUNTIME_CONTEXT_KEY）。
- 这三处静态引入是**演示页的有意设计**：组件演示必须同步渲染真实组件，改成 `defineAsyncComponent` 会破坏演示代码可读性与演示目的。
- dsl-render 的惰性动态 import 服务的是**库消费方**（不用这些实体的应用不加载它们）；
  demo 作为「全量演示」场景天然同时静态+动态引用，告警在此场景必然存在且无修复价值。
- Rolldown 提供 `checks.ineffectiveDynamicImport?: boolean` 开关（rolldown@1.2.19 类型确认），
  Vite 8 经 `build.rolldownOptions` 透传（`Omit<RolldownOptions, 'input' | 'logLevel' | 'output'>`，checks 保留）。
- demo-platform 构建无此告警（页面经路由懒加载，混合引用未落入同一静态图），无需改动。
- 影响面：仅 `apps/demo-light/vite.config.ts`；app 为私有工程不发版，无需 changeset。

## 伪代码设计

```ts
// apps/demo-light/vite.config.ts
build: {
  rolldownOptions: {
    checks: {
      // demo 有意静态引入全部演示组件，dsl-render 惰性动态 import 在本工程必然失效；
      // 库消费方不受影响，关闭该告警避免构建噪声
      ineffectiveDynamicImport: false
    }
  }
}
```

## 疑问清单

无（单点配置修复，无多方案分歧；替代方案「演示组件改异步加载」破坏演示目的，已排除）。

## 实施记录

### 方案落地

- `apps/demo-light/vite.config.ts`：`build.rolldownOptions.checks.ineffectiveDynamicImport: false`，注释写明「演示页有意静态引入全部演示组件，dsl-render 惰性动态 import 在本工程必然失效；库消费方不受影响」。
- 未改动任何演示源码（排除「演示组件改异步加载」方案：破坏演示目的与可读性）；demo-platform 无此告警，未改动。
- 无需 changeset（demo-light 为私有 app，不参与发版）。

### 验证方式与结果

- `pnpm --filter demo-light build`：构建通过，两条 `INEFFECTIVE_DYNAMIC_IMPORT` 警告消失；产物 chunk 文件名哈希与修复前完全一致（index-CM1saeSo.js 等），确认仅关闭告警、产物零变化。
- `pnpm test:e2e`：2 passed，demo-light 五个演示 tab 与 demo-platform 冒烟均无控制台报错。

### 遗留 TODO

无。

