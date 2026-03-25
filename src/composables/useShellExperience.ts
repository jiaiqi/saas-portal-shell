import { onMounted, onUnmounted } from 'vue'

import { useUiStore } from '@/stores/ui'

export function useShellExperience() {
  const uiStore = useUiStore()

  function handleKeydown(event: KeyboardEvent) {
    const usingCommand = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'
    if (usingCommand) {
      event.preventDefault()
      uiStore.setCommandVisible(true)
      return
    }

    if (event.key === 'Escape') {
      uiStore.setCommandVisible(false)
    }
  }

  function handleFullscreenChange() {
    uiStore.setFullscreenActive(Boolean(document.fullscreenElement))
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }

    await document.documentElement.requestFullscreen()
  }

  onMounted(() => {
    uiStore.hydrate()
    window.addEventListener('keydown', handleKeydown)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown)
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
  })

  return {
    toggleFullscreen,
    uiStore,
  }
}
