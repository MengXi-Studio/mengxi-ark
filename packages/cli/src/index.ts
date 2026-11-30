/**
 * create-mengxi-ark 入口（bin 命令实现）。
 *
 * 流程：解析参数 / 交互选择模板与可选能力 → 项目目录名 → 拷贝模板 + 应用能力叠加 → 输出后续指引。
 * 交互库为 @clack/prompts（任务文档 Q5）；本模块只做编排，拷贝 / 渲染 / 注入逻辑在 scaffold.ts 与 features/。
 */
import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import * as p from '@clack/prompts'
import { HELP_TEXT, parseCliArgs } from './args.js'
import { copyTemplate, getCliVersion, pinArkDependencies } from './scaffold.js'
import { resolveTemplateDir, TEMPLATES } from './templates.js'
import type { TemplateName } from './templates.js'
import { FEATURES, formatFeatureMatrix, resolveFeatures } from './features/catalog.js'
import type { FeatureId, FeatureManifest } from './features/catalog.js'
import { applyFeatures } from './features/apply.js'
import { ARK_PACKAGE_VERSIONS } from './versions.generated.js'

/** 默认项目目录名 */
const DEFAULT_PROJECT_NAME = 'my-ark-app'

/** 统一失败输出 */
function fail(error: unknown): void {
	p.cancel(error instanceof Error ? error.message : String(error))
	process.exitCode = 1
}

/**
 * 脚手架主流程（由 bin/create-mengxi-ark.js 调用；导出供单测与程序化调用）。
 *
 * @param argv - 命令行参数（默认取 process.argv，不含 node / 脚本路径）
 */
export async function run(argv: string[] = process.argv.slice(2)): Promise<void> {
	let args
	try {
		args = parseCliArgs(argv)
	} catch (error) {
		fail(error)
		return
	}

	if (args.help) {
		p.note(HELP_TEXT, 'create-mengxi-ark')
		return
	}
	if (args.listFeatures) {
		p.note(formatFeatureMatrix(), '可选能力')
		return
	}

	p.intro('create-mengxi-ark · 曦舟 MengXi Ark 脚手架')

	let template = args.template
	if (!template) {
		const selected = await p.select<TemplateName>({
			message: '选择项目模板',
			options: TEMPLATES.map(meta => ({ value: meta.name, label: meta.label, hint: meta.description }))
		})
		if (p.isCancel(selected)) {
			p.cancel('已取消')
			return
		}
		template = selected
	}
	const selectedTemplate: TemplateName = template

	// 先校验参数请求的能力（避免交互到一半才发现不兼容）
	let features: FeatureManifest[]
	try {
		features = resolveFeatures(selectedTemplate, args.features)
	} catch (error) {
		fail(error)
		return
	}

	if (!args.yes) {
		const compatible = FEATURES.filter(feature => feature.templates.includes(selectedTemplate))
		if (compatible.length > 0) {
			const picked = await p.multiselect<FeatureId>({
				message: '选择可选能力（空格勾选，回车确认；默认不启用）',
				options: compatible.map(feature => ({ value: feature.id, label: feature.label, hint: feature.description })),
				initialValues: features.map(feature => feature.id),
				required: false
			})
			if (p.isCancel(picked)) {
				p.cancel('已取消')
				return
			}
			try {
				features = resolveFeatures(selectedTemplate, picked)
			} catch (error) {
				fail(error)
				return
			}
		}
	}

	let projectName = args.projectName
	if (!projectName) {
		if (args.yes) {
			projectName = DEFAULT_PROJECT_NAME
		} else {
			const input = await p.text({
				message: '项目目录名',
				placeholder: DEFAULT_PROJECT_NAME,
				defaultValue: DEFAULT_PROJECT_NAME
			})
			if (p.isCancel(input)) {
				p.cancel('已取消')
				return
			}
			projectName = input
		}
	}

	const targetDir = resolve(process.cwd(), projectName)
	if (existsSync(targetDir) && readdirSync(targetDir).length > 0) {
		if (args.yes) {
			fail(`目录 ${projectName} 非空，非交互模式不会覆盖已有文件`)
			return
		}
		const overwrite = await p.confirm({ message: `目录 ${projectName} 非空，仍要继续生成？（不覆盖已有文件）` })
		if (p.isCancel(overwrite) || !overwrite) {
			p.cancel('已取消')
			return
		}
	}

	const spinner = p.spinner()
	spinner.start('正在生成工程…')
	try {
		const vars = { projectName, arkVersion: getCliVersion() }
		const baseFiles = copyTemplate(resolveTemplateDir(selectedTemplate), targetDir, vars)
		const applied = applyFeatures(targetDir, selectedTemplate, features, vars)
		// 各包独立发版，统一 __ARK_VERSION__ 会错位：生成结束前按真实版本逐包覆写
		pinArkDependencies(targetDir, ARK_PACKAGE_VERSIONS)
		const featureHint = applied.features.length > 0 ? `（能力：${applied.features.join(' / ')}）` : ''
		spinner.stop(`已生成 ${baseFiles.length + applied.files.length} 个文件 → ${targetDir}${featureHint}`)
	} catch (error) {
		spinner.stop('生成失败')
		fail(error)
		return
	}

	p.outro(
		[
			'',
			'后续步骤：',
			`  cd ${projectName}`,
			'  pnpm install',
			'  pnpm dev',
			'',
			`使用说明见工程内 README.md；AI 用法速查见 .trae/rules/（随模板分档）。`
		].join('\n')
	)
}
