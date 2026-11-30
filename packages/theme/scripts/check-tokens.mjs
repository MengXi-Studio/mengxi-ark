/**
 * theme token 契约检查。
 *
 * 校验三件事：
 * 1. 各包 src 中通过 `var(--mx-*)` 使用的 token 必须在 theme 中定义（防止拼写错误 / 已删除 token）；
 * 2. semantic.scss 中声明的语义 token 必须在 dark.scss 中有暗色覆盖（§7.2.4）；
 * 3. dark.scss 中覆盖的 token 必须在 theme 亮色定义中存在（防止暗色孤儿 token）。
 *
 * 用法：node scripts/check-tokens.mjs
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const themeRoot = resolve(scriptDir, '..')
const repoRoot = resolve(themeRoot, '../..')
const packagesRoot = join(repoRoot, 'packages')

const USED_TOKEN_RE = /var\(\s*(--mx-[a-zA-Z0-9-]+)/g
const DEFINED_TOKEN_RE = /^\s*(--mx-[a-zA-Z0-9-]+)\s*:/gm
const SOURCE_EXTENSIONS = new Set(['.ts', '.vue', '.scss', '.css'])

/** 递归收集文件（跳过 tests / dist / node_modules） */
function walk(dir, output = []) {
	for (const entry of readdirSync(dir)) {
		if (entry === 'node_modules' || entry === 'dist' || entry === 'coverage' || entry === '__tests__') continue
		const full = join(dir, entry)
		if (statSync(full).isDirectory()) {
			walk(full, output)
			continue
		}
		if (SOURCE_EXTENSIONS.has(full.slice(full.lastIndexOf('.')))) output.push(full)
	}
	return output
}

/** 收集文件中所有匹配项 */
function collect(content, regex) {
	const result = new Set()
	for (const match of content.matchAll(regex)) result.add(match[1])
	return result
}

// —— 1. 使用侧 token ——
const used = new Map()
for (const pkg of readdirSync(packagesRoot)) {
	const srcDir = join(packagesRoot, pkg, 'src')
	if (!statSync(join(packagesRoot, pkg)).isDirectory() || !exists(srcDir)) continue
	for (const file of walk(srcDir)) {
		if (!/\.(ts|vue|scss|css)$/.test(file)) continue
		for (const token of collect(readFileSync(file, 'utf8'), USED_TOKEN_RE)) {
			if (!used.has(token)) used.set(token, new Set())
			used.get(token).add(relative(repoRoot, file).replaceAll('\\', '/'))
		}
	}
}

// —— 2. theme 定义侧 token ——
const themeSrc = join(themeRoot, 'src')
const defined = new Set()
let darkTokens = new Set()
let semanticTokens = new Set()
for (const file of walk(themeSrc)) {
	if (!file.endsWith('.scss')) continue
	const tokens = collect(readFileSync(file, 'utf8'), DEFINED_TOKEN_RE)
	for (const token of tokens) defined.add(token)
	if (file.endsWith('dark.scss')) darkTokens = tokens
	if (file.endsWith('semantic.scss')) semanticTokens = tokens
}

const missing = [...used.keys()].filter(token => !defined.has(token)).sort()
const missingDark = [...darkTokens].filter(token => !defined.has(token)).sort()
const uncovered = [...semanticTokens].filter(token => !darkTokens.has(token)).sort()

const failures = []
if (missing.length) {
	failures.push(
		['以下 token 被使用但 theme 未定义：', ...missing.map(token => `  - ${token}（${[...used.get(token)].join(', ')}）`)].join('\n')
	)
}
if (uncovered.length) {
	failures.push(['以下语义 token 缺少暗色覆盖（dark.scss）：', ...uncovered.map(token => `  - ${token}`)].join('\n'))
}
if (missingDark.length) {
	failures.push(['以下 dark.scss token 在亮色定义中不存在：', ...missingDark.map(token => `  - ${token}`)].join('\n'))
}

if (failures.length) {
	console.error(`❌ theme token 契约检查失败：\n\n${failures.join('\n\n')}`)
	process.exit(1)
}

console.log(
	`✅ theme token 契约通过：使用 ${used.size} 个 / 定义 ${defined.size} 个；语义层 ${semanticTokens.size} 个均有暗色覆盖`
)

function exists(path) {
	try {
		statSync(path)
		return true
	} catch {
		return false
	}
}
