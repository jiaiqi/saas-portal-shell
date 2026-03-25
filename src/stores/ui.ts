import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { NotificationItem, QuickAccessItem } from '@/types/ui'

const UI_PREFS_KEY = 'portal_ui_prefs'
const FAVORITES_KEY = 'portal_favorites'
const RECENTS_KEY = 'portal_recents'
const NOTIFICATIONS_KEY = 'portal_notifications'

interface UiPrefs {
  sidebarCollapsed: boolean
}

function parseJson<T>(key: string, fallback: T): T {
  const raw = window.localStorage.getItem(key)
  if (!raw) {
    return fallback
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function createDefaultNotifications(): NotificationItem[] {
  return [
    {
      id: 'shell-ready',
      title: '主壳骨架已就绪',
      description: '当前主壳已支持菜单、tabs、命令搜索和布局偏好。',
      level: 'success',
      read: false,
      time: '刚刚',
    },
    {
      id: 'legacy-bridge',
      title: '遗留运行时待接入',
      description: '下一阶段将把 l-pc-front 的宿主依赖改为 ShellBridge。',
      level: 'warning',
      read: false,
      time: '待处理',
    },
    {
      id: 'ops-center',
      title: '操作中心已补齐',
      description: '当前新增了最近访问、收藏快捷入口、全屏和 tab 快捷操作。',
      level: 'info',
      read: true,
      time: '今天',
    },
  ]
}

export const useUiStore = defineStore('ui', () => {
  const hydrated = ref(false)
  const sidebarCollapsed = ref(false)
  const commandVisible = ref(false)
  const notificationVisible = ref(false)
  const fullscreenActive = ref(false)
  const favorites = ref<QuickAccessItem[]>([])
  const recents = ref<QuickAccessItem[]>([])
  const notifications = ref<NotificationItem[]>(createDefaultNotifications())
  const routeRefreshVersion = ref<Record<string, number>>({})

  function hydrate() {
    if (hydrated.value) {
      return
    }

    const prefs = parseJson<UiPrefs>(UI_PREFS_KEY, { sidebarCollapsed: false })
    sidebarCollapsed.value = prefs.sidebarCollapsed
    favorites.value = parseJson<QuickAccessItem[]>(FAVORITES_KEY, [])
    recents.value = parseJson<QuickAccessItem[]>(RECENTS_KEY, [])
    notifications.value = parseJson<NotificationItem[]>(NOTIFICATIONS_KEY, createDefaultNotifications())
    hydrated.value = true
  }

  function persistPrefs() {
    const prefs: UiPrefs = {
      sidebarCollapsed: sidebarCollapsed.value,
    }
    window.localStorage.setItem(UI_PREFS_KEY, JSON.stringify(prefs))
  }

  function persistFavorites() {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites.value))
  }

  function persistRecents() {
    window.localStorage.setItem(RECENTS_KEY, JSON.stringify(recents.value))
  }

  function persistNotifications() {
    window.localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications.value))
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
    persistPrefs()
  }

  function setCommandVisible(value: boolean) {
    commandVisible.value = value
  }

  function setNotificationVisible(value: boolean) {
    notificationVisible.value = value
  }

  function setFullscreenActive(value: boolean) {
    fullscreenActive.value = value
  }

  function toggleFavorite(item: QuickAccessItem) {
    const existing = favorites.value.find((entry) => entry.key === item.key)
    if (existing) {
      favorites.value = favorites.value.filter((entry) => entry.key !== item.key)
    } else {
      favorites.value = [item, ...favorites.value].slice(0, 8)
    }
    persistFavorites()
  }

  function recordRecent(item: QuickAccessItem) {
    recents.value = [item, ...recents.value.filter((entry) => entry.key !== item.key)].slice(0, 10)
    persistRecents()
  }

  function isFavorite(key: string) {
    return favorites.value.some((item) => item.key === key)
  }

  function markNotificationRead(id: string) {
    notifications.value = notifications.value.map((item) =>
      item.id === id ? { ...item, read: true } : item,
    )
    persistNotifications()
  }

  function markAllNotificationsRead() {
    notifications.value = notifications.value.map((item) => ({ ...item, read: true }))
    persistNotifications()
  }

  function unreadCount() {
    return notifications.value.filter((item) => !item.read).length
  }

  function refreshRoute(routeKey: string) {
    routeRefreshVersion.value = {
      ...routeRefreshVersion.value,
      [routeKey]: (routeRefreshVersion.value[routeKey] ?? 0) + 1,
    }
  }

  function getRouteRefreshVersion(routeKey: string) {
    return routeRefreshVersion.value[routeKey] ?? 0
  }

  return {
    commandVisible,
    favorites,
    fullscreenActive,
    getRouteRefreshVersion,
    hydrate,
    isFavorite,
    markAllNotificationsRead,
    markNotificationRead,
    notificationVisible,
    notifications,
    recents,
    recordRecent,
    refreshRoute,
    routeRefreshVersion,
    setCommandVisible,
    setFullscreenActive,
    setNotificationVisible,
    sidebarCollapsed,
    toggleFavorite,
    toggleSidebar,
    unreadCount,
  }
})
