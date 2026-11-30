import { defineLibConfig } from '@mengxi-ark-internal/build-scripts/define-lib-config'

// 内置 Layout 直接引用 ant-design-vue（UI 依赖唯一收敛点）：外部化保留为运行时依赖
// 多入口：主入口（插件 + Layout）、无头 service、独立 Layout，便于按需加载
export default defineLibConfig({
	name: 'runtime',
	externals: [/^ant-design-vue($|\/)/],
	cssFileName: 'index',
	entries: {
		index: 'src/index.ts',
		services: 'src/services/index.ts',
		layout: 'src/layout/index.ts'
	}
})
