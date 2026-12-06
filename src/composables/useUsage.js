import { ref, computed } from 'vue'
import * as usageService from '@/services/usageService'

// Shared so tokens spent in the chat show up on the usage page.
const usage = ref(null)
const loading = ref(false)

export function useUsage() {
  const tokensLeft = computed(() => (usage.value ? Math.max(0, usage.value.budget - usage.value.tokens_spent) : 0))
  const percentUsed = computed(() =>
    usage.value?.budget ? Math.min(100, (usage.value.tokens_spent / usage.value.budget) * 100) : 0,
  )

  async function loadUsage(force = false) {
    if (usage.value && !force) return
    loading.value = true
    try {
      usage.value = await usageService.getUsage()
    } finally {
      loading.value = false
    }
  }

  function addSpent(tokens) {
    if (usage.value) usage.value.tokens_spent += tokens
  }

  return { usage, loading, tokensLeft, percentUsed, loadUsage, addSpent }
}
