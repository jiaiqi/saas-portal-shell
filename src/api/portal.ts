import { getClientType, getMenuViewModel, getQueryParam } from '@/config/runtime'
import type { LegacyMenuEntry, LegacyTopEntry } from '@/types/portal'
import type { PathConfig } from '@/types/shell'

import { postJson } from './http'

export async function fetchTopEntries(pathConfig: PathConfig) {
  const url = `${pathConfig.gateway}/auth/select/srvauth_user_app_menu_select`
  const appClass = getQueryParam('app_class')
  const request = {
    serviceName: 'srvauth_user_app_menu_select',
    colNames: ['*'],
    condition: [
      {
        colName: 'menu_view_model',
        ruleType: 'eq',
        value: getMenuViewModel(),
      },
      ...(appClass
        ? [
            {
              colName: 'app_class',
              ruleType: 'eq',
              value: appClass,
            },
          ]
        : []),
    ],
  }

  return postJson<LegacyTopEntry[], typeof request>(url, request)
}

export async function fetchAppMenus(pathConfig: PathConfig, appNo: string) {
  const url = `${pathConfig.gateway}/${appNo}/select/srvsys_user_menu_select`
  const request = {
    serviceName: 'srvsys_user_menu_select',
    colNames: ['*'],
    condition: [
      {
        colName: 'client_type',
        ruleType: 'like',
        value: getClientType(),
      },
    ],
    order: [
      {
        colName: 'seq',
        orderType: 'asc' as const,
      },
    ],
  }

  return postJson<LegacyMenuEntry[], typeof request>(url, request)
}

export async function fetchCustomMenus(pathConfig: PathConfig, menuNo: string) {
  const url = `${pathConfig.gateway}/config/select/srvconfig_user_menu_select`
  const request = {
    serviceName: 'srvconfig_user_menu_select',
    colNames: ['*'],
    condition: [
      {
        colName: 'path',
        ruleType: 'like',
        value: `/${menuNo}/`,
      },
      {
        colName: 'no',
        ruleType: 'ne',
        value: menuNo,
      },
    ],
    order: [
      {
        colName: 'seq',
        orderType: 'asc' as const,
      },
    ],
  }

  return postJson<LegacyMenuEntry[], typeof request>(url, request)
}
