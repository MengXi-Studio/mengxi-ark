# 实施日志索引

> 每完成一个任务（`workflow.md` 第四步），在此追加一行：日期 · 任务文档相对链接 · 一句话结果。

- 2026-11-27 · [优化/2026-11-27/runtime-内置Layout视觉重设计.md](./优化/2026-11-27/runtime-内置Layout视觉重设计.md) · 内置工作台 Layout 视觉重设计：修复 header 特异性漏色与深色 trigger，接管折叠、重排 logo/用户区/页签，theme 新增 text-inverse token（Minor+Patch changeset），demo-platform 实测含暗色通过。
- 2026-11-27 · [修复/2026-11-27/repo-组件样式style-css缺失引入.md](./修复/2026-11-27/repo-组件样式style-css缺失引入.md) · 修复四包 style.css 布局样式未被消费侧引入：demo 双工程 / cli 双模板 / docs 八处入口装配补齐引入并纠正「CSS-in-JS 自注入」错误表述与 theme 子路径导入，浏览器修复前后实证 padding 0px→12px、门禁全绿。
- 2026-11-27 · 8 个发布包补齐 README（定位/安装/真实 API 示例/文档链接），npm 打包自动携带，无需 changeset。

- 2026-11-24 · [新增/2026-11-24/repo-M0-monorepo基建.md](./新增/2026-11-24/repo-M0-monorepo基建.md) · M0 monorepo 基建完成：8 包壳 + internal 三件套 +
  CI/Release 工作流，install/deps:check/peer:check/lint/typecheck/test/build 全部通过。
- 2026-11-25 · [新增/2026-11-24/M1-底层基础包.md](./新增/2026-11-24/M1-底层基础包.md) · M1 底层基础包完成：utils 22 函数 + theme token 体系 + hooks 六 hook（115 用例）+
  demo-light/docs，全部门禁与浏览器运行验证通过，changeset 已登记。
- 2026-11-25 · [新增/2026-11-25/M2-组件层.md](./新增/2026-11-25/M2-组件层.md) · M2 组件层完成：UI 适配器双库统一契约 + components 九组件 + biz-components（Lov 双模式 / DocumentTable）+
  demo-light 六面板（含基座 mock 降级切换）+ docs 四组件页，typecheck/build/单测（45 用例）/门禁/浏览器运行验证全过，changeset 已登记（双包 minor）。
- 2026-11-25 · [新增/2026-11-25/M3-Lov级联与行展开子表.md](./新增/2026-11-25/M3-Lov级联与行展开子表.md) · M3 完成：适配器统一契约扩展受控行展开（antdv/EP/stub 三实现）+ EnhanceTable/DocumentTable 透传 + Lov
  cascadeSource 级联（父变清空/父空禁用，undefined 视为未启用级联）+ demo 两处演示 + docs 两节，单测 54 用例/门禁/浏览器验证全过，changeset 双包 minor 已登记。
- 2026-11-25 · [新增/2026-11-25/M3-Lov级联与行展开子表.md](./新增/2026-11-25/M3-Lov级联与行展开子表.md) · 追加修复：AntdvDataTable 启用行展开时传哑键 childrenColumnName 禁用树形嵌套语义，消除 antdv「nested
  Table」/「expandIconColumnIndex deprecated」两条控制台告警（components patch changeset），浏览器实测 console 干净、展开功能正常。
- 2026-11-26 · [新增/2026-11-26/M4-Lov弹窗自定义与单元格级权限.md](./新增/2026-11-26/M4-Lov弹窗自定义与单元格级权限.md) · M4 完成（遗留 TODO 全闭环）：Lov 弹窗自定义（columns 覆盖 + bodyCell 槽）+
  DocumentTable 单元格级权限（permissionCode / editable 函数化 / permissions 兜底 / 无权限跳过必填校验），单测 37 用例、门禁/构建/docs 全过、浏览器验证 PASS，changeset（biz-components minor）已登记。
- 2026-11-26 · [新增/2026-11-26/runtime-中台基座.md](./新增/2026-11-26/runtime-中台基座.md) · M3 中台基座完成：runtime 落地 createArkRuntime（插件+句柄二合一）+ 五 service（tab 三种 openMode / menu / registry / session /
  context）+ 内置可替换 Layout，单测 39 用例、全门禁全绿，新建 demo-platform（两模块 + Lov 基座联动 / dialog 弹窗 / 降级切换演示）与 docs 中台进阶板块，浏览器验证 6 项全 PASS 控制台干净，changeset（runtime
  minor）已登记。

- 2026-11-26 · [新增/2026-11-26/M4-dsl渲染与cli脚手架.md](./新增/2026-11-26/M4-dsl渲染与cli脚手架.md) · M4 完成（实施方案收官）：dsl-render 落地 Schema 三件套 + validateSchema +
  13 项映射表 + 三渲染器（函数式联动 / 表单校验 / document 单据模式 / 槽透传），cli 落地 create-mengxi-ark（@clack/prompts + 双模板 + 分档 .trae/rules + 版本绑定），demo 双端 DSL 演示页 + docs
  DSL 板块，单测 46 用例、全仓 25 门禁任务全绿、浏览器三页验证 PASS（修复 v-bind undefined 透传覆盖与模板导出名两处问题），changeset 双包 minor 已登记。
- 2026-11-26 · [新增/2026-11-26/repo-M5-Beta公测与v1发布.md](./新增/2026-11-26/repo-M5-Beta公测与v1发布.md) · M5 完成：changesets pre beta 全包 1.0.0-beta.0 +
  CHANGELOG 生成，README/Roadmap 更新，发布检查清单（含 Discussions 公告模板），docs 反馈渠道页，Playwright E2E 冒烟落地（双 demo 2/2 通过、零报错断言）；npm publish 留维护者按清单执行，正式 v1.0.0 待 pre exit。
- 2026-11-26 · [优化/2026-11-26/docs-文档站重构.md](./优化/2026-11-26/docs-文档站重构.md) · docs 文档站重构完成（参考 unix-router 范式）：config 拆分四文件（shared/zh/en/index + DOCS_BASE base + local 搜索 + footer +
  editLink）+ theme 注入 home-hero-after HomeBadges 徽章 + 内容迁入 src/（13 页平移 + Hero 首页 / introduction / changelog 新增 + /packages→/api 链接改写）+ src/en 16 页完整英文镜像，构建死链检查通过（修复 frontmatter
  @ 开头标量需引号），preview 浏览器抽验中英双站 3 项 PASS 零报错。
- 2026-11-26 · [优化/2026-11-26/docs-渐进式学习路径.md](./优化/2026-11-26/docs-渐进式学习路径.md) · docs 渐进式学习路径重构完成：新增核心概念 / 组件实战（五步渐进示例对齐 demo-light）/ 迁移指南 3 页（中英同步），api
  7 页补适用场景并与 types.ts 核对修正 2 处不一致，platform/dsl 页补前置知识与下一步串联，首页增学习路径卡，侧栏改「入门/核心/进阶/精通/其他」五组；构建死链检查通过（修复 frontmatter 冒号值加引号），浏览器抽验 4 项 PASS 零报错，轻量模式红线（introduction/getting-started 无 runtime）自检通过。

- 2026-11-27 · [优化/2026-11-27/cli-模板能力对齐.md](./优化/2026-11-27/cli-模板能力对齐.md) · cli 双模板能力对齐完成：platform 模板 main.ts 演示 logo / userMenu / tabContextMenu / homeTab 新配置（+icons 依赖、菜单图标），README 与 .trae/rules 补内置 Layout 配置速览；light 模板补 useRequest 演示卡片与 README 样式引入章节；cli build 通过，demo-platform 浏览器实测同套 API 全部 PASS 零报错；cli changeset 留待下次发版并入。
- 2026-11-27 · [优化/2026-11-27/docs-文档可用性优化.md](./优化/2026-11-27/docs-文档可用性优化.md) · docs 可用性优化完成：getting-started 重组「从零到跑起来」四步链路（分层安装表 + 样式引入一条规则表 + main.ts 完整样板），platform/index 新增页签规则 / 页签右键菜单 / 品牌配置三板块并补 tabService 批量方法，platform/module 补 MenuItem 字段表，en 镜像三页同步重写（代码块逐字一致 18 块）；docs build 死链检查通过。
- 2026-11-27 · [优化/2026-11-27/cli-模板能力对齐.md](./优化/2026-11-27/cli-模板能力对齐.md) · 追加：修复模板目录 TS 报错——两模板 tsconfig 移除重复 `types: ["vite/client"]`（保留 vite-env.d.ts 三斜线），根 package.json devDependencies 补齐模板依赖（vue/vue-router/ant-design-vue/icons/vite/plugin-vue + 6 个 @mengxi-ark workspace:*，根 private 不影响发布与 changesets）使 IDE 可解析；实证模板代码本身无类型错误，tsc 仅剩 .vue 单文件（Volar 处理）；cli build 通过，lockfile +39 行，cli README 增「仓库内开发模板」说明。
- 2026-11-28 · [优化/2026-11-28/biz-components-Lov单选选中态.md](./优化/2026-11-28/biz-components-Lov单选选中态.md) · Lov 单选弹窗选中行高亮（打开回填 + 点击即时切换），theme 新增 `--mx-color-primary-bg`（含暗色）；无需改适配器（rowClassName attrs 已透传）；单测 38 passed（Lov +1 用例）、theme/components/biz-components 构建通过、demo-platform 实测选中行 rgb(230,244,255) 非 hover、docs build 通过；changeset：theme minor + biz-components minor。
- 2026-11-28 · [优化/2026-11-28/biz-components-Lov单选选中态.md](./优化/2026-11-28/biz-components-Lov单选选中态.md) · 追加：Lov 弹窗打开后自动将选中行滚动到可视区居中——表格挂 ref，watch(dialogOpen, dialogLoading) 在 loading 落回 false 后 nextTick 查询 `.mx-lov__row--selected` 并 scrollIntoView（每次打开仅一次，无选中/不在当前页/无 scrollIntoView 环境安全跳过）；stub 适配器补 row-class-name 透传；Lov 单测 22 passed、构建通过、demo-platform 冒烟无报错、docs build 通过。
- 2026-11-28 · [优化/2026-11-28/biz-components-Lov单选选中态.md](./优化/2026-11-28/biz-components-Lov单选选中态.md) · 文档补齐：为 components 包缺失的 7 个组件新增中英独立文档页（EmptyState / StatusTag / ResultPage / MxDialog / MxDrawer / MxUpload / MxTreeSelect，含双示例与按 types.ts 核对的 API 表），API 侧栏拆为「业务组件 / 通用组件」两组、导航 API 菜单加「基础组件」子项；docs build 死链检查通过；发现 MxTreeSelectSlots 声明 default 槽但 .vue 未透传（已在文档按「声明」表述，待确认修复方式）。
- 2026-11-28 · [修复/2026-11-28/components-MxTreeSelect插槽透传.md](./修复/2026-11-28/components-MxTreeSelect插槽透传.md) · 修复 MxTreeSelect 默认插槽未透传：`<template #default>` 转发到适配器树选择（Element Plus 生效），补 JSDoc、stub 与单测（components 27 passed）、文档 Slots 说明、changeset patch。
- 2026-11-28 · [优化/2026-11-28/cli-脚手架能力开关.md](./优化/2026-11-28/cli-脚手架能力开关.md) · CLI 脚手架能力开关完成（阶段 0-3）：非交互参数（--template/--with/--yes/--list-features）+ overlay 能力管线 + platform 可选 persist-tabs/auth/dsl + 公开路由不补页签；templates:check 扩展三组合构建与 vue-tsc 类型检查（修复 light/demo-light 的 StatusTag tone 非法值）、中英安装文档补非交互示例、docs build 通过，CLI 43 用例全绿，changeset minor 已登记。
- 2026-11-28 · [修复/2026-11-28/cli-模板版本按包绑定.md](./修复/2026-11-28/cli-模板版本按包绑定.md) · 修复生成工程跨包版本错位（P0）：构建期由 sync-versions 生成各包真实版本映射，生成结束前 pinArkDependencies 逐包覆写 @mengxi-ark/*（含能力追加的 dsl-render），根 version-packages 自动同步；CLI 47 用例（新增 versions 防漂移）、真实生成 runtime/theme=beta.2、templates:check 三组合与 docs build 全过，changeset patch。
- 2026-11-28 · [优化/2026-11-28/repo-P1门禁与打包质量.md](./优化/2026-11-28/repo-P1门禁与打包质量.md) · P1 门禁与打包质量完成：六包 sideEffects、theme style 字段与 token 契约检查、7 包覆盖率基线阈值接入 turbo/CI、runtime 新增 ./services 与 ./layout 多入口、CI 补 docs build 与 E2E job、Playwright 改 5181/5182；coverage/typecheck/build/tokens/templates/docs/E2E 全过，changeset runtime minor 其余 patch。
- 2026-11-30 · [优化/2026-11-30/repo-P2性能与开发体验.md](./优化/2026-11-30/repo-P2性能与开发体验.md) · P2 性能与开发体验完成：useRequest 缓存增加 cacheTime TTL（默认 5 分钟）、50 条 LRU 上限与 clearRequestCache；dsl-render 默认映射表 7 个跨组件实体改为模块级惰性异步加载（产物仅 adapter 静态导入）；按需产物经体积测量评估不落地；全仓 typecheck/build/coverage/deps/ESLint/E2E/docs 全绿，changeset hooks+dsl minor。
- 2026-11-30 · [修复/2026-11-30/demo-light-INEFFECTIVE_DYNAMIC_IMPORT.md](./修复/2026-11-30/demo-light-INEFFECTIVE_DYNAMIC_IMPORT.md) · 关闭 demo-light 构建的 ineffectiveDynamicImport 检查（演示页有意静态引入全部组件，dsl-render 惰性动态 import 在该场景必然失效，属预期而非缺陷）；构建警告消除且产物哈希零变化，E2E 2 passed。
- 2026-11-30 · [优化/2026-11-30/repo-P3测试与文档补强.md](./优化/2026-11-30/repo-P3测试与文档补强.md) · P3 测试与文档补强完成：antdv/EP 适配器真实渲染行为测试 24 用例（components 52 passed），全包覆盖率 43.4/43/19.5/48.5 → 91.3/76.5/87.4/90.9，阈值上调至 88/73/84/88（P1 遗留闭环）；element-plus 入根 devDeps；docs 审计补 dsl TableRenderer emits 中英；E2E 修正 Lov 异步实体时序断言；typecheck/build/deps/E2E 全绿，无发布 API 变更。
- 2026-11-30 · [修复/2026-11-30/components-RangePicker字符串回显与placeholder警告.md](./修复/2026-11-30/components-RangePicker字符串回显与placeholder警告.md) · 修复 antdv RangePicker 误用 DatePicker 单选组件（P3 遗留发现项）：改渲染真 DatePicker.RangePicker + toAntdvRangeValue 字符串→dayjs 受控转换，placeholder 数组合法化消除类型警告；components 新增 dayjs 依赖，antdv-render 13 用例、coverage/build/deps/E2E 全绿，changeset patch。
- 2026-11-30 · [优化/2026-11-30/docs-文档全面核对.md](./优化/2026-11-30/docs-文档全面核对.md) · docs 全站三项核对完成：内容一致性（组件/hooks/utils 22 函数/theme/platform 与源码逐项一致）、入门→精通四阶段结构与轻量红线合规；唯一缺口 documenttable.md 缺基座联动示例已补（中英镜像，上下文 permissions 探测 mock provide 演示），docs build 死链检查通过。
- 2026-11-30 · [优化/2026-11-30/docs-文档全面核对.md](./优化/2026-11-30/docs-文档全面核对.md) · 追加：特殊功能点示例专项核对——13 类功能点逐项对照（Lov 级联/弹窗自定义/DocumentTable 三示例/useAuth 指令/useSession/useRequest retry/theme 暗色与覆盖/platform 生命周期与 openMode/适配器切换/DSL 覆盖/CLI 开关均已有示例），唯一缺口 EnhanceTable 受控行展开仅 API 表无示例，补示例四中英镜像，docs build 死链检查通过。
