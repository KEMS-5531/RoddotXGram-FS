export default defineNuxtRouteMiddleware((to) => {
  const user = useAuthUser()
  if (user.value) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/tableau-de-bord'
    return navigateTo(redirect)
  }
})
