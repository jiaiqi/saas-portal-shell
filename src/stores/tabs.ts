import { ref } from 'vue'
import { defineStore } from 'pinia'

import type { OpenTabPayload, ShellTab } from '@/types/shell'

const defaultTab: ShellTab = {
  key: '/home',
  title: '首页',
  route: '/home',
  closable: false,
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
  const items = ref<ShellTab[]>([defaultTab])
  const activeKey = ref<string>(defaultTab.key)

  function ensureTab(payload: OpenTabPayload) {
    const existing = items.value.find((item) => item.key === payload.key)
    if (!existing) {
      items.value.push(toTab(payload))
    }
  }

  function activateTab(key: string) {
    activeKey.value = key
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
  }

  function closeOtherTabs(key: string) {
    const keeping = items.value.find((item) => item.key === key)
    items.value = items.value.filter((item) => item.key === defaultTab.key || item.key === key)
    activeKey.value = keeping?.key ?? defaultTab.key
  }

  function closeAllTabs() {
    items.value = [defaultTab]
    activeKey.value = defaultTab.key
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
  }
})
