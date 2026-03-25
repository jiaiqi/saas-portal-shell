import { onMounted } from 'vue'

import { getRuntimePathConfig } from '@/config/runtime'
import { usePortalStore } from '@/stores/portal'
import { useShellStore } from '@/stores/shell'

export function usePortalBootstrap() {
  const shellStore = useShellStore()
  const portalStore = usePortalStore()

  onMounted(async () => {
    shellStore.bootstrapFromStorage()

    if (!shellStore.pathConfig) {
      shellStore.setPathConfig(getRuntimePathConfig())
    }

    await portalStore.bootstrap()
  })

  return {
    portalStore,
    shellStore,
  }
}
