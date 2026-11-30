# components RangePicker 字符串回显与 placeholder 警告修复 实施方案

## 需求

修复 P3 遗留的两个发现项（用户已确认处理，按需产物维持不落地）：

1. **字符串受控回显真 bug**：契约 `modelValue: ['2026-01-01', '2026-01-31']` 传入 antdv RangePicker 渲染层报
   `date.locale is not a function`——antdv DatePicker 输入侧疑似需 dayjs 对象，`valueFormat` 不覆盖输入；
2. **placeholder 数组警告**：传数组触发 antd 内部 Picker「Expected String」prop 类型警告（功能正常，控制台噪声）。

## 需求分析

- 触达面：antdv 适配器 RangePicker 外壳（`packages/components/src/adapter/antdv.ts`）；EP 侧 valueFormat 双向生效、
  placeholder 已拆 start/end，无此问题（镜像用例已验证）。
- 影响：任何业务用 dateRange 字段做「已有值回显」（如编辑表单、查询区回填）即踩中 1；2 是持续控制台噪声。
- 修复均在 UI 适配层（规范 §6.3：UI 差异收敛 adapter），组件层与契约不动。
- dayjs 引入评估：antdv 外壳转换字符串→dayjs 需 import dayjs；ant-design-vue v4 自带 dayjs 为传递依赖，
  components package.json 需显式声明（antdv 适配器硬依赖）。
- 变更类型：components patch（bug 修复）；需 changeset + demo-light 运行验证 + 单测。

## 伪代码设计

```text
antdv.ts RangePicker 外壳（待读源码后细化）：
  toAntdvRangeValue(value?: readonly [string, string] | null): Dayjs[] | undefined   // 纯函数，可单测
  value: toAntdvRangeValue(props.modelValue)   // 输入侧转换
  placeholder: 按实际渲染组件的声明拆分或透传    // 消除 Expected String 警告
  输出侧 update:value 保持现契约（字符串数组）
```

## 疑问清单

无（处理范围已经 AskUserQuestion 确认；技术方案在读源码后如遇新疑问再补充）。

## 实施记录

### 方案落地（与伪代码设计的差异说明）

- 读源码后发现根因比预定方案更深：外壳渲染的是 `DatePicker`（单选组件）传 `picker: 'range'`——这不是 antdv 官方用法
  （正牌组件为 `DatePicker.RangePicker`），placeholder「Expected String」警告与 range 行为不完整同源于此。
- 实际修复：外壳改渲染 `AsyncRangePicker`（`loadAntd().then(m => m.DatePicker.RangePicker)`）；新增纯函数
  `toAntdvRangeValue`（字符串区间 → dayjs 数组，空值 / 非法字符串返回 undefined 不受控）；placeholder 数组在真
  RangePicker 下为合法声明，警告消失；输出侧 `onUpdate:value` 契约不变。
- components package.json 新增 `dependencies.dayjs@^1.11.11`（antdv 输入侧转换硬依赖；antdv 用户经传递依赖必然携带，
  EP-only 用户多装约 2KB 的 dayjs）。
- 验证中发现 dayjs 对 `2026-13-40` 类越界日期做宽松进位解析（isValid 为 true），纯函数用例改用 `not-a-date` 验证非法分支。

### 变更文件清单

- `packages/components/src/adapter/antdv.ts`（AsyncRangePicker + toAntdvRangeValue + 外壳改造）
- `packages/components/package.json`（dependencies.dayjs）
- `packages/components/src/adapter/__tests__/antdv-render.spec.ts`（RangePicker 用例改断言真区间组件 / dayjs 回显 / 无 Invalid prop 警告，+1 纯函数用例，共 13 用例）
- `pnpm-lock.yaml`、`.changeset/fix-antdv-range-picker.md`

### 验证方式与结果

- antdv-render 13 passed（含字符串受控回显 DOM 断言、无 Invalid prop 警告断言）；components 全量 coverage 新阈值下通过（antdv.ts 93% 行覆盖）。
- `pnpm --filter @mengxi-ark/components typecheck` 无错误；`pnpm build` 11 任务全过；`pnpm deps:check` 133 文件通过。
- `pnpm test:e2e` 2 passed——demo-light dateRange 演示在真 RangePicker 下渲染与控制台均正常。

### 遗留 TODO

无（EP 侧 valueFormat 双向生效、placeholder 已拆 start/end，无需改动）。

