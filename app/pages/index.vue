<template>
  <div class="page-home">
    <section class="hero-card">
      <p class="hero-badge">個人・家族向け</p>
      <h1 class="hero-title">FINANCE</h1>
      <p class="hero-lead">
        家計の記録と把握のための小さなアプリです。ログイン後、Supabase にデータを保存するので複数の端末から同じ内容を使えます。
      </p>
      <div class="hero-actions">
        <NuxtLink to="/budget" class="btn-hero-primary">
          今月の予算を見る
        </NuxtLink>
        <NuxtLink to="/expenses/new" class="btn-hero-secondary">
          支出を追加
        </NuxtLink>
      </div>
    </section>

    <section class="info-grid">
      <article class="info-card">
        <h2>目的</h2>
        <p>支出・予算の整理など、家庭内で使う前提の機能をこれから足していきます。</p>
      </article>
      <article class="info-card">
        <h2>プライバシー</h2>
        <p>公開サービスではなく、個人利用を想定しています。データはあなたの Supabase プロジェクトに保存されます。</p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.page-home {
  max-width: 960px;
  margin: 0 auto;
  padding: 2rem 1.5rem 3rem;
}

.hero-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 2rem 2rem 2.25rem;
  box-shadow: 0 8px 32px rgba(45, 143, 191, 0.08);
  margin-bottom: 2rem;
}

.hero-badge {
  margin: 0 0 0.75rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--hirono-green);
  letter-spacing: 0.02em;
}

.hero-title {
  margin: 0 0 0.75rem;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--text-primary);
}

.hero-lead {
  margin: 0 0 1.5rem;
  font-size: 1.05rem;
  line-height: 1.65;
  color: var(--text-muted);
  max-width: 36rem;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-hero-primary {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  border-radius: 10px;
  border: none;
  background: var(--hirono-blue);
  color: #fff;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-hero-primary:hover {
  background: var(--hirono-blue-light);
}

.btn-hero-secondary {
  display: inline-block;
  padding: 0.6rem 1.2rem;
  border-radius: 10px;
  border: 1px solid var(--border-subtle);
  background: #fff;
  color: var(--text-primary);
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s;
}

.btn-hero-secondary:hover {
  border-color: var(--hirono-blue-light);
  color: var(--hirono-blue);
}

.info-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
}

@media (min-width: 640px) {
  .info-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.info-card {
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 1.25rem 1.5rem;
}

.info-card h2 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
  color: var(--hirono-blue);
}

.info-card p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.55;
  color: var(--text-muted);
}
</style>
