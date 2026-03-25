<script setup lang="ts">
import { computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute, useRouter } from 'vue-router'

import { useShellBridge } from '@/bridge/shellBridge'
import PortalMenuTree from '@/components/navigation/PortalMenuTree.vue'
import { usePortalBootstrap } from '@/composables/usePortalBootstrap'
import { useTabsStore } from '@/stores/tabs'
import { buildLegacyRuntimeRoute } from '@/utils/portal'
import type { PortalMenuNode } from '@/types/portal'

const route = useRoute()
const router = useRouter()
const shellBridge = useShellBridge()
const tabsStore = useTabsStore()
const { portalStore, shellStore } = usePortalBootstrap()

const currentRouteTitle = computed(() => {
  const title = route.meta.title
  return typeof title === 'string' ? title : '未命名页面'
})

const systemMenus = computed(() => [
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

const activeMenuKey = computed(() => {
  const queryMenuKey = route.query.menuKey
  return typeof queryMenuKey === 'string' && queryMenuKey ? queryMenuKey : route.path
})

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

async function handleTopEntryChange(entryKey: string) {
  const entry = await portalStore.selectTopEntry(entryKey)
  if (!entry) {
    return
  }

  if (entry.mode === 'customize' && entry.isLeaf && entry.targetUrl) {
    await shellBridge.openTab({
      key: entry.key,
      title: entry.title,
      route: `/legacy-runtime?title=${encodeURIComponent(entry.title)}&target=${encodeURIComponent(entry.targetUrl)}&menuKey=${encodeURIComponent(entry.key)}&app=${encodeURIComponent(entry.appNo ?? '')}`,
      app: entry.appNo,
      closable: true,
    })
  }
}

async function handlePortalMenuSelect(menu: PortalMenuNode) {
  if (!menu.targetUrl) {
    ElMessage.warning(`菜单 ${menu.title} 暂无可用地址`)
    return
  }

  const routePath = buildLegacyRuntimeRoute(menu)
  await shellBridge.openTab({
    key: menu.key,
    title: menu.title,
    route: routePath,
    app: menu.appNo,
    closable: true,
  })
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
        <el-select
          v-if="portalStore.hasTopEntries"
          :model-value="portalStore.activeTopKey"
          class="shell-app-switcher"
          placeholder="选择应用"
          @change="handleTopEntryChange"
        >
          <el-option
            v-for="entry in portalStore.topEntries"
            :key="entry.key"
            :label="entry.title"
            :value="entry.key"
          >
            <div class="shell-option">
              <strong>{{ entry.title }}</strong>
              <span>{{ entry.subtitle || entry.appNo || entry.mode }}</span>
            </div>
          </el-option>
        </el-select>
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
          :default-active="activeMenuKey"
          class="shell-menu"
          unique-opened
        >
          <PortalMenuTree :items="portalStore.sideMenus" @select="handlePortalMenuSelect" />

          <el-menu-item-group title="系统入口">
            <el-menu-item
              v-for="menu in systemMenus"
              :key="menu.key"
              :index="menu.key"
              @click="handleMenuSelect(menu.key)"
            >
              <div class="shell-menu__item">
                <strong>{{ menu.title }}</strong>
                <span>{{ menu.description }}</span>
              </div>
            </el-menu-item>
          </el-menu-item-group>
        </el-menu>

        <p v-if="portalStore.errorMessage" class="shell-error">
          {{ portalStore.errorMessage }}
        </p>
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
