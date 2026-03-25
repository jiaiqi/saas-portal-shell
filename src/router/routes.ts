import type { RouteRecordRaw } from 'vue-router'

import AppShellLayout from '@/layouts/AppShellLayout.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AppShellLayout,
    children: [
      {
        path: '',
        redirect: '/home',
      },
      {
        path: 'home',
        name: 'home',
        component: () => import('@/views/home/HomeView.vue'),
        meta: {
          title: '首页',
          tabKey: '/home',
          closable: false,
        },
      },
      {
        path: 'legacy-runtime',
        name: 'legacy-runtime',
        component: () => import('@/views/legacy/LegacyRuntimeView.vue'),
        meta: {
          title: '旧页面运行时',
          tabKey: '/legacy-runtime',
          closable: true,
        },
      },
    ],
  },
]
