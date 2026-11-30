import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { copyTemplate } from '../../scaffold.js'
import { resolveTemplateDir } from '../../templates.js'
import { applyFeatures } from '../apply.js'
import { resolveFeatures } from '../catalog.js'
import type { FeatureManifest } from '../catalog.js'

const vars = { projectName: 'demo-app', arkVersion: '1.2.3' }
const created: string[] = []

/** 创建带锚点的基础工程目录 */
function createProject(mainContent?: string): string {
	const dir = mkdtempSync(join(tmpdir(), 'ark-feature-'))
	created.push(dir)
	mkdirSync(join(dir, 'src'), { recursive: true })
	writeFileSync(
		join(dir, 'src/main.ts'),
		mainContent ??
			["const config = {", '\t// @ark-feature:runtime-options', '}', '', 'export { config }', ''].join('\n')
	)
	writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'demo', dependencies: { vue: '^3.5.0' } }, null, '\t'))
	return dir
}

afterEach(() => {
	while (created.length > 0) rmSync(created.pop()!, { recursive: true, force: true })
})

describe('resolveFeatures', () => {
	it('按清单顺序返回能力并去重', () => {
		expect(resolveFeatures('platform', ['persist-tabs', 'persist-tabs']).map(feature => feature.id)).toEqual(['persist-tabs'])
	})

	it('能力与模板不兼容时报错', () => {
		expect(() => resolveFeatures('light', ['persist-tabs'])).toThrow('不支持模板 light')
	})

	it('未知能力报错', () => {
		expect(() => resolveFeatures('platform', ['unknown'])).toThrow('未知能力')
	})
})

describe('applyFeatures', () => {
	it('注入 persistTabs / persistKey 并包裹能力标记', () => {
		const dir = createProject()
		applyFeatures(dir, 'platform', resolveFeatures('platform', ['persist-tabs']), vars)

		const content = readFileSync(join(dir, 'src/main.ts'), 'utf8')
		expect(content).toContain('// <ark-feature:persist-tabs:runtime-options>')
		expect(content).toContain('persistTabs: true,')
		expect(content).toContain("persistKey: 'mx-ark-demo-app-tabs'")
		expect(content).toContain('// </ark-feature:persist-tabs:runtime-options>')
	})

	it('锚点缺失时报错', () => {
		const dir = createProject('export const config = {}\n')
		expect(() => applyFeatures(dir, 'platform', resolveFeatures('platform', ['persist-tabs']), vars)).toThrow('模板锚点缺失')
	})

	it('重复应用同一能力时报错', () => {
		const dir = createProject()
		const features = resolveFeatures('platform', ['persist-tabs'])
		applyFeatures(dir, 'platform', features, vars)
		expect(() => applyFeatures(dir, 'platform', features, vars)).toThrow('请勿重复应用')
	})

	it('平台真实模板：auth + dsl + persist-tabs 组合叠加', () => {
		const dir = mkdtempSync(join(tmpdir(), 'ark-feature-'))
		created.push(dir)
		copyTemplate(resolveTemplateDir('platform'), dir, vars)

		const result = applyFeatures(dir, 'platform', resolveFeatures('platform', ['persist-tabs', 'auth', 'dsl']), vars)
		expect(result.features).toEqual(['persist-tabs', 'auth', 'dsl'])

		const main = readFileSync(join(dir, 'src/main.ts'), 'utf8')
		expect(main).toContain("persistKey: 'mx-ark-demo-app-tabs'")
		expect(main).toContain('runtime.sessionService.startTokenRefresh(refreshSession)')
		expect(main).toContain("void router.replace('/login')")
		expect(main).toContain("import '@mengxi-ark/dsl-render/style.css'")

		// auth 与 dsl 共用 main.ts 的 imports 锚点，两块注入必须共存且各自带标记
		expect(main).toContain('// <ark-feature:auth:imports>')
		expect(main).toContain('// </ark-feature:auth:imports>')
		expect(main).toContain('// <ark-feature:dsl:imports>')
		expect(main).toContain('// </ark-feature:dsl:imports>')
		expect(main).toContain("import { clearSession, logout, refreshSession } from './auth'")

		const router = readFileSync(join(dir, 'src/router/index.ts'), 'utf8')
		expect(router).toContain("path: '/login'")
		expect(router).toContain('router.beforeEach')

		const module = readFileSync(join(dir, 'src/modules/systemModule.ts'), 'utf8')
		expect(module).toContain("path: '/biz/dsl'")
		expect(module).toContain("key: 'biz-dsl'")

		expect(existsSync(join(dir, 'src/api/auth.ts'))).toBe(true)
		expect(existsSync(join(dir, 'src/auth/index.ts'))).toBe(true)
		expect(existsSync(join(dir, 'src/views/LoginPage.vue'))).toBe(true)
		expect(existsSync(join(dir, 'src/views/DslDemoPage.vue'))).toBe(true)

		const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as { dependencies: Record<string, string> }
		expect(pkg.dependencies['@mengxi-ark/dsl-render']).toBe('1.2.3')
	})

	it('合并能力声明的依赖并渲染版本占位符', () => {
		const dir = createProject()
		const manifest: FeatureManifest = {
			id: 'persist-tabs',
			label: '测试能力',
			description: '',
			templates: ['platform'],
			dependencies: { '@mengxi-ark/dsl-render': '__ARK_VERSION__' }
		}
		applyFeatures(dir, 'platform', [manifest], vars)

		const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as { dependencies: Record<string, string> }
		expect(pkg.dependencies).toMatchObject({ vue: '^3.5.0', '@mengxi-ark/dsl-render': '1.2.3' })
	})

	it('未选择能力时返回空结果且不修改文件', () => {
		const dir = createProject()
		const before = readFileSync(join(dir, 'src/main.ts'), 'utf8')

		expect(applyFeatures(dir, 'platform', [], vars)).toEqual({ files: [], features: [] })
		expect(readFileSync(join(dir, 'src/main.ts'), 'utf8')).toBe(before)
	})

	it('返回新增 / 修改文件清单（相对目标目录）', () => {
		const dir = createProject()
		const result = applyFeatures(dir, 'platform', resolveFeatures('platform', ['persist-tabs']), vars)

		expect(result).toEqual({ files: ['src/main.ts'], features: ['persist-tabs'] })
	})

	it('模板锚点重复时报错', () => {
		const dir = createProject(
			['const config = {', '\t// @ark-feature:runtime-options', '\t// @ark-feature:runtime-options', '}', ''].join('\n')
		)

		expect(() => applyFeatures(dir, 'platform', resolveFeatures('platform', ['persist-tabs']), vars)).toThrow('模板锚点重复')
	})

	it('注入目标文件不存在时报错', () => {
		const dir = mkdtempSync(join(tmpdir(), 'ark-feature-'))
		created.push(dir)
		writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'demo' }, null, '\t'))

		expect(() => applyFeatures(dir, 'platform', resolveFeatures('platform', ['persist-tabs']), vars)).toThrow('注入目标不存在：src/main.ts')
	})

	it('能力声明的资产文件不存在时报错', () => {
		const dir = createProject()
		const manifest: FeatureManifest = {
			id: 'persist-tabs',
			label: '测试能力',
			description: '',
			templates: ['platform'],
			files: [{ from: 'files/missing.ts', to: 'src/missing.ts' }]
		}

		expect(() => applyFeatures(dir, 'platform', [manifest], vars)).toThrow('能力资源缺失：persist-tabs/files/missing.ts')
	})

	it('目标文件已存在时默认拒绝，声明 overwrite 后覆盖', () => {
		const dir = createProject()
		mkdirSync(join(dir, 'src/api'), { recursive: true })
		writeFileSync(join(dir, 'src/api/auth.ts'), '// 旧文件\n')
		const manifest: FeatureManifest = {
			id: 'auth',
			label: '测试能力',
			description: '',
			templates: ['platform'],
			files: [{ from: 'files/src/api/auth.ts', to: 'src/api/auth.ts' }]
		}

		expect(() => applyFeatures(dir, 'platform', [manifest], vars)).toThrow(/能力文件冲突：src[\\/]api[\\/]auth\.ts/)

		const result = applyFeatures(dir, 'platform', [{ ...manifest, files: [{ ...manifest.files![0], overwrite: true }] }], vars)
		expect(result.files).toContain('src/api/auth.ts')
		expect(readFileSync(join(dir, 'src/api/auth.ts'), 'utf8')).toContain('loginApi')
	})
})
