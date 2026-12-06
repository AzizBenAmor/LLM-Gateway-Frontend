<script setup>
import { onMounted, onBeforeUnmount } from 'vue'

defineProps({ title: { type: String, default: '' } })
const emit = defineEmits(['close'])

const onKey = (e) => e.key === 'Escape' && emit('close')
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <div class="overlay" @click.self="emit('close')">
      <div class="modal card" role="dialog" aria-modal="true" :aria-label="title">
        <slot name="icon" />
        <h2 v-if="title">{{ title }}</h2>
        <div class="body"><slot /></div>
        <div class="actions"><slot name="actions" /></div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.6);
  z-index: 100;
  animation: fade 0.15s ease-out;
}
.modal {
  width: min(420px, 92vw);
  text-align: center;
  padding: 28px;
}
h2 { font-size: 1.2rem; margin: 12px 0 8px; }
.body { color: var(--muted); line-height: 1.5; }
.actions { display: flex; justify-content: center; gap: 8px; margin-top: 22px; }
@keyframes fade { from { opacity: 0; } }
</style>
