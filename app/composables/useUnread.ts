export function useUnread() {
  const count = useState<number>('messages:unread', () => 0)
  const user = useAuthUser()

  async function refresh() {
    if (!user.value) {
      count.value = 0
      return
    }
    try {
      const res = await $fetch<{ count: number }>('/api/messages/unread')
      count.value = Number(res.count) || 0
    } catch {
      // on conserve la dernière valeur connue
    }
  }

  return { count, refresh }
}
