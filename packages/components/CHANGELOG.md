# @mengxi-ark/components

## 1.0.0-beta.2

### Patch Changes

- 0f7fa0d: 修复 Element Plus 适配层按钮在非 block 状态下以 style: undefined 覆盖用户 style 的问题，block 状态改为合并 width:100%
- 0f7fa0d: 修复 antdv RangePicker 误用 DatePicker 单选组件导致 dateRange 字段无法字符串回显与 placeholder 类型警告；新增 dayjs 依赖用于输入侧受控值转换
- 0f7fa0d: 修复 MxTreeSelect 默认插槽未透传：`<template #default>` 现已转发到适配器树选择（Element Plus 下作为自定义节点内容插槽生效）；同步补契约 JSDoc 与单测。
- 0f7fa0d: 新增 runtime `./services`（无头）与 `./layout` 子路径入口；各包声明 `sideEffects` 改善 Tree-Shaking；theme 增加 `style` 字段与 token 契约检查

## 1.0.0-beta.1

### Patch Changes

- 4d48d24: 修复预发布包缺失构建产物：beta.0 发布时未执行构建，tarball 仅含 package.json 与 LICENSE；发布流程补充 pnpm build 后以 beta.1 重新发布完整产物

## 1.0.0-beta.0

- v1.0.0-beta 公测首发（M0–M4 全量落地，npm dist-tag `beta`）。
- UI 适配器双库（Ant Design Vue 默认 / Element Plus）+ 九组件：SearchForm / EnhanceTable / EmptyState / StatusTag / ResultPage / Dialog / Drawer / Upload / TreeSelect，统一 props 契约与惰性加载。
- 统一 DataTable 契约支持受控行展开（expandedRowKeys + expandedRow 作用域槽，双库同步落地，EnhanceTable 透传）。
- AntdvDataTable 行展开已规避 antdv 弃用告警（childrenColumnName 传哑键禁用树形嵌套语义）。
