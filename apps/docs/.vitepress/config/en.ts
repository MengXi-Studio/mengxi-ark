import { defineConfig } from 'vitepress'
import type { DefaultTheme } from 'vitepress'

/**
 * English locale config: nav / sidebar / editLink.
 * Content mirrors src/en/ (full translation of the Chinese docs).
 */

const REPO_EDIT_BASE = 'https://github.com/MengXi-Studio/mengxi-ark/edit/master/apps/docs/src'

/** Guide sidebar: Getting Started → Core → Advanced → Master progressive groups (shared across /en/guide/ /en/platform/ /en/dsl/ prefixes) */
const guideSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: 'Getting Started',
		items: [
			{ text: 'Introduction', link: '/en/guide/introduction' },
			{ text: 'Installation', link: '/en/guide/installation' },
			{ text: 'Quick Start (Lightweight)', link: '/en/guide/getting-started' }
		]
	},
	{
		text: 'Core',
		items: [
			{ text: 'Core Concepts', link: '/en/guide/core-concepts' },
			{ text: 'Component Walkthrough', link: '/en/guide/components-guide' }
		]
	},
	{
		text: 'Advanced',
		items: [
			{ text: 'createArkRuntime & Workspace', link: '/en/platform/' },
			{ text: 'Custom Workbench Layout', link: '/en/platform/layout' },
			{ text: 'registerModule Module Dev', link: '/en/platform/module' },
			{ text: 'Global Context & Dual-mode Fallback', link: '/en/platform/context' },
			{ text: 'Schema & Three Renderers', link: '/en/dsl/' }
		]
	},
	{
		text: 'Master',
		items: [{ text: 'Migration Guide', link: '/en/guide/migration' }]
	},
	{
		text: 'Others',
		items: [{ text: 'Feedback', link: '/en/guide/feedback' }]
	}
]

/** API package sidebars: the package name is the group title, each functional page is a separate entry */
const utilsSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '@mengxi-ark/utils',
		items: [
			{ text: 'Overview & Installation', link: '/en/api/utils' },
			{ text: 'Data Formatting (format)', link: '/en/api/utils/format' },
			{ text: 'Array', link: '/en/api/utils/array' },
			{ text: 'Object', link: '/en/api/utils/object' },
			{ text: 'Tree Operations', link: '/en/api/utils/tree' },
			{ text: 'Browser Utilities', link: '/en/api/utils/browser' },
			{ text: 'Validation', link: '/en/api/utils/validate' }
		]
	}
]

const themeSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '@mengxi-ark/theme',
		items: [
			{ text: 'Overview & Installation', link: '/en/api/theme' },
			{ text: 'Color Palette & Semantic Colors', link: '/en/api/theme/color' },
			{ text: 'Spacing', link: '/en/api/theme/spacing' },
			{ text: 'Radius', link: '/en/api/theme/radius' },
			{ text: 'Shadow', link: '/en/api/theme/shadow' },
			{ text: 'Typography', link: '/en/api/theme/typography' },
			{ text: 'Z-Index', link: '/en/api/theme/z-index' },
			{ text: 'Dark Mode', link: '/en/api/theme/dark' },
			{ text: 'Overriding the Theme', link: '/en/api/theme/override' }
		]
	}
]

const hooksSidebar: DefaultTheme.SidebarItem[] = [
	{
		text: '@mengxi-ark/hooks',
		items: [
			{ text: 'Overview & Installation', link: '/en/api/hooks' },
			{ text: 'useRequest', link: '/en/api/hooks/use-request' },
			{ text: 'useTable', link: '/en/api/hooks/use-table' },
			{ text: 'useForm', link: '/en/api/hooks/use-form' },
			{ text: 'useAuth', link: '/en/api/hooks/use-auth' },
			{ text: 'useSession', link: '/en/api/hooks/use-session' },
			{ text: 'useI18n', link: '/en/api/hooks/use-i18n' }
		]
	}
]

export const enConfig = defineConfig({
	description: 'A Vue 3 mid-platform frontend framework — lightweight out of the box, pluggable for the platform',
	themeConfig: {
		logo: '/logo.png',
		editLink: {
			pattern: `${REPO_EDIT_BASE}/:path`,
			text: 'Edit this page on GitHub'
		},
		outlineTitle: 'On this page',
		darkModeSwitchLabel: 'Theme',
		lightModeSwitchTitle: 'Switch to light theme',
		darkModeSwitchTitle: 'Switch to dark theme',
		sidebarMenuLabel: 'Menu',
		returnToTopLabel: 'Back to top',
		docFooter: {
			prev: 'Previous',
			next: 'Next'
		},
		nav: [
			{ text: 'Guide', link: '/en/guide/introduction' },
			{
				text: 'Base Components',
				items: [
					{ text: 'MxTreeSelect', link: '/en/api/base/mxtreeselect' },
					{ text: 'MxUpload', link: '/en/api/base/mxupload' },
					{ text: 'MxDialog', link: '/en/api/base/mxdialog' },
					{ text: 'MxDrawer', link: '/en/api/base/mxdrawer' },
					{ text: 'StatusTag', link: '/en/api/base/statustag' },
					{ text: 'EmptyState', link: '/en/api/base/emptystate' },
					{ text: 'ResultPage', link: '/en/api/base/resultpage' }
				]
			},
			{
				text: 'Advanced Components',
				items: [
					{ text: 'SearchForm', link: '/en/api/advanced/searchform' },
					{ text: 'EnhanceTable', link: '/en/api/advanced/enhancetable' },
					{ text: 'Lov', link: '/en/api/advanced/lov' },
					{ text: 'DocumentTable', link: '/en/api/advanced/documenttable' }
				]
			},
			{
				text: 'API',
				items: [
					{ text: '@mengxi-ark/utils', link: '/en/api/utils' },
					{ text: '@mengxi-ark/theme', link: '/en/api/theme' },
					{ text: '@mengxi-ark/hooks', link: '/en/api/hooks' }
				]
			},
			{ text: 'Changelog', link: '/en/changelog' },
			{
				text: 'Links',
				items: [
					{ text: 'GitHub Repository', link: 'https://github.com/MengXi-Studio/mengxi-ark' },
					{ text: 'npm Organization', link: 'https://www.npmjs.com/org/mengxi-ark' }
				]
			}
		],
		sidebar: {
			'/en/guide/': guideSidebar,
			'/en/platform/': guideSidebar,
			'/en/dsl/': guideSidebar,
			'/en/api/base/': [
				{
					text: 'Base Components (components)',
					items: [
						{ text: 'MxTreeSelect Tree Select', link: '/en/api/base/mxtreeselect' },
						{ text: 'MxUpload Upload', link: '/en/api/base/mxupload' },
						{ text: 'MxDialog Dialog', link: '/en/api/base/mxdialog' },
						{ text: 'MxDrawer Drawer', link: '/en/api/base/mxdrawer' },
						{ text: 'StatusTag Status Tag', link: '/en/api/base/statustag' },
						{ text: 'EmptyState Empty State', link: '/en/api/base/emptystate' },
						{ text: 'ResultPage Result Page', link: '/en/api/base/resultpage' }
					]
				}
			],
			'/en/api/advanced/': [
				{
					text: 'Advanced Components',
					items: [
						{ text: 'SearchForm Query Bar', link: '/en/api/advanced/searchform' },
						{ text: 'EnhanceTable Enhanced Table', link: '/en/api/advanced/enhancetable' },
						{ text: 'Lov Value Selector', link: '/en/api/advanced/lov' },
						{ text: 'DocumentTable Document Table', link: '/en/api/advanced/documenttable' }
					]
				}
			],
			'/en/api/': [...utilsSidebar, ...themeSidebar, ...hooksSidebar]
		} satisfies DefaultTheme.Sidebar
	}
})
