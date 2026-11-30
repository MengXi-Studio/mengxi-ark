# MxUpload 上传

`@mengxi-ark/components` 上传控件：UI 适配器 `Upload` 能力的统一薄封装，默认渲染 Ant Design Vue 上传控件，可通过 `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` 整体切换到 Element Plus（详见 [核心概念](/guide/core-concepts)）。文件列表经 `v-model:file-list` 受控，元素类型为 `MxUploadItem`（antdv `UploadFile` 语义）。

入口需引入 `@mengxi-ark/components/style.css`（见 [安装](/guide/installation)）。

## 适用场景

**何时用**：需要标准上传交互（选文件、上传中 / 成功 / 失败状态、数量与类型限制），又不希望业务代码耦合具体 UI 库；同一套用法需要在 Ant Design Vue / Element Plus 下保持一致。

**何时不用**：需要分片上传 / 断点续传等复杂传输策略——组件只做 UI 壳，传输细节仍由底层 UI 库能力或业务自行实现。

## 示例一：基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxUpload } from '@mengxi-ark/components'
import type { MxUploadItem } from '@mengxi-ark/components'

const fileList = ref<MxUploadItem[]>([])
</script>

<template>
	<MxUpload v-model:file-list="fileList" action="https://example.com/api/upload" />
	<p>已选文件：{{ fileList.map(item => item.name).join('、') || '无' }}</p>
</template>
```

## 示例二：类型 / 数量限制与自定义触发区

`accept` / `max-count` / `multiple` 直接映射到底层上传控件；默认插槽整体替换触发区（不传时渲染「上传文件」按钮）。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MxUpload } from '@mengxi-ark/components'
import type { MxUploadItem } from '@mengxi-ark/components'

const fileList = ref<MxUploadItem[]>([])
</script>

<template>
	<MxUpload v-model:file-list="fileList" action="https://example.com/api/upload" accept="image/*" :max-count="3" multiple>
		<button type="button">选择图片（最多 3 张）</button>
	</MxUpload>
</template>
```

## API

### MxUploadProps

| 属性     | 类型             | 默认值 | 说明                                       |
| -------- | ---------------- | ------ | ------------------------------------------ |
| action   | `string`         | —      | 上传地址                                   |
| accept   | `string`         | —      | 接受的文件类型                             |
| multiple | `boolean`        | `false` | 是否支持多选                              |
| maxCount | `number`         | —      | 最大上传数量                               |
| disabled | `boolean`        | `false` | 是否禁用                                  |
| fileList | `MxUploadItem[]` | `[]`   | 文件列表（`v-model:file-list`）            |

### Events

| 事件            | 载荷                         | 说明                              |
| --------------- | ---------------------------- | --------------------------------- |
| update:fileList | `(fileList: MxUploadItem[])` | 文件列表变更（`v-model:file-list`） |

### Slots

| 插槽    | 说明                                            |
| ------- | ----------------------------------------------- |
| default | 触发上传的区域（默认渲染「上传文件」按钮）      |

## 相关教程

- [核心概念](/guide/core-concepts)：UI 适配器机制与 `UI_ADAPTER_KEY` 切换方式；
- [组件实战](/guide/components-guide)：组合组件完成列表页；
- [SearchForm API](/api/advanced/searchform)：经 `extra` 插槽把上传控件放进查询区。
