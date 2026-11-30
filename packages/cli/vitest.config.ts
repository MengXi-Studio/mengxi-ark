import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			exclude: ['src/**/__tests__/**', 'src/**/*.spec.ts'],
			// 基线防回退（当前 88 / 80.7 / 97 / 88.8）
			thresholds: { statements: 85, branches: 78, functions: 95, lines: 85 }
		}
	}
})
