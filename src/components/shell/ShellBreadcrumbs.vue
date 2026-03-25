<script setup lang="ts">
import type { BreadcrumbItem } from '@/types/ui'

defineProps<{
  items: BreadcrumbItem[]
}>()

const emit = defineEmits<{
  navigate: [path: string]
}>()
</script>

<template>
  <div class="shell-toolbar">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item
        v-for="item in items"
        :key="item.key"
      >
        <button
          v-if="item.path"
          class="shell-crumb"
          type="button"
          @click="emit('navigate', item.path)"
        >
          {{ item.label }}
        </button>
        <span v-else>{{ item.label }}</span>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>
