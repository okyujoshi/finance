<script setup lang="ts">
const user = useSupabaseUser()
const supabase = useSupabaseClient()
const route = useRoute()

const isBarePage = computed(() => route.path === '/login' || route.path === '/gate')

async function signOut () {
  await supabase.auth.signOut()
  await navigateTo('/login')
}

const displayName = computed(() => {
  const email = user.value?.email ?? ''
  if (email.includes('yoshiko')) { return 'よしこ' }
  if (email.includes('toru')) { return 'とる' }
  if (email.includes('hf@') || email.startsWith('hf')) { return 'hf' }
  return email.split('@')[0] || 'ユーザー'
})
</script>

<template>
  <div class="layout">
    <header v-if="!isBarePage" class="site-header">
      <div class="header-inner">
        <NuxtLink to="/" class="logo">
          <span class="logo-text">FINANCE</span>
        </NuxtLink>
        <nav class="nav">
          <NuxtLink to="/" class="nav-link">トップ</NuxtLink>
          <NuxtLink to="/budget" class="nav-link">予算</NuxtLink>
          <NuxtLink to="/expenses" class="nav-link">支出</NuxtLink>
          <NuxtLink to="/settings" class="nav-link">設定</NuxtLink>
          <NuxtLink to="/about" class="nav-link">このサービスについて</NuxtLink>
        </nav>
        <div class="auth-area">
          <span class="user-label">{{ displayName }}</span>
          <button type="button" class="btn-header btn-outline" @click="signOut">
            ログアウト
          </button>
        </div>
      </div>
    </header>

    <main class="main" :class="{ 'main-full': isBarePage }">
      <NuxtPage />
    </main>

    <footer v-if="!isBarePage" class="site-footer">
      <div class="footer-inner">
        <NuxtLink to="/" class="footer-logo">FINANCE</NuxtLink>
        <p class="footer-tagline">家族の家計をまとめる · Nuxt + Supabase · 個人利用</p>
        <div class="footer-links">
          <NuxtLink to="/">トップ</NuxtLink>
          <NuxtLink to="/budget">予算</NuxtLink>
          <NuxtLink to="/expenses">支出</NuxtLink>
          <NuxtLink to="/settings">設定</NuxtLink>
          <NuxtLink to="/about">このサービスについて</NuxtLink>
        </div>
        <p class="footer-copy">© 2026 FINANCE</p>
      </div>
    </footer>
  </div>
</template>

<style>
:root {
  --hirono-blue: #2d8fbf;
  --hirono-blue-light: #5aadd9;
  --hirono-blue-dim: rgba(45, 143, 191, 0.12);
  --hirono-green: #3a9b4a;
  --hirono-green-light: #52b563;
  --hirono-green-dim: rgba(58, 155, 74, 0.1);
  --border-subtle: #e2e8f0;
  --bg-page: #eef2f6;
  --bg-card: #ffffff;
  --text-primary: #1e293b;
  --text-muted: #64748b;
}

.layout {
  min-height: 100vh;
  background:
    linear-gradient(135deg, rgba(45, 143, 191, 0.06) 0%, transparent 40%),
    linear-gradient(225deg, rgba(58, 155, 74, 0.05) 0%, transparent 45%),
    linear-gradient(180deg, #eef6f9 0%, #eaf4f0 35%, #e8f2ec 65%, #eef6f0 100%);
  color: var(--text-primary);
  font-family: 'Segoe UI', system-ui, sans-serif;
  display: flex;
  flex-direction: column;
}

.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border-subtle);
}

.site-header::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--hirono-blue) 0%, var(--hirono-green) 100%);
}

.header-inner {
  max-width: 960px;
  margin: 0 auto;
  padding: 0.75rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.logo {
  text-decoration: none;
  color: inherit;
  font-weight: 700;
  font-size: 1.1rem;
}

.logo:hover .logo-text {
  color: var(--hirono-blue);
}

.nav {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.nav-link {
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.95rem;
  padding: 0.35rem 0.5rem;
  border-radius: 6px;
}

.nav-link:hover {
  color: var(--text-primary);
}

.nav-link.router-link-active {
  color: var(--hirono-blue);
  font-weight: 600;
}

.auth-area {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.user-label {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}

.btn-header {
  padding: 0.45rem 0.9rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, background 0.2s;
}

.btn-outline {
  background: transparent;
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
}

.btn-outline:hover {
  color: var(--hirono-blue);
  border-color: var(--hirono-blue-light);
}

.main {
  flex: 1;
}

.main-full {
  display: flex;
  flex-direction: column;
}

.site-footer {
  border-top: 1px solid var(--border-subtle);
  background: linear-gradient(180deg, var(--bg-card) 0%, #f8faf8 100%);
}

.footer-inner {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  text-align: center;
}

.footer-logo {
  display: block;
  font-weight: 700;
  font-size: 1rem;
  color: var(--text-primary);
  text-decoration: none;
  margin-bottom: 0.25rem;
}

.footer-logo:hover {
  color: var(--hirono-blue);
}

.footer-tagline {
  margin: 0 0 1rem;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.footer-links {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.footer-links a {
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.9rem;
}

.footer-links a:hover {
  color: var(--hirono-blue);
}

.footer-copy {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>
