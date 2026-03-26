import type { CurrentUser, PathConfig } from '@/types/shell'

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, '')
}

function normalizePathConfig(value: unknown): PathConfig | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const candidate = value as Partial<PathConfig>
  const gateway = typeof candidate.gateway === 'string' ? trimTrailingSlash(candidate.gateway.trim()) : ''
  const application = typeof candidate.application === 'string' ? candidate.application.trim() : ''

  if (!gateway || !application) {
    return null
  }

  return {
    application,
    gateway,
    homePageNo: typeof candidate.homePageNo === 'string' ? candidate.homePageNo.trim() || undefined : undefined,
  }
}

function getWindowCandidates(): Window[] {
  const candidates: Window[] = [window]

  try {
    if (window.parent && window.parent !== window) {
      candidates.push(window.parent)
    }
  } catch {
    // Ignore cross-origin access issues.
  }

  try {
    if (window.top && !candidates.includes(window.top)) {
      candidates.push(window.top)
    }
  } catch {
    // Ignore cross-origin access issues.
  }

  return candidates
}

export function getInjectedPathConfig(): PathConfig | null {
  for (const candidateWindow of getWindowCandidates()) {
    const pathConfig = normalizePathConfig(candidateWindow.pathConfig)
    if (pathConfig) {
      return pathConfig
    }
  }

  return null
}

export function getInjectedCurrentUser(): CurrentUser | null {
  for (const candidateWindow of getWindowCandidates()) {
    const user = candidateWindow.user
    if (user && typeof user === 'object') {
      return user as CurrentUser
    }
  }

  return null
}

export function getInjectedCurrentApp(): string | null {
  const queryApp = getQueryParam('app') || getQueryParam('menuapp')
  if (queryApp) {
    return queryApp
  }

  for (const candidateWindow of getWindowCandidates()) {
    const pathConfig = normalizePathConfig(candidateWindow.pathConfig)
    if (pathConfig?.application) {
      return pathConfig.application
    }
  }

  return null
}

export function getRuntimePathConfig(): PathConfig | null {
  return normalizePathConfig({
    application: import.meta.env.VITE_DEFAULT_APPLICATION?.trim(),
    gateway: import.meta.env.VITE_GATEWAY?.trim(),
    homePageNo: import.meta.env.VITE_HOME_PAGE_NO?.trim(),
  })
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
