<script setup lang="ts">
import type { NotificationItem } from '@/types/ui'

const visible = defineModel<boolean>('visible', { required: true })

defineProps<{
  items: NotificationItem[]
}>()

const emit = defineEmits<{
  'mark-all': []
  'mark-read': [id: string]
}>()
</script>

<template>
  <el-drawer
    v-model="visible"
    title="通知中心"
    size="380px"
    class="shell-drawer"
  >
    <template #header>
      <div class="shell-drawer__header">
        <div>
          <strong>通知中心</strong>
          <p>参考成熟后台的消息、待办和系统提醒模式</p>
        </div>
        <el-button text @click="emit('mark-all')">全部已读</el-button>
      </div>
    </template>

    <div class="shell-notification-list" v-if="items.length > 0">
      <article
        v-for="item in items"
        :key="item.id"
        class="shell-notification-card"
        :class="{ 'shell-notification-card--unread': !item.read }"
        @click="emit('mark-read', item.id)"
      >
        <div class="shell-notification-card__meta">
          <strong>{{ item.title }}</strong>
          <span>{{ item.time }}</span>
        </div>
        <p>{{ item.description }}</p>
      </article>
    </div>

    <el-empty v-else description="暂无通知" />
  </el-drawer>
</template>
