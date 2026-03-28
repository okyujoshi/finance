<template>
  <div class="page-admin">
    <div class="card">
      <h1>管理</h1>
      <p>ログイン機能はいま無効化しています。管理者向けの機能は、認証を再度有効にしたあとにここへ追加できます。</p>
    </div>
  </div>
</template>

<style scoped>
.page-admin {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 2rem;
}

.card h1 {
  margin: 0 0 0.75rem;
  font-size: 1.35rem;
}

.card p {
  margin: 0;
  line-height: 1.65;
  color: var(--text-muted);
}
</style>
