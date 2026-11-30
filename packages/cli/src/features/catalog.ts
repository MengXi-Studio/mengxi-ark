/**
 * 可选能力清单（脚手架 --with 参数的数据源）。
 *
 * 能力采用 overlay 方式叠加：文件新增 + 模板锚点注入，不生成模板变体。
 * 新增能力时只在此登记，并在 packages/cli/features/<id>/ 放置资产。
 */
import type { TemplateName } from '../templates.js'

/** 可选能力 id */
export type FeatureId = 'persist-tabs' | 'auth' | 'dsl'

/** 能力附加文件（from 相对 features/<id>/） */
export interface FeatureFile {
	from: string
	to: string
	templates?: TemplateName[]
	/** 目标已存在时是否允许覆盖（默认 false，冲突即失败） */
	overwrite?: boolean
}

/** 能力代码注入（插入到锚点行之后） */
export interface FeatureInjection {
	file: string
	anchor: string
	content: string
	templates?: TemplateName[]
}

/** 能力清单项 */
export interface FeatureManifest {
	id: FeatureId
	label: string
	description: string
	/** 兼容模板 */
	templates: TemplateName[]
	/** 追加依赖（版本占位符 __ARK_VERSION__） */
	dependencies?: Record<string, string>
	files?: FeatureFile[]
	injections?: FeatureInjection[]
}

/** 全部可选能力（输出顺序即注入顺序，保证确定性） */
export const FEATURES: readonly FeatureManifest[] = [
	{
		id: 'persist-tabs',
		label: '页签持久化',
		description: 'sessionStorage 持久化已打开页签，刷新后恢复（persistTabs + persistKey）',
		templates: ['platform'],
		injections: [
			{
				file: 'src/main.ts',
				anchor: '// @ark-feature:runtime-options',
				content: ["\tpersistTabs: true,", "\tpersistKey: 'mx-ark-__PROJECT_NAME__-tabs'"].join('\n')
			}
		]
	},
	{
		id: 'auth',
		label: '登录与会话',
		description: '登录页 + 路由守卫 + token 刷新 + 登出（接口占位，走 VITE_API_BASE）',
		templates: ['platform'],
		files: [
			{ from: 'files/src/api/auth.ts', to: 'src/api/auth.ts' },
			{ from: 'files/src/auth/index.ts', to: 'src/auth/index.ts' },
			{ from: 'files/src/views/LoginPage.vue', to: 'src/views/LoginPage.vue' }
		],
		injections: [
			{
				file: 'src/main.ts',
				anchor: '// @ark-feature:imports',
				content: "import { clearSession, logout, refreshSession } from './auth'"
			},
			{
				file: 'src/main.ts',
				anchor: '// @ark-feature:user-menu',
				content: ['\t\t\tif (key === \'logout\') {', '\t\t\t\tvoid logout()', "\t\t\t\tvoid router.replace('/login')", '\t\t\t\treturn', '\t\t\t}'].join('\n')
			},
			{
				file: 'src/main.ts',
				anchor: '// @ark-feature:session-expired',
				content: ['\t\tclearSession()', "\t\tvoid router.replace('/login')"].join('\n')
			},
			{
				file: 'src/main.ts',
				anchor: '// @ark-feature:after-runtime',
				content: 'runtime.sessionService.startTokenRefresh(refreshSession)'
			},
			{
				file: 'src/router/index.ts',
				anchor: '// @ark-feature:imports',
				content: "import { hasToken } from '../auth'"
			},
			{
				file: 'src/router/index.ts',
				anchor: '// @ark-feature:routes',
				content: [
					'\t\t{',
					"\t\t\tpath: '/login',",
					"\t\t\tname: 'login',",
					"\t\t\tcomponent: () => import('../views/LoginPage.vue'),",
					"\t\t\tmeta: { title: '登录', public: true, layout: false }",
					'\t\t},'
				].join('\n')
			},
			{
				file: 'src/router/index.ts',
				anchor: '// @ark-feature:guards',
				content: [
					'router.beforeEach(to => {',
					'\tif (to.meta.public === true || hasToken()) return true',
					"\treturn { path: '/login', query: { redirect: to.fullPath } }",
					'})'
				].join('\n')
			}
		]
	},
	{
		id: 'dsl',
		label: 'DSL 配置渲染',
		description: '新增 @mengxi-ark/dsl-render 与 Schema 示例页（查询区 + 表单），路由与菜单一并接入',
		templates: ['platform'],
		dependencies: { '@mengxi-ark/dsl-render': '__ARK_VERSION__' },
		files: [{ from: 'files/src/views/DslDemoPage.vue', to: 'src/views/DslDemoPage.vue' }],
		injections: [
			{
				file: 'src/main.ts',
				anchor: '// @ark-feature:imports',
				content: "import '@mengxi-ark/dsl-render/style.css'"
			},
			{
				file: 'src/modules/systemModule.ts',
				anchor: '// @ark-feature:imports',
				content: "import { ExperimentOutlined } from '@ant-design/icons-vue'"
			},
			{
				file: 'src/modules/systemModule.ts',
				anchor: '// @ark-feature:routes',
				content: [
					'\t\t{',
					"\t\t\tpath: '/biz/dsl',",
					"\t\t\tname: 'biz-dsl',",
					"\t\t\tcomponent: () => import('../views/DslDemoPage.vue'),",
					"\t\t\tmeta: { title: 'DSL 渲染演示' }",
					'\t\t},'
				].join('\n')
			},
			{
				file: 'src/modules/systemModule.ts',
				anchor: '// @ark-feature:menus',
				content: ['\t\t{ key: \'biz-dsl\', title: \'DSL 渲染演示\', path: \'/biz/dsl\', icon: ExperimentOutlined },'].join('\n')
			}
		]
	}
]

/**
 * 解析并校验请求的能力。
 *
 * @param template - 目标模板
 * @param requested - 用户请求的能力 id
 * @returns 按清单顺序排列的能力列表
 * @throws 未知能力 / 与模板不兼容
 */
export function resolveFeatures(template: TemplateName, requested: readonly string[]): FeatureManifest[] {
	const ids = [...new Set(requested)]
	const selected: FeatureManifest[] = []
	for (const id of ids) {
		const feature = FEATURES.find(item => item.id === id)
		if (!feature) {
			throw new Error(`未知能力：${id}（可选：${FEATURES.map(item => item.id).join(' / ') || '无'}）`)
		}
		if (!feature.templates.includes(template)) {
			throw new Error(`能力 ${id} 不支持模板 ${template}（支持：${feature.templates.join(' / ')}）`)
		}
		selected.push(feature)
	}
	return FEATURES.filter(feature => selected.includes(feature))
}

/**
 * 生成能力兼容矩阵文本（--list-features 输出）。
 */
export function formatFeatureMatrix(): string {
	const rows = FEATURES.map(feature => `  ${feature.id.padEnd(14)}${feature.templates.join(', ').padEnd(12)}${feature.description}`)
	return ['能力            兼容模板    说明', ...rows].join('\n')
}
