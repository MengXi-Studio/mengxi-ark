/**
 * Element Plus 适配器渲染行为测试（真实 UI 库挂载，统一契约 §6.3）。
 *
 * 与 antdv-render.spec.ts 镜像：经 createElementPlusAdapter() 取外壳组件，
 * 挂载真实 element-plus 组件，验证「契约 props 进 → EP 映射生效」与
 * 「EP 事件 → 契约事件出」两条链路（含 dashed→plain / done→success 等 EP 特有映射）。
 */
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { ElButton, ElDatePicker, ElDialog, ElDrawer, ElInput, ElPagination, ElSelect, ElTable, ElTreeSelect, ElUpload } from 'element-plus'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElementPlusAdapter } from '../element-plus'
import type { ComponentPublicInstance } from 'vue'
import type { MxPaginationState, MxRowSelection } from '../types'

// ElTable 依赖 ResizeObserver 观测容器尺寸，happy-dom 可能未实现，按需补最小桩
if (typeof globalThis.ResizeObserver === 'undefined') {
	globalThis.ResizeObserver = class {
		observe(): void {}
		unobserve(): void {}
		disconnect(): void {}
	} as unknown as typeof ResizeObserver
}

const adapter = createElementPlusAdapter()

/** mount 的宽松视图：目标组件为第三方库组件，不参与 VTU 泛型推断 */
type LibMount = (component: unknown, options?: { props?: Record<string, unknown>; slots?: Record<string, unknown> }) => VueWrapper
const mountLib = mount as unknown as LibMount

/**
 * VTU 组件 wrapper 宽松视图：props 名 / 事件转发不依赖第三方组件的精确类型。
 */
interface LibComponentWrapper {
	props(name: string): unknown
	vm: ComponentPublicInstance & { $emit: (e: string, ...args: unknown[]) => void }
}

beforeEach(() => {
	vi.restoreAllMocks()
})

// ElDialog / ElDrawer teleport 到 body：用例间清理残留，避免跨用例污染
afterEach(() => {
	document.body.innerHTML = ''
})

/** 挂载异步适配器组件：等待真实 UI 库动态 import 与渲染完成 */
async function mountAsync(component: unknown, props: Record<string, unknown> = {}, extra: { slots?: Record<string, unknown> } = {}) {
	const wrapper = mountLib(component, { props, slots: extra.slots })
	await vi.dynamicImportSettled()
	await flushPromises()
	return wrapper
}

/** 取外壳内部真实 EP 组件实例 */
function inner(wrapper: VueWrapper, target: unknown): LibComponentWrapper {
	return wrapper.findComponent(target as never) as unknown as LibComponentWrapper
}

type EmitCapable = ComponentPublicInstance & { $emit: (e: string, ...args: unknown[]) => void }

describe('element-plus 适配器渲染行为', () => {
	it('Input：受控回显 + 输入抛 update:modelValue + size / clearable 映射', async () => {
		const wrapper = await mountAsync(adapter.Input, { modelValue: '初始值', size: 'sm', allowClear: true })
		const input = wrapper.find('input')
		expect((input.element as HTMLInputElement).value).toBe('初始值')
		await input.setValue('新值')
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['新值'])
		expect(inner(wrapper, ElInput).props('size')).toBe('small')
		expect(inner(wrapper, ElInput).props('clearable')).toBe(true)
	})

	it('Select：multiple / options 映射 + update:modelValue 转发', async () => {
		const options = [
			{ label: '启用', value: '1' },
			{ label: '停用', value: '0' }
		]
		const wrapper = await mountAsync(adapter.Select, { modelValue: '1', options, multiple: true })
		const select = inner(wrapper, ElSelect)
		expect(select.props('multiple')).toBe(true)
		// EP 选项经外壳 default 槽渲染 ElOption（dropdown 内部），此处断言外壳插槽注入
		expect(wrapper.findAllComponents({ name: 'ElOption' }).length).toBeGreaterThanOrEqual(2)
		select.vm.$emit('update:modelValue', '0')
		await flushPromises()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['0'])
	})

	it('RangePicker：daterange 模式 + valueFormat / placeholder 映射', async () => {
		const wrapper = await mountAsync(adapter.RangePicker, { placeholder: '请选择日期' })
		const picker = inner(wrapper, ElDatePicker)
		expect(picker.props('type')).toBe('daterange')
		expect(picker.props('valueFormat')).toBe('YYYY-MM-DD')
		expect(picker.props('startPlaceholder')).toBe('请选择日期')
		expect(picker.props('endPlaceholder')).toBe('请选择日期')
		;(picker.vm as unknown as EmitCapable).$emit('update:modelValue', ['2026-01-01', '2026-01-31'])
		await flushPromises()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['2026-01-01', '2026-01-31']])
	})

	it('Button：click 转发 + dashed→plain / danger→type / block→style 映射', async () => {
		const wrapper = await mountAsync(adapter.Button, { type: 'dashed', danger: true })
		await wrapper.trigger('click')
		expect(wrapper.emitted('click')).toBeTruthy()
		const button = inner(wrapper, ElButton)
		expect(button.props('plain')).toBe(true)
		expect(button.props('type')).toBe('danger')
		const blockWrapper = await mountAsync(adapter.Button, { block: true })
		// EP Button 无 block 属性，块级经 style attr 兜底（attrs 透传，非声明 props）
		expect(blockWrapper.find('button').attributes('style')).toContain('100%')
	})

	it('DataTable：data / rowKey 映射 + 分页事件 + sortChange / rowClick / selectionChange', async () => {
		const rows = [{ id: 1, name: '用户一' }]
		const onChange = vi.fn()
		const rowSelection: MxRowSelection = { selectedRowKeys: [1], onChange }
		const pagination: MxPaginationState = { current: 2, size: 10, total: 99 }
		const wrapper = await mountAsync(adapter.DataTable, {
			columns: [{ dataIndex: 'name', title: '姓名', sortable: true }],
			dataSource: rows,
			pagination,
			rowSelection
		})
		// EP 表格 data 映射 + 行点击 / 排序 / 选择事件转发
		const table = inner(wrapper, ElTable)
		expect(table.props('data')).toEqual(rows)
		table.vm.$emit('sort-change', { prop: 'name', order: 'descending' })
		table.vm.$emit('row-click', rows[0], {}, new MouseEvent('click'))
		table.vm.$emit('selection-change', rows)
		await flushPromises()
		expect(wrapper.emitted('sortChange')?.[0]).toEqual(['name', 'desc'])
		expect(wrapper.emitted('rowClick')?.[0]).toEqual([rows[0], 0])
		expect(onChange).toHaveBeenCalledWith([1], rows)
		// EP 分页映射：currentPage/pageSize/total + 双向事件抛 pageChange
		const pager = inner(wrapper, ElPagination)
		expect(pager.props('currentPage')).toBe(2)
		expect(pager.props('pageSize')).toBe(10)
		expect(pager.props('total')).toBe(99)
		pager.vm.$emit('update:currentPage', 3)
		pager.vm.$emit('update:pageSize', 20)
		await flushPromises()
		expect(wrapper.emitted('pageChange')?.[0]).toEqual([3, 10])
		expect(wrapper.emitted('pageChange')?.[1]).toEqual([2, 20])
	})

	it('DataTable：expandedRowKeys + expandedRow 槽启用 expand 列并转发 expand-change', async () => {
		const rows = [{ id: 1, name: '用户一' }]
		const wrapper = await mountAsync(adapter.DataTable, {
			columns: [{ dataIndex: 'name', title: '姓名' }],
			dataSource: rows,
			expandedRowKeys: [1]
		}, { slots: { expandedRow: () => '展开内容' } })
		const table = inner(wrapper, ElTable)
		expect(table.props('expandRowKeys')).toEqual(['1'])
		expect(wrapper.text()).toContain('展开内容')
		table.vm.$emit('expand-change', rows[0], rows)
		await flushPromises()
		expect(wrapper.emitted('update:expandedRowKeys')?.[0]).toEqual([[1]])
	})

	it('DataTable：pagination / rowSelection 为 false 时不渲染分页器', async () => {
		const wrapper = await mountAsync(adapter.DataTable, {
			columns: [{ dataIndex: 'name', title: '姓名' }],
			dataSource: [],
			pagination: false,
			rowSelection: false
		})
		expect(wrapper.findComponent(ElPagination).exists()).toBe(false)
	})

	it('Modal：open 渲染 + 默认 footer 按钮 + ok / cancel / update:open 事件', async () => {
		const wrapper = await mountAsync(adapter.Modal, { open: true, title: '标题' })
		const dialog = inner(wrapper, ElDialog)
		expect(dialog.props('modelValue')).toBe(true)
		expect(dialog.props('title')).toBe('标题')
		// 默认 footer：外壳渲染的取消 / 确定按钮（点击事件经外壳转发）
		const footerButtons = wrapper.findAllComponents(ElButton).filter(button => (button.text() === '取消' || button.text() === '确定'))
		expect(footerButtons.length).toBe(2)
		footerButtons[0].vm.$emit('click', new MouseEvent('click'))
		footerButtons[1].vm.$emit('click', new MouseEvent('click'))
		await flushPromises()
		expect(wrapper.emitted('cancel')).toBeTruthy()
		expect(wrapper.emitted('update:open')?.some(call => call[0] === false)).toBe(true)
		expect(wrapper.emitted('ok')).toBeTruthy()
	})

	it('Modal：footer false 时不渲染默认按钮', async () => {
		const wrapper = await mountAsync(adapter.Modal, { open: true, footer: false })
		expect(wrapper.findAllComponents(ElButton).length).toBe(0)
	})

	it('Drawer：open 渲染 + width→size 映射 + update:open 事件', async () => {
		const wrapper = await mountAsync(adapter.Drawer, { open: true, title: '抽屉', width: 640 })
		const drawer = inner(wrapper, ElDrawer)
		expect(drawer.props('modelValue')).toBe(true)
		expect(drawer.props('size')).toBe(640)
		;(drawer.vm as unknown as EmitCapable).$emit('update:modelValue', false)
		await flushPromises()
		expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
	})

	it('Upload：fileList 状态映射（done→success）+ update:fileList 归一（success→done）', async () => {
		const fileList = [{ uid: 'u1', name: 'a.png', status: 'done' as const }]
		const wrapper = await mountAsync(adapter.Upload, { fileList })
		const upload = inner(wrapper, ElUpload)
		const mapped = upload.props('fileList') as Array<Record<string, unknown>>
		expect(mapped[0].status).toBe('success')
		upload.vm.$emit('update:fileList', [{ uid: 'u1', name: 'a.png', status: 'success' }])
		await flushPromises()
		expect(wrapper.emitted('update:fileList')?.[0]?.[0]).toEqual([{ uid: 'u1', name: 'a.png', status: 'done' }])
	})

	it('TreeSelect：treeData 映射 value/label + update:modelValue 转发', async () => {
		const treeData = [{ key: 'zj', title: '浙江省', children: [{ key: 'hz', title: '杭州' }] }]
		const wrapper = await mountAsync(adapter.TreeSelect, { modelValue: 'zj', treeData })
		const treeSelect = inner(wrapper, ElTreeSelect)
		const mapped = treeSelect.props('data') as Array<Record<string, unknown>>
		expect(mapped[0].value).toBe('zj')
		expect(mapped[0].label).toBe('浙江省')
		expect((mapped[0].children as Array<Record<string, unknown>>)[0].value).toBe('hz')
		;(treeSelect.vm as unknown as EmitCapable).$emit('update:modelValue', 'hz')
		await flushPromises()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hz'])
	})
})
