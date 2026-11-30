# Customizing the Workbench Layout

The built-in `ArkWorkbenchLayout` is only the **default implementation**: sidebar menu + header user area + tab bar + `router-view`. You can customize it at three levels, from lightest to heaviest — **configure before wrapping, wrap before replacing**.

| Approach | Fits | Effort | Keeps built-in interactions |
| --- | --- | --- | --- |
| Config injection | logo, header actions, user menu, context menu | Pass `createArkRuntime` options only | Fully preserved |
| Wrap the built-in | Add a global status bar / notice / brand banner | Add one shell component | Fully preserved |
| Full replacement | Menu shape or tab interaction model is entirely different | Rewrite the Layout component | Implement it yourself |

> Prerequisite: [createArkRuntime & Workspace](/en/platform/) (install order and the five services).

## Approach 1: Config Injection

The built-in Layout reads these options through `ARK_LAYOUT_OPTIONS_KEY`; all are optional and omitting them keeps the default behavior:

```ts
import { createArkRuntime } from '@mengxi-ark/runtime'
import { BellOutlined, LogoutOutlined, UserOutlined } from '@ant-design/icons-vue'
import { h } from 'vue'
import AppLogo from './layout/AppLogo.vue'
import HeaderActions from './layout/HeaderActions.vue'

const runtime = createArkRuntime({
	router,
	context: { appName: 'MengXi Platform', user: { id: 1, name: 'Base User' } },
	// logo: an image URL (renders <img>) or a component (renders <component>)
	logo: AppLogo, // '/logo.png' also works
	// header right-hand action area, rendered to the left of the user area
	headerActions: HeaderActions,
	// declarative user menu: keeps the built-in avatar + username, opens a dropdown on click
	userMenu: {
		items: [
			{ key: 'profile', label: 'Profile', icon: UserOutlined },
			{ key: 'logout', label: 'Sign out', icon: LogoutOutlined, divided: true }
		],
		onClick: key => {
			if (key === 'profile') router.push('/profile')
			if (key === 'logout') runtime.sessionService.notifyExpired()
		}
	},
	// tab context menu: built-ins can be turned off; custom items append after built-ins (auto divider)
	tabContextMenu: {
		builtin: true,
		items: [{ key: 'copy-path', label: 'Copy path' }],
		onClick: (itemKey, tabKey) => {
			if (itemKey === 'copy-path') navigator.clipboard?.writeText(tabKey)
		}
	},
	// false hides the sidebar collapse bar and disables collapsing
	collapsible: true
})
```

`HeaderActions` takes no props and can consume your own stores directly:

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
	// Dialog tabs also go through tabService; they are not route-mounted
	runtime.tabService.open({
		title: 'Inbox',
		component: () => import('@/views/InboxDialog.vue'),
		props: { unread: unread.value },
		width: 720
	})
}
</script>
```

Notes:

- `user` and `userMenu` follow an **explicit priority**: passing `user` replaces the whole user area and ignores `userMenu`. Use `userMenu` to change dropdown items only; use `user` when the avatar/layout changes too.
- These options only affect the built-in Layout; once `layout` replaces it, none of the branding options above apply.
- A string `logo` renders `<img>`; a component renders `<component :is>`; omitting both falls back to the `appName` initial block.
- `tabContextMenu.onClick` only receives **custom item** keys; built-in items (refresh / close left / right / others) are handled by the Layout via `tabService`.
- When using the built-in component directly (not via the global name in `App.vue`), you can also fill the `header-actions` slot.

## Approach 2: Wrap the Built-in Layout

To add one layer of global UI around the workbench (offline bar, announcement, analytics container), import the built-in component and wrap it — **do not copy its source**:

```vue
<!-- src/layout/AppShell.vue -->
<template>
	<div class="app-shell">
		<div v-if="offline" class="app-shell__offline">Network lost, reconnecting…</div>
		<ArkWorkbenchLayout>
			<!-- Slot reserved by the built-in header, rendered on the right side -->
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
	layout: AppShell, // the global component name stays ArkWorkbenchLayout
	logo: '/logo.png', // branding options keep working
	userMenu: { items: [{ key: 'logout', label: 'Sign out' }] }
})
```

`install` registers `layout` under the global name `ArkWorkbenchLayout`, so `App.vue` stays unchanged:

```vue
<template>
	<ArkWorkbenchLayout />
</template>
```

An equivalent option is to **omit `layout`** and import `AppShell` directly in your own `App.vue` with `<AppShell />` — as long as the template does not rely on the global name. Pick one of the two; do not use both.

Notes:

- Render exactly **one** `<ArkWorkbenchLayout />` inside the shell; duplicating it produces two `router-view`s and tab bars.
- Because the built-in Layout still renders, `logo` / `headerActions` / `userMenu` / `tabContextMenu` / `collapsible` all keep working.
- Style the shell with `--mx-*` tokens to stay visually consistent with the built-in layout.
- If the shell needs to cover the tab bar (e.g. fullscreen mode), use CSS layering; do not `v-if` the built-in Layout away, or its `router-view` disappears with it.

## Approach 3: Full Replacement

When the menu shape or tab interaction model is fundamentally different, pass a complete Layout component. It must consume `tabService` / `menuService` / `context` itself:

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
			<div class="my-layout__brand">{{ rt.context.appName ?? 'MengXi Platform' }}</div>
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
				<!-- Must bind refreshTick, otherwise tab refresh will not remount the page -->
				<router-view :key="rt.tabService.refreshTick.value" />
			</section>
		</main>

		<!-- Dialog queue for openMode 'dialog'; without it openDialog renders nothing -->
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
if (!rt) throw new Error('[@mengxi-ark/runtime] MyLayout must be rendered after createArkRuntime(...).install(app)')

const route = useRoute()

/** Only render leaf menus with a path; recurse into item.children for tree sidebars */
const leafMenus = computed(() => flattenMenuItems(rt.menuService.menus.value).filter(item => item.path))

function openMenu(item: MenuItem): void {
	if (!item.path) return
	// Menu clicks must go through tabService.open: it creates the tab; router.push alone does not
	rt.tabService.open(item.path, { title: item.title })
}
</script>
```

Notes — verify each item after replacing:

1. **Injection order**: the Layout must render after `app.use(runtime)`, otherwise `inject(ARK_RUNTIME_KEY)` is `undefined`.
2. **router-view key**: bind `tabService.refreshTick`, otherwise tab "refresh" will not remount the page.
3. **Dialog queue**: `openMode: 'dialog'` lives in `tabService.dialogs`. After replacement you must render it (as shown), otherwise `tabService.open({ component })` has no UI.
4. **Single tab entry point**: tabs are created only by `tabService.open()` (default `openMode: 'tab'`). Custom menus and buttons should call it; at runtime a bare `router.push` navigates without creating a tab (on refresh / deep-link startup runtime restores the current page as a tab).
5. **Consume tab state read-only**: `tabs / activeKey / dialogs / refreshTick` are reactive state. Switch with `activate()`, close with `close()` / `closeLeft()` / `closeRight()` / `closeOther()`; never mutate the arrays.
6. **Styles**: when using or wrapping the built-in Layout, import `@mengxi-ark/runtime/style.css` at the entry; a fully custom Layout may skip it, but its own styles should use `--mx-*` tokens.
7. **Routing boundary**: do not rewrite `router.push` / `beforeEach` or other native APIs; route interception and tab linkage belong to runtime's `onBeforeRouteChange`.
8. **UI library boundary**: a custom Layout may use any UI library, while `@mengxi-ark/components` inside pages keeps using the UI adapter; align visuals through `--mx-*` tokens.

## How to Choose

| Your need | Choice |
| --- | --- |
| Only change the logo / add header buttons / change the user dropdown / add tab context items | Approach 1: config injection |
| Add an offline bar, announcement, or global container around the workbench | Approach 2: wrap the built-in |
| The sidebar is not a menu tree, tab interactions differ, or you integrate your own navigation | Approach 3: full replacement |

**Next steps**:

- [registerModule Module Development](/en/platform/module): split business routes and menus into registrable modules;
- [Global Context & Dual-mode Fallback](/en/platform/context): how components inside the Layout probe the base context.
