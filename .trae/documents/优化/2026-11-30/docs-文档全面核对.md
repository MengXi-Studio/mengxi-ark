# docs 文档全面核对 实施方案

## 需求

对 `apps/docs` 做三项核对并修复实际问题：

1. **内容一致性**：API 文档是否与本框架实际功能点一致（props / emits / slots / 导出名与各包 types.ts、源码核对）；
2. **结构合理性**：是否构成「入门 → 精通」的渐进学习路径（轻量模式 → 组件实战 → 中台进阶 → DSL → 迁移）；
3. **示例完整性**：特殊功能点（双模式业务组件、runtime 五 service、DSL 三渲染器与惰性映射、useRequest 缓存等）的示例是否完整可跑。

## 需求分析

- 范围：src/ 中文全站 45+ 页 + src/en 英文镜像；核对基准为 packages/* 源码与 demo 工程可运行代码。
- 近期文档密集维护过（M0-M5 + 多轮 docs 优化），预期存量问题集中在：最近新能力（cacheTime / clearRequestCache、
  Lov 选中态、惰性映射、RangePicker 修复后的行为说明）与英文镜像同步。
- 审计方式：三个并行只读代理分域核对，只输出「文件 · 位置 · 问题 · 建议修法」问题清单；修复由主对话落地。

## 伪代码设计

```text
代理 A：guide 结构审计 —— 入门→精通链条、内链死链、轻量模式红线（不得出现 runtime / 模块注册）
代理 B：组件 API 审计 —— api/base 七页 + api/advanced 四页（中英）vs components / biz-components types.ts
代理 C：其余板块审计 —— hooks 六页 / utils 六页 / theme 八页 / platform 四页 / dsl（中英）vs 源码导出 + 双模式示例完整性
修复 → docs build（死链检查）→ 抽验 → 回填
```

## 疑问清单

无（核对目标与修法按发现的问题清单落地；行为级问题超出文档范畴的只记录不修源码）。

## 实施记录

### 审计方式与差异说明

三个并行代理审计返回的是证据片段而非结论清单，故结论由片段 + 主对话定向自查合并得出：

### 核对结论（按三项需求）

1. **内容一致性 —— 通过**：
   - 组件 API：EmptyState / StatusTag / ResultPage / Lov 的 props / slots / 类型表与 types.ts 核对一致；
     Lov 新能力（单选选中高亮、打开滚动选中行、cascadeSource 级联、params 防抖、弹窗自定义 columns/bodyCell）全部覆盖；
   - hooks：use-request.md 的 `cacheTime`（默认 5 分钟 / `0` 永不过期）与 `clearRequestCache(key?)` 与源码一致，
     卸载清理、组件外调用安全、可关闭行为均有说明；
   - utils：22 个导出函数与文档 API 表逐名比对，两侧完全一致；
   - platform：sessionService（notifyExpired / startTokenRefresh / stopTokenRefresh）与 runtime types.ts 一致。
2. **结构（入门→精通）—— 通过**：侧栏按「入门 / 核心 / 进阶 / 精通」四组（zh.ts / en.ts 镜像同构），
   introduction 定义四阶段路径，getting-started → core-concepts → components-guide → platform/dsl → migration
   「下一步」串联完整；轻量模式红线合规——introduction / installation / getting-started / components-guide 无
   runtime / 模块注册内容（core-concepts 与 migration 属核心/精通阶段，出现基座概念属设计内）。
3. **特殊功能点示例完整性 —— 发现并修复 1 处缺口**：
   - ✗ [documenttable.md](/api/advanced/documenttable)：原四节示例均为独立模式，缺「基座联动模式」示例
     （规范 §12.2 双示例硬性要求；源码确有「上下文 permissions 探测 → props 兜底」联动契约）→
     **已补「示例五：基座联动模式（inject 探测上下文 permissions）」中英镜像**（mock provide 风格与 lov.md 对齐）；
   - ✓ lov.md 双模式示例齐全；dsl 13 项映射 + 惰性加载、双模式降级表述已同步（P2/P3 维护）。

### 变更文件清单

- `apps/docs/src/api/advanced/documenttable.md`（+示例五）
- `apps/docs/src/en/api/advanced/documenttable.md`（+Example 5 英文镜像）

### 验证方式与结果

- `pnpm --filter docs build`：VitePress 构建 + 渲染完成，死链检查通过（exit 0）。
- utils 函数覆盖采用「源码 export function 名单 vs 文档 API 表行」逐名比对（22/22），避免正则口径误差。

### 遗留 TODO

无。

### 追加：特殊功能点示例专项核对（同日第二轮）

按源码能力清单逐项对照「文档是否有可运行示例」，结论：

| 特殊功能点 | 文档位置 | 结论 |
| --- | --- | --- |
| Lov 级联（cascadeSource） | lov.md 示例三（含基座联动说明） | ✓ |
| Lov 弹窗自定义 / 选中高亮 / 滚动定位 | lov.md 示例 + 能力节 + components-guide 第 3 步 | ✓ |
| DocumentTable 行展开 / 校验 / select 编辑器 / 权限 | documenttable.md 示例一~四 | ✓ |
| DocumentTable 基座联动 | documenttable.md 示例五 | ✓（本轮前一轮补） |
| **EnhanceTable 受控行展开** | 原仅 API 表、无示例 → **补示例四（中英）** | ✗→✓ 本轮修复 |
| useAuth v-permission 指令 | use-auth.md 注册 + 用法示例 | ✓ |
| useSession 自动刷新 + onSessionExpired | use-session.md 示例 | ✓ |
| useRequest retry 指数退避 / 缓存 | use-request.md 用法段 | ✓ |
| theme 暗色切换 / 变量覆盖（含暗色品牌色） | dark.md / override.md | ✓ |
| platform 生命周期三钩子 / openMode 三种 / 页签右键菜单 | platform/index.md 示例 | ✓ |
| 适配器切换（UI_ADAPTER_KEY provide） | core-concepts / installation / migration 三处 | ✓ |
| DSL componentMap 覆盖替换 | dsl/index.md 示例 | ✓ |
| CLI 非交互参数 / 能力开关 | installation.md（中英） | ✓ |

变更文件：`enhancetable.md`（+示例四）与 `en/api/advanced/enhancetable.md`（+Example 4）。
验证：`pnpm --filter docs build` 通过，死链检查无报错。


