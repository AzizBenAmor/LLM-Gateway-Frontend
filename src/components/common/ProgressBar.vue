<script setup>
import { computed } from 'vue'

const props = defineProps({ percent: { type: Number, default: 0 } })

// Color changes as usage grows.
const color = computed(() => {
  if (props.percent >= 90) return 'var(--danger)'
  if (props.percent >= 70) return 'var(--warning)'
  return 'var(--success)'
})
</script>

<template>
  <div class="track" role="progressbar" :aria-valuenow="Math.round(percent)" aria-valuemin="0" aria-valuemax="100">
    <div class="fill" :style="{ width: `${Math.min(100, percent)}%`, background: color }" />
  </div>
</template>

<style scoped>
.track { height: 10px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
.fill { height: 100%; border-radius: 999px; transition: width 0.4s ease; }
</style>
