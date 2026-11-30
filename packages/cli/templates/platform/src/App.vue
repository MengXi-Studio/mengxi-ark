<script setup lang="ts">
import { useRoute } from 'vue-router'

// 公开路由（meta.layout === false，如登录页）不套工作台布局
const route = useRoute()
</script>

<template>
	<router-view v-if="route.meta.layout === false" />
	<!-- ArkWorkbenchLayout 由 runtime install 注册为全局组件（options.layout 可整体替换） -->
	<ArkWorkbenchLayout v-else />
</template>
