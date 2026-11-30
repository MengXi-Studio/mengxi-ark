# 自定义工作台 Layout

内置 `ArkWorkbenchLayout` 只是**默认实现**：侧栏菜单 + header 用户区 + 页签条 + `router-view`。业务可以按改动量从轻到重选择三种定制方式，三层之间是包含关系——**能配置就不包装，能包装就不整体替换**。

| 方式 | 适用场景 | 改动量 | 是否保留内置交互 |
| --- | --- | --- | --- |
| 配置注入 | 换 logo、头部操作、用户菜单、右键菜单 | 只传 `createArkRuntime` 选项 | 完整保留 |
| 包装内置 | 加全局状态条 / 通知条 / 品牌通栏 | 新增一个外壳组件 | 完整保留 |
| 整体替换 | 菜单形态、Tab 交互范式完全不同 | 重写 Layout 组件 | 自行实现 |

> 前置知识：[createArkRuntime 与工作台](/platform/)（install 装配顺序与五个 service）。

## 方式一：配置注入

内置 Layout 通过 `ARK_LAYOUT_OPTIONS_KEY` 读取以下配置，全部可选，不传行为不变：

```ts
import { createArkRuntime } from '@mengxi-ark/runtime'
import { BellOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons-vue'
import { h } from 'vue'
import AppLogo from './layout/AppLogo.vue'
import HeaderActions from './layout/HeaderActions.vue'

const runtime = createArkRuntime({
	router,
	context: { appName: '曦舟中台', user: { id: 1, name: '基座用户' } },
	// logo 两种形态：图片地址（渲染 <img>）或组件（渲染 <component>）
	logo: AppLogo, // 也可以传 '/logo.png'
	// header 右侧操作区：渲染在用户区左侧
	headerActions: HeaderActions,
	// 声明式用户菜单：保留内置头像 + 用户名，点击弹出下拉
	userMenu: {
		items: [
			{ key: 'profile', label: '个人中心', icon: UserOutlined },
			{ key: 'logout', label: '退出登录', icon: LogoutOutlined, divided: true }
		],
		onClick: key => {
			if (key === 'profile') router.push('/profile')
			if (key === 'logout') runtime.sessionService.notifyExpired()
		}
	},
	// 页签右键菜单：内置项可关，自定义项追加在内置项之后（自动分隔线）
	tabContextMenu: {
		builtin: true,
		items: [{ key: 'copy-path', label: '复制路径' }],
		onClick: (itemKey, tabKey) => {
			if (itemKey === 'copy-path') navigator.clipboard?.writeText(tabKey)
		}
	},
	// false 时隐藏左下折叠条并禁用收起
	collapsible: true
})
```

`HeaderActions` 不需要任何 props，可以直接消费业务 store：

```vue
<!-- src/layout/HeaderActions.vue -->
<template>
	<a-badge :count="unread" size="small">
		<a-button type="text" @click="openInbox">
			<template #icon><BellOutlined /></template>
		</a-button>
	</a-badge>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BellOutlined } from '@ant-design/icons-vue'
import { runtime } from '@/runtime'

const unread = ref(3)

function openInbox(): void {
	// 弹窗页签同样走 tabService，非路由挂载
	runtime.tabService.open({
		title: '消息中心',
		component: () => import('@/views/InboxDialog.vue'),
		props: { unread: unread.value },
		width: 720
	})
}
</script>
```

注意事项：

- `user` 与 `userMenu` 是**互斥优先级**：传了 `user` 会整体替换用户区并忽略 `userMenu`；只想改下拉项就用 `userMenu`，想连头像布局一起换才用 `user`。
- 这些选项只对内置 Layout 生效；一旦传 `layout` 整体替换，本节的品牌配置全部不再生效。
- `logo` 传字符串时渲染 `<img>`，传组件时渲染 `<component :is>`；都不传才降级为 `appName` 首字方块。
- `tabContextMenu.onClick` 只会收到**自定义项**的 key；内置项（刷新 / 关闭左右 / 关闭其他）由 Layout 直接调用 `tabService`。
- 直接使用内置组件（非 `App.vue` 全局名）时，还可以用 `header-actions` 插槽补充头部内容。

## 方式二：包装内置 Layout

需要在工作台外面加一层全局 UI（离线提示条、公告栏、埋点容器）时，导入内置组件套一层外壳即可，**不要复制内置源码**：

```vue
<!-- src/layout/AppShell.vue -->
<template>
	<div class="app-shell">
		<div v-if="offline" class="app-shell__offline">网络已断开，正在重连…</div>
		<ArkWorkbenchLayout>
			<!-- 内置 header 预留的插槽，渲染在 header 右侧 -->
			<template #header-actions>
				<a-tag color="processing">Beta</a-tag>
			</template>
		</ArkWorkbenchLayout>
	</div>
</template>

<script setup lang="ts">
import { ArkWorkbenchLayout } from '@mengxi-ark/runtime'

const offline = defineModel<boolean>('offline', { default: false })
</script>
```

```ts
import AppShell from './layout/AppShell.vue'

createArkRuntime({
	router,
	context,
	layout: AppShell, // 全局组件名仍为 ArkWorkbenchLayout
	logo: '/logo.png', // 品牌配置继续生效
	userMenu: { items: [{ key: 'logout', label: '退出登录' }] }
})
```

这里 `install` 会把 `layout` 以全局名 `ArkWorkbenchLayout` 注册，所以业务 `App.vue` 不用改：

```vue
<template>
	<ArkWorkbenchLayout />
</template>
```

另一种等价写法是**不传 `layout`**，直接在自己的 `App.vue` 里 `import AppShell from './layout/AppShell.vue'` 并使用 `<AppShell />`——只要模板里不依赖全局名即可。两种写法二选一，不要同时使用。

注意事项：

- 包装层里**只能渲染一份** `<ArkWorkbenchLayout />`；重复渲染会产生两个 `router-view` / 页签条。
- 因为内置布局仍在渲染，`logo` / `headerActions` / `userMenu` / `tabContextMenu` / `collapsible` 全部继续有效。
- 外壳组件自身样式建议使用 `--mx-*` token，避免与内置布局的视觉体系脱节。
- 若外壳需要遮挡/覆盖页签条（例如全屏模式），用 CSS 层级即可，不要通过 `v-if` 卸载内置布局，否则 `router-view` 会随之中断。

## 方式三：整体替换

菜单树形态、页签交互范式与内置实现完全不同时，传一个完整 Layout 组件。它需要自行消费 `tabService` / `menuService` / `context`：

```ts
import MyLayout from './layout/MyLayout.vue'

createArkRuntime({
	router,
	context,
	layout: MyLayout
})
```

```vue
<!-- src/layout/MyLayout.vue -->
<template>
	<div class="my-layout">
		<aside class="my-layout__sider">
			<div class="my-layout__brand">{{ rt.context.appName ?? '曦舟中台' }}</div>
			<nav>
				<a
					v-for="item in leafMenus"
					:key="item.key"
					class="my-layout__menu"
					:class="{ 'is-active': item.path === route.path }"
					@click="openMenu(item)"
				>
					<component :is="item.icon" v-if="item.icon" />
					<span>{{ item.title }}</span>
				</a>
			</nav>
		</aside>

		<main class="my-layout__main">
			<header class="my-layout__tabs">
				<span
					v-for="tab in rt.tabService.tabs.value"
					:key="tab.key"
					class="my-layout__tab"
					:class="{ 'is-active': tab.key === rt.tabService.activeKey.value }"
					@click="rt.tabService.activate(tab.key)"
				>
					{{ tab.title }}
					<button v-if="tab.closable !== false" type="button" @click.stop="rt.tabService.close(tab.key)">×</button>
				</span>
			</header>

			<section class="my-layout__content">
				<!-- 必须绑定 refreshTick，页签「刷新」才会重挂载页面 -->
				<router-view :key="rt.tabService.refreshTick.value" />
			</section>
		</main>

		<!-- openMode 'dialog' 的弹窗队列，不渲染则 openDialog 无 UI -->
		<MxDialog
			v-for="dialog in rt.tabService.dialogs.value"
			:key="dialog.key"
			:open="true"
			:title="dialog.title"
			:width="dialog.width"
			:footer="false"
			@update:open="rt.tabService.closeDialog(dialog.key)"
		>
			<component :is="dialog.component" v-bind="dialog.props" />
		</MxDialog>
	</div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useRoute } from 'vue-router'
import { MxDialog } from '@mengxi-ark/components'
import { ARK_RUNTIME_KEY, flattenMenuItems } from '@mengxi-ark/runtime'
import type { MenuItem } from '@mengxi-ark/runtime'

const rt = inject(ARK_RUNTIME_KEY)
if (!rt) throw new Error('[@mengxi-ark/runtime] MyLayout 必须在 createArkRuntime(...).install(app) 之后使用')

const route = useRoute()

/** 仅渲染带 path 的叶子菜单；树形侧栏可自行递归 item.children */
const leafMenus = computed(() => flattenMenuItems(rt.menuService.menus.value).filter(item => item.path))

function openMenu(item: MenuItem): void {
	if (!item.path) return
	// 菜单点击必须走 tabService.open：页签由它创建，直接 router.push 不会建签
	rt.tabService.open(item.path, { title: item.title })
}
</script>
```

注意事项（替换后的契约，逐条核对）：

1. **注入顺序**：Layout 必须在 `app.use(runtime)` 之后渲染，否则 `inject(ARK_RUNTIME_KEY)` 为 `undefined`。
2. **router-view 的 key**：必须绑定 `tabService.refreshTick`，否则页签「刷新」不会重新挂载页面。
3. **弹窗队列**：`openMode: 'dialog'` 由 `tabService.dialogs` 承载，替换后需像上面那样自行渲染，否则 `tabService.open({ component })` 无任何 UI 反馈。
4. **建签入口统一**：页签只由 `tabService.open()` 创建（`openMode` 默认 `'tab'`）。自定义菜单、按钮跳转都应走它；运行期直接 `router.push` 只会跳路由，不产生页签（刷新/深链启动时 runtime 会补当前页签）。
5. **页签状态只读消费**：`tabs / activeKey / dialogs / refreshTick` 是响应式状态，切换用 `activate()`、关闭用 `close()` / `closeLeft()` / `closeRight()` / `closeOther()`，不要直接改数组。
6. **样式引入**：使用内置布局或包装内置布局时，入口需引入 `@mengxi-ark/runtime/style.css`；纯自定义布局可以不引，但自定义样式应使用 `--mx-*` token。
7. **路由边界**：不要重写 `router.push` / `beforeEach` 等原生 API；跳转拦截与页签联动交由 runtime 的 `onBeforeRouteChange`。
8. **UI 库边界**：自定义 Layout 可以选任意 UI 库，但页面内的 `@mengxi-ark/components` 仍走 UI 适配器；两边的视觉差异应通过 `--mx-*` token 拉齐。

## 三种方式怎么选

| 你的需求 | 选择 |
| --- | --- |
| 只换 logo / 加头部按钮 / 改用户下拉 / 加页签右键项 | 方式一：配置注入 |
| 在整块工作台外增加离线条、公告、全局容器 | 方式二：包装内置 |
| 侧栏不是菜单树、页签交互不同、要接入自有导航体系 | 方式三：整体替换 |

**下一步**：

- [registerModule 模块开发](/platform/module)：把业务路由与菜单拆成可注册模块；
- [全局上下文与双模式降级](/platform/context)：理解 Layout 内组件如何探测基座上下文。
