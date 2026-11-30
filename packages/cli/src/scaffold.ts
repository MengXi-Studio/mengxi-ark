/**
 * 脚手架纯逻辑层：模板拷贝 + 占位符替换 + 版本绑定。
 *
 * - 占位符：`__PROJECT_NAME__`（项目名）、`__ARK_VERSION__`（占位初值，渲染为 cli 版本）；
 * - 生成结束前由 `pinArkDependencies` 按各包真实版本逐包覆写 `@mengxi-ark/*` 依赖；
 * - 二进制文件（图片等）原样拷贝不做替换；
 * - 全部为纯函数（无交互、无 console），供 bin 入口与单测复用。
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

/** 模板渲染变量 */
export interface TemplateVars {
	/** 项目目录名（写入模板 package.json name） */
	projectName: string
	/** 框架包版本占位初值（渲染为 cli 版本，最终由 pinArkDependencies 逐包覆写） */
	arkVersion: string
}

/** 项目名占位符 */
export const PLACEHOLDER_PROJECT_NAME = '__PROJECT_NAME__'
/** 框架版本占位符 */
export const PLACEHOLDER_ARK_VERSION = '__ARK_VERSION__'

/** 二进制扩展名（跳过占位符替换，原样拷贝） */
export const BINARY_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp', '.svg'])

/**
 * 文本占位符替换：`__PROJECT_NAME__` → projectName，`__ARK_VERSION__` → arkVersion。
 *
 * @param content - 模板文件内容
 * @param vars - 渲染变量
 * @returns 替换后的内容
 */
export function renderPlaceholders(content: string, vars: TemplateVars): string {
	return content.replaceAll(PLACEHOLDER_PROJECT_NAME, vars.projectName).replaceAll(PLACEHOLDER_ARK_VERSION, vars.arkVersion)
}

/** 读取 cli 自身 package.json 的版本号（作为 __ARK_VERSION__ 占位初值） */
export function getCliVersion(): string {
	// src/scaffold.ts → ../package.json；dist/scaffold.js → ../package.json，两种产物形态均落在 cli 包根
	const pkgPath = fileURLToPath(new URL('../package.json', import.meta.url))
	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version?: string }
	return pkg.version ?? '0.0.0'
}

/**
 * 按各包真实版本注入 `@mengxi-ark/*` 依赖。
 *
 * 模板中的框架依赖先渲染为 `__ARK_VERSION__`（cli 版本），生成结束前必须调用本函数覆写：
 * 各包独立发版，cli 版本可能落后于 theme / runtime 等包，统一取 cli 版本会造成跨包错位。
 *
 * @param destDir - 目标工程目录（需含 package.json）
 * @param versions - 包名 → 真实版本映射（来自 ARK_PACKAGE_VERSIONS）
 * @throws package.json 缺失或某个 `@mengxi-ark/*` 依赖缺少版本映射
 */
export function pinArkDependencies(destDir: string, versions: Readonly<Record<string, string>>): void {
	const pkgPath = join(destDir, 'package.json')
	if (!existsSync(pkgPath)) throw new Error(`目标工程缺少 package.json：${pkgPath}`)

	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
		dependencies?: Record<string, string>
		devDependencies?: Record<string, string>
	}
	for (const field of ['dependencies', 'devDependencies'] as const) {
		const deps = pkg[field]
		if (!deps) continue
		for (const name of Object.keys(deps)) {
			if (!name.startsWith('@mengxi-ark/')) continue
			const version = versions[name]
			if (!version) throw new Error(`缺少 ${name} 的版本映射，请先执行 sync-versions`)
			deps[name] = version
		}
	}
	writeFileSync(pkgPath, `${JSON.stringify(pkg, null, '\t')}\n`, 'utf8')
}

/**
 * 递归拷贝模板目录并做占位符替换。
 *
 * @param srcDir - 模板源目录（templates/light | templates/platform）
 * @param destDir - 目标工程目录（不存在则递归创建）
 * @param vars - 渲染变量
 * @returns 拷贝的文件相对路径清单（相对 destDir，POSIX 风格分隔符）
 * @throws 模板源目录不存在时抛出
 */
export function copyTemplate(srcDir: string, destDir: string, vars: TemplateVars): string[] {
	if (!existsSync(srcDir)) {
		throw new Error(`模板目录不存在：${srcDir}`)
	}
	mkdirSync(destDir, { recursive: true })

	const copied: string[] = []
	const walk = (src: string, dest: string): void => {
		mkdirSync(dest, { recursive: true })
		for (const entry of readdirSync(src)) {
			const srcPath = join(src, entry)
			const destPath = join(dest, entry)
			if (statSync(srcPath).isDirectory()) {
				walk(srcPath, destPath)
				continue
			}
			if (BINARY_EXTENSIONS.has(extname(entry).toLowerCase())) {
				copyFileSync(srcPath, destPath)
			} else {
				const content = readFileSync(srcPath, 'utf8')
				writeFileSync(destPath, renderPlaceholders(content, vars), 'utf8')
			}
			copied.push(destPath)
		}
	}
	walk(srcDir, destDir)
	// 统一以顶层 destDir 为基准输出相对路径（POSIX 风格分隔符）
	return copied.map(destPath => relative(destDir, destPath).replaceAll('\\', '/'))
}
