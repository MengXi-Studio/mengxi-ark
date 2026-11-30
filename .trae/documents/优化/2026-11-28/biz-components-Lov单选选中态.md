# Lov 单选选中态 实施方案

## 需求

用户原话：「怎么看出来，我选择的是哪个？」（截图：Lov 单选弹窗列出用户1~用户10，弹窗外字段显示「用户7」，弹窗内无任何选中标识）→ 确认后要求按方案修改。

目标：Lov 单选模式的弹窗表格能看到当前选中行，点击行即时高亮。

## 需求分析

- 涉及包：`@mengxi-ark/components`（表格适配器 rowClassName 透传）、`@mengxi-ark/biz-components`（Lov 单选选中态）、`@mengxi-ark/theme`（如新增 token）。
- 现状：`Lov.vue` 的 `dialogRowSelection` 仅多选返回；单选点击只写 `pendingSingle`，无视觉反馈；表格适配器内部自建 `customRow`（只挂点击事件），未透传 `rowClassName`。
- 影响面：biz-components / components 各出一个 Minor changeset；demo 与文档需补说明（文档站 Lov 页）。
- 依赖边界：components 适配器不依赖上层；Lov 仅用 components 的适配器契约，无边界风险。

## 伪代码设计

```
// components 适配器（antdv / element-plus 同步）
MxTable 渲染时接受 rowClassName?: string | ((record, index) => string)
→ 透传到底层表格的同名属性

// Lov.vue
const dialogRowClassName = computed(() => {
  if (props.multiple) return undefined            // 多选走勾选框，无需行高亮
  const selected = pendingSingle.value
  return (record: LovRow) => String(record[fieldNames.value.value]) === String(selected) ? 'mx-lov__row--selected' : ''
})
<component :is="adapter.DataTable" :row-class-name="dialogRowClassName" />

// style/index.scss
.mx-lov__row--selected > td { background: var(--mx-color-primary-bg); }  // 具体 token 以 theme 实际导出为准
```

## 疑问清单

### Q1 选中态是否需要「打开弹窗时自动滚动到选中行」？（影响：Lov.vue 复杂度）

回答：本轮可选，先不做（保持最小改动；用户确认方案为「高亮 + 点击即时反馈」）。

## 实施记录

### 方案落地形态（与伪代码差异）

- 差异 1：**未改 components 适配器代码**——表格适配器已把 attrs 透传给底层表格，`rowClassName` 本来就能生效，仅在 `adapter/types.ts` 的 DataTable 契约注释里补充说明，避免误以为需要扩接口。
- 差异 2：新增 theme 语义 token `--mx-color-primary-bg`（亮色 `$mx-primary-1` = `#e6f4ff`；暗色 `$mx-dark-primary-bg` = `#111a2e`），满足「组件只引用 `--mx-*` token、暗色必须同步取值」的规范，因此 theme 也登记 Minor changeset。
- 弹窗内容包一层 `.mx-lov__dialog`，样式用 `:deep(.mx-lov__row--selected > td)` 穿透（表格行由子组件渲染，无 scoped 标识）。

### 变更文件清单

| 文件 | 变更 |
| --- | --- |
| `packages/theme/src/tokens/color.scss` | 新增 `$mx-dark-primary-bg: #111a2e` |
| `packages/theme/src/semantic.scss` | 新增 `--mx-color-primary-bg: $mx-primary-1` |
| `packages/theme/src/dark.scss` | 暗色覆盖 `--mx-color-primary-bg` |
| `packages/biz-components/src/Lov/Lov.vue` | 新增 `dialogRowClassName`（单选命中 pendingSingle 返回 `mx-lov__row--selected`，多选返回空）；弹窗内容包 `.mx-lov__dialog` 并下发 `row-class-name` |
| `packages/biz-components/src/Lov/style/index.scss` | 选中行 `td` 底色 `var(--mx-color-primary-bg)`（`:deep` 穿透） |
| `packages/components/src/adapter/types.ts` | DataTable 契约注释补 `rowClassName` 透传说明 |
| `packages/biz-components/src/Lov/__tests__/Lov.spec.ts` | 新增用例：打开弹窗回填高亮 + 点击其他行即时切换（+1，共 21） |
| `apps/docs/src/api/advanced/lov.md`、`apps/docs/src/en/api/advanced/lov.md` | 补「选中态反馈」说明与 token 名 |
| `.changeset/lov-single-select-highlight.md` | theme minor + biz-components minor |

### 验证方式与结果

- `pnpm turbo run build --filter=@mengxi-ark/biz-components`（含 theme/components 依赖链）通过；
- `pnpm turbo run test --filter=@mengxi-ark/biz-components`：38 passed（Lov 21），新增用例通过；
- `pnpm --filter @mengxi-ark/theme build` 后确认 `dist/index.css` 含 `--mx-color-primary-bg: #e6f4ff` 与暗色 `#111a2e`；
- demo-platform 实测：点开负责人 Lov 弹窗 → 点「用户7」→ 鼠标移开后选中行 `td` computed `background-color: rgb(230, 244, 255)`（即 token 值，非 antd hover `#fafafa`），未选中行透明；点「用户2」高亮即时迁移、用户7 恢复透明；控制台无报错；
- `pnpm --filter docs build` 通过（死链检查通过）。

### 遗留 TODO

- 无（原「打开弹窗自动滚动定位到选中行」已按追加需求实现，见下）。

### 追加实现（2026-11-28）：打开弹窗自动滚动到选中行

- 实现：`<component :is="adapter.DataTable">` 挂 `ref="tableRef"`，`watch([dialogOpen, dialogLoading])` 在 loading 落回 false 后 `nextTick` 再于表格根元素内 `querySelector('.mx-lov__row--selected')` 并 `scrollIntoView({ block: 'center' })`；
  - 仅单选、仅弹窗打开时生效；每次打开只定位一次（`scrolledForOpen` 在 `openDialog` 重置），避免关键词重查反复滚动；
  - 选中行不在当前页 / 无选中值时自然跳过；`scrollIntoView` 不存在时（如 jsdom）安全跳过。
- 测试：stub 适配器 DataTable 补 `row-class-name` 透传（兼容 kebab 键名，类名落到单元格便于断言）；新增用例断言以选中行为目标调用 `scrollIntoView({ block: 'center' })`（Lov 共 22 用例）。
- 说明：滚动走真实表格根元素查询，不依赖具体 UI 库 DOM 结构细节（只依赖契约中已声明的行类名）。
