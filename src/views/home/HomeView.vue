<script setup lang="ts">
import { computed } from 'vue'
import { TrendCharts, Star, Clock, SetUp, Monitor } from '@element-plus/icons-vue'

import { usePortalStore } from '@/stores/portal'
import { useShellStore } from '@/stores/shell'
import { useTabsStore } from '@/stores/tabs'
import { useUiStore } from '@/stores/ui'

const portalStore = usePortalStore()
const shellStore = useShellStore()
const tabsStore = useTabsStore()
const uiStore = useUiStore()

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

const overviewCards = computed(() => [
  {
    label: '应用入口',
    value: String(portalStore.topEntries.length),
    icon: Monitor,
    tone: 'blue',
  },
  {
    label: '菜单总量',
    value: String(portalStore.sideMenus.length),
    icon: SetUp,
    tone: 'green',
  },
  {
    label: '标签页数量',
    value: String(tabsStore.items.length),
    icon: TrendCharts,
    tone: 'orange',
  },
  {
    label: '未读通知',
    value: String(uiStore.unreadCount()),
    icon: Clock,
    tone: 'slate',
  },
])

const quickSections = computed(() => [
  {
    title: '收藏快捷入口',
    icon: Star,
    items: uiStore.favorites,
    empty: '暂未收藏菜单，可在页面工具栏中收藏当前菜单。',
  },
  {
    title: '最近访问',
    icon: Clock,
    items: uiStore.recents,
    empty: '最近访问为空，点击左侧菜单后会自动记录。',
  },
])
</script>

<template>
  <section class="workbench">
    <div class="workbench-hero">
      <div>
        <p class="panel__eyebrow">Workbench</p>
        <h1 class="workbench-hero__title">后台工作台已经进入可替代旧壳的阶段</h1>
        <p class="workbench-hero__desc">
          当前主壳在不改旧 `saas` 的前提下，已经具备现代后台常见的工作台、导航、收藏、
          最近访问和消息中心交互能力。
        </p>
      </div>

      <div class="workbench-hero__user">
        <span class="workbench-hero__greet">你好，{{ shellStore.currentUser?.user_disp ?? '管理员' }}</span>
        <strong>{{ shellStore.application ?? '未初始化应用' }}</strong>
        <small>{{ shellStore.gateway || '未注入网关' }}</small>
      </div>
    </div>

    <div class="workbench-cards">
      <article
        v-for="card in overviewCards"
        :key="card.label"
        class="workbench-card"
        :class="`workbench-card--${card.tone}`"
      >
        <el-icon class="workbench-card__icon">
          <component :is="card.icon" />
        </el-icon>
        <div>
          <span>{{ card.label }}</span>
          <strong>{{ card.value }}</strong>
        </div>
      </article>
    </div>

    <div class="workbench-grid">
      <article class="card">
        <h2>当前范围</h2>
        <ul class="card__list">
          <li>主壳统一管理顶部、侧边栏、消息、搜索与 tabs</li>
          <li>旧页面通过桥接层与运行时承接页保持兼容</li>
          <li>已补齐成熟后台常见的收藏、最近访问和工作台概览</li>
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
    </div>

    <div class="workbench-grid">
      <article
        v-for="section in quickSections"
        :key="section.title"
        class="card"
      >
        <div class="workbench-section__header">
          <div class="workbench-section__title">
            <el-icon><component :is="section.icon" /></el-icon>
            <h2>{{ section.title }}</h2>
          </div>
        </div>

        <div v-if="section.items.length > 0" class="workbench-links">
          <RouterLink
            v-for="item in section.items"
            :key="item.key"
            :to="item.route"
            class="workbench-link"
          >
            <strong>{{ item.title }}</strong>
            <span>{{ item.description || item.appNo || '快捷入口' }}</span>
          </RouterLink>
        </div>

        <el-empty v-else :description="section.empty" />
      </article>
    </div>
  </section>
</template>
