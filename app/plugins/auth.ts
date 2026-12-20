import type { User } from '~/types'

export default defineNuxtPlugin(async () => {
  const user = useAuthUser()
  try {
    const fetcher = import.meta.server ? useRequestFetch() : $fetch
    const res = await fetcher<{ user: User | null }>('/api/auth/me')
    user.value = res.user
  } catch {
    user.value = null
  }
})
