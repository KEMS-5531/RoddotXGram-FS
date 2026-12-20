import type { Conversation } from '~/types'

export function useConversations() {
  const user = useAuthUser()
  const conversations = useState<Conversation[]>('messages:conversations', () => [])
  const loading = useState<boolean>('messages:conversations:loading', () => false)
  const loaded = useState<boolean>('messages:conversations:loaded', () => false)
  const search = useState<string>('messages:conversations:search', () => '')
  const requestFetch = useRequestFetch()

  async function load(silent = false) {
    if (!user.value) {
      conversations.value = []
      loaded.value = false
      return
    }
    if (!silent) loading.value = true
    try {
      const q = search.value.trim()
      const res = await requestFetch<{ conversations: Conversation[] }>('/api/messages/conversations', {
        query: q ? { search: q } : undefined
      })
      conversations.value = res.conversations.map((c) => ({ ...c, unreadCount: Number(c.unreadCount) }))
      loaded.value = true
    } catch {
      // silencieux : nouvelle tentative au prochain rafraîchissement
    } finally {
      loading.value = false
    }
  }

  return { conversations, loading, loaded, search, load }
}
