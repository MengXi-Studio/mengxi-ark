# MxUpload Upload

An upload control from `@mengxi-ark/components`: a thin, unified wrapper over the UI adapter's `Upload` capability. It renders an Ant Design Vue upload control by default and can switch wholesale to Element Plus via `app.provide(UI_ADAPTER_KEY, createElementPlusAdapter())` (see [Core Concepts](/en/guide/core-concepts)). The file list is controlled through `v-model:file-list` and its items are `MxUploadItem` (antdv `UploadFile` semantics).

Import `@mengxi-ark/components/style.css` in your entry file (see [Installation](/en/guide/installation)).

## Use Cases

**When to use**: you need the standard upload interaction (file picking, uploading / done / error states, count and type limits) without coupling business code to a specific UI library; one usage should behave the same under Ant Design Vue and Element Plus.

**When not to use**: you need chunked upload / resumable upload or other complex transfer strategies — the component is only a UI shell, transfer details remain with the underlying UI library or your own implementation.

## Example 1: Basic Usage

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

## Example 2: Type / Count Limits & Custom Trigger

`accept` / `max-count` / `multiple` map straight to the underlying upload control; the default slot replaces the whole trigger area (an "上传文件" button is rendered when the slot is absent).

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

| Prop     | Type             | Default | Description                                |
| -------- | ---------------- | ------- | ------------------------------------------ |
| action   | `string`         | —       | Upload URL                                 |
| accept   | `string`         | —       | Accepted file types                       |
| multiple | `boolean`        | `false` | Whether multiple files can be selected     |
| maxCount | `number`         | —       | Maximum number of files                    |
| disabled | `boolean`        | `false` | Disabled                                   |
| fileList | `MxUploadItem[]` | `[]`    | File list (`v-model:file-list`)            |

### Events

| Event           | Payload                      | Description                                    |
| --------------- | ---------------------------- | ---------------------------------------------- |
| update:fileList | `(fileList: MxUploadItem[])` | File list changed (`v-model:file-list`)        |

### Slots

| Slot    | Description                                                  |
| ------- | ------------------------------------------------------------ |
| default | Trigger area for uploading (defaults to an "上传文件" button) |

## Related Tutorials

- [Core Concepts](/en/guide/core-concepts): the UI adapter mechanism and how to switch with `UI_ADAPTER_KEY`;
- [Component Walkthrough](/en/guide/components-guide): compose components into a list page;
- [SearchForm API](/en/api/advanced/searchform): place the upload control in the query area through the `extra` slot.
