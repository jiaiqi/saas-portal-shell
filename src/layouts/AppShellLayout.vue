<script setup lang="ts">
import { computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'

import { useShellBridge } from '@/bridge/shellBridge'
import { useShellStore } from '@/stores/shell'
import { useTabsStore } from '@/stores/tabs'

const route = useRoute()
const router = useRouter()
const shellBridge = useShellBridge()
const shellStore = useShellStore()
const tabsStore = useTabsStore()

shellStore.bootstrapFromStorage()

const currentRouteTitle = computed(() => {
  const title = route.meta.title
  return typeof title === 'string' ? title : '未命名页面'
})

const sideMenus = computed(() => [
  {
    key: '/home',
    title: '首页',
    description: '主壳概览与当前集成状态',
  },
  {
    key: '/legacy-runtime',
    title: '旧页面运行时',
    description: '用于承接遗留页面接入',
  },
])

watch(
  () => route.fullPath,
  (fullPath) => {
    tabsStore.openTab({
      key: (route.meta.tabKey as string) || fullPath,
      title: currentRouteTitle.value,
      route: fullPath,
      closable: route.meta.closable !== false,
    })
  },
  {
    immediate: true,
  },
)

function handleMenuSelect(path: string) {
  router.push(path)
}

function handleTabClick(tabKey: string) {
  const target = tabsStore.items.find((item) => item.key === tabKey)
  if (target) {
    tabsStore.activateTab(tabKey)
    router.push(target.route)
  }
}

async function handleTabClose(tabKey: string) {
  await shellBridge.closeTab(tabKey)
}

function openLegacyRuntimeTab() {
  shellBridge
    .openTab({
      key: '/legacy-runtime',
      title: '旧页面运行时',
      route: '/legacy-runtime',
      closable: true,
    })
    .catch(() => {
      ElMessage.error('打开旧页面运行时失败')
    })
}
</script>

<template>
  <el-container class="shell-layout">
    <el-header class="shell-header">
      <div class="shell-brand">
        <span class="shell-brand__title">saas portal shell</span>
        <span class="shell-brand__subtitle">Vue 3 主壳</span>
      </div>

      <div class="shell-header__meta">
        <span class="shell-badge">
          当前应用：{{ shellStore.application ?? '未初始化' }}
        </span>
        <span class="shell-badge">
          网关：{{ shellStore.gateway || '未注入' }}
        </span>
        <el-button type="primary" plain @click="openLegacyRuntimeTab">接入旧页面运行时</el-button>
      </div>
    </el-header>

    <el-container class="shell-main">
      <el-aside class="shell-aside" width="240px">
        <div class="shell-aside__title">导航</div>
        <el-menu
          :default-active="route.path"
          class="shell-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item v-for="menu in sideMenus" :key="menu.key" :index="menu.key">
            <div class="shell-menu__item">
              <strong>{{ menu.title }}</strong>
              <span>{{ menu.description }}</span>
            </div>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-main class="shell-content">
        <div class="shell-tabs">
          <button
            v-for="tab in tabsStore.items"
            :key="tab.key"
            class="shell-tab"
            :class="{ 'shell-tab--active': tab.key === tabsStore.activeKey }"
            type="button"
            @click="handleTabClick(tab.key)"
          >
            <span>{{ tab.title }}</span>
            <span
              v-if="tab.closable"
              class="shell-tab__close"
              @click.stop="handleTabClose(tab.key)"
            >
              ×
            </span>
          </button>
        </div>

        <div class="shell-view">
          <RouterView />
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>
