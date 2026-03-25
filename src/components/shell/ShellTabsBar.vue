<script setup lang="ts">
import { ArrowDown, RefreshRight } from '@element-plus/icons-vue'

import type { ShellTab } from '@/types/shell'

defineProps<{
  activeKey: string
  items: ShellTab[]
}>()

const emit = defineEmits<{
  select: [key: string]
  close: [key: string]
  'close-others': [key: string]
  'close-all': []
  'refresh-current': [key: string]
}>()
</script>

<template>
  <div class="shell-tabs">
    <div class="shell-tabs__list">
      <button
        v-for="tab in items"
        :key="tab.key"
        class="shell-tab"
        :class="{ 'shell-tab--active': tab.key === activeKey }"
        type="button"
        @click="emit('select', tab.key)"
      >
        <span>{{ tab.title }}</span>
        <span
          v-if="tab.closable"
          class="shell-tab__close"
          @click.stop="emit('close', tab.key)"
        >
          ×
        </span>
      </button>
    </div>

    <div class="shell-tabs__actions">
      <el-button plain class="shell-tab-action" @click="emit('refresh-current', activeKey)">
        <el-icon><RefreshRight /></el-icon>
        <span>刷新</span>
      </el-button>

      <el-dropdown trigger="click">
        <el-button plain class="shell-tab-action">
          <span>标签操作</span>
          <el-icon><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="emit('refresh-current', activeKey)">刷新当前</el-dropdown-item>
            <el-dropdown-item @click="emit('close-others', activeKey)">关闭其他</el-dropdown-item>
            <el-dropdown-item @click="emit('close-all')">关闭全部</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>
