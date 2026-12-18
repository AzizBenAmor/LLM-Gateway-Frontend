import { request } from './api'
import { TRANSACTIONS, BALANCE } from '@/mock/transactions'

// Same as TRANSACTIONS_PAGE_SIZE in app/routes/transactions.py.
const PAGE_SIZE = 20

// Mock: works in millionths of a dollar so balances stay exact, like the backend's Decimal.
const toMicros = (amount) => Math.round(Number(amount) * 1e6)
const fromMicros = (micros) => (micros / 1e6).toFixed(6)

/**
 * GET /api/transactions?before=<id>
 * Newest first. Returns { transactions, has_more, next_before }.
 */
export function listTransactions(before = null) {
  return request(() => {
    const start = before ? TRANSACTIONS.findIndex((t) => t.id === before) + 1 : 0
    const page = TRANSACTIONS.slice(start, start + PAGE_SIZE)
    const hasMore = start + PAGE_SIZE < TRANSACTIONS.length
    return { transactions: page, has_more: hasMore, next_before: hasMore ? page.at(-1).id : null }
  })
}

/**
 * POST /api/transactions  body: { amount: "25.00", description? }
 * Returns { transaction, balance }. 400 with `fields` when the body is invalid.
 */
export function topUp(amount, description = null) {
  const transaction = {
    id: `tx${Date.now()}`,
    team_id: 't1',
    user_id: 'u1',
    type: 'top_up',
    amount: Number(amount).toFixed(2),
    payment_method: 'fake',
    refund_of_id: null,
    description: description?.trim() || null,
    created_at: new Date().toISOString(),
  }
  TRANSACTIONS.unshift(transaction)
  BALANCE.value = fromMicros(toMicros(BALANCE.value) + toMicros(amount))
  return request(() => ({ transaction, balance: BALANCE.value }), { delay: 500 })
}

/**
 * POST /api/transactions/<id>/refund
 * Returns { transaction, balance }. 409 already_refunded | cannot_refund_refund | insufficient_balance.
 */
export function refundTransaction(id) {
  const original = TRANSACTIONS.find((t) => t.id === id)
  let failWith = null
  if (!original) failWith = { status: 404, code: 'NOT_FOUND' }
  else if (original.refund_of_id) failWith = { status: 409, code: 'CANNOT_REFUND_REFUND' }
  else if (TRANSACTIONS.some((t) => t.refund_of_id === id)) failWith = { status: 409, code: 'ALREADY_REFUNDED' }
  else if (toMicros(BALANCE.value) < toMicros(original.amount)) failWith = { status: 409, code: 'INSUFFICIENT_BALANCE' }
  if (failWith) return request(null, { delay: 400, failWith })

  const refund = {
    id: `tx${Date.now()}`,
    team_id: original.team_id,
    user_id: 'u1',
    type: 'refund',
    amount: `-${original.amount}`,
    payment_method: original.payment_method,
    refund_of_id: original.id,
    description: `Refund of ${original.id}`,
    created_at: new Date().toISOString(),
  }
  TRANSACTIONS.unshift(refund)
  BALANCE.value = fromMicros(toMicros(BALANCE.value) - toMicros(original.amount))
  return request(() => ({ transaction: refund, balance: BALANCE.value }), { delay: 500 })
}
