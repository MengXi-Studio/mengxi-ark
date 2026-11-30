# registerModule 模块开发

> **前置知识**：请先阅读 [createArkRuntime 与工作台](/platform/)——本页的模块注册时机会挂接在其 install 装配流程上；权限合并机制依赖[全局上下文](/platform/context)的下发链路。

模块包只依赖 `@mengxi-ark/runtime` 的 `ModuleDefinition` **类型**（声明式字段），不 import runtime 内部实现；路由、菜单、权限由基座在注册时统一装配。

## ModuleDefinition

```ts
import type { ModuleDefinition } from '@mengxi-ark/runtime'

export const systemModule: ModuleDefinition = {
	id: 'system', // 唯一标识，重复注册抛错
	routes: [
		// 经 router.addRoute 注册
		{
			path: '/system/users',
			name: 'system-users',
			component: () => import('../views/UserManagePage.vue'),
			meta: { title: '用户管理' }
		}
	],
	menus: [
		// 汇入 menuService 菜单树（同 key 覆盖）
		{
			key: 'system',
			title: '系统管理',
			children: [{ key: 'system-users', title: '用户管理', path: '/system/users' }]
		}
	],
	permissions: ['system:user:view'], // 合并去重汇入全局上下文 permissions
	lifecycle: {
		onAppInit: () => {
			/* 模块初始化 */
		},
		onBeforeRouteChange: (to, from) => {
			/* 模块级守卫 */
		}
	}
}
```

## 菜单项字段（MenuItem）

| 字段       | 类型        | 说明                                                                 |
| ---------- | ----------- | -------------------------------------------------------------------- |
| `key`      | `string`    | 必填，唯一标识（同 key 覆盖；`parentKey` 嵌套时也用它寻址）          |
| `title`    | `string`    | 必填，菜单文案                                                       |
| `path`     | `string`    | 叶子菜单点击跳转的路由路径（点击经 `tabService.open` 打开页签）      |
| `icon`     | `Component` | 菜单图标组件（如 `@ant-design/icons-vue` 的图标）                    |
| `children` | `MenuItem[]`| 子菜单（有 children 时按分组节点渲染）                               |

> 路由 `meta.title` 与页签标题联动：页签标题回退链为 `options.title → meta.title → fullPath`，
> 给每条路由配好 `meta.title` 即可让页签显示业务标题（见[页签规则](/platform/#页签规则)）。


## 注册时机

- **安装时**：`createArkRuntime({ modules: [...] })`，模块路由在首次导航前完成注册；
- **延迟注册**：拿到实例句柄后任意时机调用 `runtime.registerModule(module)`——路由立即 `addRoute`、菜单 / 权限立即并入、模块级 `onAppInit` 立即执行。

```ts
const runtime = createArkRuntime({ router, context })
app.use(runtime)

// 异步拉取远程模块声明后注册
const remote = await fetchModuleDefinition()
runtime.registerModule(remote)
```

## 权限合并

模块 `permissions` 与初始 `context.permissions` 合并去重后经 `MX_RUNTIME_CONTEXT_KEY` 下发。biz-components（DocumentTable 列级 permissionCode、useAuth 等）inject 探测同一权限源：

- 上下文命中 → 以上下文为准；
- 未安装 runtime / 探测失败 → 回退组件同名 props（如 `permissions` props）。

## 页面内访问基座能力

```vue
<script setup lang="ts">
import { inject } from 'vue'
import { ARK_RUNTIME_KEY } from '@mengxi-ark/runtime'
import type { ArkRuntime } from '@mengxi-ark/runtime'

const runtime = inject(ARK_RUNTIME_KEY) as ArkRuntime | undefined

// 打开业务弹窗（openMode 'dialog'，业务组件直传）
function openPickDialog(): void {
	runtime?.tabService.open({ title: '选择负责人', component: PickOwnerDialog, width: 480 })
}
</script>
```

## 运行期维护菜单

模块注册之外，也可以在运行期动态加菜单（例如异步拉取报表目录）：

```ts
// 追加到已有父菜单；parentKey 不存在时仅告警并忽略
runtime.menuService.addMenu({ key: 'report-center', title: '报表中心', path: '/report' }, { parentKey: 'system' })

// 同 key 覆盖（后注册替换先注册）
runtime.menuService.addMenu({ key: 'report-center', title: '数据分析', path: '/report' })

// 移除
runtime.menuService.removeMenu('report-center')

// 读取响应式菜单树（如自定义面包屑 / 搜索）
const menus = runtime.menuService.menus.value
```

## 权限消费

模块声明的 `permissions` 与初始上下文合并后，页面与组件可直接判断：

```vue
<script setup lang="ts">
import { useAuth } from '@mengxi-ark/hooks'

const { hasPermission } = useAuth()
</script>

<template>
	<a-button v-if="hasPermission('system:user:view')">新增用户</a-button>
</template>
```

未安装 runtime 时 `useAuth` 走安全默认（`hasPermission` 恒为 `false`），不会报错；业务可显式传入 adapter 覆盖。

## 注意事项

- `id` 重复注册会**同步抛错**（`Error`），异步加载远程模块时要 `try/catch` 并提示，避免白屏。
- 路由 `name` 建议带模块前缀；与宿主或其他模块同名时，`router.addRoute` 会覆盖先注册的路由。
- 菜单同 `key` 覆盖是**节点级替换**，不深合并 `children`；结构调整时请重新声明完整节点。
- `parentKey` 未命中只告警并忽略，不阻断启动；父菜单必须先于子菜单注册。
- install 前注册的模块 `onAppInit` 在 install 时执行；install 后 `registerModule` 会立即执行该模块的 `onAppInit` 并注册路由——异步注册请确保在用户首次访问对应路由前完成。

完整可运行示例见 `apps/demo-platform`（systemModule / bizModule 两模块 + 降级切换演示页）。

**下一步**：模块注册完成后，进入 [全局上下文与双模式降级](/platform/context)理解上下文如何下发给业务组件、以及上下文丢失时的降级行为。
