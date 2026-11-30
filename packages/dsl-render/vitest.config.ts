import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	// SFC 组件测试需要 @vitejs/plugin-vue 编译单文件组件
	plugins: [vue()],
	resolve: {
		alias: {
			vue: 'vue/dist/vue.esm-bundler.js',
			// 单测直连 workspace 源码（避免依赖先构建出的 dist 产物）
			'@mengxi-ark/components': fileURLToPath(new URL('../components/src/index.ts', import.meta.url)),
			'@mengxi-ark/biz-components': fileURLToPath(new URL('../biz-components/src/index.ts', import.meta.url)),
			'@mengxi-ark/hooks': fileURLToPath(new URL('../hooks/src/index.ts', import.meta.url))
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
			exclude: ['src/**/__tests__/**', 'src/**/*.spec.ts'],
			thresholds: { statements: 84, branches: 78, functions: 78, lines: 88 }
		}
	}
})
