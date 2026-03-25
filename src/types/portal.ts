export interface BxCondition {
  colName: string
  ruleType: string
  value: string
}

export interface BxOrder {
  colName: string
  orderType: 'asc' | 'desc'
}

export interface BxResponse<T> {
  data?: T
  state?: string
  resultCode?: string
  resultMessage?: string
  view_mode?: string
}

export interface LegacyTopEntry {
  app?: string
  app_icon?: string
  app_name?: string
  app_no?: string
  fk_menu_name?: string
  is_leaf?: string
  menu_icon?: string
  menu_url?: string
  no?: string
}

export interface LegacyMenuEntry {
  app?: string
  app_no?: string
  fk_menu_name?: string
  href?: string
  icon?: string
  init_params?: string
  menu_name?: string
  menu_no?: string
  menu_url?: string
  no?: string
  page_type?: string
  parent_no?: string
  seq?: number
  title?: string
  wait_tip_service?: string | number | null
}

export interface PortalTopEntry {
  key: string
  title: string
  subtitle?: string
  appNo?: string
  icon?: string
  isLeaf: boolean
  menuNo?: string
  mode: 'app' | 'customize'
  targetUrl?: string
}

export interface PortalMenuNode {
  key: string
  title: string
  appNo?: string
  icon?: string
  menuNo?: string
  pageType?: string
  targetUrl?: string
  waitNum?: string | number | null
  children: PortalMenuNode[]
}
