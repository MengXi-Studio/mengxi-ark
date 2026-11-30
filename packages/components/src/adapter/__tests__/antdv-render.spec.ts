/**
 * Ant Design Vue 适配器渲染行为测试（真实 UI 库挂载，统一契约 §6.3）。
 *
 * 与 adapter.spec.ts（纯映射函数）互补：本文件经 createAntdvAdapter() 取外壳组件，
 * 挂载真实 ant-design-vue 组件，验证「契约 props 进 → antdv 映射生效」与
 * 「antdv 事件 → 契约事件出」两条链路。
 */
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { Button as AntdButton, DatePicker as AntdDatePicker, Drawer as AntdDrawer, Input as AntdInput, Modal as AntdModal, Select as AntdSelect, Table as AntdTable, TreeSelect as AntdTreeSelect, Upload as AntdUpload } from 'ant-design-vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAntdvAdapter, toAntdvRangeValue } from '../antdv'
import type { ComponentPublicInstance } from 'vue'
import type { MxPaginationState, MxRowSelection } from '../types'

const adapter = createAntdvAdapter()

/** mount 的宽松视图：目标组件为第三方库组件，不参与 VTU 泛型推断 */
type LibMount = (component: unknown, options?: { props?: Record<string, unknown> }) => VueWrapper
const mountLib = mount as unknown as LibMount

/**
 * VTU 组件 wrapper 宽松视图：props 名 / 事件转发不依赖第三方组件的精确类型。
 */
interface LibComponentWrapper {
	props(name: string): unknown
	vm: ComponentPublicInstance & {
		$emit: (e: string, ...args: unknown[]) => void
		$: { vnode: { props: Record<string, unknown> } }
	}
}

beforeEach(() => {
	vi.restoreAllMocks()
})

// Modal / Drawer teleport 到 body：用例间清理残留，避免跨用例污染
afterEach(() => {
	document.body.innerHTML = ''
})

/** 挂载异步适配器组件：等待真实 UI 库动态 import 与渲染完成 */
async function mountAsync(component: unknown, props: Record<string, unknown> = {}) {
	const wrapper = mountLib(component, { props })
	await vi.dynamicImportSettled()
	await flushPromises()
	return wrapper
}

/** 取外壳内部真实 antdv 组件实例 */
function inner(wrapper: VueWrapper, target: unknown): LibComponentWrapper {
	return wrapper.findComponent(target as never) as unknown as LibComponentWrapper
}

type EmitCapable = ComponentPublicInstance & { $emit: (e: string, ...args: unknown[]) => void }

describe('antdv 适配器渲染行为', () => {
	it('Input：受控回显 + 输入抛 update:modelValue + size 映射', async () => {
		const wrapper = await mountAsync(adapter.Input, { modelValue: '初始值', size: 'sm' })
		const input = wrapper.find('input')
		expect((input.element as HTMLInputElement).value).toBe('初始值')
		await input.setValue('新值')
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['新值'])
		expect(inner(wrapper, AntdInput).props('size')).toBe('small')
	})

	it('Input：disabled / readonly / allowClear 透传', async () => {
		const wrapper = await mountAsync(adapter.Input, { disabled: true, readonly: true, allowClear: true })
		expect((wrapper.find('input').element as HTMLInputElement).disabled).toBe(true)
		expect(inner(wrapper, AntdInput).props('readonly')).toBe(true)
		expect(inner(wrapper, AntdInput).props('allowClear')).toBe(true)
	})

	it('Select：options / multiple 映射 + update:value 转发', async () => {
		const options = [
			{ label: '启用', value: '1' },
			{ label: '停用', value: '0' }
		]
		const wrapper = await mountAsync(adapter.Select, { modelValue: '1', options, multiple: true })
		const select = inner(wrapper, AntdSelect)
		expect(select.props('options')).toEqual(options)
		expect(select.props('mode')).toBe('multiple')
		select.vm.$emit('update:value', '0')
		await flushPromises()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['0'])
	})

	it('RangePicker：真区间组件 + 字符串受控值转 dayjs 回显 + 无 prop 类型警告', async () => {
		const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
		const wrapper = await mountAsync(adapter.RangePicker, { modelValue: ['2026-01-01', '2026-01-31'], placeholder: '请选择日期' })
		const rangePicker = wrapper.findComponent(AntdDatePicker.RangePicker)
		expect(rangePicker.exists()).toBe(true)
		// 输入侧转换：契约字符串区间 → dayjs 数组（antdv valueFormat 不覆盖输入）
		const value = rangePicker.props('value') as Array<{ format: (f: string) => string }>
		expect(value[0].format('YYYY-MM-DD')).toBe('2026-01-01')
		expect(value[1].format('YYYY-MM-DD')).toBe('2026-01-31')
		// RangePicker 声明 placeholder 为二元数组，不再触发 antd 内部「Expected String」警告
		expect(rangePicker.props('placeholder')).toEqual(['请选择日期', '请选择日期'])
		expect(warnSpy.mock.calls.some(args => args.join(' ').includes('Invalid prop'))).toBe(false)
		// DOM 回显 + 输出仍为契约字符串
		expect(wrapper.findAll('input').some(input => (input.element as HTMLInputElement).value === '2026-01-01')).toBe(true)
		rangePicker.vm.$emit('update:value', ['2026-02-01', '2026-02-28'])
		await flushPromises()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['2026-02-01', '2026-02-28']])
		warnSpy.mockRestore()
	})

	it('RangePicker：空值 / 非法字符串不做受控（toAntdvRangeValue 纯函数）', () => {
		expect(toAntdvRangeValue(null)).toBeUndefined()
		expect(toAntdvRangeValue(['', '2026-01-31'])).toBeUndefined()
		expect(toAntdvRangeValue(['not-a-date', '2026-01-31'])).toBeUndefined()
		const valid = toAntdvRangeValue(['2026-01-01', '2026-01-31'])
		expect(valid?.[0].format('YYYY-MM-DD')).toBe('2026-01-01')
	})

	it('Button：click 转发 + danger / loading 透传', async () => {
		const wrapper = await mountAsync(adapter.Button, { type: 'primary', danger: true })
		await wrapper.trigger('click')
		expect(wrapper.emitted('click')).toBeTruthy()
		expect(inner(wrapper, AntdButton).props('type')).toBe('primary')
		expect(inner(wrapper, AntdButton).props('danger')).toBe(true)
		// loading 透传（antdv Button loading 时禁用点击，故不在本用例触发 click）
		const loadingWrapper = await mountAsync(adapter.Button, { loading: true })
		expect(inner(loadingWrapper, AntdButton).props('loading')).toBe(true)
	})

	it('DataTable：分页 / 行选择映射 + sortChange / rowClick 事件', async () => {
		const rows = [{ id: 1, name: '用户一' }]
		const onChange = vi.fn()
		const rowSelection: MxRowSelection = { selectedRowKeys: [1], onChange }
		const pagination: MxPaginationState = { current: 2, size: 10, total: 99 }
		const wrapper = await mountAsync(adapter.DataTable, {
			columns: [{ dataIndex: 'name', title: '姓名' }],
			dataSource: rows,
			pagination,
			rowSelection
		})
		const table = inner(wrapper, AntdTable)
		// antdv 分页映射：current/pageSize/total + onChange 抛 pageChange
		const mappedPagination = table.props('pagination') as Record<string, unknown>
		expect(mappedPagination.current).toBe(2)
		expect(mappedPagination.pageSize).toBe(10)
		expect(mappedPagination.total).toBe(99)
		;(mappedPagination.onChange as (c: number, s: number) => void)(3, 20)
		await flushPromises()
		expect(wrapper.emitted('pageChange')?.[0]).toEqual([3, 20])
		// 行选择映射：selectedRowKeys 透传 + onChange 代理
		const mappedSelection = table.props('rowSelection') as Record<string, unknown>
		expect(mappedSelection.selectedRowKeys).toEqual([1])
		;(mappedSelection.onChange as (k: number[], r: unknown[]) => void)([1], rows)
		expect(onChange).toHaveBeenCalledWith([1], rows)
		// 排序：antdv onChange(pagination, filters, sorter) → sortChange(field, desc)
		// Vue 3 内部 vnode 经组件实例的 $（内部 instance）访问
		const tableProps = (table.vm as unknown as { $: { vnode: { props: Record<string, unknown> } } }).$.vnode.props
		;(tableProps.onChange as (p: unknown, f: unknown, sorter: { field?: string; order?: string }) => void)({}, {}, { field: 'name', order: 'descend' })
		await flushPromises()
		expect(wrapper.emitted('sortChange')?.[0]).toEqual(['name', 'desc'])
		// 行点击：customRow onClick → rowClick(record, index)
		const customRow = tableProps.customRow as (r: unknown, i: number) => { onClick: () => void }
		customRow(rows[0], 0).onClick()
		await flushPromises()
		expect(wrapper.emitted('rowClick')?.[0]).toEqual([rows[0], 0])
	})

	it('DataTable：pagination / rowSelection 为 false 时不启用', async () => {
		const wrapper = await mountAsync(adapter.DataTable, {
			columns: [{ dataIndex: 'name', title: '姓名' }],
			dataSource: [],
			pagination: false,
			rowSelection: false
		})
		const table = inner(wrapper, AntdTable)
		expect(table.props('pagination')).toBe(false)
		expect(table.props('rowSelection')).toBeUndefined()
	})

	it('Modal：open 渲染 + footer:false 置空 + ok / cancel / update:open 事件', async () => {
		const wrapper = await mountAsync(adapter.Modal, { open: true, title: '标题', footer: false })
		// antd Modal teleport 到 body，wrapper 内不可见
		expect(document.querySelector('.ant-modal')).not.toBeNull()
		const modal = inner(wrapper, AntdModal)
		expect(modal.props('open')).toBe(true)
		expect(modal.props('footer')).toBe(null)
		;(modal.vm as unknown as EmitCapable).$emit('ok')
		;(modal.vm as unknown as EmitCapable).$emit('cancel')
		;(modal.vm as unknown as EmitCapable).$emit('update:open', false)
		await flushPromises()
		expect(wrapper.emitted('ok')).toBeTruthy()
		expect(wrapper.emitted('cancel')).toBeTruthy()
		expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
	})

	it('Modal：open false 时不渲染内容', async () => {
		await mountAsync(adapter.Modal, { open: false })
		expect(document.querySelector('.ant-modal')).toBeNull()
	})

	it('Drawer：open 渲染 + width 透传 + update:open 事件', async () => {
		const wrapper = await mountAsync(adapter.Drawer, { open: true, title: '抽屉', width: 640 })
		// antd Drawer 同样 teleport 到 body
		expect(document.querySelector('.ant-drawer-content-wrapper')).not.toBeNull()
		const drawer = inner(wrapper, AntdDrawer)
		expect(drawer.props('width')).toBe(640)
		;(drawer.vm as unknown as EmitCapable).$emit('update:open', false)
		await flushPromises()
		expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
	})

	it('Upload：fileList 透传 + update:fileList(undefined 归一为空数组)', async () => {
		const fileList = [{ uid: 'u1', name: 'a.png', status: 'done' as const }]
		const wrapper = await mountAsync(adapter.Upload, { fileList })
		const upload = inner(wrapper, AntdUpload)
		expect(upload.props('fileList')).toEqual(fileList)
		;(upload.vm as unknown as EmitCapable).$emit('update:fileList', undefined)
		await flushPromises()
		expect(wrapper.emitted('update:fileList')?.[0]).toEqual([[]])
	})

	it('TreeSelect：treeData 映射 value/title + update:value 转发', async () => {
		const treeData = [{ key: 'zj', title: '浙江省', children: [{ key: 'hz', title: '杭州' }] }]
		const wrapper = await mountAsync(adapter.TreeSelect, { modelValue: 'zj', treeData })
		const treeSelect = inner(wrapper, AntdTreeSelect)
		const mapped = treeSelect.props('treeData') as Array<Record<string, unknown>>
		expect(mapped[0].value).toBe('zj')
		expect(mapped[0].title).toBe('浙江省')
		expect((mapped[0].children as Array<Record<string, unknown>>)[0].value).toBe('hz')
		;(treeSelect.vm as unknown as EmitCapable).$emit('update:value', 'hz')
		await flushPromises()
		expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['hz'])
	})
})
