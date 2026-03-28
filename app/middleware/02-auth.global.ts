export default defineNuxtRouteMiddleware((to) => {
  const user = useSupabaseUser()

  if (to.path === '/gate') {
    return
  }

  if (to.path === '/login') {
    if (user.value) {
      return navigateTo('/budget')
    }
    return
  }

  if (!user.value) {
    return navigateTo('/login')
  }
})
