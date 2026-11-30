import { defineConfig } from 'vitepress'
import type { DefaultTheme } from 'vitepress'

/**
 * 简体中文 locale 配置（站点根语言）：nav / sidebar / editLink / 本地搜索翻译。
 * 拆分范式参考 unix-router packages/docs。
 */

/** 仓库内编辑链接基址（本仓库默认分支为 master，内容位于 apps/docs/src） */
const REPO_EDIT_BASE = 'https://github.com/MengXi-Studio/mengxi-ark/edit/master/apps/docs/src'

/** 指南侧栏：入门 → 核心 → 进阶 → 精通 渐进分组（挂到 /guide/ /platform/ /dsl/ 前缀） */
const guideSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '入门',
		items: [
			{ text: '介绍', link: '/guide/introduction' },
			{ text: '安装', link: '/guide/installation' },
			{ text: '快速上手（轻量模式）', link: '/guide/getting-started' }
		]
	},
	{
		text: '核心',
		items: [
			{ text: '核心概念', link: '/guide/core-concepts' },
			{ text: '组件实战', link: '/guide/components-guide' }
		]
	},
	{
		text: '进阶',
		items: [
			{ text: 'createArkRuntime 与工作台', link: '/platform/' },
			{ text: '自定义工作台 Layout', link: '/platform/layout' },
			{ text: 'registerModule 模块开发', link: '/platform/module' },
			{ text: '全局上下文与双模式降级', link: '/platform/context' },
			{ text: 'Schema 与三渲染器', link: '/dsl/' }
		]
	},
	{
		text: '精通',
		items: [{ text: '迁移指南', link: '/guide/migration' }]
	},
	{
		text: '其他',
		items: [{ text: '反馈渠道', link: '/guide/feedback' }]
	}
]

/** API 通用包侧栏：包名作分组标题，包内功能点独立成页 */
const utilsSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '@mengxi-ark/utils',
		items: [
			{ text: '概览与安装', link: '/api/utils' },
			{ text: '数据格式化（format）', link: '/api/utils/format' },
			{ text: '数组（array）', link: '/api/utils/array' },
			{ text: '对象（object）', link: '/api/utils/object' },
			{ text: '树操作（tree）', link: '/api/utils/tree' },
			{ text: '浏览器工具（browser）', link: '/api/utils/browser' },
			{ text: '校验（validate）', link: '/api/utils/validate' }
		]
	}
]

const themeSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '@mengxi-ark/theme',
		items: [
			{ text: '概览与安装', link: '/api/theme' },
			{ text: '色板与语义色（color）', link: '/api/theme/color' },
			{ text: '间距（spacing）', link: '/api/theme/spacing' },
			{ text: '圆角（radius）', link: '/api/theme/radius' },
			{ text: '阴影（shadow）', link: '/api/theme/shadow' },
			{ text: '字体排版（typography）', link: '/api/theme/typography' },
			{ text: '层级（z-index）', link: '/api/theme/z-index' },
			{ text: '暗色模式（dark）', link: '/api/theme/dark' },
			{ text: '业务覆盖（override）', link: '/api/theme/override' }
		]
	}
]

const hooksSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '@mengxi-ark/hooks',
		items: [
			{ text: '概览与安装', link: '/api/hooks' },
			{ text: 'useRequest', link: '/api/hooks/use-request' },
			{ text: 'useTable', link: '/api/hooks/use-table' },
			{ text: 'useForm', link: '/api/hooks/use-form' },
			{ text: 'useAuth', link: '/api/hooks/use-auth' },
			{ text: 'useSession', link: '/api/hooks/use-session' },
			{ text: 'useI18n', link: '/api/hooks/use-i18n' }
		]
	}
]

export const zhConfig = defineConfig({
	description: '轻量可开箱，中台可插拔的 Vue3 中台前端框架',
	themeConfig: {
		logo: '/logo.png',
		editLink: {
			pattern: `${REPO_EDIT_BASE}/:path`,
			text: '在 GitHub 上编辑此页'
		},
		outlineTitle: '本页内容',
		darkModeSwitchLabel: '主题',
		lightModeSwitchTitle: '切换到亮色模式',
		darkModeSwitchTitle: '切换到暗色模式',
		sidebarMenuLabel: '菜单',
		returnToTopLabel: '回到顶部',
		docFooter: {
			prev: '上一篇',
			next: '下一篇'
		},
		nav: [
			{ text: '指南', link: '/guide/introduction' },
			{
				text: '基础组件',
				items: [
					{ text: 'MxTreeSelect', link: '/api/base/mxtreeselect' },
					{ text: 'MxUpload', link: '/api/base/mxupload' },
					{ text: 'MxDialog', link: '/api/base/mxdialog' },
					{ text: 'MxDrawer', link: '/api/base/mxdrawer' },
					{ text: 'StatusTag', link: '/api/base/statustag' },
					{ text: 'EmptyState', link: '/api/base/emptystate' },
					{ text: 'ResultPage', link: '/api/base/resultpage' }
				]
			},
			{
				text: '高级组件',
				items: [
					{ text: 'SearchForm', link: '/api/advanced/searchform' },
					{ text: 'EnhanceTable', link: '/api/advanced/enhancetable' },
					{ text: 'Lov', link: '/api/advanced/lov' },
					{ text: 'DocumentTable', link: '/api/advanced/documenttable' }
				]
			},
			{
				text: 'API',
				items: [
					{ text: '@mengxi-ark/utils', link: '/api/utils' },
					{ text: '@mengxi-ark/theme', link: '/api/theme' },
					{ text: '@mengxi-ark/hooks', link: '/api/hooks' }
				]
			},
			{ text: '更新日志', link: '/changelog' },
			{
				text: '相关链接',
				items: [
					{ text: 'GitHub 仓库', link: 'https://github.com/MengXi-Studio/mengxi-ark' },
					{ text: 'npm 组织', link: 'https://www.npmjs.com/org/mengxi-ark' }
				]
			}
		],
		sidebar: {
			'/guide/': guideSidebar,
			'/platform/': guideSidebar,
			'/dsl/': guideSidebar,
			'/api/base/': [
				{
					text: '基础组件（components）',
					items: [
						{ text: 'MxTreeSelect 树选择', link: '/api/base/mxtreeselect' },
						{ text: 'MxUpload 上传', link: '/api/base/mxupload' },
						{ text: 'MxDialog 对话框', link: '/api/base/mxdialog' },
						{ text: 'MxDrawer 抽屉', link: '/api/base/mxdrawer' },
						{ text: 'StatusTag 状态标签', link: '/api/base/statustag' },
						{ text: 'EmptyState 空状态', link: '/api/base/emptystate' },
						{ text: 'ResultPage 结果页', link: '/api/base/resultpage' }
					]
				}
			],
			'/api/advanced/': [
				{
					text: '高级组件',
					items: [
						{ text: 'SearchForm 高级查询区', link: '/api/advanced/searchform' },
						{ text: 'EnhanceTable 增强表格', link: '/api/advanced/enhancetable' },
						{ text: 'Lov 值集选择器', link: '/api/advanced/lov' },
						{ text: 'DocumentTable 单据表格', link: '/api/advanced/documenttable' }
					]
				}
			],
			'/api/': [...utilsSidebar, ...themeSidebar, ...hooksSidebar]
		} satisfies DefaultTheme.Sidebar
	}
})
