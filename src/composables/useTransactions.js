import { ref, computed } from 'vue'
import * as transactionService from '@/services/transactionService'

// Same rules as app/validators/transactions.py, checked before sending.
export const MAX_TOP_UP = 10000
export const MAX_DESCRIPTION_LENGTH = 200

export function validateTopUp(amount, description) {
  const errors = {}
  const value = String(amount ?? '').trim()
  if (!value) errors.amount = 'Amount is required'
  else if (!/^\d+(\.\d{1,2})?$/.test(value)) errors.amount = 'Enter a number with at most 2 decimals'
  else if (Number(value) <= 0) errors.amount = 'Amount must be greater than 0'
  else if (Number(value) > MAX_TOP_UP) errors.amount = `Amount must be at most $${MAX_TOP_UP.toLocaleString('en-US')}`
  if ((description ?? '').trim().length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `At most ${MAX_DESCRIPTION_LENGTH} characters`
  }
  return errors
}

export function useTransactions() {
  const transactions = ref([])
  const loading = ref(false)
  const loadingMore = ref(false)
  const nextBefore = ref(null)

  // A refund is always newer than its top-up, so with newest-first paging the
  // refund is loaded before (or with) the top-up it reverses.
  const refundedIds = computed(
    () => new Set(transactions.value.filter((t) => t.refund_of_id).map((t) => t.refund_of_id)),
  )

  async function load() {
    loading.value = true
    try {
      const page = await transactionService.listTransactions()
      transactions.value = page.transactions
      nextBefore.value = page.next_before
    } finally {
      loading.value = false
    }
  }

  async function loadMore() {
    if (!nextBefore.value || loadingMore.value) return
    loadingMore.value = true
    try {
      const page = await transactionService.listTransactions(nextBefore.value)
      transactions.value.push(...page.transactions)
      nextBefore.value = page.next_before
    } finally {
      loadingMore.value = false
    }
  }

  async function topUp(amount, description) {
    const { transaction } = await transactionService.topUp(String(amount).trim(), description)
    transactions.value.unshift(transaction)
    return transaction
  }

  async function refund(id) {
    const { transaction } = await transactionService.refundTransaction(id)
    transactions.value.unshift(transaction)
    return transaction
  }

  const canRefund = (t) => t.type === 'top_up' && !refundedIds.value.has(t.id)

  return {
    transactions,
    loading,
    loadingMore,
    hasMore: computed(() => !!nextBefore.value),
    refundedIds,
    canRefund,
    load,
    loadMore,
    topUp,
    refund,
  }
}
