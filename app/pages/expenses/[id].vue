<script setup lang="ts">
const route = useRoute()
const id = computed(() => String(route.params.id ?? ''))

const {
  state,
  getExpenseById,
  updateExpense,
  yearMonthNow,
  remoteReady
} = useFinanceStore()

const pending = ref(true)

const amount = ref('')
const categoryId = ref('')
const paymentMethodId = ref('')
const memo = ref('')
const date = ref('')

function loadFromStore (): boolean {
  const e = getExpenseById(id.value)
  if (!e) {
    return false
  }
  amount.value = String(e.amountYen)
  categoryId.value = e.categoryId
  paymentMethodId.value = e.paymentMethodId
  memo.value = e.memo
  date.value = e.date
  return true
}

watch(
  [remoteReady, id],
  () => {
    if (!remoteReady.value) { return }
    if (!loadFromStore()) {
      navigateTo('/expenses')
      return
    }
    pending.value = false
  },
  { immediate: true }
)

watch(
  () => state.value.paymentMethods,
  (list) => {
    if (list.length && !list.some(p => p.id === paymentMethodId.value)) {
      paymentMethodId.value = list[0].id
    }
  },
  { deep: true, immediate: true }
)

watch(
  () => state.value.categories,
  (list) => {
    if (list.length && !list.some(c => c.id === categoryId.value)) {
      categoryId.value = list[0].id
    }
  },
  { deep: true, immediate: true }
)

async function submit () {
  const n = Number(amount.value)
  if (!Number.isFinite(n) || n < 1) { return }

  const r = updateExpense(id.value, {
    date: date.value,
    amountYen: Math.round(n),
    categoryId: categoryId.value,
    paymentMethodId: paymentMethodId.value,
    memo: memo.value.trim()
  })
  if (r.ok) {
    await navigateTo('/expenses')
  }
}
</script>

<template>
  <div class="page">
    <template v-if="pending">
      <p class="pending">読み込み中…</p>
    </template>
    <template v-else>
      <h1 class="title">支出を編集</h1>

      <form class="form" @submit.prevent="submit">
        <label class="field">
          <span class="label">日付</span>
          <input v-model="date" type="date" class="input" required>
        </label>
        <label class="field">
          <span class="label">金額（円）</span>
          <input
            v-model="amount"
            type="number"
            min="1"
            step="1"
            class="input"
            required
            inputmode="numeric"
          >
        </label>
        <label class="field">
          <span class="label">カテゴリ</span>
          <select v-model="categoryId" class="input">
            <option
              v-for="c in state.categories"
              :key="c.id"
              :value="c.id"
            >
              {{ c.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span class="label">支払い方法</span>
          <select v-model="paymentMethodId" class="input">
            <option
              v-for="p in state.paymentMethods"
              :key="p.id"
              :value="p.id"
            >
              {{ p.label }}
            </option>
          </select>
        </label>
        <label class="field">
          <span class="label">メモ（任意・長文可）</span>
          <textarea
            v-model="memo"
            class="input textarea"
            rows="4"
            maxlength="5000"
          />
          <span class="char-count">{{ memo.length }} / 5000</span>
        </label>
        <div class="actions">
          <button type="submit" class="btn">保存して一覧へ</button>
          <NuxtLink to="/expenses" class="btn btn-secondary">キャンセル</NuxtLink>
        </div>
      </form>

      <p class="back">
        <NuxtLink to="/budget">今月の予算（{{ yearMonthNow() }}）</NuxtLink>
        ·
        <NuxtLink to="/settings">設定</NuxtLink>
      </p>
    </template>
  </div>
</template>

<style scoped>
.page {
  max-width: 420px;
  margin: 0 auto;
  padding: 1.5rem;
}

.pending {
  color: var(--text-muted);
}
.title {
  margin: 0 0 1rem;
  font-size: 1.35rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-bottom: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.9rem;
}

.label {
  color: var(--text-muted);
}

.input {
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 1rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-top: 0.25rem;
}

.btn {
  padding: 0.55rem 1rem;
  border: none;
  border-radius: 10px;
  background: var(--hirono-blue);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.95rem;
  text-decoration: none;
  display: inline-block;
}

.btn:hover {
  background: var(--hirono-blue-light);
}

.btn-secondary {
  background: #fff;
  color: var(--text-primary);
  border: 1px solid var(--border-subtle);
}

.btn-secondary:hover {
  border-color: var(--hirono-blue-light);
  color: var(--hirono-blue);
}

.textarea {
  min-height: 5rem;
  resize: vertical;
  line-height: 1.45;
}

.char-count {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.back {
  font-size: 0.9rem;
}

.back a {
  color: var(--hirono-blue);
}
</style>
