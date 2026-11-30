import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			exclude: ['src/**/__tests__/**', 'src/**/*.spec.ts'],
			// 基线防回退（当前 100 / 98.7 / 100 / 100）
			thresholds: { statements: 95, branches: 95, functions: 95, lines: 95 }
		}
	}
})
