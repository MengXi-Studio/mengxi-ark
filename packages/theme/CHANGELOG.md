# @mengxi-ark/theme

## 1.0.0-beta.3

### Minor Changes

- 0f7fa0d:
  Lov 单选模式在弹窗内高亮当前选中行：打开时按 v-model 回填、点击行即时切换，确定前不影响外部值；数据加载完成后自动将选中行滚动到可视区居中（每次打开仅定位一次，避免关键词重查反复滚动）；多选仍以勾选框表达选中态。

  theme 新增语义 token `--mx-color-primary-bg`（含暗色取值），作为选中行 / 选中项底色，供组件统一引用。

### Patch Changes

- 0f7fa0d: 新增 runtime `./services`（无头）与 `./layout` 子路径入口；各包声明 `sideEffects` 改善 Tree-Shaking；theme 增加 `style` 字段与 token 契约检查

## 1.0.0-beta.2

### Minor Changes

- 00b3af5: 新增反白文字语义 token `--mx-color-text-inverse`：用于 primary / 功能色底上的文字（logo 标记、头像等），含暗色取值

## 1.0.0-beta.1

### Patch Changes

- 4d48d24: 修复预发布包缺失构建产物：beta.0 发布时未执行构建，tarball 仅含 package.json 与 LICENSE；发布流程补充 pnpm build 后以 beta.1 重新发布完整产物

## 1.0.0-beta.0

- v1.0.0-beta 公测首发（M0–M4 全量落地，npm dist-tag `beta`）。
- Design Token 纯样式层：品牌色梯度 / 灰阶 / 语义层 / 间距 / 圆角 / 阴影 / 字体排版 / z-index 全量 `--mx-*` CSS Variables，基础层 + 语义层两级。
- 内置暗色主题（`data-theme="dark"` / `.mx-theme-dark` 作用域覆盖语义层）与 antdv / Element Plus 变量桥接。
- 业务重定义同名 `--mx-*` 变量即可换肤，无需 fork；不含 Vue 组件与 JS 逻辑。
