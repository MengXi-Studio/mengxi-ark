---
'@mengxi-ark/theme': minor
'@mengxi-ark/biz-components': minor
---

Lov 单选模式在弹窗内高亮当前选中行：打开时按 v-model 回填、点击行即时切换，确定前不影响外部值；数据加载完成后自动将选中行滚动到可视区居中（每次打开仅定位一次，避免关键词重查反复滚动）；多选仍以勾选框表达选中态。

theme 新增语义 token `--mx-color-primary-bg`（含暗色取值），作为选中行 / 选中项底色，供组件统一引用。
