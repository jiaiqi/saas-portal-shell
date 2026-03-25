<script setup lang="ts">
import { computed } from 'vue'

import { useShellBridge } from '@/bridge/shellBridge'

const shellBridge = useShellBridge()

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
        <h1 class="panel__title">旧页面运行时占位</h1>
      </div>
      <p class="panel__desc">
        该页面用于后续接入 `l-pc-front` 的遗留运行时。当前阶段主要验证主壳对宿主上下文的
        读取和 tabs 跳转行为。
      </p>
    </div>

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
