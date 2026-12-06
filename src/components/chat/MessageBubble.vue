<script setup>
import { computed } from 'vue'
import { formatNumber, formatDuration } from '@/utils/format'

const props = defineProps({ message: { type: Object, required: true } })

const isUser = computed(() => props.message.role === 'user')
const failed = computed(() => props.message.status === 'failed')
</script>

<template>
  <div class="row" :class="{ user: isUser }">
    <div class="bubble" :class="{ user: isUser, failed }">
      <p>{{ message.content }}</p>
      <div class="meta">
        <span>{{ formatNumber(message.token_count) }} tokens</span>
        <span v-if="message.response_time != null">· {{ formatDuration(message.response_time) }}</span>
        <span v-if="failed" class="error">· failed</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.row { display: flex; }
.row.user { justify-content: flex-end; }
.bubble {
  max-width: min(680px, 80%);
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  line-height: 1.55;
  white-space: pre-wrap;
}
.bubble.user { background: var(--primary); border-color: transparent; color: #fff; }
.bubble.failed { border-color: var(--danger); }
.meta { display: flex; gap: 4px; margin-top: 6px; font-size: 0.72rem; opacity: 0.7; }
.error { color: var(--danger); opacity: 1; }
</style>
