// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/supabase'],
  nitro: {
    preset: 'vercel'
  },
  supabase: {
    redirect: false,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY
  },
  routeRules: {
    '/**': {
      headers: {
        'x-robots-tag': 'noindex, nofollow'
      }
    }
  },
  runtimeConfig: {
    /** 家族の合言葉（未設定ならサイトゲートは無効） */
    siteGatePassword: process.env.SITE_GATE_PASSWORD || '',
    public: {
      /** 管理用（任意） */
      adminEmail: '',
      /**
       * 家族ログイン用メール（Supabase Auth で同じメールのユーザーを作成）
       * パスワードはダッシュボードで yoshiko / toru / hf など各自設定
       */
      authEmailYoshiko: process.env.NUXT_PUBLIC_AUTH_EMAIL_YOSHIKO || 'yoshiko@finance.local',
      authEmailToru: process.env.NUXT_PUBLIC_AUTH_EMAIL_TORU || 'toru@finance.local',
      authEmailHf: process.env.NUXT_PUBLIC_AUTH_EMAIL_HF || 'hf@finance.local'
    }
  }
})
