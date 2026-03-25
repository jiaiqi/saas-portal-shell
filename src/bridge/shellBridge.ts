import router from '@/router'
import { useShellStore } from '@/stores/shell'
import { useTabsStore } from '@/stores/tabs'
import type { CurrentUser, OpenTabPayload, PathConfig, ShellBridge } from '@/types/shell'

function parseStorageValue<T>(key: string): T | null {
  const value = window.sessionStorage.getItem(key)
  if (!value) {
    return null
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

const browserShellBridge: ShellBridge = {
  getPathConfig(): PathConfig | null {
    const shellStore = useShellStore()
    return shellStore.pathConfig ?? parseStorageValue<PathConfig>('pathConfig')
  },

  getCurrentApp(): string | null {
    const shellStore = useShellStore()
    return shellStore.currentApp ?? window.sessionStorage.getItem('current_app')
  },

  getCurrentUser(): CurrentUser | null {
    const shellStore = useShellStore()
    return shellStore.currentUser ?? parseStorageValue<CurrentUser>('current_login_user')
  },

  async openTab(tab: OpenTabPayload) {
    const tabsStore = useTabsStore()
    tabsStore.openTab(tab)
    await router.push(tab.route)
  },

  async replaceTab(tab: OpenTabPayload) {
    const tabsStore = useTabsStore()
    tabsStore.closeTab(tab.key)
    tabsStore.openTab(tab)
    await router.replace(tab.route)
  },

  async closeTab(key: string) {
    const tabsStore = useTabsStore()
    tabsStore.closeTab(key)

    const activeTab = tabsStore.items.find((item) => item.key === tabsStore.activeKey)
    if (activeTab && router.currentRoute.value.fullPath !== activeTab.route) {
      await router.push(activeTab.route)
    }
  },

  redirectToLogin(reason?: string) {
    const query = reason ? `?reason=${encodeURIComponent(reason)}` : ''
    window.location.href = `/login${query}`
  },

  getSessionState<T>(key: string): T | null {
    return parseStorageValue<T>(key)
  },

  setSessionState<T>(key: string, value: T | null) {
    if (value === null) {
      window.sessionStorage.removeItem(key)
      return
    }

    window.sessionStorage.setItem(key, JSON.stringify(value))
  },
}

export function useShellBridge(): ShellBridge {
  return browserShellBridge
}
