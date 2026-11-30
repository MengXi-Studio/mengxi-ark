/**
 * 同步各框架包真实版本到 CLI 版本映射（构建 / 发版前执行）。
 *
 * 背景：模板内 `@mengxi-ark/*` 依赖统一写 `__ARK_VERSION__`，但各包独立发版，
 * 版本可能不同（如 theme 1.0.0-beta.2 + cli 1.0.0-beta.1）。生成工程时必须逐包注入真实版本。
 *
 * 用法：
 *   node scripts/sync-versions.mjs          写入 src/versions.generated.ts
 *   node scripts/sync-versions.mjs --check  仅校验，不一致时退出码 1
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** 参与生成的包（与模板依赖对应，顺序固定保证产物稳定） */
const PACKAGE_NAMES = ['utils', 'theme', 'hooks', 'components', 'biz-components', 'runtime', 'dsl-render']

const scriptDir = dirname(fileURLToPath(import.meta.url))
const cliRoot = resolve(scriptDir, '..')
const repoRoot = resolve(cliRoot, '../..')
const targetFile = join(cliRoot, 'src/versions.generated.ts')

const entries = PACKAGE_NAMES.map(name => {
	const pkgPath = join(repoRoot, 'packages', name, 'package.json')
	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
	if (typeof pkg.version !== 'string' || pkg.version.length === 0) {
		throw new Error(`缺少版本号：${pkgPath}`)
	}
	return [`@mengxi-ark/${name}`, pkg.version]
})

const content = [
	'/**',
	' * 由 packages/cli/scripts/sync-versions.mjs 生成，请勿手改。',
	' * 修改框架包版本后执行：pnpm --filter @mengxi-ark/cli sync:versions',
	' */',
	'export const ARK_PACKAGE_VERSIONS: Readonly<Record<string, string>> = {',
	...entries.map(([name, version]) => `\t'${name}': '${version}',`),
	'}',
	''
].join('\n')

if (process.argv.includes('--check')) {
	const current = readFileSync(targetFile, 'utf8')
	if (current !== content) {
		console.error('版本映射已过期，请执行：pnpm --filter @mengxi-ark/cli sync:versions')
		process.exit(1)
	}
	console.log('✅ 版本映射与各包 package.json 一致')
} else {
	writeFileSync(targetFile, content, 'utf8')
	console.log(`✅ 已写入 ${targetFile}`)
}
