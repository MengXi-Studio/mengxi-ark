<script setup lang="ts">
/**
 * 登录页（由 --with auth 生成）：公开路由（meta.layout === false），不套工作台。
 * 登录成功后写回 runtime 上下文（user / permissions），再跳转到 redirect 或首页。
 */
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button, Input, message } from 'ant-design-vue'
import { useRuntimeContext } from '@mengxi-ark/biz-components'
import { login } from '../auth'

const router = useRouter()
const route = useRoute()
const context = useRuntimeContext()

const form = reactive({ username: '', password: '' })
const loading = ref(false)

async function submit(): Promise<void> {
	if (!form.username || !form.password) {
		message.warning('请输入账号和密码')
		return
	}
	loading.value = true
	try {
		const result = await login({ ...form })
		if (context) {
			context.user = result.user
			if (result.permissions) context.permissions = result.permissions
		}
		message.success('登录成功')
		const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/home'
		await router.replace(redirect)
	} catch (error) {
		message.error(error instanceof Error ? error.message : '登录失败')
	} finally {
		loading.value = false
	}
}
</script>

<template>
	<div class="login-page">
		<form class="login-card" @submit.prevent="submit">
			<h1 class="login-title">__PROJECT_NAME__</h1>
			<p class="login-subtitle">请登录后进入工作台</p>
			<label class="login-field">
				<span>账号</span>
				<Input v-model:value="form.username" size="large" placeholder="请输入账号" autocomplete="username" />
			</label>
			<label class="login-field">
				<span>密码</span>
				<Input v-model:value="form.password" size="large" type="password" placeholder="请输入密码" autocomplete="current-password" />
			</label>
			<Button class="login-submit" type="primary" html-type="submit" size="large" block :loading="loading">登录</Button>
			<p class="login-hint">接口占位：src/api/auth.ts（通过 VITE_API_BASE 配置）</p>
		</form>
	</div>
</template>

<style scoped>
.login-page {
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 100vh;
	background: var(--mx-color-bg-layout);
}

.login-card {
	width: 100%;
	max-width: 360px;
	padding: var(--mx-spacing-xl);
	background: var(--mx-color-bg-container);
	border: 1px solid var(--mx-color-border-base);
	border-radius: var(--mx-radius-lg);
	box-shadow: var(--mx-shadow-lg);
}

.login-title {
	margin: 0 0 var(--mx-spacing-xs);
	color: var(--mx-color-text-primary);
	font-size: 22px;
	text-align: center;
}

.login-subtitle {
	margin: 0 0 var(--mx-spacing-lg);
	color: var(--mx-color-text-secondary);
	text-align: center;
}

.login-field {
	display: flex;
	flex-direction: column;
	gap: var(--mx-spacing-xs);
	margin-bottom: var(--mx-spacing-md);
	color: var(--mx-color-text-primary);
}

.login-submit {
	margin-top: var(--mx-spacing-sm);
}

.login-hint {
	margin: var(--mx-spacing-md) 0 0;
	color: var(--mx-color-text-secondary);
	font-size: 12px;
	text-align: center;
}
</style>
