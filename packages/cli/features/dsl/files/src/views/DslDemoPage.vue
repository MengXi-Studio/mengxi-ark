<script setup lang="ts">
/**
 * DSL 渲染示例页（由 --with dsl 生成）。
 * - QueryRenderer / FormRenderer 由 Schema 驱动，事件抛给业务，渲染器不自带请求；
 * - Lov 字段只传 lovCode，值集由 runtime 上下文（context.lovCache）探测复用。
 */
import { ref } from 'vue'
import { FormRenderer, QueryRenderer } from '@mengxi-ark/dsl-render'
import type { FormSchema, QuerySchema } from '@mengxi-ark/dsl-render'

const QUERY_SCHEMA: QuerySchema = {
	kind: 'query',
	fields: [
		{ type: 'input', field: 'keyword', label: '关键字', placeholder: '请输入关键字' },
		{ type: 'select', field: 'status', label: '状态', options: [{ label: '启用', value: '1' }, { label: '停用', value: '0' }] },
		{ type: 'lov', field: 'statusUser', label: '状态（值集）', props: { lovCode: 'STATUS' } }
	]
}

const FORM_SCHEMA: FormSchema = {
	kind: 'form',
	title: 'Schema 驱动表单',
	fields: [
		{ type: 'input', field: 'title', label: '标题', rules: [{ required: true }] },
		{ type: 'lov', field: 'status', label: '状态', props: { lovCode: 'STATUS' } }
	]
}

const queryValues = ref('')
const formValues = ref<Record<string, unknown>>({})
const submitted = ref('')
</script>

<template>
	<div class="dsl-page">
		<section class="dsl-card">
			<h2>查询区（QueryRenderer）</h2>
			<QueryRenderer :schema="QUERY_SCHEMA" @search="values => (queryValues = JSON.stringify(values))" @reset="queryValues = ''" />
			<p class="dsl-output">查询参数：{{ queryValues || '（未触发）' }}</p>
		</section>

		<section class="dsl-card">
			<h2>表单（FormRenderer）</h2>
			<FormRenderer v-model="formValues" :schema="FORM_SCHEMA" @submit="values => (submitted = JSON.stringify(values))" />
			<p class="dsl-output">提交结果：{{ submitted || '（未提交）' }}</p>
		</section>
	</div>
</template>

<style scoped>
.dsl-page {
	display: flex;
	flex-direction: column;
	gap: var(--mx-spacing-lg);
}

.dsl-card {
	padding: var(--mx-spacing-lg);
	background: var(--mx-color-bg-container);
	border: 1px solid var(--mx-color-border-base);
	border-radius: var(--mx-radius-lg);
}

.dsl-card h2 {
	margin: 0 0 var(--mx-spacing-md);
	color: var(--mx-color-text-primary);
	font-size: 16px;
}

.dsl-output {
	margin: var(--mx-spacing-md) 0 0;
	color: var(--mx-color-text-secondary);
	font-size: 13px;
}
</style>
