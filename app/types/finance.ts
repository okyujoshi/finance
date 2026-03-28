export type PaymentMethodType = 'cash' | 'card' | 'emoney' | 'debit' | 'bank' | 'other'

/** 支出カテゴリ（ユーザーが設定で追加・改名・削除可能） */
export interface ExpenseCategory {
  id: string
  label: string
  updatedAt: string
}

export interface PaymentMethod {
  id: string
  type: PaymentMethodType
  label: string
  updatedAt: string
}

export interface Expense {
  id: string
  date: string
  amountYen: number
  categoryId: string
  paymentMethodId: string
  memo: string
  updatedAt: string
}

export interface FinanceState {
  expenses: Expense[]
  paymentMethods: PaymentMethod[]
  categories: ExpenseCategory[]
  /** `YYYY-MM` -> 予算（円） */
  monthlyBudgets: Record<string, number>
}
