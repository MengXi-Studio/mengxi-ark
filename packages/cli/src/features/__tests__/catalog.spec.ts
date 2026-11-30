import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FEATURES, formatFeatureMatrix, resolveFeatures } from '../catalog.js'
import { getFeaturesDir } from '../apply.js'

describe('FEATURES 清单完整性', () => {
	it('能力 id 唯一且模板声明合法', () => {
		const ids = FEATURES.map(feature => feature.id)
		expect(new Set(ids).size).toBe(ids.length)

		for (const feature of FEATURES) {
			expect(feature.templates.length).toBeGreaterThan(0)
			for (const template of feature.templates) expect(['light', 'platform']).toContain(template)
		}
	})

	it('注入锚点统一以 // @ark-feature: 开头且内容非空', () => {
		for (const feature of FEATURES) {
			for (const injection of feature.injections ?? []) {
				expect(injection.anchor.startsWith('// @ark-feature:')).toBe(true)
				expect(injection.content.trim().length).toBeGreaterThan(0)
			}
		}
	})

	it('声明的能力文件均在 assets 目录中存在', () => {
		for (const feature of FEATURES) {
			for (const file of feature.files ?? []) {
				expect(existsSync(join(getFeaturesDir(), feature.id, file.from)), `${feature.id}/${file.from}`).toBe(true)
			}
		}
	})
})

describe('resolveFeatures', () => {
	it('空请求返回空列表', () => {
		expect(resolveFeatures('platform', [])).toEqual([])
	})

	it('返回顺序以清单为准，而非请求顺序', () => {
		expect(resolveFeatures('platform', ['dsl', 'persist-tabs']).map(feature => feature.id)).toEqual(['persist-tabs', 'dsl'])
	})

	it('不兼容模板时提示支持范围', () => {
		expect(() => resolveFeatures('light', ['auth'])).toThrow('能力 auth 不支持模板 light（支持：platform）')
	})
})

describe('formatFeatureMatrix', () => {
	it('包含表头与全部能力 id', () => {
		const matrix = formatFeatureMatrix()
		expect(matrix).toContain('能力')
		expect(matrix).toContain('兼容模板')
		for (const feature of FEATURES) expect(matrix).toContain(feature.id)
	})
})
