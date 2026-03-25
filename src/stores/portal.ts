import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { fetchAppMenus, fetchCustomMenus, fetchTopEntries } from '@/api/portal'
import { normalizeAppMenus, normalizeCustomMenus, normalizeTopEntries } from '@/utils/portal'
import type { PortalMenuNode, PortalTopEntry } from '@/types/portal'
import { useShellStore } from '@/stores/shell'

export const usePortalStore = defineStore('portal', () => {
  const shellStore = useShellStore()

  const initialized = ref(false)
  const loading = ref(false)
  const sideLoading = ref(false)
  const errorMessage = ref('')
  const viewMode = ref('')
  const topEntries = ref<PortalTopEntry[]>([])
  const activeTopKey = ref('')
  const sideMenus = ref<PortalMenuNode[]>([])

  const activeTopEntry = computed(
    () => topEntries.value.find((item) => item.key === activeTopKey.value) ?? null,
  )
  const hasTopEntries = computed(() => topEntries.value.length > 0)

  async function bootstrap() {
    if (initialized.value || loading.value) {
      return
    }

    const pathConfig = shellStore.pathConfig
    if (!pathConfig) {
      errorMessage.value = '缺少 pathConfig，无法加载菜单'
      return
    }

    loading.value = true
    errorMessage.value = ''

    try {
      const response = await fetchTopEntries(pathConfig)
      const rows = response.data ?? []
      viewMode.value = response.view_mode || ''
      topEntries.value = normalizeTopEntries(rows, response.view_mode)
      window.sessionStorage.setItem('sys_apps', JSON.stringify(rows))
      window.sessionStorage.setItem('top_menu', rows.length > 0 ? 'yes' : '')

      if (!topEntries.value.length) {
        initialized.value = true
        sideMenus.value = []
        return
      }

      const preferredEntry =
        topEntries.value.find((entry) => entry.appNo === shellStore.currentApp) ?? topEntries.value[0]

      if (preferredEntry) {
        await selectTopEntry(preferredEntry.key)
      }

      initialized.value = true
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '加载顶部应用失败'
    } finally {
      loading.value = false
    }
  }

  async function selectTopEntry(entryKey: string) {
    const entry = topEntries.value.find((item) => item.key === entryKey)
    if (!entry) {
      return null
    }

    activeTopKey.value = entry.key
    if (entry.appNo) {
      shellStore.setCurrentApp(entry.appNo)
    }

    if (entry.mode === 'customize') {
      if (entry.isLeaf || !entry.menuNo) {
        sideMenus.value = []
        return entry
      }

      await loadCustomMenus(entry.menuNo, entry.appNo)
      return entry
    }

    if (!entry.appNo) {
      sideMenus.value = []
      return entry
    }

    await loadAppMenus(entry.appNo)
    return entry
  }

  async function loadAppMenus(appNo: string) {
    const pathConfig = shellStore.pathConfig
    if (!pathConfig) {
      return
    }

    sideLoading.value = true
    errorMessage.value = ''

    try {
      const response = await fetchAppMenus(pathConfig, appNo)
      sideMenus.value = normalizeAppMenus(response.data ?? [], appNo)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '加载应用菜单失败'
      sideMenus.value = []
    } finally {
      sideLoading.value = false
    }
  }

  async function loadCustomMenus(menuNo: string, fallbackAppNo?: string) {
    const pathConfig = shellStore.pathConfig
    if (!pathConfig) {
      return
    }

    sideLoading.value = true
    errorMessage.value = ''

    try {
      const response = await fetchCustomMenus(pathConfig, menuNo)
      sideMenus.value = normalizeCustomMenus(response.data ?? [], fallbackAppNo)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : '加载自定义菜单失败'
      sideMenus.value = []
    } finally {
      sideLoading.value = false
    }
  }

  return {
    activeTopEntry,
    activeTopKey,
    bootstrap,
    errorMessage,
    hasTopEntries,
    initialized,
    loading,
    selectTopEntry,
    sideLoading,
    sideMenus,
    topEntries,
    viewMode,
  }
})
