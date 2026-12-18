<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { useUsage } from '@/composables/useUsage'
import { formatNumber } from '@/utils/format'

const router = useRouter()
const { user, logout } = useAuth()
const { usage, tokensLeft, loadUsage } = useUsage()
loadUsage()

async function onLogout() {
  await logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="layout">
    <header class="nav">
      <div class="brand">◆ LLM Gateway</div>
      <nav>
        <RouterLink to="/chat">Chat</RouterLink>
        <RouterLink to="/usage">Usage</RouterLink>
        <RouterLink to="/transactions">Transactions</RouterLink>
      </nav>
      <div class="right">
        <span v-if="usage" class="pill">{{ formatNumber(tokensLeft) }} tokens left</span>
        <span class="muted">{{ user?.name }}</span>
        <button class="logout" @click="onLogout">Logout</button>
      </div>
    </header>
    <main class="content"><slot /></main>
  </div>
</template>

<style scoped>
.layout { height: 100%; display: flex; flex-direction: column; }
.nav {
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 0 20px;
  height: 56px;
  flex-shrink: 0;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}
.brand { font-weight: 700; }
nav { display: flex; gap: 4px; }
nav a { padding: 6px 12px; border-radius: 8px; color: var(--muted); }
nav a:hover { color: var(--text); }
nav a.router-link-active { color: var(--text); background: var(--surface-2); }
.right { margin-left: auto; display: flex; align-items: center; gap: 14px; }
.pill { padding: 4px 10px; border-radius: 999px; background: var(--surface-2); font-size: 0.8rem; }
.logout { background: none; border: none; color: var(--danger); cursor: pointer; }
.content { flex: 1; min-height: 0; }
</style>
