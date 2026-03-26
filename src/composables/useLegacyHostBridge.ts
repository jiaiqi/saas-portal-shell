import { watch } from 'vue'

import { useShellBridge } from '@/bridge/shellBridge'
import { useShellStore } from '@/stores/shell'

function assignLegacyGlobals(target: Window | null | undefined) {
  if (!target) {
    return
  }

  const shellStore = useShellStore()
  const shellBridge = useShellBridge()

  target.__SAAS_SHELL_BRIDGE__ = shellBridge
  target.pathConfig = shellStore.pathConfig ?? undefined
  target.user = shellStore.currentUser ?? null
  target.tab = {
    addTab: shellBridge.openTab,
    replaceTab: shellBridge.replaceTab,
    closeTab: shellBridge.closeTab,
  }
}

export function useLegacyHostBridge() {
  const shellStore = useShellStore()

  watch(
    () => [shellStore.pathConfig, shellStore.currentUser] as const,
    () => {
      assignLegacyGlobals(window)

      try {
        if (window.parent && window.parent !== window) {
          assignLegacyGlobals(window.parent)
        }
      } catch {
        // Ignore cross-origin access issues.
      }

      try {
        if (window.top) {
          assignLegacyGlobals(window.top)
        }
      } catch {
        // Ignore cross-origin access issues.
      }
    },
    {
      immediate: true,
      deep: true,
    },
  )
}
