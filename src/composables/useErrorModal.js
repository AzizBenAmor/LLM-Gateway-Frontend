import { ref, computed } from 'vue'
import { ERROR_TYPES } from '@/utils/errors'

// Global, shared across the app: one modal rendered in App.vue.
const code = ref(null)

export function useErrorModal() {
  const error = computed(() => (code.value ? ERROR_TYPES[code.value] ?? ERROR_TYPES.UNKNOWN : null))

  function showError(errorOrCode) {
    code.value = typeof errorOrCode === 'string' ? errorOrCode : errorOrCode?.code ?? 'UNKNOWN'
  }

  function closeError() {
    code.value = null
  }

  return { code, error, showError, closeError }
}
