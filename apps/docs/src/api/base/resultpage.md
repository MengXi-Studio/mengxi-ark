# ResultPage 结果页

`@mengxi-ark/components` 结果页：按 `status`（success / error / warning / info）渲染对应色调的符号圆形图示，配主标题、副标题与操作区插槽；图示可经默认插槽整体替换。纯展示件，不依赖任何 UI 库。样式随包产出（独立 css 产物，不自动注入），需在应用入口引入 `@mengxi-ark/components/style.css`，完整步骤见 [安装](/guide/installation)。

```bash
pnpm add @mengxi-ark/components
```

## 适用场景

**何时用**：提交 / 支付 / 审批等流程的终态页；需要「状态图示 + 标题 + 副标题 + 返回 / 重试按钮」的统一排版；路由跳转进入的独立结果页。

**何时不用**：弹层内的轻量反馈（message / notification 更合适）；列表空数据占位（交给 EmptyState）；需要表单或详情内容的页面（手写 SFC）。

## 示例一：基础用法

```vue
<script setup lang="ts">
import { ResultPage } from '@mengxi-ark/components'
</script>

<template>
	<ResultPage title="提交成功" sub-title="审批单已提交，可在「我的审批」中查看进度" />
</template>
```

`status` 默认 `success`；不传 `sub-title` 时副标题整行不渲染。

## 示例二：状态分支 + 返回操作

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { ResultPage } from '@mengxi-ark/components'

type DemoStatus = 'success' | 'error'

const status = ref<DemoStatus>('error')

const content = computed(() =>
	status.value === 'success'
		? { title: '支付成功', subTitle: '款项将在一到三个工作日内到账' }
		: { title: '支付失败', subTitle: '订单已保留 30 分钟，可稍后重试' }
)
</script>

<template>
	<ResultPage :status="status" :title="content.title" :sub-title="content.subTitle">
		<template #extra>
			<button type="button" @click="status = status === 'error' ? 'success' : 'error'">切换状态</button>
			<button type="button">返回列表</button>
		</template>
	</ResultPage>
</template>
```

`extra` 插槽承载返回 / 重试等操作按钮；默认插槽可整体替换符号圆形图示（如换成业务图标）。

## API

### ResultPageProps

| 属性     | 类型                | 默认值      | 说明                                     |
| -------- | ------------------- | ----------- | ---------------------------------------- |
| status   | `ResultPageStatus`  | `'success'` | 结果状态，决定图示符号与色调             |
| title    | `string`            | `''`        | 主标题                                   |
| subTitle | `string`            | `''`        | 副标题（补充说明）；为空时不渲染         |

### 相关类型

| 类型              | 定义                                             | 说明                              |
| ----------------- | ------------------------------------------------ | --------------------------------- |
| ResultPageStatus  | `'success' \| 'error' \| 'warning' \| 'info'`    | 结果状态；对应符号 ✓ / ✕ / ! / i  |

### Slots

| 插槽  | 说明                                     |
| ----- | ---------------------------------------- |
| default | 顶部自定义图示（替换默认的符号圆形）   |
| extra   | 操作区（返回 / 继续等按钮）；未提供时不渲染 |

组件为纯展示件，不派发任何事件。

## 相关教程

- [EnhanceTable API](/api/advanced/enhancetable)：列表页操作完成后跳转结果页，返回时回到列表；
- [安装](/guide/installation)：组件样式引入与主题 token 准备。
