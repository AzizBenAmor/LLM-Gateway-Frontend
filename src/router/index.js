import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const routes = [
  { path: '/', redirect: '/chat' },
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { guest: true } },
  { path: '/chat', name: 'chat', component: () => import('@/views/ChatView.vue') },
  { path: '/transactions', name: 'transactions', component: () => import('@/views/TransactionsView.vue') },
  { path: '/usage', name: 'usage', component: () => import('@/views/UsageView.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/chat' },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const { isLoggedIn } = useAuth()
  if (!to.meta.guest && !isLoggedIn.value) return { name: 'login' }
  if (to.meta.guest && isLoggedIn.value) return { name: 'chat' }
})

export default router
