/**
 * 模板构建冒烟：把 CLI 的两套模板渲染到临时目录，用本地包 dist 作为别名执行 Vite 构建。
 *
 * 目的：模板是随包发布的静态目录（不在 workspace 内），常规 turbo build 不会覆盖；
 * 这里用「本地 dist + 根依赖」实际构建一次，防止模板引用了已更名的 API 或缺失的样式入口。
 *
 * 前置：需先执行 `pnpm build`（依赖各包 dist 产物）。
 */
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { build } from 'vite'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const templatesRoot = join(repoRoot, 'packages/cli/templates')
const smokeRoot = join(repoRoot, '.template-smoke')
const packageNames = ['utils', 'theme', 'hooks', 'components', 'biz-components', 'runtime', 'dsl-render']
const distFile = (name, file) => join(repoRoot, 'packages', name, 'dist', file)

/** 样式子路径必须先于包根别名，避免 `@mengxi-ark/components/style.css` 命中包根 */
const alias = [
	{ find: '@mengxi-ark/runtime/style.css', replacement: distFile('runtime', 'index.css') },
	{ find: '@mengxi-ark/components/style.css', replacement: distFile('components', 'index.css') },
	{ find: '@mengxi-ark/biz-components/style.css', replacement: distFile('biz-components', 'index.css') },
	{ find: '@mengxi-ark/dsl-render/style.css', replacement: distFile('dsl-render', 'index.css') },
	// theme 的公开入口即样式
	{ find: '@mengxi-ark/theme', replacement: distFile('theme', 'index.css') },
	...packageNames
		.filter(name => name !== 'theme')
		.map(name => ({ find: `@mengxi-ark/${name}`, replacement: distFile(name, 'index.js') }))
]

/** 递归渲染占位符（模板内均为文本文件） */
function renderTemplate(dir, vars) {
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry)
		if (statSync(full).isDirectory()) {
			renderTemplate(full, vars)
			continue
		}
		const content = readFileSync(full, 'utf8')
		const rendered = content
			.replaceAll('__PROJECT_NAME__', vars.projectName)
			.replaceAll('__ARK_VERSION__', vars.arkVersion)
		writeFileSync(full, rendered)
	}
}

async function buildVite(projectDir, label) {
	await build({
		configFile: false,
		root: projectDir,
		logLevel: 'warn',
		plugins: [vue()],
		resolve: { alias },
		build: { outDir: join(projectDir, 'dist'), emptyOutDir: true }
	})

	if (!existsSync(join(projectDir, 'dist/index.html'))) {
		throw new Error(`${label} 未产出 dist/index.html`)
	}
	console.log(`✅ ${label} 构建通过`)
}

async function buildTemplate(templateName) {
	const templateDir = join(templatesRoot, templateName)
	if (!existsSync(templateDir)) throw new Error(`模板不存在：${templateDir}`)

	const projectDir = join(smokeRoot, templateName)
	cpSync(templateDir, projectDir, {
		recursive: true,
		filter: source => !/(node_modules|dist|\.turbo)$/.test(source)
	})
	const vars = { projectName: `ark-template-${templateName}-smoke`, arkVersion: '0.0.0' }
	renderTemplate(projectDir, vars)

	await buildVite(projectDir, `模板 ${templateName}`)
	if (templateName === 'light') typecheckProject(projectDir, `模板 ${templateName}`)
}

/** 用 vue-tsc 对生成工程做类型检查（路径指向本地 dist 的 .d.ts，无需安装依赖） */
function typecheckProject(projectDir, label) {
	const tsconfigPath = join(projectDir, 'tsconfig.smoke.json')
	const tsconfig = {
		compilerOptions: {
			target: 'ESNext',
			module: 'ESNext',
			moduleResolution: 'Bundler',
			strict: true,
			jsx: 'preserve',
			skipLibCheck: true,
			noEmit: true,
			types: ['vite/client'],
			baseUrl: '.',
			paths: {
				'@mengxi-ark/utils': ['../../packages/utils/dist/index.d.ts'],
				'@mengxi-ark/hooks': ['../../packages/hooks/dist/index.d.ts'],
				'@mengxi-ark/components': ['../../packages/components/dist/index.d.ts'],
				'@mengxi-ark/biz-components': ['../../packages/biz-components/dist/index.d.ts'],
				'@mengxi-ark/runtime': ['../../packages/runtime/dist/index.d.ts'],
				'@mengxi-ark/dsl-render': ['../../packages/dsl-render/dist/index.d.ts']
			}
		},
		include: ['src/**/*.ts', 'src/**/*.vue', 'src/**/*.d.ts']
	}
	writeFileSync(tsconfigPath, `${JSON.stringify(tsconfig, null, '\t')}\n`)

	const requireFromRuntime = createRequire(join(repoRoot, 'packages/runtime/package.json'))
	let vueTscBin
	try {
		vueTscBin = requireFromRuntime.resolve('vue-tsc/bin/vue-tsc.js')
	} catch (error) {
		throw new Error('未找到 vue-tsc（应随 @mengxi-ark/runtime 的 devDependencies 安装），请先执行 pnpm install', { cause: error })
	}
	try {
		execFileSync(process.execPath, [vueTscBin, '--noEmit', '-p', tsconfigPath], { stdio: 'inherit' })
	} catch (error) {
		throw new Error(`${label} 类型检查失败`, { cause: error })
	}
	console.log(`✅ ${label} 类型检查通过`)
}

/** 用 CLI dist 的真实生成逻辑产出「模板 + 能力」组合，验证锚点注入后可编译 */
async function buildTemplateWithFeatures(templateName, featureIds) {
	const cliDist = join(repoRoot, 'packages/cli/dist')
	const { copyTemplate } = await import(pathToFileURL(join(cliDist, 'scaffold.js')).href)
	const { resolveTemplateDir } = await import(pathToFileURL(join(cliDist, 'templates.js')).href)
	const { resolveFeatures } = await import(pathToFileURL(join(cliDist, 'features/catalog.js')).href)
	const { applyFeatures } = await import(pathToFileURL(join(cliDist, 'features/apply.js')).href)

	const label = `${templateName} + ${featureIds.join(' + ')}`
	const projectDir = join(smokeRoot, `${templateName}-${featureIds.join('-')}`)
	const vars = { projectName: `ark-${templateName}-features-smoke`, arkVersion: '0.0.0' }
	copyTemplate(resolveTemplateDir(templateName), projectDir, vars)
	applyFeatures(projectDir, templateName, resolveFeatures(templateName, featureIds), vars)

	await buildVite(projectDir, label)
	typecheckProject(projectDir, label)
}

const missing = [
	...packageNames.filter(name => name !== 'theme').map(name => distFile(name, 'index.js')),
	distFile('theme', 'index.css'),
	distFile('components', 'index.css'),
	distFile('biz-components', 'index.css'),
	distFile('runtime', 'index.css'),
	distFile('dsl-render', 'index.css'),
	join(repoRoot, 'packages/cli/dist/scaffold.js'),
	join(repoRoot, 'packages/cli/dist/features/apply.js')
].filter(file => !existsSync(file))
if (missing.length) {
	console.error('缺少本地构建产物，请先执行 `pnpm build`：')
	for (const file of missing) console.error(`  - ${file.replace(repoRoot + '\\', '')}`)
	process.exit(1)
}

rmSync(smokeRoot, { recursive: true, force: true })
mkdirSync(smokeRoot, { recursive: true })

try {
	for (const templateName of ['light', 'platform']) {
		await buildTemplate(templateName)
	}
	await buildTemplateWithFeatures('platform', ['persist-tabs', 'auth', 'dsl'])
} finally {
	if (process.env.KEEP_SMOKE === '1') {
		console.log(`ℹ️ 已保留冒烟产物：${smokeRoot}`)
	} else {
		rmSync(smokeRoot, { recursive: true, force: true })
	}
}
