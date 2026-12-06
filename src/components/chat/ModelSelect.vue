<script setup>
defineProps({ models: { type: Array, required: true } })
const model = defineModel({ type: String, required: true })
</script>

<template>
  <label class="wrap">
    <span class="muted">Model</span>
    <select v-model="model" class="input select">
      <option v-for="m in models" :key="m.value" :value="m.value">{{ m.label }} — {{ m.description }}</option>
    </select>
  </label>
</template>

<style scoped>
.wrap { display: flex; align-items: center; gap: 8px; }
.select { width: auto; padding: 6px 10px; cursor: pointer; }
</style>
