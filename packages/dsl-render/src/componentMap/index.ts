/**
 * 组件映射注册表（规范 §10.2）：schema.type → 组件 + 默认 props，业务可用映射表覆盖替换。
 *
 * 适配器原子（input / select / dateRange 等）经工厂按当前 UI 适配器同步解析；
 * 跨组件实体（lov / enhanceTable / documentTable 等）以异步组件惰性加载，
 * 未渲染到对应 schema.type 时不进入初始包（渲染器 <component :is> 天然支持异步组件）。
 * 渲染器统一经 createComponentMap(overrides, adapter) 取表，覆盖项整体替换同 key 条目。
 */
import { defineAsyncComponent, markRaw } from 'vue'
import type { Component } from 'vue'
import type { UiAdapter } from '@mengxi-ark/components'
import { getDefaultAdapter } from '@mengxi-ark/components'

/** 映射条目：组件 + 默认 props（与 schema.props 浅合并，schema.props 优先） */
export interface SchemaMapEntry {
	component: Component
	defaultProps?: Record<string, unknown>
}

/** 组件定义统一 markRaw（映射表存于 computed，防止组件对象被深度响应式代理） */
function rawEntry(component: Component, defaultProps?: Record<string, unknown>): SchemaMapEntry {
	return { component: markRaw(component), defaultProps }
}

/** 跨组件实体惰性条目：load 在首次渲染该类型时触发，未使用时实体所在包不进入初始包 */
function lazyEntry(loader: () => Promise<Component>, defaultProps?: Record<string, unknown>): SchemaMapEntry {
	return rawEntry(defineAsyncComponent(loader), defaultProps)
}

/** 组件映射表：key 为 schema.type */
export type SchemaComponentMap = Record<string, SchemaMapEntry>

/** 跨组件实体默认条目（模块级单例：异步组件包装器须跨 computed 求值保持同一引用，避免重挂载） */
const ENTITY_ENTRIES: SchemaComponentMap = {
	lov: lazyEntry(() => import('@mengxi-ark/biz-components').then(m => m.Lov)),
	searchForm: lazyEntry(() => import('@mengxi-ark/components').then(m => m.SearchForm)),
	enhanceTable: lazyEntry(() => import('@mengxi-ark/components').then(m => m.EnhanceTable)),
	documentTable: lazyEntry(() => import('@mengxi-ark/biz-components').then(m => m.DocumentTable)),
	dialog: lazyEntry(() => import('@mengxi-ark/components').then(m => m.MxDialog)),
	statusTag: lazyEntry(() => import('@mengxi-ark/components').then(m => m.StatusTag)),
	emptyState: lazyEntry(() => import('@mengxi-ark/components').then(m => m.EmptyState))
}

/**
 * 构建默认映射表（适配器原子同步 + 跨组件实体惰性加载）。
 *
 * @param adapter - UI 适配器（原子能力来源）
 * @returns 默认映射表（13 项：适配器原子 + 跨组件实体）
 */
export function buildDefaultComponentMap(adapter: UiAdapter): SchemaComponentMap {
	return {
		input: rawEntry(adapter.Input),
		select: rawEntry(adapter.Select),
		dateRange: rawEntry(adapter.RangePicker),
		treeSelect: rawEntry(adapter.TreeSelect),
		upload: rawEntry(adapter.Upload),
		button: rawEntry(adapter.Button),
		...ENTITY_ENTRIES
	}
}

/**
 * 创建组件映射表：默认表 + 业务覆盖（扩展优先，渲染器不硬编码组件清单）。
 *
 * @param overrides - 业务覆盖条目（同 key 整体替换，组件自动 markRaw）
 * @param adapter - UI 适配器，缺省取默认适配器（渲染器内部应传 inject 结果）
 * @returns 合并后的映射表
 */
export function createComponentMap(overrides?: SchemaComponentMap, adapter?: UiAdapter): SchemaComponentMap {
	const base = buildDefaultComponentMap(adapter ?? getDefaultAdapter())
	if (!overrides) return base
	const merged: SchemaComponentMap = { ...base }
	for (const [key, entry] of Object.entries(overrides)) {
		merged[key] = rawEntry(entry.component, entry.defaultProps)
	}
	return merged
}
