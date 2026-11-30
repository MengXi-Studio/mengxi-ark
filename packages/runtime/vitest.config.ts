import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	// 入口会加载 Layout SFC，测试环境同样需要 Vue 插件
	plugins: [vue()],
	test: {
		coverage: {
			provider: 'v8',
			include: ['src/**/*.ts'],
			exclude: ['src/**/__tests__/**', 'src/**/*.spec.ts'],
			// 基线防回退（当前 95.6 / 87.2 / 97.6 / 98.0，仅统计 services / 入口 ts）
			thresholds: { statements: 90, branches: 82, functions: 90, lines: 92 }
		}
	}
})
