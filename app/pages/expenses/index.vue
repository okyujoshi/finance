<script setup lang="ts">
const { sortedExpensesDesc, categoryLabel, paymentLabel, formatYen, remoteReady } = useFinanceStore()

const MEMO_PREVIEW_LEN = 56

const rows = computed(() =>
  sortedExpensesDesc().map(e => ({
    id: e.id,
    date: e.date,
    amountYen: e.amountYen,
    category: categoryLabel(e.categoryId),
    payment: paymentLabel(e.paymentMethodId),
    memo: e.memo
  }))
)

const expandedId = ref<string | null>(null)

function memoPreview (memo: string): string {
  const t = memo.trim()
  if (t.length <= MEMO_PREVIEW_LEN) { return t }
  return `${t.slice(0, MEMO_PREVIEW_LEN)}…`
}

function memoIsLong (memo: string): boolean {
  return memo.trim().length > MEMO_PREVIEW_LEN
}

function toggleRow (id: string) {
  expandedId.value = expandedId.value === id ? null : id
}

function onMemoLinkClick (e: Event, id: string) {
  e.stopPropagation()
  toggleRow(id)
}

</script>

<template>
  <div v-if="!remoteReady" class="page">
    <p class="loading">データを読み込み中です…</p>
  </div>
  <div v-else class="page">
    <h1 class="title">支出一覧</h1>
    <p class="sub">登録済みの支出（新しい順）。行をクリックするとメモの全文を表示・非表示できます。</p>

    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th scope="col">日付</th>
            <th scope="col" class="num">金額</th>
            <th scope="col">カテゴリ</th>
            <th scope="col">支払い</th>
            <th scope="col">メモ</th>
            <th scope="col" class="col-actions">操作</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="r in rows" :key="r.id">
            <tr
              class="data-row"
              :class="{ 'is-open': expandedId === r.id }"
              @click="toggleRow(r.id)"
            >
              <td>{{ r.date }}</td>
              <td class="num">{{ formatYen(r.amountYen) }}</td>
              <td>{{ r.category }}</td>
              <td>{{ r.payment }}</td>
              <td class="memo-cell">
                <span class="memo-preview">{{ r.memo ? memoPreview(r.memo) : '—' }}</span>
                <button
                  v-if="r.memo && memoIsLong(r.memo)"
                  type="button"
                  class="memo-link"
                  @click="onMemoLinkClick($event, r.id)"
                >
                  {{ expandedId === r.id ? '閉じる' : '全文' }}
                </button>
              </td>
              <td class="actions-cell" @click.stop>
                <NuxtLink :to="`/expenses/${r.id}`" class="edit-link">
                  編集
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="expandedId === r.id && r.memo" class="detail-row">
              <td colspan="6" class="detail-cell">
                <div class="detail-label">メモの詳細</div>
                <div class="memo-full">{{ r.memo }}</div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <p v-if="rows.length === 0" class="empty">支出がありません。</p>

    <p class="footer-links">
      <NuxtLink to="/expenses/new">支出を追加</NuxtLink>
      ·
      <NuxtLink to="/budget">予算サマリー</NuxtLink>
      ·
      <NuxtLink to="/settings">設定</NuxtLink>
    </p>
  </div>
</template>

<style scoped>
.page {
  max-width: 960px;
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

.sub {
  margin: 0 0 1rem;
  color: var(--text-muted);
  font-size: 0.95rem;
}

.table-wrap {
  overflow-x: auto;
  margin-bottom: 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  background: var(--bg-card);
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

th,
td {
  padding: 0.5rem 0.65rem;
  border-bottom: 1px solid var(--border-subtle);
  text-align: left;
  vertical-align: top;
}

thead th {
  background: rgba(45, 143, 191, 0.06);
  font-weight: 600;
}

.num {
  text-align: right;
  white-space: nowrap;
}

.data-row {
  cursor: pointer;
}

.data-row:hover {
  background: rgba(45, 143, 191, 0.04);
}

.data-row.is-open {
  background: rgba(45, 143, 191, 0.07);
}

.memo-cell {
  max-width: 14rem;
}

.memo-preview {
  display: inline;
  word-break: break-word;
}

.memo-link {
  display: inline;
  margin-left: 0.35rem;
  padding: 0;
  border: none;
  background: none;
  color: var(--hirono-blue);
  font-size: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}

.memo-link:hover {
  color: var(--hirono-blue-light);
}

.col-actions {
  width: 4rem;
  white-space: nowrap;
}

.actions-cell {
  vertical-align: middle;
}

.edit-link {
  color: var(--hirono-blue);
  font-weight: 600;
  font-size: 0.85rem;
  text-decoration: underline;
}

.edit-link:hover {
  color: var(--hirono-blue-light);
}

.detail-row {
  background: rgba(58, 155, 74, 0.06);
}

.detail-cell {
  padding: 0.65rem 0.85rem 0.85rem !important;
  border-bottom: 1px solid var(--border-subtle);
}

.detail-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--hirono-green);
  margin-bottom: 0.35rem;
}

.memo-full {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.55;
  font-size: 0.9rem;
  color: var(--text-primary);
}

.empty {
  color: var(--text-muted);
  font-size: 0.95rem;
}

.footer-links {
  font-size: 0.9rem;
}

.footer-links a {
  color: var(--hirono-blue);
}
</style>
