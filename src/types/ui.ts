export interface QuickAccessItem {
  key: string
  title: string
  route: string
  appNo?: string
  menuNo?: string
  targetUrl?: string
  description?: string
}

export interface NotificationItem {
  id: string
  title: string
  description: string
  level: 'info' | 'warning' | 'success'
  read: boolean
  time: string
}

export interface CommandItem {
  key: string
  title: string
  description: string
  section: string
  action: () => void | Promise<void>
}

export interface BreadcrumbItem {
  key: string
  label: string
  path?: string
}
