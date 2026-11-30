import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { run } from '../index.js'
import { ARK_PACKAGE_VERSIONS } from '../versions.generated.js'

const prompts = vi.hoisted(() => ({
	intro: vi.fn(),
	note: vi.fn(),
	cancel: vi.fn(),
	outro: vi.fn(),
	select: vi.fn(),
	multiselect: vi.fn(),
	text: vi.fn(),
	confirm: vi.fn(),
	isCancel: vi.fn(() => false),
	spinner: vi.fn(() => ({ start: vi.fn(), stop: vi.fn() }))
}))

vi.mock('@clack/prompts', () => prompts)

const originalCwd = process.cwd()
const created: string[] = []

/** 切到独立临时目录，隔离生成产物 */
function createWorkdir(): string {
	const dir = mkdtempSync(join(tmpdir(), 'ark-run-'))
	created.push(dir)
	process.chdir(dir)
	return dir
}

beforeEach(() => {
	vi.clearAllMocks()
	process.exitCode = undefined
})

afterEach(() => {
	process.chdir(originalCwd)
	process.exitCode = undefined
	while (created.length > 0) rmSync(created.pop()!, { recursive: true, force: true })
})

describe('run 非交互流程', () => {
	it('--help 输出帮助后退出，不生成文件', async () => {
		const dir = createWorkdir()
		await run(['--help'])

		expect(prompts.note).toHaveBeenCalledTimes(1)
		expect(String(prompts.note.mock.calls[0]?.[0])).toContain('--template')
		expect(existsSync(join(dir, 'my-ark-app'))).toBe(false)
		expect(process.exitCode).toBeUndefined()
	})

	it('--list-features 输出能力矩阵', async () => {
		createWorkdir()
		await run(['--list-features'])

		expect(prompts.note).toHaveBeenCalledTimes(1)
		const matrix = String(prompts.note.mock.calls[0]?.[0])
		for (const id of ['persist-tabs', 'auth', 'dsl']) expect(matrix).toContain(id)
	})

	it('参数非法时标记失败退出码', async () => {
		createWorkdir()
		await run(['--unknown'])

		expect(prompts.cancel).toHaveBeenCalled()
		expect(process.exitCode).toBe(1)
	})

	it('--template + --with + -y 生成工程并叠加能力', async () => {
		const dir = createWorkdir()
		await run(['my-app', '--template', 'platform', '--with', 'persist-tabs,auth,dsl', '-y'])

		const projectDir = join(dir, 'my-app')
		expect(process.exitCode).toBeUndefined()
		expect(existsSync(join(projectDir, 'src/views/LoginPage.vue'))).toBe(true)
		expect(existsSync(join(projectDir, 'src/views/DslDemoPage.vue'))).toBe(true)

		const main = readFileSync(join(projectDir, 'src/main.ts'), 'utf8')
		expect(main).toContain("persistKey: 'mx-ark-my-app-tabs'")
		expect(main).toContain('runtime.sessionService.startTokenRefresh(refreshSession)')

		const pkg = JSON.parse(readFileSync(join(projectDir, 'package.json'), 'utf8')) as { dependencies: Record<string, string> }
		expect(pkg.dependencies['@mengxi-ark/dsl-render']).toBe(ARK_PACKAGE_VERSIONS['@mengxi-ark/dsl-render'])
		expect(pkg.dependencies['@mengxi-ark/runtime']).toBe(ARK_PACKAGE_VERSIONS['@mengxi-ark/runtime'])
		expect(pkg.dependencies['@mengxi-ark/theme']).toBe(ARK_PACKAGE_VERSIONS['@mengxi-ark/theme'])
		expect(JSON.stringify(pkg)).not.toContain('__ARK_VERSION__')
	})

	it('--yes 未传目录名时使用默认 my-ark-app', async () => {
		const dir = createWorkdir()
		await run(['--template', 'light', '-y'])

		expect(existsSync(join(dir, 'my-ark-app/src/App.vue'))).toBe(true)
		const pkg = JSON.parse(readFileSync(join(dir, 'my-ark-app/package.json'), 'utf8')) as { dependencies: Record<string, string> }
		expect(pkg.dependencies['@mengxi-ark/hooks']).toBe(ARK_PACKAGE_VERSIONS['@mengxi-ark/hooks'])
		expect(JSON.stringify(pkg)).not.toContain('__ARK_VERSION__')
	})

	it('--yes 遇到非空目录直接失败不覆盖', async () => {
		const dir = createWorkdir()
		mkdirSync(join(dir, 'my-app'))
		writeFileSync(join(dir, 'my-app/existing.txt'), 'keep')

		await run(['my-app', '--template', 'light', '-y'])

		expect(process.exitCode).toBe(1)
		expect(prompts.cancel).toHaveBeenCalledWith(expect.stringContaining('非空'))
		expect(readFileSync(join(dir, 'my-app/existing.txt'), 'utf8')).toBe('keep')
	})

	it('能力与模板不兼容时在生成前失败', async () => {
		const dir = createWorkdir()
		await run(['my-app', '--template', 'light', '--with', 'auth', '-y'])

		expect(process.exitCode).toBe(1)
		expect(prompts.cancel).toHaveBeenCalledWith(expect.stringContaining('不支持模板 light'))
		expect(existsSync(join(dir, 'my-app'))).toBe(false)
	})
})

describe('run 交互流程', () => {
	it('模板选择 / 能力多选 / 目录名均以交互结果为准', async () => {
		const dir = createWorkdir()
		prompts.select.mockResolvedValueOnce('platform')
		prompts.multiselect.mockResolvedValueOnce(['persist-tabs'])
		prompts.text.mockResolvedValueOnce('picked-app')

		await run([])

		const main = readFileSync(join(dir, 'picked-app/src/main.ts'), 'utf8')
		expect(main).toContain("persistKey: 'mx-ark-picked-app-tabs'")
		expect(prompts.multiselect).toHaveBeenCalledTimes(1)
	})
})
