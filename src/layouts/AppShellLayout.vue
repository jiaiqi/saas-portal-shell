<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useShellBridge } from '@/bridge/shellBridge'
import ShellBreadcrumbs from '@/components/shell/ShellBreadcrumbs.vue'
import ShellCommandPalette from '@/components/shell/ShellCommandPalette.vue'
import ShellHeaderBar from '@/components/shell/ShellHeaderBar.vue'
import ShellNotificationDrawer from '@/components/shell/ShellNotificationDrawer.vue'
import ShellSidebarPanel from '@/components/shell/ShellSidebarPanel.vue'
import ShellTabsBar from '@/components/shell/ShellTabsBar.vue'
import { useLegacyHostBridge } from '@/composables/useLegacyHostBridge'
import { usePortalBootstrap } from '@/composables/usePortalBootstrap'
import { useShellExperience } from '@/composables/useShellExperience'
import { useTabsStore } from '@/stores/tabs'
import { useUiStore } from '@/stores/ui'
import { buildLegacyRuntimeRoute, findMenuTrail, flattenPortalMenus, toQuickAccessItem } from '@/utils/portal'
import type { PortalMenuNode } from '@/types/portal'
import type { BreadcrumbItem, CommandItem, QuickAccessItem } from '@/types/ui'

const route = useRoute()
const router = useRouter()
const shellBridge = useShellBridge()
const tabsStore = useTabsStore()
const { portalStore, shellStore } = usePortalBootstrap()
const { toggleFullscreen } = useShellExperience()
const uiStore = useUiStore()

useLegacyHostBridge()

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

const resolvedTabKey = computed(() => {
  if (route.path === '/legacy-runtime') {
    const queryMenuKey = route.query.menuKey
    return typeof queryMenuKey === 'string' && queryMenuKey ? queryMenuKey : route.fullPath
  }

  return (route.meta.tabKey as string) || route.fullPath
})

const flattenedMenus = computed(() => flattenPortalMenus(portalStore.sideMenus))

const currentQuickAccess = computed<QuickAccessItem | null>(() => {
  const activeMenu = flattenedMenus.value.find((item) => item.key === activeMenuKey.value)
  return activeMenu ? toQuickAccessItem(activeMenu) : null
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  if (activeMenuKey.value.startsWith('/')) {
    const systemMenu = systemMenus.value.find((item) => item.key === activeMenuKey.value)
    return [
      {
        key: 'workspace',
        label: '工作台',
        path: '/home',
      },
      ...(systemMenu
        ? [
            {
              key: systemMenu.key,
              label: systemMenu.title,
            },
          ]
        : []),
    ]
  }

  const trail = findMenuTrail(portalStore.sideMenus, activeMenuKey.value)
  return [
    {
      key: 'workspace',
      label: '工作台',
      path: '/home',
    },
    ...trail.map((item, index) => ({
      key: `${item.key}-${index}`,
      label: item.title,
      path: index === trail.length - 1 ? undefined : buildLegacyRuntimeRoute(item),
    })),
  ]
})

const commands = computed<CommandItem[]>(() => {
  const menuCommands = flattenedMenus.value
    .filter((item) => item.targetUrl)
    .map((item) => ({
      key: `menu:${item.key}`,
      title: item.title,
      description: item.appNo || '业务菜单',
      section: '菜单',
      action: () => handlePortalMenuSelect(item),
    }))

  const actionCommands: CommandItem[] = [
    {
      key: 'action:home',
      title: '进入工作台',
      description: '打开主壳首页工作台',
      section: '操作',
      action: () => handleMenuSelect('/home'),
    },
    {
      key: 'action:legacy',
      title: '打开旧页面运行时',
      description: '快速进入遗留运行时容器',
      section: '操作',
      action: () => openLegacyRuntimeTab(),
    },
    {
      key: 'action:toggle-sidebar',
      title: uiStore.sidebarCollapsed ? '展开侧栏' : '折叠侧栏',
      description: '切换主壳左侧导航宽度',
      section: '操作',
      action: () => uiStore.toggleSidebar(),
    },
    {
      key: 'action:notification',
      title: '打开通知中心',
      description: '查看消息与待办提醒',
      section: '操作',
      action: () => uiStore.setNotificationVisible(true),
    },
    {
      key: 'action:fullscreen',
      title: uiStore.fullscreenActive ? '退出全屏' : '进入全屏',
      description: '切换后台全屏浏览模式',
      section: '操作',
      action: () => toggleFullscreen(),
    },
  ]

  const recentCommands = uiStore.recents.map((item) => ({
    key: `recent:${item.key}`,
    title: item.title,
    description: item.description || '最近访问',
    section: '最近访问',
    action: () =>
      shellBridge.openTab({
        key: item.key,
        title: item.title,
        route: item.route,
        app: item.appNo,
        closable: true,
      }),
  }))

  return [...actionCommands, ...recentCommands, ...menuCommands]
})

const currentViewKey = computed(() => {
  const tabKey = resolvedTabKey.value
  return `${tabKey}:${uiStore.getRouteRefreshVersion(tabKey)}`
})

watch(
  () => route.fullPath,
  (fullPath) => {
    tabsStore.openTab({
      key: resolvedTabKey.value,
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

  uiStore.recordRecent(toQuickAccessItem(menu))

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

function handleCloseOthers(tabKey: string) {
  tabsStore.closeOtherTabs(tabKey)
  const target = tabsStore.items.find((item) => item.key === tabsStore.activeKey)
  if (target) {
    router.push(target.route)
  }
}

function handleCloseAll() {
  tabsStore.closeAllTabs()
  router.push('/home')
}

function handleRefreshCurrent(tabKey: string) {
  uiStore.refreshRoute(tabKey)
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

function handleToggleFavorite() {
  const current = currentQuickAccess.value
  if (!current) {
    ElMessage.info('当前页面没有可收藏的菜单入口')
    return
  }

  uiStore.toggleFavorite(current)
}

async function handleCommandRun(command: CommandItem) {
  await command.action()
}

function handleBreadcrumbNavigate(path: string) {
  router.push(path)
}
</script>

<template>
  <el-container direction="vertical" class="shell-layout shell-layout--admin">
    <ShellHeaderBar
      :top-entries="portalStore.topEntries"
      :active-top-key="portalStore.activeTopKey"
      :current-app="shellStore.application ?? '未初始化'"
      :gateway="shellStore.gateway || '未注入'"
      :current-user-name="shellStore.currentUser?.user_disp ?? '管理员'"
      :notification-count="uiStore.unreadCount()"
      :sidebar-collapsed="uiStore.sidebarCollapsed"
      :fullscreen-active="uiStore.fullscreenActive"
      @change-top-entry="handleTopEntryChange"
      @toggle-command="uiStore.setCommandVisible(true)"
      @toggle-notification="uiStore.setNotificationVisible(true)"
      @toggle-sidebar="uiStore.toggleSidebar()"
      @toggle-fullscreen="toggleFullscreen"
      @open-legacy-runtime="openLegacyRuntimeTab"
    />

    <el-container class="shell-main">
      <ShellSidebarPanel
        :active-menu-key="activeMenuKey"
        :collapsed="uiStore.sidebarCollapsed"
        :error-message="portalStore.errorMessage"
        :side-menus="portalStore.sideMenus"
        :system-menus="systemMenus"
        @select-menu="handlePortalMenuSelect"
        @select-system="handleMenuSelect"
      />

      <el-main class="shell-content">
        <ShellBreadcrumbs :items="breadcrumbs" @navigate="handleBreadcrumbNavigate" />

        <div class="shell-context-bar">
          <div class="shell-context-bar__meta">
            <span class="shell-context-pill">当前页面：{{ currentRouteTitle }}</span>
            <span class="shell-context-pill" v-if="currentQuickAccess?.appNo">
              应用：{{ currentQuickAccess.appNo }}
            </span>
          </div>

          <div class="shell-context-bar__actions">
            <el-button plain @click="handleToggleFavorite">
              {{ currentQuickAccess && uiStore.isFavorite(currentQuickAccess.key) ? '取消收藏' : '收藏当前' }}
            </el-button>
          </div>
        </div>

        <ShellTabsBar
          :items="tabsStore.items"
          :active-key="tabsStore.activeKey"
          @select="handleTabClick"
          @close="handleTabClose"
          @close-others="handleCloseOthers"
          @close-all="handleCloseAll"
          @refresh-current="handleRefreshCurrent"
        />

        <div class="shell-view">
          <RouterView v-slot="{ Component }">
            <component :is="Component" :key="currentViewKey" />
          </RouterView>
        </div>
      </el-main>
    </el-container>
  </el-container>

  <ShellNotificationDrawer
    v-model:visible="uiStore.notificationVisible"
    :items="uiStore.notifications"
    @mark-all="uiStore.markAllNotificationsRead()"
    @mark-read="uiStore.markNotificationRead"
  />

  <ShellCommandPalette
    v-model:visible="uiStore.commandVisible"
    :commands="commands"
    @run="handleCommandRun"
  />
</template>
