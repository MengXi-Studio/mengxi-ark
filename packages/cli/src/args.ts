/**
 * 命令行参数解析（纯函数，供 bin 入口与单测复用）。
 *
 * 无参数时保持原有交互流程；显式参数用于 CI / 脚本化生成。
 */
import { parseArgs } from 'node:util'
import { TEMPLATES } from './templates.js'
import type { TemplateName } from './templates.js'

/** 解析后的 CLI 参数 */
export interface CliArgs {
	/** 目标目录名（位置参数） */
	projectName?: string
	/** 模板名（未传则交互选择） */
	template?: TemplateName
	/** 请求的可选能力 id（逗号 / 重复 --with 均支持） */
	features: string[]
	/** 非交互模式 */
	yes: boolean
	/** 列出能力矩阵后退出 */
	listFeatures: boolean
	/** 输出帮助后退出 */
	help: boolean
}

/** 帮助文本 */
export const HELP_TEXT = [
	'用法：create-mengxi-ark [目录名] [选项]',
	'',
	'选项：',
	'  -t, --template <light|platform>  指定模板（不传则交互选择）',
	'  -w, --with <能力[,能力]>         启用可选能力，可重复传参',
	'  -y, --yes                        非交互模式（需同时指定 --template）',
	'      --list-features              列出能力与兼容模板',
	'  -h, --help                       显示帮助',
	'',
	'示例：',
	'  create-mengxi-ark my-app --template platform --with persist-tabs -y'
].join('\n')

/**
 * 解析 CLI 参数。
 *
 * @param argv - 不含 node / 脚本路径的参数列表
 * @returns 解析结果
 * @throws 参数非法（未知选项 / 模板不存在 / 多余位置参数 / 非交互缺少模板）
 */
export function parseCliArgs(argv: string[]): CliArgs {
	interface ParsedValues {
		template?: string
		with?: string[]
		yes?: boolean
		'list-features'?: boolean
		help?: boolean
	}
	let parsed: { values: ParsedValues; positionals: string[] }
	try {
		parsed = parseArgs({
			args: argv,
			allowPositionals: true,
			options: {
				template: { type: 'string', short: 't' },
				with: { type: 'string', short: 'w', multiple: true },
				yes: { type: 'boolean', short: 'y' },
				'list-features': { type: 'boolean' },
				help: { type: 'boolean', short: 'h' }
			}
		})
	} catch (error) {
		throw new Error(`参数解析失败：${error instanceof Error ? error.message : String(error)}`, { cause: error })
	}

	if (parsed.positionals.length > 1) {
		throw new Error(`只接受一个目标目录名，收到：${parsed.positionals.join(' ')}`)
	}

	const templateValue = parsed.values.template
	if (templateValue !== undefined && !TEMPLATES.some(meta => meta.name === templateValue)) {
		throw new Error(`未知模板：${templateValue}（可选：${TEMPLATES.map(meta => meta.name).join(' / ')}）`)
	}

	const yes = parsed.values.yes === true
	if (yes && templateValue === undefined) {
		throw new Error('非交互模式（--yes）必须显式指定 --template')
	}

	const features = [...new Set((parsed.values.with ?? []).flatMap(value => value.split(',')).map(value => value.trim()).filter(Boolean))]

	return {
		projectName: parsed.positionals[0],
		template: templateValue as TemplateName | undefined,
		features,
		yes,
		listFeatures: parsed.values['list-features'] === true,
		help: parsed.values.help === true
	}
}
