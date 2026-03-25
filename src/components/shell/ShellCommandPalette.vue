<script setup lang="ts">
import { computed, nextTick, watch } from 'vue'

import type { CommandItem } from '@/types/ui'

const visible = defineModel<boolean>('visible', { required: true })

const props = defineProps<{
  commands: CommandItem[]
}>()

const emit = defineEmits<{
  run: [command: CommandItem]
}>()

const keyword = ref('')
const inputRef = useTemplateRef('commandInput')

const filteredCommands = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  if (!query) {
    return props.commands
  }

  return props.commands.filter((item) => {
    const haystack = `${item.title} ${item.description} ${item.section}`.toLowerCase()
    return haystack.includes(query)
  })
})

watch(visible, async (value) => {
  if (!value) {
    keyword.value = ''
    return
  }

  await nextTick()
  inputRef.value?.focus()
})

function handleRun(command: CommandItem) {
  emit('run', command)
  visible.value = false
}
</script>

<template>
  <el-dialog
    v-model="visible"
    width="720px"
    align-center
    :show-close="false"
    class="shell-command-dialog"
  >
    <div class="shell-command">
      <div class="shell-command__header">
        <strong>搜索菜单、标签页和后台操作</strong>
        <span>输入关键字，回车执行</span>
      </div>

      <el-input
        ref="commandInput"
        v-model="keyword"
        placeholder="例如：审批、旧页面、关闭其他、工作台"
        size="large"
        clearable
      />

      <el-scrollbar max-height="420px" class="shell-command__results">
        <button
          v-for="command in filteredCommands"
          :key="command.key"
          class="shell-command__item"
          type="button"
          @click="handleRun(command)"
        >
          <strong>{{ command.title }}</strong>
          <span>{{ command.description }}</span>
          <small>{{ command.section }}</small>
        </button>

        <el-empty v-if="filteredCommands.length === 0" description="没有匹配的菜单或操作" />
      </el-scrollbar>
    </div>
  </el-dialog>
</template>
