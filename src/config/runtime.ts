import type { PathConfig } from '@/types/shell'

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

export function getRuntimePathConfig(): PathConfig | null {
  const gateway = import.meta.env.VITE_GATEWAY?.trim()
  const application = import.meta.env.VITE_DEFAULT_APPLICATION?.trim()

  if (!gateway || !application) {
    return null
  }

  return {
    application,
    gateway: trimTrailingSlash(gateway),
    homePageNo: import.meta.env.VITE_HOME_PAGE_NO?.trim() || undefined,
  }
}

export function getMenuViewModel(): string {
  return window.sessionStorage.getItem('menu_view_model') || import.meta.env.VITE_MENU_VIEW_MODEL || 'PC'
}

export function getClientType(): string {
  return import.meta.env.VITE_CLIENT_TYPE || 'PC'
}

export function getQueryParam(name: string): string | null {
  const url = new URL(window.location.href)
  return url.searchParams.get(name)
}
