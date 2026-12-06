<script setup>
import { computed } from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import StatCard from '@/components/common/StatCard.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'
import { useUsage } from '@/composables/useUsage'
import { formatNumber } from '@/utils/format'

const { usage, loading, tokensLeft, percentUsed, loadUsage } = useUsage()
loadUsage()

const tone = computed(() => (percentUsed.value >= 90 ? 'danger' : percentUsed.value >= 70 ? 'warning' : 'success'))

const limits = computed(() => [
  { label: 'Requests per minute', value: formatNumber(usage.value.request_limit_per_minute) },
  { label: 'Tokens per minute', value: formatNumber(usage.value.token_per_minute) },
  { label: 'Time limit per request', value: `${usage.value.time_limit} s` },
])
</script>

<template>
  <AppLayout>
    <div class="page">
      <header>
        <h1>Budget &amp; usage</h1>
        <p class="muted" v-if="usage">Team: {{ usage.team_name }}</p>
      </header>

      <p v-if="loading || !usage" class="muted">Loading…</p>
      <template v-else>
        <div class="grid">
          <StatCard label="Total budget" :value="formatNumber(usage.budget)" hint="tokens" />
          <StatCard label="Tokens spent" :value="formatNumber(usage.tokens_spent)" hint="tokens" />
          <StatCard label="Tokens left" :value="formatNumber(tokensLeft)" hint="tokens" :tone="tone" />
          <StatCard label="Budget used" :value="`${percentUsed.toFixed(1)}%`" :tone="tone" />
        </div>

        <section class="card">
          <div class="row">
            <h3>Budget consumption</h3>
            <span class="muted">{{ formatNumber(usage.tokens_spent) }} / {{ formatNumber(usage.budget) }}</span>
          </div>
          <ProgressBar :percent="percentUsed" />
        </section>

        <section class="card">
          <h3>Team limits</h3>
          <ul class="limits">
            <li v-for="l in limits" :key="l.label">
              <span class="muted">{{ l.label }}</span>
              <strong>{{ l.value }}</strong>
            </li>
          </ul>
        </section>
      </template>
    </div>
  </AppLayout>
</template>

<style scoped>
.page { max-width: 960px; margin: 0 auto; padding: 32px 24px; display: flex; flex-direction: column; gap: 20px; overflow-y: auto; height: 100%; }
h1 { font-size: 1.5rem; }
h3 { font-size: 1rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; }
.row { display: flex; justify-content: space-between; margin-bottom: 14px; }
.limits { list-style: none; margin-top: 12px; }
.limits li { display: flex; justify-content: space-between; padding: 10px 0; border-top: 1px solid var(--border); }
.limits li:first-child { border-top: none; }
</style>
