# @mengxi-ark/utils

## 1.0.0-beta.2

### Patch Changes

- 0f7fa0d: 新增 runtime `./services`（无头）与 `./layout` 子路径入口；各包声明 `sideEffects` 改善 Tree-Shaking；theme 增加 `style` 字段与 token 契约检查

## 1.0.0-beta.1

### Patch Changes

- 4d48d24: 修复预发布包缺失构建产物：beta.0 发布时未执行构建，tarball 仅含 package.json 与 LICENSE；发布流程补充 pnpm build 后以 beta.1 重新发布完整产物

## 1.0.0-beta.0

- v1.0.0-beta 公测首发（M0–M4 全量落地，npm dist-tag `beta`）。
- 四类纯函数工具层：数据格式化（formatDate / formatMoney / formatNumber / formatDict）、数据结构（数组 unique / groupBy / chunk，对象 deepClone / merge / omit / pick，树 forEachTree / mapTree / findTree /
  filterTree）、浏览器工具（download / exportCsv / getUrlParam）、校验编码（isPhone / isEmail / isIdCard / isEmpty）。
- 仅原生 TypeScript，无 Vue 依赖、无副作用，兼容 Web / Node 脚本导入，Tree-Shaking 友好。
