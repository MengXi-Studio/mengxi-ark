/**
 * 能力叠加层：把能力清单应用到已生成的基础模板上。
 *
 * 顺序：能力文件 → package.json 依赖合并 → 模板锚点注入。
 * 任一冲突（目标文件已存在 / 锚点缺失或重复 / 重复注入）都直接失败，避免生成半成品工程。
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BINARY_EXTENSIONS, renderPlaceholders } from '../scaffold.js'
import type { TemplateVars } from '../scaffold.js'
import type { TemplateName } from '../templates.js'
import type { FeatureFile, FeatureId, FeatureInjection, FeatureManifest } from './catalog.js'

/** 能力应用结果 */
export interface ApplyFeatureResult {
	/** 新增 / 修改的文件（相对目标工程目录，POSIX 分隔符） */
	files: string[]
	/** 已应用的能力 id */
	features: FeatureId[]
}

/** 能力资产目录（随 cli 包发布：features/<id>/） */
const FEATURES_DIR = fileURLToPath(new URL('../../features', import.meta.url))

/** 获取能力资产根目录（供测试 / 调试使用） */
export function getFeaturesDir(): string {
	return FEATURES_DIR
}

/** 把锚点文本转成合法的注入标记片段 */
function anchorSlug(anchor: string): string {
	return anchor.replace(/^\/\/\s*@ark-feature:/, '').replace(/[^a-zA-Z0-9-]/g, '-') || 'block'
}

/** 把单个能力文件 / 目录拷入目标工程（文本渲染占位符，二进制原样拷贝） */
function copyFeaturePath(src: string, dest: string, vars: TemplateVars, overwrite: boolean, destRoot: string, output: string[]): void {
	if (statSync(src).isDirectory()) {
		mkdirSync(dest, { recursive: true })
		for (const entry of readdirSync(src)) {
			copyFeaturePath(join(src, entry), join(dest, entry), vars, overwrite, destRoot, output)
		}
		return
	}

	if (existsSync(dest) && !overwrite) {
		throw new Error(`能力文件冲突：${relative(destRoot, dest)} 已存在（如需覆盖请在能力清单声明 overwrite）`)
	}
	mkdirSync(join(dest, '..'), { recursive: true })
	if (BINARY_EXTENSIONS.has(extname(src).toLowerCase())) {
		copyFileSync(src, dest)
	} else {
		writeFileSync(dest, renderPlaceholders(readFileSync(src, 'utf8'), vars), 'utf8')
	}
	output.push(relative(destRoot, dest).replaceAll('\\', '/'))
}

/** 合并能力声明的依赖到目标 package.json */
function mergeDependencies(destDir: string, dependencies: Record<string, string>, vars: TemplateVars, destRoot: string, output: string[]): void {
	const pkgPath = join(destDir, 'package.json')
	if (!existsSync(pkgPath)) throw new Error(`目标工程缺少 package.json：${pkgPath}`)

	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { dependencies?: Record<string, string> }
	const additions = Object.fromEntries(
		Object.entries(dependencies).map(([name, version]) => [name, renderPlaceholders(version, vars)])
	)
	pkg.dependencies = { ...pkg.dependencies, ...additions }
	writeFileSync(pkgPath, `${JSON.stringify(pkg, null, '\t')}\n`, 'utf8')
	output.push(relative(destRoot, pkgPath).replaceAll('\\', '/'))
}

/** 在锚点行之后注入代码块，并用能力标记包裹（重复应用时拒绝） */
function injectCode(destDir: string, featureId: FeatureId, injection: FeatureInjection, vars: TemplateVars, destRoot: string, output: string[]): void {
	const filePath = join(destDir, injection.file)
	if (!existsSync(filePath)) throw new Error(`注入目标不存在：${injection.file}`)

	const source = readFileSync(filePath, 'utf8')
	const slug = anchorSlug(injection.anchor)
	const startMarker = `// <ark-feature:${featureId}:${slug}>`
	const endMarker = `// </ark-feature:${featureId}:${slug}>`
	if (source.includes(startMarker)) {
		throw new Error(`能力 ${featureId} 已注入 ${injection.file}，请勿重复应用`)
	}

	const lines = source.split('\n')
	const matches = lines.reduce<number[]>((indexes, line, index) => {
		if (line.trim() === injection.anchor) indexes.push(index)
		return indexes
	}, [])
	if (matches.length === 0) throw new Error(`模板锚点缺失：${injection.anchor}（${injection.file}）`)
	if (matches.length > 1) throw new Error(`模板锚点重复：${injection.anchor}（${injection.file}，${matches.length} 处）`)

	const content = renderPlaceholders(injection.content, vars)
	lines.splice(matches[0] + 1, 0, startMarker, ...content.split('\n'), endMarker)
	writeFileSync(filePath, lines.join('\n'), 'utf8')
	output.push(relative(destRoot, filePath).replaceAll('\\', '/'))
}

/** 该文件是否适用于当前模板 */
function matchesTemplate(file: { templates?: TemplateName[] }, template: TemplateName): boolean {
	return !file.templates || file.templates.includes(template)
}

/**
 * 把能力叠加到已生成的基础模板目录。
 *
 * @param destDir - 目标工程目录（基础模板已拷贝完成）
 * @param template - 模板名（用于能力文件的条件匹配）
 * @param features - 已解析的能力清单（按 catalog 顺序）
 * @param vars - 占位符渲染变量
 * @returns 应用结果（新增 / 修改文件与能力 id）
 * @throws 文件冲突 / 锚点缺失或重复 / 重复注入
 */
export function applyFeatures(
	destDir: string,
	template: TemplateName,
	features: readonly FeatureManifest[],
	vars: TemplateVars
): ApplyFeatureResult {
	const files: string[] = []

	for (const feature of features) {
		for (const file of feature.files ?? []) {
			if (!matchesTemplate(file, template)) continue
			const source = join(FEATURES_DIR, feature.id, file.from)
			if (!existsSync(source)) throw new Error(`能力资源缺失：${feature.id}/${file.from}`)
			copyFeaturePath(source, join(destDir, renderPlaceholders(file.to, vars)), vars, file.overwrite === true, destDir, files)
		}

		if (feature.dependencies) {
			mergeDependencies(destDir, feature.dependencies, vars, destDir, files)
		}

		for (const injection of feature.injections ?? []) {
			if (!matchesTemplate(injection, template)) continue
			injectCode(destDir, feature.id, injection, vars, destDir, files)
		}
	}

	return { files, features: features.map(feature => feature.id) }
}

/** 导出给测试构造能力清单时复用 */
export type { FeatureFile, FeatureInjection }
