<script setup>
import { ref, reactive, nextTick, onMounted, onBeforeUnmount } from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import { useTransactions, validateTopUp, MAX_DESCRIPTION_LENGTH } from '@/composables/useTransactions'
import { useErrorModal } from '@/composables/useErrorModal'
import { formatMoney, formatDateTime } from '@/utils/format'

const { transactions, loading, loadingMore, hasMore, refundedIds, canRefund, load, loadMore, topUp, refund } =
  useTransactions()
const { showError } = useErrorModal()

// Scroll pagination, same as the backend: when the bottom of the list comes
// into view, fetch the next 20 older transactions with ?before=<oldest id>.
const scroller = ref(null)
const sentinel = ref(null)
let observer = null

function sentinelVisible() {
  if (!sentinel.value || !scroller.value) return false
  return sentinel.value.getBoundingClientRect().top <= scroller.value.getBoundingClientRect().bottom + 200
}

async function loadNextPage() {
  await loadMore()
  // A tall screen may still show the bottom after a page arrives, and the
  // observer won't fire again while it stays visible, so keep going.
  await nextTick()
  if (hasMore.value && sentinelVisible()) loadNextPage()
}

onMounted(async () => {
  await load()
  await nextTick()
  observer = new IntersectionObserver(
    ([entry]) => entry.isIntersecting && hasMore.value && !loadingMore.value && loadNextPage(),
    { root: scroller.value, rootMargin: '0px 0px 200px 0px' },
  )
  if (sentinel.value) observer.observe(sentinel.value)
})
onBeforeUnmount(() => observer?.disconnect())

const QUICK_AMOUNTS = ['10', '25', '50', '100']

// Top-up form
const showTopUp = ref(false)
const form = reactive({ amount: '', description: '' })
const formErrors = ref({})
const submitting = ref(false)

function openTopUp() {
  form.amount = ''
  form.description = ''
  formErrors.value = {}
  showTopUp.value = true
}

async function submitTopUp() {
  formErrors.value = validateTopUp(form.amount, form.description)
  if (Object.keys(formErrors.value).length) return
  submitting.value = true
  try {
    await topUp(form.amount, form.description)
    showTopUp.value = false
  } catch (e) {
    showTopUp.value = false
    showError(e)
  } finally {
    submitting.value = false
  }
}

// Refund confirmation
const refunding = ref(null) // the top-up being refunded
const refundLoading = ref(false)

async function confirmRefund() {
  refundLoading.value = true
  try {
    await refund(refunding.value.id)
    refunding.value = null
  } catch (e) {
    refunding.value = null
    showError(e)
  } finally {
    refundLoading.value = false
  }
}

const shortId = (id) => id?.slice(0, 8)
</script>

<template>
  <AppLayout>
    <div ref="scroller" class="page">
      <header class="head">
        <div>
          <h1>Transactions</h1>
          <p class="muted">
            Top-ups and refunds of your team's budget. Your current balance is on the
            <RouterLink to="/usage">Usage</RouterLink> page.
          </p>
        </div>
        <BaseButton @click="openTopUp">+ Top up</BaseButton>
      </header>

      <p v-if="loading" class="muted">Loading…</p>

      <div v-else-if="!transactions.length" class="card empty">
        <p>No transactions yet.</p>
        <p class="muted">Top up your team's budget to get started.</p>
      </div>

      <section v-else class="card list">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Description</th>
              <th class="num">Amount</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in transactions" :key="t.id">
              <td class="nowrap muted">{{ formatDateTime(t.created_at) }}</td>
              <td>
                <span class="badge" :class="t.type">{{ t.type === 'refund' ? 'Refund' : 'Top-up' }}</span>
              </td>
              <td>
                <span v-if="t.type === 'refund'" class="muted">Refund of top-up #{{ shortId(t.refund_of_id) }}</span>
                <span v-else-if="t.description">{{ t.description }}</span>
                <span v-else class="muted">—</span>
                <span class="muted method"> · {{ t.payment_method }} payment</span>
              </td>
              <td class="num nowrap" :class="t.type">{{ formatMoney(t.amount, { signed: true }) }}</td>
              <td class="action">
                <span v-if="refundedIds.has(t.id)" class="muted">Refunded</span>
                <button v-else-if="canRefund(t)" class="link" @click="refunding = t">Refund</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div ref="sentinel" class="more">
          <span v-if="loadingMore" class="muted"><span class="spinner" /> Loading older transactions…</span>
          <span v-else-if="!hasMore" class="muted">That's everything.</span>
        </div>
      </section>
    </div>

    <BaseModal v-if="showTopUp" title="Top up budget" @close="showTopUp = false">
      <form class="form" @submit.prevent="submitTopUp" novalidate>
        <div class="quick">
          <button
            v-for="a in QUICK_AMOUNTS"
            :key="a"
            type="button"
            class="chip"
            :class="{ active: form.amount === a }"
            @click="form.amount = a"
          >
            ${{ a }}
          </button>
        </div>

        <label class="label" for="amount">Amount (USD)</label>
        <div class="money" :class="{ invalid: formErrors.amount }">
          <span>$</span>
          <input id="amount" v-model="form.amount" inputmode="decimal" placeholder="0.00" autofocus />
        </div>
        <p v-if="formErrors.amount" class="error">{{ formErrors.amount }}</p>

        <label class="label" for="description">Description <span class="muted">(optional)</span></label>
        <input
          id="description"
          v-model="form.description"
          class="input"
          :class="{ invalid: formErrors.description }"
          :maxlength="MAX_DESCRIPTION_LENGTH"
          placeholder="e.g. Monthly top-up"
        />
        <p v-if="formErrors.description" class="error">{{ formErrors.description }}</p>

        <p class="muted note">Demo mode: no real payment is made.</p>
      </form>
      <template #actions>
        <BaseButton variant="ghost" @click="showTopUp = false">Cancel</BaseButton>
        <BaseButton :loading="submitting" @click="submitTopUp">Add funds</BaseButton>
      </template>
    </BaseModal>

    <BaseModal v-if="refunding" title="Refund this top-up?" @close="refunding = null">
      <p>
        {{ formatMoney(refunding.amount) }} will be removed from your team's budget.
        A top-up can only be refunded once, and only if none of it has been spent.
      </p>
      <template #actions>
        <BaseButton variant="ghost" @click="refunding = null">Cancel</BaseButton>
        <BaseButton variant="danger" :loading="refundLoading" @click="confirmRefund">Refund</BaseButton>
      </template>
    </BaseModal>
  </AppLayout>
</template>

<style scoped>
.page { max-width: 960px; margin: 0 auto; padding: 32px 24px; display: flex; flex-direction: column; gap: 20px; overflow-y: auto; height: 100%; }
.head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
h1 { font-size: 1.5rem; margin-bottom: 4px; }
.empty { text-align: center; display: flex; flex-direction: column; gap: 4px; padding: 40px; }

.list { padding: 0; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
th { text-align: left; font-weight: 500; color: var(--muted); font-size: 0.8rem; padding: 12px 16px; border-bottom: 1px solid var(--border); }
td { padding: 12px 16px; border-top: 1px solid var(--border); vertical-align: middle; }
tbody tr:first-child td { border-top: none; }
.num { text-align: right; font-variant-numeric: tabular-nums; font-weight: 600; }
td.top_up { color: var(--success); }
td.refund { color: var(--danger); }
.nowrap { white-space: nowrap; }
.method { font-size: 0.75rem; }
.action { text-align: right; white-space: nowrap; width: 1%; }

.badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.75rem; font-weight: 500; }
.badge.top_up { background: rgba(62, 207, 142, 0.12); color: var(--success); }
.badge.refund { background: rgba(255, 107, 107, 0.12); color: var(--danger); }

.link { background: none; border: none; color: var(--primary); cursor: pointer; font-size: 0.85rem; }
.link:hover { text-decoration: underline; }
.more { display: flex; justify-content: center; padding: 14px; border-top: 1px solid var(--border); min-height: 48px; }
.more .muted { display: inline-flex; align-items: center; gap: 8px; }
.spinner { width: 12px; height: 12px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.form { text-align: left; display: flex; flex-direction: column; }
.form .label { margin-top: 14px; }
.quick { display: flex; gap: 8px; }
.chip { flex: 1; padding: 8px 0; background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; }
.chip:hover { border-color: var(--muted); }
.chip.active { border-color: var(--primary); color: var(--primary); }
.money { display: flex; align-items: center; gap: 6px; padding: 0 12px; background: var(--surface-2); border: 1px solid var(--border); border-radius: var(--radius); }
.money:focus-within { border-color: var(--primary); }
.money span { color: var(--muted); }
.money input { flex: 1; padding: 10px 0; background: none; border: none; outline: none; color: var(--text); font-size: 1.1rem; }
.invalid, .money.invalid { border-color: var(--danger); }
.error { color: var(--danger); font-size: 0.8rem; margin-top: 6px; }
.note { margin-top: 14px; }
</style>
