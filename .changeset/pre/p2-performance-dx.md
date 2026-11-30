---
'@mengxi-ark/hooks': minor
'@mengxi-ark/dsl-render': minor
---

useRequest 缓存增加 `cacheTime` TTL、50 条上限与 `clearRequestCache` 手动清理；dsl-render 默认映射表的跨组件实体改为惰性异步加载，未使用的实体不进入初始包
