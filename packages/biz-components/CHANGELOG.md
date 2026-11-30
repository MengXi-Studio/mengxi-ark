# @mengxi-ark/biz-components

## 1.0.0-beta.2

### Minor Changes

- 0f7fa0d:
  Lov 单选模式在弹窗内高亮当前选中行：打开时按 v-model 回填、点击行即时切换，确定前不影响外部值；数据加载完成后自动将选中行滚动到可视区居中（每次打开仅定位一次，避免关键词重查反复滚动）；多选仍以勾选框表达选中态。

  theme 新增语义 token `--mx-color-primary-bg`（含暗色取值），作为选中行 / 选中项底色，供组件统一引用。

### Patch Changes

- 0f7fa0d: 新增 runtime `./services`（无头）与 `./layout` 子路径入口；各包声明 `sideEffects` 改善 Tree-Shaking；theme 增加 `style` 字段与 token 契约检查
- Updated dependencies [0f7fa0d]
- Updated dependencies [0f7fa0d]
- Updated dependencies [0f7fa0d]
- Updated dependencies [0f7fa0d]
- Updated dependencies [0f7fa0d]
  - @mengxi-ark/components@1.0.0-beta.2
  - @mengxi-ark/hooks@1.0.0-beta.2

## 1.0.0-beta.1

### Patch Changes

- 4d48d24: 修复预发布包缺失构建产物：beta.0 发布时未执行构建，tarball 仅含 package.json 与 LICENSE；发布流程补充 pnpm build 后以 beta.1 重新发布完整产物
- Updated dependencies [4d48d24]
  - @mengxi-ark/hooks@1.0.0-beta.1
  - @mengxi-ark/components@1.0.0-beta.1

## 1.0.0-beta.0

- v1.0.0-beta 公测首发（M0–M4 全量落地，npm dist-tag `beta`）。
- 双模式业务组件：`MX_RUNTIME_CONTEXT_KEY` 上下文契约，独立模式自请求开箱即用，基座联动模式 inject 探测自动复用上下文、上下文丢失自动降级。
- Lov 值集选择器：静态值集 / 远程接口双模式，cascadeSource 级联语义（父值变化清空子值 / 父空禁用触发器），弹窗自定义（columns 覆盖默认列 + bodyCell 单元格作用域槽）。
- DocumentTable 单据表格：行编辑 / 字段校验 / save 抛全量数据，行展开子表透传，单元格级权限（列级 permissionCode some 语义 + editable 行级函数化 + 无权限单元格只读并跳过必填校验防死锁）。
