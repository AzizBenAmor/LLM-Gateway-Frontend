<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  hint: { type: String, default: '' },
  tone: { type: String, default: '' }, // '' | success | warning | danger
})
</script>

<template>
  <div class="card stat">
    <span class="muted">{{ label }}</span>
    <strong :class="tone">{{ value }}</strong>
    <span v-if="hint" class="muted">{{ hint }}</span>
  </div>
</template>

<style scoped>
.stat { display: flex; flex-direction: column; gap: 6px; }
strong { font-size: 1.6rem; font-weight: 600; }
.success { color: var(--success); }
.warning { color: var(--warning); }
.danger { color: var(--danger); }
</style>
