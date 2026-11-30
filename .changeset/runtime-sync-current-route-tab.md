---
'@mengxi-ark/runtime': patch
---

修复刷新或带路径直达时当前页面无对应页签的问题：路由就绪后自动把当前路由补成页签并激活（createTabService 新增 syncCurrentRoute 选项，runtime 默认启用）
