import type { Expense, ExpenseCategory, FinanceState, PaymentMethod, PaymentMethodType } from '~/types/finance'

const STORAGE_KEY = 'finance:v2'
const REMOTE_DEBOUNCE_MS = 800

export const PAYMENT_TYPE_LABELS: Record<PaymentMethod['type'], string> = {
  cash: '現金',
  card: 'クレジット',
  emoney: '電子マネー',
  debit: 'デビット',
  bank: '口座・振替',
  other: 'その他'
}

function isoNow (): string {
  return new Date().toISOString()
}

function newId (): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
}

/** ローカル日付基準の YYYY-MM */
export function yearMonthFromDate (d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function yearMonthNow (): string {
  return yearMonthFromDate(new Date())
}

export function formatYen (n: number): string {
  return `${n.toLocaleString('ja-JP')}円`
}

function defaultCategories (): ExpenseCategory[] {
  const t = isoNow()
  return [
    { id: 'fuel', label: 'ガソリン', updatedAt: t },
    { id: 'transport', label: '交通費', updatedAt: t },
    { id: 'groceries', label: '食料・日用品', updatedAt: t },
    { id: 'sub_monthly', label: '月額サブスク', updatedAt: t },
    { id: 'sub_annual', label: '年額サブスク', updatedAt: t }
  ]
}

function createDummyState (): FinanceState {
  const t = isoNow()
  const ym = yearMonthNow()
  const categories = defaultCategories()

  const pmRakuten: PaymentMethod = {
    id: 'pm_rakuten',
    type: 'card',
    label: '楽天カード',
    updatedAt: t
  }
  const pmMitsui: PaymentMethod = {
    id: 'pm_mitsui',
    type: 'card',
    label: '三井住友カード（ゴールド）',
    updatedAt: t
  }
  const pmSuica: PaymentMethod = {
    id: 'pm_suica',
    type: 'emoney',
    label: 'Suica',
    updatedAt: t
  }
  const pmPayPay: PaymentMethod = {
    id: 'pm_paypay',
    type: 'emoney',
    label: 'PayPay',
    updatedAt: t
  }
  const pmCash: PaymentMethod = {
    id: 'pm_cash',
    type: 'cash',
    label: '現金',
    updatedAt: t
  }
  const pmBank: PaymentMethod = {
    id: 'pm_bank_main',
    type: 'bank',
    label: 'メイン口座（引き落とし）',
    updatedAt: t
  }

  const paymentMethods = [pmRakuten, pmMitsui, pmSuica, pmPayPay, pmCash, pmBank]

  const expenses: Expense[] = [
    {
      id: newId(),
      date: `${ym}-28`,
      amountYen: 5280,
      categoryId: 'groceries',
      paymentMethodId: pmRakuten.id,
      memo: 'スーパー○○',
      updatedAt: t
    },
    {
      id: newId(),
      date: `${ym}-27`,
      amountYen: 4200,
      categoryId: 'fuel',
      paymentMethodId: pmMitsui.id,
      memo: '給油',
      updatedAt: t
    },
    {
      id: newId(),
      date: `${ym}-26`,
      amountYen: 780,
      categoryId: 'transport',
      paymentMethodId: pmSuica.id,
      memo: '電車通勤',
      updatedAt: t
    },
    {
      id: newId(),
      date: `${ym}-25`,
      amountYen: 2180,
      categoryId: 'groceries',
      paymentMethodId: pmPayPay.id,
      memo: 'コンビニ',
      updatedAt: t
    },
    {
      id: newId(),
      date: `${ym}-24`,
      amountYen: 1200,
      categoryId: 'transport',
      paymentMethodId: pmCash.id,
      memo: '駐車場',
      updatedAt: t
    },
    {
      id: newId(),
      date: `${ym}-05`,
      amountYen: 980,
      categoryId: 'sub_monthly',
      paymentMethodId: pmBank.id,
      memo: '動画配信（月額）',
      updatedAt: t
    },
    {
      id: newId(),
      date: `${ym}-01`,
      amountYen: 1000,
      categoryId: 'sub_annual',
      paymentMethodId: pmRakuten.id,
      memo: '年額サブスク（見かけ月額按分）',
      updatedAt: t
    }
  ]

  return {
    expenses,
    paymentMethods,
    categories,
    monthlyBudgets: {
      [ym]: 200000
    }
  }
}

export function normalizeFinanceState (raw: unknown): FinanceState | null {
  if (!raw || typeof raw !== 'object') { return null }
  const v = raw as Partial<FinanceState>
  if (!Array.isArray(v.expenses) || !Array.isArray(v.paymentMethods)) {
    return null
  }
  const categories = Array.isArray(v.categories) && v.categories.length > 0
    ? v.categories as ExpenseCategory[]
    : defaultCategories()
  return {
    expenses: v.expenses,
    paymentMethods: v.paymentMethods,
    categories,
    monthlyBudgets: typeof v.monthlyBudgets === 'object' && v.monthlyBudgets !== null
      ? v.monthlyBudgets
      : {}
  }
}

function parseState (raw: string): FinanceState | null {
  try {
    const v = JSON.parse(raw)
    return normalizeFinanceState(v)
  } catch {
    return null
  }
}

export function useFinanceStore () {
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()

  const state = useState<FinanceState>('finance-store-v1', () => structuredClone(createDummyState()))
  const remoteReady = ref(false)
  const remoteLoading = ref(false)
  let remoteSaveTimer: ReturnType<typeof setTimeout> | null = null

  function persistLocalSnapshot () {
    if (!import.meta.client) { return }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
    } catch {
      /* ignore */
    }
  }

  function readLocalSnapshot (): FinanceState | null {
    if (!import.meta.client) { return null }
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('finance:v1')
    if (!raw) { return null }
    return parseState(raw)
  }

  async function saveToRemote () {
    const uid = user.value?.id
    if (!uid || !remoteReady.value) { return }
    const payload = JSON.parse(JSON.stringify(state.value)) as Record<string, unknown>
    const { error } = await supabase
      .from('user_finance_state')
      .upsert(
        {
          user_id: uid,
          state: payload,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id' }
      )
    if (error) {
      console.error('[finance] save to Supabase failed', error)
    }
  }

  function scheduleRemoteSave () {
    if (!import.meta.client || !user.value) { return }
    if (remoteSaveTimer) { clearTimeout(remoteSaveTimer) }
    remoteSaveTimer = setTimeout(() => {
      remoteSaveTimer = null
      saveToRemote()
    }, REMOTE_DEBOUNCE_MS)
  }

  async function loadFromRemote () {
    const uid = user.value?.id
    if (!uid || !import.meta.client) {
      remoteReady.value = false
      return
    }
    remoteLoading.value = true
    remoteReady.value = false

    const { data, error } = await supabase
      .from('user_finance_state')
      .select('state')
      .eq('user_id', uid)
      .maybeSingle()

    remoteLoading.value = false

    if (error) {
      console.error('[finance] load from Supabase failed', error)
      remoteReady.value = true
      return
    }

    if (data?.state) {
      const n = normalizeFinanceState(data.state)
      if (n) {
        state.value = n
      }
    } else {
      const local = readLocalSnapshot()
      state.value = local ?? structuredClone(createDummyState())
      await saveToRemote()
    }

    remoteReady.value = true
  }

  if (import.meta.client) {
    watch(
      user,
      async (u) => {
        if (u) {
          await loadFromRemote()
        } else {
          remoteReady.value = false
          try {
            localStorage.removeItem(STORAGE_KEY)
            localStorage.removeItem('finance:v1')
          } catch {
            /* ignore */
          }
          state.value = structuredClone(createDummyState())
        }
      },
      { immediate: true }
    )

    watch(
      state,
      () => {
        if (!user.value || !remoteReady.value) { return }
        scheduleRemoteSave()
        persistLocalSnapshot()
      },
      { deep: true }
    )
  }

  function expensesForYearMonth (ym: string): Expense[] {
    return state.value.expenses.filter(e => e.date.startsWith(ym))
  }

  function totalForYearMonth (ym: string): number {
    return expensesForYearMonth(ym).reduce((s, e) => s + e.amountYen, 0)
  }

  function budgetForYearMonth (ym: string): number {
    return state.value.monthlyBudgets[ym] ?? 200000
  }

  function categoryLabel (id: string): string {
    const c = state.value.categories.find(x => x.id === id)
    return c?.label ?? '（不明なカテゴリ）'
  }

  function totalsByCategory (ym: string): { categoryId: string, label: string, yen: number }[] {
    const exp = expensesForYearMonth(ym)
    const rows: { categoryId: string, label: string, yen: number }[] = []
    for (const c of state.value.categories) {
      const yen = exp.filter(e => e.categoryId === c.id).reduce((s, e) => s + e.amountYen, 0)
      rows.push({ categoryId: c.id, label: c.label, yen })
    }
    const known = new Set(state.value.categories.map(c => c.id))
    const orphanIds = [...new Set(exp.filter(e => !known.has(e.categoryId)).map(e => e.categoryId))]
    for (const oid of orphanIds) {
      const yen = exp.filter(e => e.categoryId === oid).reduce((s, e) => s + e.amountYen, 0)
      rows.push({ categoryId: oid, label: `（削除済み: ${oid.slice(0, 8)}…）`, yen })
    }
    return rows
  }

  function categoryUseCount (categoryId: string): number {
    return state.value.expenses.filter(e => e.categoryId === categoryId).length
  }

  function paymentUseCount (paymentMethodId: string): number {
    return state.value.expenses.filter(e => e.paymentMethodId === paymentMethodId).length
  }

  function paymentLabel (id: string): string {
    const p = state.value.paymentMethods.find(x => x.id === id)
    return p?.label ?? id
  }

  function addExpense (input: Omit<Expense, 'id' | 'updatedAt'>): Expense {
    const row: Expense = {
      ...input,
      id: newId(),
      updatedAt: isoNow()
    }
    state.value.expenses = [row, ...state.value.expenses]
    return row
  }

  function getExpenseById (id: string): Expense | undefined {
    return state.value.expenses.find(e => e.id === id)
  }

  function updateExpense (
    id: string,
    patch: Partial<Pick<Expense, 'date' | 'amountYen' | 'categoryId' | 'paymentMethodId' | 'memo'>>
  ): { ok: true } | { ok: false, reason: string } {
    const idx = state.value.expenses.findIndex(e => e.id === id)
    if (idx === -1) {
      return { ok: false, reason: '支出が見つかりません' }
    }
    const cur = state.value.expenses[idx]
    const amountYen = patch.amountYen !== undefined
      ? Math.max(1, Math.round(patch.amountYen))
      : cur.amountYen
    const next: Expense = {
      ...cur,
      date: patch.date ?? cur.date,
      amountYen,
      categoryId: patch.categoryId ?? cur.categoryId,
      paymentMethodId: patch.paymentMethodId ?? cur.paymentMethodId,
      memo: patch.memo !== undefined ? patch.memo : cur.memo,
      updatedAt: isoNow()
    }
    const copy = [...state.value.expenses]
    copy[idx] = next
    state.value.expenses = copy
    return { ok: true }
  }

  function setMonthlyBudget (ym: string, amountYen: number) {
    state.value.monthlyBudgets = {
      ...state.value.monthlyBudgets,
      [ym]: Math.max(0, Math.round(amountYen))
    }
  }

  function sortedExpensesDesc (): Expense[] {
    return [...state.value.expenses].sort((a, b) => {
      if (a.date !== b.date) { return b.date.localeCompare(a.date) }
      return b.updatedAt.localeCompare(a.updatedAt)
    })
  }

  function trimLabel (s: string): string {
    return s.trim()
  }

  function addCategory (label: string): { ok: true, id: string } | { ok: false, reason: string } {
    const t = trimLabel(label)
    if (!t) { return { ok: false, reason: '名前を入力してください' } }
    const id = newId()
    const row: ExpenseCategory = { id, label: t, updatedAt: isoNow() }
    state.value.categories = [...state.value.categories, row]
    return { ok: true, id }
  }

  function updateCategory (id: string, label: string): { ok: boolean, reason?: string } {
    const t = trimLabel(label)
    if (!t) { return { ok: false, reason: '名前を入力してください' } }
    const idx = state.value.categories.findIndex(c => c.id === id)
    if (idx === -1) { return { ok: false, reason: '見つかりません' } }
    const next = [...state.value.categories]
    next[idx] = { ...next[idx], label: t, updatedAt: isoNow() }
    state.value.categories = next
    return { ok: true }
  }

  function removeCategory (id: string): { ok: boolean, reason?: string } {
    if (state.value.categories.length <= 1) {
      return { ok: false, reason: 'カテゴリは最低1つ必要です' }
    }
    if (categoryUseCount(id) > 0) {
      return { ok: false, reason: 'このカテゴリの支出があるため削除できません' }
    }
    state.value.categories = state.value.categories.filter(c => c.id !== id)
    return { ok: true }
  }

  function addPaymentMethod (type: PaymentMethodType, label: string): { ok: true, id: string } | { ok: false, reason: string } {
    const t = trimLabel(label)
    if (!t) { return { ok: false, reason: '名前を入力してください' } }
    const id = newId()
    const row: PaymentMethod = { id, type, label: t, updatedAt: isoNow() }
    state.value.paymentMethods = [...state.value.paymentMethods, row]
    return { ok: true, id }
  }

  function updatePaymentMethod (id: string, patch: { type?: PaymentMethodType, label?: string }): { ok: boolean, reason?: string } {
    const idx = state.value.paymentMethods.findIndex(p => p.id === id)
    if (idx === -1) { return { ok: false, reason: '見つかりません' } }
    const cur = state.value.paymentMethods[idx]
    const label = patch.label !== undefined ? trimLabel(patch.label) : cur.label
    if (!label) { return { ok: false, reason: '名前を入力してください' } }
    const type = patch.type ?? cur.type
    const next = [...state.value.paymentMethods]
    next[idx] = { ...cur, type, label, updatedAt: isoNow() }
    state.value.paymentMethods = next
    return { ok: true }
  }

  function removePaymentMethod (id: string): { ok: boolean, reason?: string } {
    if (state.value.paymentMethods.length <= 1) {
      return { ok: false, reason: '支払い方法は最低1つ必要です' }
    }
    if (paymentUseCount(id) > 0) {
      return { ok: false, reason: 'この支払い方法の支出があるため削除できません' }
    }
    state.value.paymentMethods = state.value.paymentMethods.filter(p => p.id !== id)
    return { ok: true }
  }

  return {
    state,
    remoteReady,
    remoteLoading,
    PAYMENT_TYPE_LABELS,
    yearMonthNow,
    formatYen,
    categoryLabel,
    expensesForYearMonth,
    totalForYearMonth,
    budgetForYearMonth,
    totalsByCategory,
    paymentLabel,
    categoryUseCount,
    paymentUseCount,
    addExpense,
    getExpenseById,
    updateExpense,
    setMonthlyBudget,
    sortedExpensesDesc,
    addCategory,
    updateCategory,
    removeCategory,
    addPaymentMethod,
    updatePaymentMethod,
    removePaymentMethod
  }
}
