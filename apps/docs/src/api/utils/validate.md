# 校验（validate）

> 所属包：[@mengxi-ark/utils](/api/utils)（安装与全量分类见包概览）。

## 何时使用

需要在提交前做手机号、邮箱、身份证的本地轻量校验，或判断一个值是否为空（决定是否渲染 / 提交）时。

## API

| 函数     | 签名                          | 说明                                                                        |
| -------- | ----------------------------- | --------------------------------------------------------------------------- |
| isPhone  | `(value: string) => boolean`  | 中国大陆手机号（1 开头、第二位 3-9、共 11 位）                              |
| isEmail  | `(value: string) => boolean`  | 宽松邮箱格式（必须含 @ 且域名带点）                                         |
| isIdCard | `(value: string) => boolean`  | 18 位身份证（格式 + GB 11643-1999 校验位算法，末位支持 X/x）                |
| isEmpty  | `(value: unknown) => boolean` | 空值判断：null / undefined / 空串 / 空数组 / 空对象（0、false、NaN 不算空） |

## 示例

```ts
import { isEmail, isIdCard, isEmpty, isPhone } from '@mengxi-ark/utils'

isPhone('13812345678') // true
isEmail('dev@example.com') // true
isIdCard('11010519491231002X') // true（末位支持 X/x）
isEmpty([]) // true
isEmpty(0) // false
```

## 相关

- [包概览](/api/utils)：安装与全量分类；
- [浏览器工具（browser）](/api/utils/browser)：下载、CSV 导出与 URL 参数读取；
- [数据格式化（format）](/api/utils/format)：日期、金额、千分位与字典文案格式化。
