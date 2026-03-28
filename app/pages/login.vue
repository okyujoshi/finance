<script setup lang="ts">
definePageMeta({
  layout: false
})

const supabase = useSupabaseClient()
const { public: pub } = useRuntimeConfig()

type ProfileKey = 'yoshiko' | 'toru' | 'hf'

const profiles: { key: ProfileKey, label: string, hint: string }[] = [
  { key: 'yoshiko', label: 'よしこ', hint: 'パスワード: yoshiko（Supabase で設定したもの）' },
  { key: 'toru', label: 'とる', hint: 'パスワード: toru' },
  { key: 'hf', label: 'hf', hint: 'パスワード: hf' }
]

const emailByKey: Record<ProfileKey, string> = {
  yoshiko: pub.authEmailYoshiko as string,
  toru: pub.authEmailToru as string,
  hf: pub.authEmailHf as string
}

const selected = ref<ProfileKey>('yoshiko')
const password = ref('')
const message = ref('')
const loading = ref(false)

async function submit () {
  message.value = ''
  loading.value = true
  try {
    const email = emailByKey[selected.value]
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: password.value
    })
    if (error) { throw error }
    await navigateTo('/budget')
  } catch (e: unknown) {
    message.value = (e as { message?: string })?.message ?? 'ログインに失敗しました'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="card">
      <h1 class="title">FINANCE</h1>
      <p class="lead">家族用アカウントを選んでログインしてください。</p>

      <form class="form" @submit.prevent="submit">
        <label class="field">
          <span class="label">だれとして入る？</span>
          <select v-model="selected" class="input">
            <option v-for="p in profiles" :key="p.key" :value="p.key">
              {{ p.label }}
            </option>
          </select>
        </label>
        <p class="hint">{{ profiles.find(p => p.key === selected)?.hint }}</p>

        <label class="field">
          <span class="label">パスワード</span>
          <input
            v-model="password"
            type="password"
            class="input"
            required
            autocomplete="current-password"
          >
        </label>

        <p v-if="message" class="msg">{{ message }}</p>

        <button type="submit" class="btn" :disabled="loading">
          {{ loading ? 'ログイン中…' : 'ログイン' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background:
    linear-gradient(135deg, rgba(45, 143, 191, 0.08) 0%, transparent 45%),
    linear-gradient(225deg, rgba(58, 155, 74, 0.06) 0%, transparent 45%),
    #eef6f0;
}

.card {
  width: 100%;
  max-width: 400px;
  padding: 1.75rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
}

.title {
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
  letter-spacing: 0.06em;
  color: #1e293b;
}

.lead {
  margin: 0 0 1.25rem;
  font-size: 0.95rem;
  color: #64748b;
  line-height: 1.5;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.label {
  font-size: 0.85rem;
  color: #64748b;
}

.input {
  padding: 0.55rem 0.65rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
}

.hint {
  margin: -0.25rem 0 0.25rem;
  font-size: 0.8rem;
  color: #64748b;
  line-height: 1.4;
}

.msg {
  margin: 0;
  font-size: 0.85rem;
  color: #b45309;
}

.btn {
  margin-top: 0.25rem;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 10px;
  background: #2d8fbf;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}

.btn:hover:not(:disabled) {
  background: #5aadd9;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}
</style>
