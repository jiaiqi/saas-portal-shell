import type { RouteRecordRaw } from 'vue-router'

import AppShellLayout from '@/layouts/AppShellLayout.vue'
import HomeView from '@/views/home/HomeView.vue'
import LegacyRuntimeView from '@/views/legacy/LegacyRuntimeView.vue'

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
        component: HomeView,
        meta: {
          title: '首页',
          tabKey: '/home',
          closable: false,
        },
      },
      {
        path: 'legacy-runtime',
        name: 'legacy-runtime',
        component: LegacyRuntimeView,
        meta: {
          title: '旧页面运行时',
          tabKey: '/legacy-runtime',
          closable: true,
        },
      },
    ],
  },
]
