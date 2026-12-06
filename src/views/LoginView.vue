<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/common/BaseButton.vue'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { login } = useAuth()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await login(username.value.trim(), password.value)
    router.push({ name: 'chat' })
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <form class="card login" @submit.prevent="submit">
      <div class="logo">◆</div>
      <h1>Sign in to LLM Gateway</h1>
      <p class="muted">Use your team account to continue.</p>

      <label>
        <span class="label">Username</span>
        <input v-model="username" class="input" autocomplete="username" autofocus />
      </label>
      <label>
        <span class="label">Password</span>
        <input v-model="password" class="input" type="password" autocomplete="current-password" />
      </label>

      <p v-if="error" class="error">{{ error }}</p>
      <BaseButton type="submit" :loading="loading" :disabled="!username || !password">Sign in</BaseButton>
      <p class="muted hint">Static mode: any username and password will work.</p>
    </form>
  </div>
</template>

<style scoped>
.page { height: 100%; display: grid; place-items: center; padding: 20px; }
.login { width: min(380px, 100%); display: flex; flex-direction: column; gap: 16px; padding: 32px; }
.logo { font-size: 2rem; color: var(--primary); text-align: center; }
h1 { font-size: 1.35rem; text-align: center; }
.login > .muted { text-align: center; margin-top: -10px; }
.error { color: var(--danger); font-size: 0.85rem; }
.hint { font-size: 0.75rem; text-align: center; }
</style>
