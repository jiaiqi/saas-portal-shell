import type { LegacyMenuEntry, LegacyTopEntry, PortalMenuNode, PortalTopEntry } from '@/types/portal'
import type { QuickAccessItem } from '@/types/ui'

function resolveLegacyTargetUrl(entry: Pick<LegacyMenuEntry, 'href' | 'init_params' | 'menu_url'>): string {
  const rawUrl = entry.href || entry.menu_url || ''
  if (!rawUrl) {
    return ''
  }

  if (!entry.init_params) {
    return rawUrl
  }

  const separator = rawUrl.includes('?') ? '&' : '?'
  return `${rawUrl}${separator}init_params=${encodeURIComponent(entry.init_params.replace(/\s+/g, ''))}`
}

function toTree<T extends object>(
  rows: T[],
  idKey: keyof T,
  parentKey: keyof T,
  makeNode: (row: T) => PortalMenuNode,
): PortalMenuNode[] {
  const nodeMap = new Map<string, PortalMenuNode>()
  const parentMap = new Map<string, string>()

  for (const row of rows) {
    const idValue = String(row[idKey] ?? '')
    if (!idValue) {
      continue
    }

    nodeMap.set(idValue, makeNode(row))
    parentMap.set(idValue, String(row[parentKey] ?? ''))
  }

  const roots: PortalMenuNode[] = []

  for (const [id, node] of nodeMap.entries()) {
    const parentId = parentMap.get(id)
    if (parentId && nodeMap.has(parentId)) {
      nodeMap.get(parentId)?.children.push(node)
      continue
    }

    roots.push(node)
  }

  return roots
}

export function normalizeTopEntries(raw: LegacyTopEntry[], viewMode?: string): PortalTopEntry[] {
  const customizeMode = viewMode === 'customize'

  return raw.map((entry) => {
    if (customizeMode) {
      return {
        key: `menu:${entry.no ?? entry.app ?? entry.fk_menu_name ?? 'unknown'}`,
        title: entry.fk_menu_name || entry.app_name || '未命名入口',
        subtitle: entry.app || entry.app_no,
        appNo: entry.app || entry.app_no,
        icon: entry.menu_icon || entry.app_icon,
        isLeaf: entry.is_leaf === '是',
        menuNo: entry.no,
        mode: 'customize',
        targetUrl: entry.menu_url || '',
      }
    }

    return {
      key: `app:${entry.app_no ?? entry.app_name ?? 'unknown'}`,
      title: entry.app_name || entry.fk_menu_name || entry.app_no || '未命名应用',
      subtitle: entry.app_no,
      appNo: entry.app_no,
      icon: entry.app_icon || entry.menu_icon,
      isLeaf: false,
      menuNo: entry.no,
      mode: 'app',
      targetUrl: entry.menu_url || '',
    }
  })
}

export function normalizeAppMenus(raw: LegacyMenuEntry[], appNo: string): PortalMenuNode[] {
  return toTree(raw, 'menu_no', 'parent_no', (row) => ({
    key: row.menu_no || row.no || row.menu_name || row.fk_menu_name || crypto.randomUUID(),
    title: row.menu_name || row.title || row.fk_menu_name || '未命名菜单',
    appNo,
    icon: row.icon,
    menuNo: row.menu_no,
    pageType: row.page_type,
    targetUrl: resolveLegacyTargetUrl(row),
    waitNum: row.wait_tip_service,
    children: [],
  }))
}

export function normalizeCustomMenus(raw: LegacyMenuEntry[], fallbackAppNo?: string): PortalMenuNode[] {
  return toTree(raw, 'no', 'parent_no', (row) => ({
    key: row.no || row.menu_no || row.fk_menu_name || crypto.randomUUID(),
    title: row.fk_menu_name || row.menu_name || row.title || '未命名菜单',
    appNo: row.app || fallbackAppNo,
    icon: row.icon,
    menuNo: row.no,
    pageType: row.page_type,
    targetUrl: resolveLegacyTargetUrl(row),
    waitNum: row.wait_tip_service,
    children: [],
  }))
}

export function buildLegacyRuntimeRoute(menu: PortalMenuNode): string {
  const query = new URLSearchParams()
  query.set('title', menu.title)
  query.set('menuKey', menu.key)

  if (menu.appNo) {
    query.set('app', menu.appNo)
  }
  if (menu.menuNo) {
    query.set('menuNo', menu.menuNo)
  }
  if (menu.targetUrl) {
    query.set('target', menu.targetUrl)
  }

  return `/legacy-runtime?${query.toString()}`
}

export function flattenPortalMenus(nodes: PortalMenuNode[]): PortalMenuNode[] {
  const result: PortalMenuNode[] = []

  function walk(items: PortalMenuNode[]) {
    for (const item of items) {
      result.push(item)
      if (item.children.length > 0) {
        walk(item.children)
      }
    }
  }

  walk(nodes)
  return result
}

export function findMenuTrail(nodes: PortalMenuNode[], key: string): PortalMenuNode[] {
  for (const node of nodes) {
    if (node.key === key) {
      return [node]
    }

    if (node.children.length > 0) {
      const childTrail = findMenuTrail(node.children, key)
      if (childTrail.length > 0) {
        return [node, ...childTrail]
      }
    }
  }

  return []
}

export function toQuickAccessItem(menu: PortalMenuNode): QuickAccessItem {
  return {
    key: menu.key,
    title: menu.title,
    route: buildLegacyRuntimeRoute(menu),
    appNo: menu.appNo,
    menuNo: menu.menuNo,
    targetUrl: menu.targetUrl,
    description: menu.appNo || menu.pageType || '菜单入口',
  }
}
