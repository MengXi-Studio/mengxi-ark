# MxTreeSelect 默认插槽透传 实施方案

## 需求

文档补齐时发现契约与实现不一致：`MxTreeSelectSlots` 声明了 `default` 插槽，但 [MxTreeSelect.vue](../../../packages/components/src/MxTreeSelect/MxTreeSelect.vue) 渲染适配器时未透传任何插槽，使用者传 `<template #default>` 无效。用户确认修复。

## 需求分析

- 涉及包：`@mengxi-ark/components`（仅壳组件 + 契约注释 + 单测）。
- 两个适配器（antdv / element-plus）的 `TreeSelect` 均已把 `slots` 透传到底层组件（antdv.ts / element-plus.ts），缺口只在 `MxTreeSelect.vue` 这一层。
- 语义差异：Element Plus `el-tree-select` 的 default 插槽用于自定义节点内容；Ant Design Vue `TreeSelect` 无等价的 default 插槽语义。文档需按适配器分别说明。
- 影响面：components patch；文档 mxtreeselect 中英两页同步；无 demo / runtime 影响。

## 伪代码设计

```vue
<component :is="adapter.TreeSelect" v-bind="props" @update:model-value="handleUpdate">
  <template v-if="$slots.default" #default><slot /></template>
</component>
```

- 仅在调用方传入时转发，未传时不产生空插槽；
- stub 适配器 TreeSelect 渲染 `slots.default?.()` 以便单测断言透传链路。

## 疑问清单

（无）

## 实施记录

### 落地形态

与伪代码一致，改动点：

| 文件 | 变更 |
| --- | --- |
| `packages/components/src/MxTreeSelect/MxTreeSelect.vue` | 渲染适配器时转发 `default` 插槽（`v-if="$slots.default"`，未传不产生空插槽） |
| `packages/components/src/MxTreeSelect/types.ts` | `MxTreeSelectSlots.default` 补 JSDoc：Element Plus 生效、Ant Design Vue 无同名语义 |
| `packages/components/src/adapter/__tests__/stub-adapter.ts` | StubTreeSelect 渲染 `slots.default?.()`，使透传链路可断言 |
| `packages/components/src/__tests__/components.spec.ts` | 新增用例「default 插槽透传给适配器树选择」（components 共 27 用例） |
| `apps/docs/src/api/base/mxtreeselect.md`、`apps/docs/src/en/api/base/mxtreeselect.md` | Slots 表改为真实行为说明（含两套适配器差异） |
| `.changeset/mx-treeselect-slot-passthrough.md` | components patch |

### 验证方式与结果

- `pnpm turbo run build test --filter=@mengxi-ark/components`：构建通过，27 tests passed（含新增用例）；
- `pnpm --filter docs build`：通过（含死链检查）。

### 遗留 TODO

- 无。Element Plus 适配器下的实际视觉效果未做浏览器验证（仓库 demo 均为 antdv 适配器），槽透传链路已由 stub 单测覆盖。

