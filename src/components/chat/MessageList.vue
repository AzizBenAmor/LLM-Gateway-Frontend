<script setup>
import { ref, watch, nextTick } from 'vue'
import MessageBubble from './MessageBubble.vue'

const props = defineProps({
  messages: { type: Array, required: true },
  typing: { type: Boolean, default: false },
})

const container = ref(null)

// Keep the latest message in view.
watch(
  () => [props.messages.length, props.typing],
  async () => {
    await nextTick()
    container.value?.scrollTo({ top: container.value.scrollHeight, behavior: 'smooth' })
  },
  { immediate: true },
)
</script>

<template>
  <div ref="container" class="list">
    <div v-if="!messages.length && !typing" class="empty">
      <h2>How can I help?</h2>
      <p class="muted">Pick a model and send your first message.</p>
    </div>
    <MessageBubble v-for="m in messages" :key="m.id" :message="m" />
    <div v-if="typing" class="typing"><span /><span /><span /></div>
  </div>
</template>

<style scoped>
.list { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
.empty { margin: auto; text-align: center; display: grid; gap: 6px; }
.typing { display: flex; gap: 4px; padding: 14px; width: fit-content; background: var(--surface); border-radius: 14px; }
.typing span { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); animation: blink 1.2s infinite; }
.typing span:nth-child(2) { animation-delay: 0.2s; }
.typing span:nth-child(3) { animation-delay: 0.4s; }
@keyframes blink { 0%, 80%, 100% { opacity: 0.3; } 40% { opacity: 1; } }
</style>
