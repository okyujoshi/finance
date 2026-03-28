<script setup lang="ts">
const {
  yearMonthNow,
  formatYen,
  totalForYearMonth,
  budgetForYearMonth,
  totalsByCategory,
  remoteReady
} = useFinanceStore()

const ym = computed(() => yearMonthNow())

const spent = computed(() => totalForYearMonth(ym.value))
const budget = computed(() => budgetForYearMonth(ym.value))
const remaining = computed(() => budget.value - spent.value)

const periodLabel = computed(() => {
  const [y, m] = ym.value.split('-')
  return `${y}年${Number(m)}月`
})

const categoryLines = computed(() => totalsByCategory(ym.value))
</script>

<template>
  <div v-if="!remoteReady" class="page">
    <p class="loading">データを読み込み中です…</p>
  </div>
  <div v-else class="page">
    <h1 class="title">今月の予算</h1>
    <p class="period">{{ periodLabel }}</p>

    <section class="block" aria-label="サマリー">
      <dl class="summary">
        <div class="row">
          <dt>月次予算</dt>
          <dd>{{ formatYen(budget) }}</dd>
        </div>
        <div class="row">
          <dt>支出合計</dt>
          <dd>{{ formatYen(spent) }}</dd>
        </div>
        <div class="row strong">
          <dt>残り</dt>
          <dd>{{ formatYen(remaining) }}</dd>
        </div>
      </dl>
    </section>

    <section class="block" aria-label="カテゴリ別">
      <h2 class="h2">カテゴリ別（今月）</h2>
      <ul class="list">
        <li v-for="line in categoryLines" :key="line.categoryId" class="list-item">
          <span>{{ line.label }}</span>
          <span>{{ formatYen(line.yen) }}</span>
        </li>
      </ul>
    </section>

    <p class="nav-links">
      <NuxtLink to="/expenses">支出一覧へ</NuxtLink>
      ·
      <NuxtLink to="/expenses/new">支出を追加</NuxtLink>
      ·
      <NuxtLink to="/settings">設定</NuxtLink>
    </p>
  </div>
</template>

<style scoped>
.page {
  max-width: 560px;
  margin: 0 auto;
  padding: 1.5rem;
}

.loading {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.95rem;
}

.title {
  margin: 0 0 0.25rem;
  font-size: 1.35rem;
}

.period {
  margin: 0 0 1.25rem;
  color: var(--text-muted);
  font-size: 0.95rem;
}

.block {
  margin-bottom: 1.5rem;
  padding: 1rem 1.25rem;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}

.summary {
  margin: 0;
}

.summary .row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.35rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.95rem;
}

.summary .row:last-child {
  border-bottom: none;
}

.summary .strong {
  font-weight: 700;
  font-size: 1.05rem;
  padding-top: 0.5rem;
}

.h2 {
  margin: 0 0 0.75rem;
  font-size: 1rem;
  color: var(--hirono-blue);
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.list-item {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.95rem;
}

.list-item:last-child {
  border-bottom: none;
}

.nav-links {
  font-size: 0.9rem;
}

.nav-links a {
  color: var(--hirono-blue);
}
</style>
