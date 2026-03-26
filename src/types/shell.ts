export interface PathConfig {
  application: string
  gateway: string
  homePageNo?: string
}

export interface CurrentUser {
  user_no?: string
  user_disp?: string
  dept_no?: string
  dept_name?: string
}

export interface ShellTab {
  key: string
  title: string
  route: string
  app?: string
  closable: boolean
}

export interface OpenTabPayload {
  key: string
  title: string
  route: string
  app?: string
  closable?: boolean
}

export interface ShellBridge {
  getPathConfig(): PathConfig | null
  getCurrentApp(): string | null
  getCurrentUser(): CurrentUser | null
  openTab(tab: OpenTabPayload): Promise<void>
  replaceTab(tab: OpenTabPayload): Promise<void>
  closeTab(key: string): Promise<void>
  redirectToLogin(reason?: string): void
  getSessionState<T>(key: string): T | null
  setSessionState<T>(key: string, value: T | null): void
}

export interface LegacyTabApi {
  addTab(tab: OpenTabPayload): Promise<void>
  replaceTab(tab: OpenTabPayload): Promise<void>
  closeTab(key: string): Promise<void>
}

export interface LegacyShellGlobals {
  pathConfig?: PathConfig
  user?: CurrentUser | null
  tab?: LegacyTabApi
  __SAAS_SHELL_BRIDGE__?: ShellBridge
}

declare global {
  interface Window {
    pathConfig?: PathConfig
    user?: CurrentUser | null
    tab?: LegacyTabApi
    __SAAS_SHELL_BRIDGE__?: ShellBridge
  }
}
