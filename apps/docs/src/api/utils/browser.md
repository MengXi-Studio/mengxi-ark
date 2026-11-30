# 浏览器工具（browser）

> 所属包：[@mengxi-ark/utils](/api/utils)（安装与全量分类见包概览）。

## 何时使用

需要触发文件下载、导出 CSV（Excel 打开中文不乱码）或读取 URL 查询参数时。

**Node 环境**：browser 类仅做轻量封装并安全降级——`download` 在 Node 环境静默返回 `false`、不抛异常；`getUrlParam` 不传 `url` 时读取当前地址，Node 脚本中无当前地址，需显式传入完整 URL。

## API

| 函数        | 签名                                                                                         | 说明                                                                      |
| ----------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| download    | `(source: Blob \| string, filename: string) => boolean`                                      | 触发浏览器下载；Node 环境安全降级静默返回 `false`                         |
| exportCsv   | `(rows: Record<string, unknown>[], filename: string, options?: ExportCsvOptions) => boolean` | 导出 CSV（前置 BOM 防 Excel 中文乱码，含转义）；`headers` 自定义表头      |
| getUrlParam | `(name: string, url?: string) => string \| null`                                             | 读取 URL 查询参数（自动解码）；不传 url 时取当前地址，参数不存在返回 null |

## 示例

```ts
import { download, exportCsv, getUrlParam } from '@mengxi-ark/utils'

exportCsv(
	[
		{ name: '订单 A', amount: 100 },
		{ name: '订单 B', amount: 200 }
	],
	'orders.csv'
) // 浏览器环境下触发下载并返回 true

download(new Blob(['hello']), 'hello.txt') // 触发浏览器下载
getUrlParam('id') // 读取当前地址的 ?id 参数（自动解码）
```

## 相关

- [包概览](/api/utils)：安装与全量分类；
- [树操作（tree）](/api/utils/tree)：递归结构的遍历、映射、查找与过滤；
- [校验（validate）](/api/utils/validate)：手机号 / 邮箱 / 身份证与空值判断。
