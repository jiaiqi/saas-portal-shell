import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { getInjectedCurrentApp, getInjectedCurrentUser, getInjectedPathConfig, getRuntimePathConfig } from '@/config/runtime'
import type { CurrentUser, PathConfig } from '@/types/shell'

const PATH_CONFIG_KEY = 'pathConfig'
const CURRENT_APP_KEY = 'current_app'
const CURRENT_USER_KEY = 'current_login_user'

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

export const useShellStore = defineStore('shell', () => {
  const pathConfig = ref<PathConfig | null>(null)
  const currentApp = ref<string | null>(null)
  const currentUser = ref<CurrentUser | null>(null)

  const gateway = computed(() => pathConfig.value?.gateway ?? '')
  const application = computed(() => currentApp.value ?? pathConfig.value?.application ?? null)

  function syncLegacyGlobals() {
    window.pathConfig = pathConfig.value ?? undefined
    window.user = currentUser.value ?? null

    try {
      if (window.top && window.top !== window) {
        window.top.pathConfig = pathConfig.value ?? undefined
        window.top.user = currentUser.value ?? null
      }
    } catch {
      // Ignore cross-origin access issues.
    }
  }

  function persistState() {
    if (pathConfig.value) {
      window.sessionStorage.setItem(PATH_CONFIG_KEY, JSON.stringify(pathConfig.value))
    } else {
      window.sessionStorage.removeItem(PATH_CONFIG_KEY)
    }

    if (currentApp.value) {
      window.sessionStorage.setItem(CURRENT_APP_KEY, currentApp.value)
    } else {
      window.sessionStorage.removeItem(CURRENT_APP_KEY)
    }

    if (currentUser.value) {
      window.sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser.value))
    } else {
      window.sessionStorage.removeItem(CURRENT_USER_KEY)
    }

    syncLegacyGlobals()
  }

  function bootstrapFromStorage() {
    pathConfig.value =
      parseStorageValue<PathConfig>(PATH_CONFIG_KEY) ?? getInjectedPathConfig() ?? getRuntimePathConfig()
    currentApp.value = window.sessionStorage.getItem(CURRENT_APP_KEY) ?? getInjectedCurrentApp()
    currentUser.value = parseStorageValue<CurrentUser>(CURRENT_USER_KEY) ?? getInjectedCurrentUser()

    if (!currentApp.value && pathConfig.value?.application) {
      currentApp.value = pathConfig.value.application
    }

    persistState()
  }

  function setPathConfig(value: PathConfig | null) {
    pathConfig.value = value

    if (value && !currentApp.value) {
      currentApp.value = value.application
    }

    persistState()
  }

  function setCurrentApp(value: string | null) {
    currentApp.value = value

    persistState()
  }

  function setCurrentUser(value: CurrentUser | null) {
    currentUser.value = value

    persistState()
  }

  return {
    application,
    bootstrapFromStorage,
    currentApp,
    currentUser,
    gateway,
    pathConfig,
    setCurrentApp,
    setCurrentUser,
    setPathConfig,
  }
})
