export default defineNuxtRouteMiddleware(() => {
  const user = useAuthUser()
  if (!user.value) {
    return navigateTo({ path: '/login', query: { redirect: '/admin' } })
  }
  if (user.value.role !== 'admin') {
    return navigateTo('/tableau-de-bord')
  }
})
