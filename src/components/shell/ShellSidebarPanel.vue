<script setup lang="ts">
import PortalMenuTree from '@/components/navigation/PortalMenuTree.vue'
import type { PortalMenuNode } from '@/types/portal'

defineProps<{
  activeMenuKey: string
  collapsed: boolean
  errorMessage: string
  sideMenus: PortalMenuNode[]
  systemMenus: Array<{ key: string; title: string; description: string }>
}>()

const emit = defineEmits<{
  'select-menu': [menu: PortalMenuNode]
  'select-system': [path: string]
}>()
</script>

<template>
  <el-aside class="shell-aside" :width="collapsed ? '88px' : '280px'">
    <div class="shell-aside__title">
      <span>导航</span>
      <small v-if="!collapsed">Workspace</small>
    </div>

    <el-scrollbar class="shell-aside__scroll">
      <el-menu
        :default-active="activeMenuKey"
        class="shell-menu"
        :collapse="collapsed"
        unique-opened
      >
        <PortalMenuTree :items="sideMenus" @select="(item) => emit('select-menu', item)" />

        <el-menu-item-group title="系统入口">
          <el-menu-item
            v-for="menu in systemMenus"
            :key="menu.key"
            :index="menu.key"
            @click="emit('select-system', menu.key)"
          >
            <div class="shell-menu__item">
              <strong>{{ menu.title }}</strong>
              <span>{{ menu.description }}</span>
            </div>
          </el-menu-item>
        </el-menu-item-group>
      </el-menu>

      <p v-if="errorMessage" class="shell-error">
        {{ errorMessage }}
      </p>
    </el-scrollbar>
  </el-aside>
</template>
