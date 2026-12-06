<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/common/BaseButton.vue'

defineProps({ sending: { type: Boolean, default: false } })
const emit = defineEmits(['send'])
const text = ref('')

function submit() {
  if (!text.value.trim()) return
  emit('send', text.value)
  text.value = ''
}

// Enter sends, Shift+Enter adds a new line.
function onKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    submit()
  }
}
</script>

<template>
  <form class="composer" @submit.prevent="submit">
    <textarea
      v-model="text"
      class="input"
      rows="3"
      placeholder="Write a message… (Enter to send, Shift+Enter for a new line)"
      @keydown="onKeydown"
    />
    <BaseButton type="submit" :loading="sending" :disabled="!text.trim()">Send</BaseButton>
  </form>
</template>

<style scoped>
.composer { display: flex; gap: 10px; align-items: flex-end; }
textarea { resize: none; line-height: 1.5; }
</style>
