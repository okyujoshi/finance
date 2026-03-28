<template>
  <div class="page-about">
    <article class="about-card">
      <h1>このサービスについて</h1>
      <p>
        <strong>FINANCE</strong> は、家族の家計管理を支援するための個人用アプリケーションです。
        Nuxt（Vue）と Supabase で動き、ログイン後はクラウドにデータを保存します。
      </p>
      <p>
        機能は段階的に追加する想定です。
      </p>
    </article>
  </div>
</template>

<style scoped>
.page-about {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1.5rem 3rem;
}

.about-card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.05);
}

.about-card h1 {
  margin: 0 0 1rem;
  font-size: 1.5rem;
  color: var(--text-primary);
}

.about-card p {
  margin: 0 0 1rem;
  line-height: 1.7;
  color: var(--text-muted);
  font-size: 1rem;
}

.about-card p:last-child {
  margin-bottom: 0;
}
</style>
