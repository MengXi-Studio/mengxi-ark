import { createRouter, createWebHistory } from 'vue-router'
// @ark-feature:imports

export const router = createRouter({
	history: createWebHistory(),
	routes: [
		{ path: '/', redirect: '/home' },
		// @ark-feature:routes
	]
})

// @ark-feature:guards
