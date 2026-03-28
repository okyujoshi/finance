<script setup lang="ts">
import type { PaymentMethodType } from '~/types/finance'

const {
  state,
  yearMonthNow,
  budgetForYearMonth,
  setMonthlyBudget,
  PAYMENT_TYPE_LABELS,
  categoryUseCount,
  paymentUseCount,
  addCategory,
  updateCategory,
  removeCategory,
  addPaymentMethod,
  updatePaymentMethod,
  removePaymentMethod,
  remoteReady
} = useFinanceStore()

const ym = yearMonthNow()
const budgetInput = ref(budgetForYearMonth(ym))

const newCategoryLabel = ref('')
const categoryMsg = ref('')

const newPmLabel = ref('')
const newPmType = ref<PaymentMethodType>('card')
const paymentMsg = ref('')

const paymentTypeOptions: { value: PaymentMethodType, label: string }[] = [
  { value: 'cash', label: PAYMENT_TYPE_LABELS.cash },
  { value: 'card', label: PAYMENT_TYPE_LABELS.card },
  { value: 'emoney', label: PAYMENT_TYPE_LABELS.emoney },
  { value: 'debit', label: PAYMENT_TYPE_LABELS.debit },
  { value: 'bank', label: PAYMENT_TYPE_LABELS.bank },
  { value: 'other', label: PAYMENT_TYPE_LABELS.other }
]

/** 行ごとの編集用ラベル（表示と同期） */
const categoryDrafts = ref<Record<string, string>>({})
const paymentDrafts = ref<Record<string, { label: string, type: PaymentMethodType }>>({})

function syncCategoryDrafts () {
  const next: Record<string, string> = { ...categoryDrafts.value }
  for (const c of state.value.categories) {
    if (next[c.id] === undefined) {
      next[c.id] = c.label
    }
  }
  for (const id of Object.keys(next)) {
    if (!state.value.categories.some(c => c.id === id)) {
      delete next[id]
    }
  }
  categoryDrafts.value = next
}

function syncPaymentDrafts () {
  const next: Record<string, { label: string, type: PaymentMethodType }> = { ...paymentDrafts.value }
  for (const p of state.value.paymentMethods) {
    if (next[p.id] === undefined) {
      next[p.id] = { label: p.label, type: p.type }
    }
  }
  for (const id of Object.keys(next)) {
    if (!state.value.paymentMethods.some(p => p.id === id)) {
      delete next[id]
    }
  }
  paymentDrafts.value = next
}

watch(() => state.value.categories, () => syncCategoryDrafts(), { deep: true, immediate: true })
watch(() => state.value.paymentMethods, () => syncPaymentDrafts(), { deep: true, immediate: true })

function saveBudget () {
  const n = Number(budgetInput.value)
  if (!Number.isFinite(n) || n < 0) { return }
  setMonthlyBudget(ym, Math.round(n))
  budgetInput.value = budgetForYearMonth(ym)
}

function onAddCategory () {
  categoryMsg.value = ''
  const r = addCategory(newCategoryLabel.value)
  if (r.ok) {
    newCategoryLabel.value = ''
    categoryMsg.value = 'カテゴリを追加しました。'
  } else {
    categoryMsg.value = r.reason
  }
}

function onSaveCategory (id: string) {
  categoryMsg.value = ''
  const label = categoryDrafts.value[id] ?? ''
  const r = updateCategory(id, label)
  categoryMsg.value = r.ok ? '保存しました。' : (r.reason ?? '保存できませんでした')
}

function onRemoveCategory (id: string) {
  categoryMsg.value = ''
  const r = removeCategory(id)
  categoryMsg.value = r.ok ? '削除しました。' : (r.reason ?? '削除できませんでした')
}

function onAddPayment () {
  paymentMsg.value = ''
  const r = addPaymentMethod(newPmType.value, newPmLabel.value)
  if (r.ok) {
    newPmLabel.value = ''
    paymentMsg.value = '支払い方法を追加しました。'
  } else {
    paymentMsg.value = r.reason
  }
}

function onSavePayment (id: string) {
  paymentMsg.value = ''
  const d = paymentDrafts.value[id]
  if (!d) { return }
  const r = updatePaymentMethod(id, { label: d.label, type: d.type })
  paymentMsg.value = r.ok ? '保存しました。' : (r.reason ?? '保存できませんでした')
}

function onRemovePayment (id: string) {
  paymentMsg.value = ''
  const r = removePaymentMethod(id)
  paymentMsg.value = r.ok ? '削除しました。' : (r.reason ?? '削除できませんでした')
}
</script>

<template>
  <div v-if="!remoteReady" class="page">
    <p class="loading">データを読み込み中です…</p>
  </div>
  <div v-else class="page">
    <h1 class="title">設定</h1>

    <section class="block">
      <h2 class="h2">今月の予算（円）</h2>
      <p class="meta">{{ ym }} の月次予算を変更できます。</p>
      <div class="row">
        <input
          v-model.number="budgetInput"
          type="number"
          min="0"
          step="1000"
          class="input"
        >
        <button type="button" class="btn" @click="saveBudget">保存</button>
      </div>
    </section>

    <section class="block">
      <h2 class="h2">支出カテゴリ</h2>
      <p class="meta">名前の変更・追加・削除（使用中のカテゴリは削除できません）。最低1つ必要です。</p>

      <ul class="list">
        <li v-for="c in state.categories" :key="c.id" class="list-item list-item-edit">
          <div class="edit-row">
            <input
              v-model="categoryDrafts[c.id]"
              type="text"
              class="input input-grow"
              maxlength="80"
            >
            <button type="button" class="btn btn-small" @click="onSaveCategory(c.id)">保存</button>
            <button
              type="button"
              class="btn btn-small btn-muted"
              :disabled="categoryUseCount(c.id) > 0 || state.categories.length <= 1"
              @click="onRemoveCategory(c.id)"
            >
              削除
            </button>
          </div>
          <p v-if="categoryUseCount(c.id) > 0" class="use-count">
            {{ categoryUseCount(c.id) }} 件の支出で使用中
          </p>
        </li>
      </ul>

      <div class="add-row">
        <input
          v-model="newCategoryLabel"
          type="text"
          class="input input-grow"
          placeholder="新しいカテゴリ名"
          maxlength="80"
        >
        <button type="button" class="btn" @click="onAddCategory">追加</button>
      </div>
      <p v-if="categoryMsg" class="field-msg">{{ categoryMsg }}</p>
    </section>

    <section class="block">
      <h2 class="h2">支払い方法</h2>
      <p class="meta">表示名・種類の変更・追加・削除（使用中は削除できません）。最低1つ必要です。</p>

      <ul class="list">
        <li v-for="p in state.paymentMethods" :key="p.id" class="list-item list-item-edit">
          <div class="edit-row edit-row-wrap">
            <input
              v-if="paymentDrafts[p.id]"
              v-model="paymentDrafts[p.id].label"
              type="text"
              class="input input-grow"
              maxlength="80"
            >
            <select
              v-if="paymentDrafts[p.id]"
              v-model="paymentDrafts[p.id].type"
              class="input input-type"
            >
              <option v-for="opt in paymentTypeOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <button type="button" class="btn btn-small" @click="onSavePayment(p.id)">保存</button>
            <button
              type="button"
              class="btn btn-small btn-muted"
              :disabled="paymentUseCount(p.id) > 0 || state.paymentMethods.length <= 1"
              @click="onRemovePayment(p.id)"
            >
              削除
            </button>
          </div>
          <p v-if="paymentUseCount(p.id) > 0" class="use-count">
            {{ paymentUseCount(p.id) }} 件の支出で使用中
          </p>
        </li>
      </ul>

      <div class="add-row add-row-wrap">
        <input
          v-model="newPmLabel"
          type="text"
          class="input input-grow"
          placeholder="表示名（例: 〇〇カード）"
          maxlength="80"
        >
        <select v-model="newPmType" class="input input-type">
          <option v-for="opt in paymentTypeOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
        <button type="button" class="btn" @click="onAddPayment">追加</button>
      </div>
      <p v-if="paymentMsg" class="field-msg">{{ paymentMsg }}</p>
    </section>

    <p class="nav">
      <NuxtLink to="/budget">予算サマリーへ</NuxtLink>
      ·
      <NuxtLink to="/expenses">支出一覧</NuxtLink>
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
  margin: 0 0 1rem;
  font-size: 1.35rem;
}

.block {
  margin-bottom: 1.25rem;
  padding: 1rem 1.25rem;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}

.h2 {
  margin: 0 0 0.35rem;
  font-size: 1rem;
  color: var(--hirono-blue);
}

.meta {
  margin: 0 0 0.75rem;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.input {
  width: 100%;
  max-width: 14rem;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 1rem;
}

.input-grow {
  max-width: none;
  flex: 1;
  min-width: 0;
}

.input-type {
  max-width: 10rem;
  flex-shrink: 0;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 8px;
  background: var(--hirono-blue);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn:hover {
  background: var(--hirono-blue-light);
}

.btn-small {
  padding: 0.35rem 0.65rem;
  font-size: 0.85rem;
}

.btn-muted {
  background: #94a3b8;
}

.btn-muted:hover:not(:disabled) {
  background: #64748b;
}

.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.list {
  list-style: none;
  margin: 0 0 0.75rem;
  padding: 0;
}

.list-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.95rem;
}

.list-item:last-child {
  border-bottom: none;
}

.list-item-edit {
  padding-bottom: 0.25rem;
}

.edit-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.edit-row-wrap {
  align-items: flex-start;
}

.use-count {
  margin: 0.35rem 0 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.add-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-top: 0.5rem;
}

.add-row-wrap {
  align-items: flex-start;
}

.field-msg {
  margin: 0.5rem 0 0;
  font-size: 0.85rem;
  color: var(--hirono-green);
}

.nav {
  font-size: 0.9rem;
}

.nav a {
  color: var(--hirono-blue);
}
</style>
