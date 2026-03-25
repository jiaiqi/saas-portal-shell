<script setup lang="ts">
import { Bell, Fold, FullScreen, Search, SetUp } from '@element-plus/icons-vue'

import type { PortalTopEntry } from '@/types/portal'

defineProps<{
  currentApp: string
  currentUserName: string
  gateway: string
  notificationCount: number
  sidebarCollapsed: boolean
  topEntries: PortalTopEntry[]
  activeTopKey: string
  fullscreenActive: boolean
}>()

const emit = defineEmits<{
  'change-top-entry': [entryKey: string]
  'toggle-command': []
  'toggle-notification': []
  'toggle-sidebar': []
  'toggle-fullscreen': []
  'open-legacy-runtime': []
}>()
</script>

<template>
  <el-header class="shell-header">
    <div class="shell-header__left">
      <el-button circle plain class="shell-icon-button" @click="emit('toggle-sidebar')">
        <el-icon><Fold /></el-icon>
      </el-button>

      <div class="shell-brand">
        <span class="shell-brand__title">saas portal shell</span>
        <span class="shell-brand__subtitle">Modern admin workspace</span>
      </div>
    </div>

    <div class="shell-header__meta">
        <el-select
          v-if="topEntries.length > 0"
          :model-value="activeTopKey"
          class="shell-app-switcher"
          placeholder="选择应用"
          @change="(value: string | number | boolean) => emit('change-top-entry', String(value))"
        >
        <el-option
          v-for="entry in topEntries"
          :key="entry.key"
          :label="entry.title"
          :value="entry.key"
        >
          <div class="shell-option">
            <strong>{{ entry.title }}</strong>
            <span>{{ entry.subtitle || entry.appNo || entry.mode }}</span>
          </div>
        </el-option>
      </el-select>

      <button class="shell-command-trigger" type="button" @click="emit('toggle-command')">
        <el-icon><Search /></el-icon>
        <span>搜索菜单与操作</span>
        <kbd>Ctrl K</kbd>
      </button>

      <span class="shell-badge">当前应用：{{ currentApp }}</span>
      <span class="shell-badge">网关：{{ gateway }}</span>

      <el-tooltip content="旧页面运行时">
        <el-button circle plain class="shell-icon-button" @click="emit('open-legacy-runtime')">
          <el-icon><SetUp /></el-icon>
        </el-button>
      </el-tooltip>

      <el-tooltip :content="fullscreenActive ? '退出全屏' : '全屏'">
        <el-button circle plain class="shell-icon-button" @click="emit('toggle-fullscreen')">
          <el-icon><FullScreen /></el-icon>
        </el-button>
      </el-tooltip>

      <el-badge :value="notificationCount" :hidden="notificationCount === 0">
        <el-button circle plain class="shell-icon-button" @click="emit('toggle-notification')">
          <el-icon><Bell /></el-icon>
        </el-button>
      </el-badge>

      <div class="shell-user-card">
        <div class="shell-user-card__avatar">{{ currentUserName.slice(0, 1) || 'U' }}</div>
        <div class="shell-user-card__meta">
          <strong>{{ currentUserName }}</strong>
          <span>Operation Center</span>
        </div>
      </div>
    </div>
  </el-header>
</template>
