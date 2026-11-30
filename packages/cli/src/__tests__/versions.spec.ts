import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { ARK_PACKAGE_VERSIONS } from '../versions.generated.js'

/** 与 sync-versions.mjs 保持一致的可注入包清单 */
const PACKAGE_NAMES = ['utils', 'theme', 'hooks', 'components', 'biz-components', 'runtime', 'dsl-render']

/** 仓库根目录（packages/cli/src/__tests__ → 上四级） */
const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url))

describe('ARK_PACKAGE_VERSIONS', () => {
	it('覆盖全部框架包且版本与各包 package.json 一致', () => {
		const expected = PACKAGE_NAMES.map(name => {
			const pkgPath = join(repoRoot, 'packages', name, 'package.json')
			const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { version: string }
			return [`@mengxi-ark/${name}`, pkg.version] as const
		})

		expect(Object.keys(ARK_PACKAGE_VERSIONS).sort()).toEqual(expected.map(([name]) => name).sort())
		for (const [name, version] of expected) {
			expect(ARK_PACKAGE_VERSIONS[name], `${name} 版本映射已过期，请执行 sync:versions`).toBe(version)
		}
	})
})
