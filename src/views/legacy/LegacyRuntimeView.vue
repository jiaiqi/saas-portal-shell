<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useShellBridge } from '@/bridge/shellBridge'

const route = useRoute()
const shellBridge = useShellBridge()

const frameApp = computed(() => {
  const value = route.query.app
  return typeof value === 'string' ? value : shellBridge.getCurrentApp() ?? ''
})

const frameMenuNo = computed(() => {
  const value = route.query.menuNo
  return typeof value === 'string' ? value : ''
})

const target = computed(() => {
  const value = route.query.target
  return typeof value === 'string' ? value : ''
})

const targetTitle = computed(() => {
  const value = route.query.title
  return typeof value === 'string' ? value : '旧页面运行时'
})

const diagnostics = computed(() => [
  {
    label: 'pathConfig',
    value: JSON.stringify(shellBridge.getPathConfig(), null, 2),
  },
  {
    label: 'currentApp',
    value: shellBridge.getCurrentApp() ?? 'null',
  },
  {
    label: 'currentUser',
    value: JSON.stringify(shellBridge.getCurrentUser(), null, 2),
  },
])
</script>

<template>
  <section class="panel">
    <div class="panel__header">
      <div>
        <p class="panel__eyebrow">Legacy Runtime</p>
        <h1 class="panel__title">{{ targetTitle }}</h1>
      </div>
      <p class="panel__desc">
        该页面用于后续接入 `l-pc-front` 的遗留运行时。当前阶段主要验证主壳对宿主上下文的
        读取、菜单跳转和旧地址承接行为。
      </p>
    </div>

    <article class="card card--full" v-if="target">
      <h2>目标地址</h2>
      <p class="legacy-target">{{ target }}</p>
      <iframe
        class="legacy-frame"
        :src="target"
        :data-app="frameApp"
        :data-menu-no="frameMenuNo"
        loading="lazy"
        title="legacy runtime"
      />
    </article>

    <article class="card card--full">
      <h2>桥接诊断</h2>
      <div class="diagnostics">
        <section v-for="item in diagnostics" :key="item.label" class="diagnostics__item">
          <h3>{{ item.label }}</h3>
          <pre>{{ item.value }}</pre>
        </section>
      </div>
    </article>
  </section>
</template>
