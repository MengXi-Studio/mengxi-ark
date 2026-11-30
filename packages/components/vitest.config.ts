import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	// SFC 组件测试需要 @vitejs/plugin-vue 编译单文件组件
	plugins: [vue()],
	resolve: {
		alias: {
			vue: 'vue/dist/vue.esm-bundler.js'
		}
	},
	define: {
		__VUE_OPTIONS_API__: true,
		__VUE_PROD_DEVTOOLS__: false,
		__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false
	},
	test: {
		environment: 'happy-dom',
		coverage: {
			provider: 'v8',
			include: ['src/**/*.{ts,vue}'],
			// 排除纯类型文件与桶文件（无可执行逻辑，避免拉低基线）
			exclude: ['src/**/__tests__/**', 'src/**/*.spec.ts', 'src/**/types.ts', 'src/index.ts', 'src/*/index.ts'],
			// P3 基线（适配器渲染行为测试落地后实测 91.31/76.5/87.36/90.9），按 -3% 余量设防回退阈值
			thresholds: { statements: 88, branches: 73, functions: 84, lines: 88 }
		}
	}
})
