<script setup lang="ts">
import type { PortalMenuNode } from '@/types/portal'

defineOptions({
  name: 'PortalMenuTree',
})

const props = defineProps<{
  items: PortalMenuNode[]
}>()

const emit = defineEmits<{
  select: [item: PortalMenuNode]
}>()

function handleSelect(item: PortalMenuNode) {
  emit('select', item)
}
</script>

<template>
  <template v-for="item in props.items" :key="item.key">
    <el-sub-menu v-if="item.children.length > 0" :index="item.key">
      <template #title>
        <div class="shell-menu__branch">
          <span class="shell-menu__glyph">{{ item.title.slice(0, 1) }}</span>
          <strong>{{ item.title }}</strong>
          <span v-if="item.waitNum">{{ item.waitNum }}</span>
        </div>
      </template>
      <PortalMenuTree :items="item.children" @select="handleSelect" />
    </el-sub-menu>

    <el-menu-item v-else :index="item.key" @click="handleSelect(item)">
      <div class="shell-menu__item">
        <span class="shell-menu__glyph">{{ item.title.slice(0, 1) }}</span>
        <strong>{{ item.title }}</strong>
        <span v-if="item.appNo">{{ item.appNo }}</span>
      </div>
    </el-menu-item>
  </template>
</template>
