/**
 * SITE_GATE_PASSWORD が設定されているときだけ、/gate 以外は Cookie fin_gate が必要。
 * auth より先に実行するためファイル名を 01- にしている。
 */
export default defineNuxtRouteMiddleware((to) => {
  const config = useRuntimeConfig()
  const secret = config.siteGatePassword as string
  if (!secret) {
    return
  }

  if (to.path === '/gate') {
    return
  }

  const gate = useCookie('fin_gate', { path: '/' })
  if (gate.value === '1') {
    return
  }

  return navigateTo({
    path: '/gate',
    query: { redirect: to.fullPath === '/gate' ? '/' : to.fullPath }
  })
})
