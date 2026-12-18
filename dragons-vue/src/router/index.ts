import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/dragons',
      component: () => import('@/dragons/Dragons.vue'),
      children: [
        {
          path: '',
          name: 'dragons-menu',
          component: () => import('@/dragons/components/DragonsMenu.vue'),
        },
        {
          path: 'game',
          name: 'dragons-game',
          component: () => import('@/dragons/components/ActiveGame.vue'),
        },
        {
          path: 'history',
          name: 'dragons-history',
          component: () => import('@/dragons/components/GameHistory.vue'),
        },
      ],
    },
    {
      path: '/posts',
      component: () => import('@/features/posts/PostsView.vue'),
    },
    {
      path: '/work-log',
      component: () => import('@/features/work-log/WorkLog.vue'),
    },
    {
      path: '/quick-test',
      component: () => import('@/features/quick-test/QuickTest.vue'),
    },
    {
      path: '/',
      component: () => import('@/features/home/HomeView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('@/features/internal/NotFound.vue'),
    },
  ],
})

export default router
