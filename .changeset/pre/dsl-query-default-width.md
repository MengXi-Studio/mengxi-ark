---
'@mengxi-ark/dsl-render': patch
---

QueryRenderer 字段未声明 width 时默认控件宽度 220px，修复查询控件在 flex 行内收缩、下拉浮层塌缩的问题；默认宽度与 props.style（对象或字符串）合并，不覆盖用户样式
