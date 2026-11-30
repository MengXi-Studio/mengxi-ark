/**
 * @mengxi-ark/runtime/services —— 无头 service 入口。
 *
 * 只包含纯逻辑能力（Tab / 菜单 / 模块注册 / 会话 / 上下文），不加载内置工作台 Layout，
 * 因此不依赖 ant-design-vue，适合自带壳层或只需要 service 的项目。
 * 需要内置 Layout 时使用包根入口或 `@mengxi-ark/runtime/layout`。
 */
export { createModuleRegistry } from './moduleRegistryService'
export { createMenuService, findMenuItem, flattenMenuItems } from './menuService'
export { createTabService } from './tabService'
export { createSessionService, DEFAULT_TOKEN_REFRESH_INTERVAL_MS } from './sessionService'
export { createContextService, provideContext } from './contextService'

export type {
	ContextService,
	MenuItem,
	MenuService,
	ModuleDefinition,
	ModuleLifecycle,
	ModuleRegistry,
	RuntimeContext,
	SessionExpiredHook,
	SessionService,
	TabContextMenuItem,
	TabContextMenuConfig,
	TabItem,
	TabOpenMode,
	TabOpenOptions,
	TabService,
	TokenGetter,
	TokenRefreshOptions
} from '../types'
