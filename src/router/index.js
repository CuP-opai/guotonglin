import { createRouter, createWebHistory } from 'vue-router'
import store from '@/store'

const routes = [
  { path: '/flow', component: () => import('@/views/Flow.vue') },
  { path: '/map', component: () => import('@/views/StarMap.vue') },
  { path: '/quiz', component: () => import('@/views/Quiz.vue') },
  { path: '/prompts', component: () => import('@/views/Prompts.vue') },
  { path: '/arena', component: () => import('@/views/Arena.vue') },
  { path: '/trends', component: () => import('@/views/Trends.vue') },
  { path: '/assistant', component: () => import('@/views/Assistant.vue') },
  { path: '/account', component: () => import('@/views/Account.vue') },
  { path: '/compare', component: () => import('@/views/Compare.vue') },
  { path: '/', redirect: '/home' },
  { path: '/home', name: 'home', component: () => import('@/views/HomeView.vue') },
  { path: '/category', name: 'category', component: () => import('@/views/CategoryView.vue') },
  { path: '/detail/:id', name: 'detail', component: () => import('@/views/DetailView.vue') },
  { path: '/message', name: 'message', component: () => import('@/views/MessageView.vue') },
  { path: '/cart', name: 'cart', component: () => import('@/views/CartView.vue') },
  { path: '/admin/login', name: 'admin-login', component: () => import('@/views/Account.vue') },
  {
    path: '/admin',
    meta: { requiresAdmin: true },
    component: () => import('@/views/admin/AdminLayout.vue'),
    redirect: '/admin/home',
    children: [
      {
        path: 'moderate',
        name: 'admin-moderate',
        component: () => import('@/views/admin/Moderate.vue'),
      },
      {
        path: 'home',
        name: 'admin-home',
        component: () => import('@/views/admin/DashboardView.vue'),
      },
      {
        path: 'categories',
        name: 'admin-categories',
        component: () => import('@/views/admin/CategoryManage.vue'),
      },
      {
        path: 'tools',
        name: 'admin-tools',
        component: () => import('@/views/admin/ToolManage.vue'),
      },
      {
        path: 'profile',
        name: 'admin-profile',
        component: () => import('@/views/admin/ProfileView.vue'),
      },
    ],
  },
  { path: '/:pathMatch(.*)*', component: () => import('@/views/Missing.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  if (to.meta.requiresAdmin && !store.state.isAdmin) {
    return store.state.name ? '/account' : '/admin/login'
  }
  if (to.name === 'admin-login' && store.state.isAdmin) return '/admin/home'
})

export default router
