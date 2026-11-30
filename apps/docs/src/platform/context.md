# 全局上下文与双模式降级

> **前置知识**：本页是[核心概念](/guide/core-concepts)中「双模式业务组件契约」在基座侧的完整展开；请先完成 [createArkRuntime 与工作台](/platform/)与 [registerModule 模块开发](/platform/module)。

runtime 经 `provide(MX_RUNTIME_CONTEXT_KEY, reactive(context))` 下发全局上下文；biz-components 组件 `inject` 探测同一键（`MX_RUNTIME_CONTEXT_KEY`，与 runtime
**零 import 耦合**，仅共享契约类型）。这条契约同时兼容两种运行形态：

## 上下文字段与 props 兜底对应

| 上下文字段                | 组件 props 兜底                | 说明                                   |
| ------------------------- | ------------------------------ | -------------------------------------- |
| `user` / `tenant` / `org` | —                              | 业务可直接 `useRuntimeContext()` 读取  |
| `permissions`             | `permissions`（DocumentTable） | 权限源；上下文命中优先，缺失回退 props |
| `lovListApi`              | `lovApi`（Lov）                | 值集列表接口                           |
| `lovCache`                | `lovCache`（Lov）              | 静态值集缓存（key 同值集编码）         |

## 三级数据源解析

以 Lov 为例（DocumentTable 权限源同规则）：

1. **基座联动**：`lovCode` 命中 `context.lovCache` → 直接复用静态值集；
2. **基座接口联动**：缓存未命中 → 复用 `context.lovListApi`（防抖搜索 + 分页）；
3. **独立模式降级**：上下文缺失字段 → 回退同名 props（`lovApi` / `lovOptions` / `lovCache`）；全部缺失 → 空数据源空态，**不抛致命异常**。

## 传入与读取

上下文只需传业务真实会用到的字段，缺失字段不算错误：

```ts
// main.ts
const runtime = createArkRuntime({
	router,
	context: {
		appName: '订单中台',
		user: { id: 1, name: '张三' },
		tenant: { id: 't-001', name: '华东区' },
		permissions: ['order:view'],
		lovCache: { ORDER_STATUS: [{ label: '待支付', value: '0' }] },
		lovListApi: params => request.get('/api/lov/list', { params })
	}
})
```

业务代码通过 `useRuntimeContext()` 读取（无需安装 runtime 也能安全调用）：

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRuntimeContext } from '@mengxi-ark/biz-components'

const ctx = useRuntimeContext() // 独立模式（未装 runtime / 子树覆盖）时为 null
const tenantName = computed(() => ctx?.tenant?.name ?? '未登录')
</script>
```

`useRuntimeContext()` 探测失败返回 **`null`**（不是 `undefined`），业务可据此判断当前形态，不需要 try/catch。

## 局部覆盖与降级切换

需要验证「上下文丢失」或让某个子树强制走独立模式时，在子树根部重新 provide 空对象即可：

```vue
<!-- src/components/ContextSandbox.vue：包住需要隔离的子树 -->
<script setup lang="ts">
import { provide } from 'vue'
import { MX_RUNTIME_CONTEXT_KEY } from '@mengxi-ark/biz-components'

provide(MX_RUNTIME_CONTEXT_KEY, {})
</script>

<template>
	<slot />
</template>
```

```vue
<!-- 页面中按开关切换，子树内组件全部降级独立模式 -->
<template>
	<a-switch v-model:checked="isolated" checked-children="模拟上下文丢失" />
	<ContextSandbox v-if="isolated">
		<Lov lov-code="ORDER_STATUS" />
	</ContextSandbox>
	<Lov v-else lov-code="ORDER_STATUS" />
</template>
```

注意事项：

- 隔离用 `v-if` 切换子树，**不要**在运行时把同一个 provide 值改成 `{}` 再期望组件重新解析字段——provide 本身不响应式，重新挂载最可靠。
- 覆盖值是 `{}` 时，Lov 会先找 props 兜底；props 也没有才进入独立空态，不会抛异常。
- 需要运行时更新上下文（如登录后补用户信息），直接改 `runtime.context` 上的字段即可（对象已 `reactive` 化）；权限码请通过模块 `permissions` 合并，不要整体替换 `permissions` 数组，以免丢失其他模块声明的权限。

## 降级切换验证

`apps/demo-platform` 的「降级切换演示」页在真实基座下回归该契约：开关控制子树 `provide(MX_RUNTIME_CONTEXT_KEY, {})`（模拟上下文丢失），观察：

- 子树内无 props 兜底的 Lov → 无数据源（独立模式空态）；
- 子树内传 `lovApi` props 的 Lov → 自动切独立模式正常自请求；
- 子树外 Lov → 不受影响，继续基座联动。

## 契约稳定性

- 探测键 `MX_RUNTIME_CONTEXT_KEY` 与字段集（`MxRuntimeContext`）由 biz-components 定义、runtime 扩展（`RuntimeContext` 增加 `appName` 等基座字段）；
- 上下文字段增删按破坏性变更走 **Major** 并附迁移说明；
- 未安装 runtime 时一切组件按独立模式工作，runtime 是纯增量依赖。

**下一步**：基座联动就绪后，可按需引入 [DSL 配置渲染](/dsl/)加速标准 CRUD 页面（同样支持双模式探测）；或查阅 [迁移指南](/guide/migration)规划存量项目落地。
