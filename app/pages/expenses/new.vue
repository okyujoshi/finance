<script setup lang="ts">
const {
  state,
  yearMonthNow,
  addExpense,
  remoteReady
} = useFinanceStore()

const amount = ref('')
const categoryId = ref(state.value.categories[0]?.id ?? '')
const paymentMethodId = ref(state.value.paymentMethods[0]?.id ?? '')
const memo = ref('')
const date = ref(new Date().toISOString().slice(0, 10))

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
  if (!remoteReady.value) { return }
  const n = Number(amount.value)
  if (!Number.isFinite(n) || n < 1) { return }

  addExpense({
    date: date.value,
    amountYen: Math.round(n),
    categoryId: categoryId.value,
    paymentMethodId: paymentMethodId.value,
    memo: memo.value.trim()
  })
  await navigateTo('/expenses')
}
</script>

<template>
  <div v-if="!remoteReady" class="page">
    <p class="loading">データを読み込み中です…</p>
  </div>
  <div v-else class="page">
    <h1 class="title">支出を追加</h1>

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
          placeholder="店名・品目・メモなど（一覧では省略表示し、行をクリックで全文表示）"
        />
        <span class="char-count">{{ memo.length }} / 5000</span>
      </label>
      <button type="submit" class="btn" :disabled="!remoteReady">保存</button>
    </form>

    <p class="back">
      <NuxtLink to="/expenses">一覧に戻る</NuxtLink>
      ·
      <NuxtLink to="/budget">今月の予算（{{ yearMonthNow() }}）</NuxtLink>
      ·
      <NuxtLink to="/settings">カテゴリ・支払いを編集</NuxtLink>
    </p>
  </div>
</template>

<style scoped>
.page {
  max-width: 420px;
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

.btn {
  margin-top: 0.25rem;
  padding: 0.55rem 1rem;
  border: none;
  border-radius: 10px;
  background: var(--hirono-blue);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

.btn:hover {
  background: var(--hirono-blue-light);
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
