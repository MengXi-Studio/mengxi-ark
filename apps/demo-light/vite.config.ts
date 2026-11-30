import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// workspace 包直接消费 dist 产物，无需 alias
export default defineConfig({
	plugins: [vue()],
	build: {
		rolldownOptions: {
			checks: {
				// 演示页（ComponentsDemo / DslDemo / BaseMockProvider）有意静态引入全部演示组件，
				// dsl-render 的惰性动态 import 在本工程必然失效；库消费方不受影响，关闭告警避免构建噪声
				ineffectiveDynamicImport: false
			}
		}
	}
})
