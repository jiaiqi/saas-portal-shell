import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { getRuntimePathConfig } from '@/config/runtime'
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

  function bootstrapFromStorage() {
    pathConfig.value = parseStorageValue<PathConfig>(PATH_CONFIG_KEY)
    currentApp.value = window.sessionStorage.getItem(CURRENT_APP_KEY)
    currentUser.value = parseStorageValue<CurrentUser>(CURRENT_USER_KEY)

    if (!pathConfig.value) {
      pathConfig.value = getRuntimePathConfig()
    }

    if (!currentApp.value && pathConfig.value?.application) {
      currentApp.value = pathConfig.value.application
    }
  }

  function setPathConfig(value: PathConfig | null) {
    pathConfig.value = value

    if (value) {
      window.sessionStorage.setItem(PATH_CONFIG_KEY, JSON.stringify(value))
      if (!currentApp.value) {
        currentApp.value = value.application
      }
      return
    }

    window.sessionStorage.removeItem(PATH_CONFIG_KEY)
  }

  function setCurrentApp(value: string | null) {
    currentApp.value = value

    if (value) {
      window.sessionStorage.setItem(CURRENT_APP_KEY, value)
      return
    }

    window.sessionStorage.removeItem(CURRENT_APP_KEY)
  }

  function setCurrentUser(value: CurrentUser | null) {
    currentUser.value = value

    if (value) {
      window.sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(value))
      return
    }

    window.sessionStorage.removeItem(CURRENT_USER_KEY)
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
