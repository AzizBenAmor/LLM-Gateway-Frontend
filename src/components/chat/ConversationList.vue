<script setup>
import BaseButton from '@/components/common/BaseButton.vue'
import { formatDate } from '@/utils/format'

defineProps({
  conversations: { type: Array, required: true },
  activeId: { type: String, default: null },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['select', 'new'])
</script>

<template>
  <aside class="sidebar">
    <BaseButton class="new" @click="emit('new')">+ New conversation</BaseButton>
    <p class="muted heading">History</p>
    <p v-if="loading" class="muted empty">Loading…</p>
    <p v-else-if="!conversations.length" class="muted empty">No conversations yet</p>
    <ul>
      <li v-for="c in conversations" :key="c.id">
        <button class="item" :class="{ active: c.id === activeId }" @click="emit('select', c.id)">
          <span class="title">{{ c.title }}</span>
          <span class="muted">{{ formatDate(c.updated_at) }}</span>
        </button>
      </li>
    </ul>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 270px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 12px;
  border-right: 1px solid var(--border);
  background: var(--surface);
  overflow-y: auto;
}
.heading { padding: 12px 8px 4px; text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.72rem; }
.empty { padding: 8px; }
ul { list-style: none; display: flex; flex-direction: column; gap: 2px; }
.item {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: none;
  border: none;
  border-radius: 8px;
  text-align: left;
  cursor: pointer;
}
.item:hover { background: var(--surface-2); }
.item.active { background: var(--surface-2); box-shadow: inset 3px 0 0 var(--primary); }
.title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
