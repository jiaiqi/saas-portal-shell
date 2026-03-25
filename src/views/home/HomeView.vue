<script setup lang="ts">
import { computed } from 'vue'

import { usePortalStore } from '@/stores/portal'
import { useShellStore } from '@/stores/shell'

const portalStore = usePortalStore()
const shellStore = useShellStore()

const summaryRows = computed(() => [
  {
    label: '当前应用',
    value: shellStore.application ?? '未初始化',
  },
  {
    label: '网关地址',
    value: shellStore.gateway || '未注入',
  },
  {
    label: '当前用户',
    value: shellStore.currentUser?.user_disp ?? '未注入',
  },
])

const portalRows = computed(() => [
  {
    label: '顶部入口数量',
    value: String(portalStore.topEntries.length),
  },
  {
    label: '当前视图模式',
    value: portalStore.viewMode || 'default',
  },
  {
    label: '侧边菜单数量',
    value: String(portalStore.sideMenus.length),
  },
])
</script>

<template>
  <section class="panel">
    <div class="panel__header">
      <div>
        <p class="panel__eyebrow">方案 B</p>
        <h1 class="panel__title">统一 Vue 3 主壳</h1>
      </div>
      <p class="panel__desc">
        当前主壳已具备布局、路由、tabs 和宿主桥接的最小骨架，后续将在此基础上承接菜单、
        权限和旧页面运行时。
      </p>
    </div>

    <div class="grid">
      <article class="card">
        <h2>当前范围</h2>
        <ul class="card__list">
          <li>主壳统一管理顶部、侧边栏和 tabs</li>
          <li>旧页面通过桥接层接入，不再直接访问 top 对象</li>
          <li>通用 CRUD 页面后续收敛到共享 page-engine</li>
        </ul>
      </article>

      <article class="card">
        <h2>状态快照</h2>
        <dl class="meta-list">
          <template v-for="row in summaryRows" :key="row.label">
            <dt>{{ row.label }}</dt>
            <dd>{{ row.value }}</dd>
          </template>
        </dl>
      </article>

      <article class="card">
        <h2>导航接入状态</h2>
        <dl class="meta-list">
          <template v-for="row in portalRows" :key="row.label">
            <dt>{{ row.label }}</dt>
            <dd>{{ row.value }}</dd>
          </template>
        </dl>
      </article>
    </div>
  </section>
</template>
