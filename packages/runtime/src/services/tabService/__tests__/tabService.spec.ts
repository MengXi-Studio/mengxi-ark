import { defineComponent } from 'vue'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTabService } from '../index'

const Empty = defineComponent({ template: '<div />' })

function createTestRouter(): Router {
	return createRouter({
		history: createMemoryHistory(),
		routes: [
			{ path: '/', component: Empty },
			{ path: '/a', component: Empty, meta: { title: '页面A' } },
			{ path: '/b', component: Empty, meta: { title: '页面B' } },
			{ path: '/c', component: Empty },
			{ path: '/login', component: Empty, meta: { layout: false } }
		]
	})
}

/** 等待 open / close 内部 router.push / replace 的导航微任务完成 */
function flushNavigation(): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, 0))
}

/** 内存版 Storage，用于验证 sessionStorage 持久化（node 测试环境无 window） */
function createMemoryStorage(): Storage {
	const map = new Map<string, string>()
	return {
		get length() {
			return map.size
		},
		clear: () => map.clear(),
		getItem: key => map.get(key) ?? null,
		key: index => [...map.keys()][index] ?? null,
		removeItem: key => {
			map.delete(key)
		},
		setItem: (key, value) => {
			map.set(key, String(value))
		}
	} as Storage
}

describe('tabService', () => {
	beforeEach(() => {
		vi.spyOn(console, 'warn').mockImplementation(() => undefined)
	})
	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('homeTab：初始化首页页签（closable false）', () => {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })

		expect(service.tabs.value).toHaveLength(1)
		expect(service.tabs.value[0]).toMatchObject({ key: '/', title: '首页', closable: false })
		expect(service.activeKey.value).toBe('/')
	})

	it('syncCurrentRoute：路由就绪后把当前路由补成页签（刷新 / 深链恢复）', async () => {
		const router = createTestRouter()
		const service = createTabService(router, {
			homeTab: { route: '/', title: '首页' },
			syncCurrentRoute: true
		})

		await router.push('/a')
		await flushNavigation()

		expect(service.tabs.value.map(tab => tab.key)).toEqual(['/', '/a'])
		expect(service.tabs.value[1]).toMatchObject({ title: '页面A', closable: true })
		expect(service.activeKey.value).toBe('/a')
	})

	it('syncCurrentRoute：公开路由（meta.layout === false）不补页签', async () => {
		const router = createTestRouter()
		const service = createTabService(router, {
			homeTab: { route: '/', title: '首页' },
			syncCurrentRoute: true
		})

		await router.push('/login')
		await flushNavigation()

		expect(service.tabs.value.map(tab => tab.key)).toEqual(['/'])
		expect(service.activeKey.value).toBe('/')
	})

	it('syncCurrentRoute：当前路由命中 homeTab 时不重复建签', async () => {
		const router = createTestRouter()
		const service = createTabService(router, {
			homeTab: { route: '/', title: '首页' },
			syncCurrentRoute: true
		})

		await router.push('/')
		await flushNavigation()

		expect(service.tabs.value.map(tab => tab.key)).toEqual(['/'])
		expect(service.activeKey.value).toBe('/')
	})

	it('persistTabs：开启后写入 sessionStorage，并恢复页签与激活项', async () => {
		const storage = createMemoryStorage()
		vi.stubGlobal('window', { sessionStorage: storage })
		const service = createTabService(createTestRouter(), {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true
		})

		service.open('/a')
		await flushNavigation()

		const saved = JSON.parse(storage.getItem('mx-ark-tabs') ?? '{}')
		expect(saved.tabs.map((tab: { key: string }) => tab.key)).toEqual(['/', '/a'])
		expect(saved.activeKey).toBe('/a')

		const restored = createTabService(createTestRouter(), {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true
		})
		expect(restored.tabs.value.map(tab => tab.key)).toEqual(['/', '/a'])
		expect(restored.activeKey.value).toBe('/a')
	})

	it('persistTabs：默认关闭时不读写 sessionStorage', async () => {
		const storage = createMemoryStorage()
		vi.stubGlobal('window', { sessionStorage: storage })
		const service = createTabService(createTestRouter(), { homeTab: { route: '/', title: '首页' } })

		service.open('/a')
		await flushNavigation()

		expect(storage.getItem('mx-ark-tabs')).toBeNull()
	})

	it('persistKey：不同键位的应用页签互不干扰', async () => {
		const storage = createMemoryStorage()
		vi.stubGlobal('window', { sessionStorage: storage })

		const appA = createTabService(createTestRouter(), {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true,
			persistKey: 'app-a'
		})
		appA.open('/a')
		await flushNavigation()

		const appB = createTabService(createTestRouter(), {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true,
			persistKey: 'app-b'
		})
		expect(appB.tabs.value.map(tab => tab.key)).toEqual(['/'])

		appB.open('/b')
		await flushNavigation()

		const restoredA = createTabService(createTestRouter(), {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true,
			persistKey: 'app-a'
		})
		expect(restoredA.tabs.value.map(tab => tab.key)).toEqual(['/', '/a'])
	})

	it('persistTabs：存储内容损坏时忽略并按空状态启动', () => {
		const storage = createMemoryStorage()
		storage.setItem('mx-ark-tabs', '{not-json')
		vi.stubGlobal('window', { sessionStorage: storage })

		const service = createTabService(createTestRouter(), {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true
		})
		expect(service.tabs.value.map(tab => tab.key)).toEqual(['/'])
	})

	it('persistTabs + syncCurrentRoute：刷新地址优先于持久化的激活项', async () => {
		const storage = createMemoryStorage()
		vi.stubGlobal('window', { sessionStorage: storage })
		const router = createTestRouter()
		const service = createTabService(router, {
			homeTab: { route: '/', title: '首页' },
			persistTabs: true,
			syncCurrentRoute: true
		})

		await router.push('/b')
		await flushNavigation()

		expect(service.tabs.value.map(tab => tab.key)).toEqual(['/', '/b'])
		expect(service.activeKey.value).toBe('/b')
	})

	it('open（默认 tab 模式）：push 路由 + 新页签 + 激活，标题回退 meta.title', async () => {
		const router = createTestRouter()
		const service = createTabService(router)
		await router.push('/')

		service.open('/a')
		await flushNavigation()

		expect(service.tabs.value.map(t => t.key)).toEqual(['/a'])
		expect(service.tabs.value[0].title).toBe('页面A')
		expect(service.activeKey.value).toBe('/a')
		expect(router.currentRoute.value.fullPath).toBe('/a')
	})

	it('open：同 fullPath 幂等合并（不重复建签，更新标题）', async () => {
		const router = createTestRouter()
		const service = createTabService(router)
		await router.push('/')
		service.open('/a')
		await flushNavigation()
		service.open('/a', { title: '自定义标题' })
		await flushNavigation()

		expect(service.tabs.value).toHaveLength(1)
		expect(service.tabs.value[0].title).toBe('自定义标题')
		expect(service.activeKey.value).toBe('/a')
	})

	it('open（current 模式）：replace 路由，当前页签原地更新且 key 不变', async () => {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })
		await router.push('/')

		service.open('/a', { openMode: 'current' })
		await flushNavigation()

		expect(service.tabs.value).toHaveLength(1)
		expect(service.tabs.value[0]).toMatchObject({ key: '/', title: '页面A' })
		expect(service.activeKey.value).toBe('/')
		expect(router.currentRoute.value.fullPath).toBe('/a')
	})

	it('open（dialog 模式）：DialogPayload 进弹窗栈；路由目标告警降级为 tab', async () => {
		const router = createTestRouter()
		const service = createTabService(router)
		await router.push('/')
		const FakeComponent = defineComponent({ template: '<div />' })

		service.open({ title: '编辑弹窗', component: FakeComponent, props: { id: 1 } })
		expect(service.dialogs.value).toHaveLength(1)
		expect(service.dialogs.value[0]).toMatchObject({ key: 'ark-dialog-1', title: '编辑弹窗', props: { id: 1 } })
		expect(service.tabs.value).toHaveLength(0)

		service.open('/a', { openMode: 'dialog' })
		await flushNavigation()
		expect(vi.mocked(console.warn)).toHaveBeenCalledWith(expect.stringContaining('已降级为 "tab"'))
		expect(service.dialogs.value).toHaveLength(1)
		expect(service.tabs.value.map(t => t.key)).toEqual(['/a'])
	})

	it('closeDialog：移除指定弹窗', () => {
		const router = createTestRouter()
		const service = createTabService(router)
		const FakeComponent = defineComponent({ template: '<div />' })
		service.open({ title: 'A', component: FakeComponent })
		service.open({ title: 'B', component: FakeComponent })

		service.closeDialog('ark-dialog-1')
		expect(service.dialogs.value.map(d => d.key)).toEqual(['ark-dialog-2'])

		service.closeDialog('no-such')
		expect(service.dialogs.value).toHaveLength(1)
	})

	it('close：关闭非激活页签不影响 activeKey', async () => {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })
		await router.push('/')
		service.open('/a')
		await flushNavigation()
		service.open('/b')
		await flushNavigation()

		service.close('/a')
		expect(service.tabs.value.map(t => t.key)).toEqual(['/', '/b'])
		expect(service.activeKey.value).toBe('/b')
	})

	it('close：关闭激活页签后激活左侧相邻页签并跳转', async () => {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })
		await router.push('/')
		service.open('/a')
		await flushNavigation()
		service.open('/b')
		await flushNavigation()

		service.close('/b')
		await flushNavigation()
		expect(service.activeKey.value).toBe('/a')
		expect(router.currentRoute.value.fullPath).toBe('/a')
	})

	it('close：closable false 的首页页签不可关闭', () => {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })

		service.close('/')
		expect(service.tabs.value).toHaveLength(1)
		expect(vi.mocked(console.warn)).toHaveBeenCalledWith(expect.stringContaining('不可关闭'))
	})

	it('close：关闭最后一个页签后清空 activeKey', async () => {
		const router = createTestRouter()
		const service = createTabService(router)
		await router.push('/')
		service.open('/a')
		await flushNavigation()

		service.close('/a')
		expect(service.tabs.value).toHaveLength(0)
		expect(service.activeKey.value).toBe('')
	})

	it('activate：激活指定页签并跳转其路由', async () => {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })
		await router.push('/')
		service.open('/a')
		await flushNavigation()
		service.open('/b')
		await flushNavigation()

		service.activate('/')
		await flushNavigation()
		expect(service.activeKey.value).toBe('/')
		expect(router.currentRoute.value.fullPath).toBe('/')

		service.activate('no-such')
		expect(service.activeKey.value).toBe('/')
	})
})

describe('tabService 批量关闭与刷新', () => {
	beforeEach(() => {
		vi.spyOn(console, 'warn').mockImplementation(() => undefined)
	})
	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	/** 准备 homeTab(/) + /a /b /c 三个页签，当前激活 /b */
	async function setup() {
		const router = createTestRouter()
		const service = createTabService(router, { homeTab: { route: '/', title: '首页' } })
		await router.push('/')
		service.open('/a')
		await flushNavigation()
		service.open('/b')
		await flushNavigation()
		service.open('/c')
		await flushNavigation()
		return { router, service }
	}

	it('closeLeft：保留目标及右侧，关闭左侧可关闭页签', async () => {
		const { service } = await setup()
		service.closeLeft('/b')
		expect(service.tabs.value.map(t => t.key)).toEqual(['/', '/b', '/c'])
		// 激活页签 /c 未被关闭，保持激活
		expect(service.activeKey.value).toBe('/c')
	})

	it('closeRight：保留目标及左侧，激活页签被关时回退锚点', async () => {
		const { service } = await setup()
		service.closeRight('/b')
		expect(service.tabs.value.map(t => t.key)).toEqual(['/', '/a', '/b'])
		expect(service.activeKey.value).toBe('/b')
	})

	it('closeOther：仅保留不可关闭页签与目标，激活被关时回退目标', async () => {
		const { service } = await setup()
		service.activate('/a')
		await flushNavigation()
		service.closeOther('/b')
		expect(service.tabs.value.map(t => t.key)).toEqual(['/', '/b'])
		expect(service.activeKey.value).toBe('/b')
	})

	it('closeMany 边界：目标不存在 / 首尾页签时为无操作', async () => {
		const { service } = await setup()
		service.closeLeft('/nonexistent')
		service.closeLeft(service.tabs.value[0].key)
		service.closeRight(service.tabs.value[service.tabs.value.length - 1].key)
		expect(service.tabs.value.map(t => t.key)).toEqual(['/', '/a', '/b', '/c'])
	})

	it('refresh：递增 refreshTick，非激活页签先激活', async () => {
		const { router, service } = await setup()
		expect(service.refreshTick.value).toBe(0)
		service.refresh('/a')
		await flushNavigation()
		expect(service.activeKey.value).toBe('/a')
		expect(service.refreshTick.value).toBe(1)
		service.refresh('/a')
		expect(service.refreshTick.value).toBe(2)
		expect(router.currentRoute.value.fullPath).toBe('/a')
	})

	it('refresh：不存在的页签为无操作', async () => {
		const { service } = await setup()
		service.refresh('/nonexistent')
		expect(service.refreshTick.value).toBe(0)
	})
})
