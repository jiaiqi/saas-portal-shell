import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { OpenTabPayload, ShellTab } from '@/types/shell'

const TABS_STORAGE_KEY = 'portal_tabs_state'

const defaultTab: ShellTab = {
  key: '/home',
  title: '首页',
  route: '/home',
  closable: false,
}

interface TabsPersistedState {
  activeKey: string
  items: ShellTab[]
}

function readPersistedState(): TabsPersistedState | null {
  const raw = window.sessionStorage.getItem(TABS_STORAGE_KEY)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as TabsPersistedState
  } catch {
    return null
  }
}

function toTab(payload: OpenTabPayload): ShellTab {
  return {
    key: payload.key,
    title: payload.title,
    route: payload.route,
    app: payload.app,
    closable: payload.closable ?? true,
  }
}

export const useTabsStore = defineStore('tabs', () => {
  const persistedState = readPersistedState()
  const items = ref<ShellTab[]>(persistedState?.items?.length ? persistedState.items : [defaultTab])
  const activeKey = ref<string>(persistedState?.activeKey || defaultTab.key)

  function persistState() {
    window.sessionStorage.setItem(
      TABS_STORAGE_KEY,
      JSON.stringify({
        activeKey: activeKey.value,
        items: items.value,
      } satisfies TabsPersistedState),
    )
  }

  function ensureTab(payload: OpenTabPayload) {
    const existing = items.value.find((item) => item.key === payload.key)
    if (!existing) {
      items.value.push(toTab(payload))
      persistState()
    }
  }

  function activateTab(key: string) {
    activeKey.value = key
    persistState()
  }

  function openTab(payload: OpenTabPayload) {
    ensureTab(payload)
    activateTab(payload.key)
  }

  function closeTab(key: string) {
    const closingIndex = items.value.findIndex((item) => item.key === key)
    if (closingIndex === -1) {
      return
    }

    const closingTab = items.value[closingIndex]
    if (!closingTab) {
      return
    }

    if (!closingTab.closable) {
      activeKey.value = closingTab.key
      return
    }

    items.value.splice(closingIndex, 1)

    if (activeKey.value === key) {
      const fallback = items.value[closingIndex - 1] ?? items.value[closingIndex] ?? defaultTab
      activeKey.value = fallback.key
    }

    persistState()
  }

  function closeOtherTabs(key: string) {
    const keeping = items.value.find((item) => item.key === key)
    items.value = items.value.filter((item) => item.key === defaultTab.key || item.key === key)
    activeKey.value = keeping?.key ?? defaultTab.key
    persistState()
  }

  function closeAllTabs() {
    items.value = [defaultTab]
    activeKey.value = defaultTab.key
    persistState()
  }

  return {
    activateTab,
    activeKey,
    closeAllTabs,
    closeOtherTabs,
    closeTab,
    ensureTab,
    items,
    openTab,
    persistState,
  }
})
