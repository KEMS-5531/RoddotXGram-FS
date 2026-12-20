interface DirectMessageRow {
  id: number
  sender_id: number
  recipient_id: number
  content: string
  created_at: string
  read_at: string | null
}

interface UserRow {
  id: number
  pseudo: string
  bio: string
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const isAdmin = user.role === 'admin'
  const query = getQuery(event)
  const search = cleanText(query.search, 80).toLowerCase()
  const supabase = useSupabase()

  let messagesQuery = supabase
    .from('direct_messages')
    .select('id, sender_id, recipient_id, content, created_at, read_at')
  if (!isAdmin) {
    messagesQuery = messagesQuery.or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
  }
  const { data: messages, error: messagesError } = await messagesQuery
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .returns<DirectMessageRow[]>()
  if (messagesError) failSupabase(messagesError, 'Impossible de charger les conversations.')

  // Sudo : l'administrateur voit toutes les conversations privées du site.
  if (isAdmin) {
    const state = new Map<
      string,
      {
        key: string
        a: number
        b: number
        lastMessage: string
        lastAt: string
        lastSenderId: number
        lastId: number
        matchedSearch: boolean
      }
    >()

    for (const message of messages ?? []) {
      const a = Math.min(message.sender_id, message.recipient_id)
      const b = Math.max(message.sender_id, message.recipient_id)
      const key = `${a}-${b}`
      const current = state.get(key) ?? {
        key,
        a,
        b,
        lastMessage: '',
        lastAt: '',
        lastSenderId: a,
        lastId: 0,
        matchedSearch: false
      }
      current.lastMessage = message.content
      current.lastAt = message.created_at
      current.lastSenderId = message.sender_id
      current.lastId = message.id
      if (search && message.content.toLowerCase().includes(search)) {
        current.matchedSearch = true
      }
      state.set(key, current)
    }

    if (!state.size) return { conversations: [] }

    const ids = [...new Set([...state.values()].flatMap((row) => [row.a, row.b]))]
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, pseudo, bio')
      .in('id', ids)
      .returns<UserRow[]>()
    if (usersError) failSupabase(usersError, 'Impossible de charger les membres.')
    const userById = new Map((users ?? []).map((row) => [row.id, row]))
    const avatarByUser = await getUsersAvatarUrls(ids)

    const rows = [...state.values()].filter((row) => {
      if (!search) return true
      if (row.matchedSearch) return true
      return [row.a, row.b].some((id) => {
        const profile = userById.get(id)
        return (
          (profile?.pseudo ?? '').toLowerCase().includes(search) ||
          (profile?.bio ?? '').toLowerCase().includes(search)
        )
      })
    })

    return {
      conversations: rows
        .map((row) => {
          const a = userById.get(row.a)
          const b = userById.get(row.b)
          const pseudoA = a?.pseudo ?? 'Membre'
          const pseudoB = b?.pseudo ?? 'Membre'
          return {
            key: row.key,
            userId: row.a,
            otherUserId: row.b,
            pseudo: `${pseudoA} ↔ ${pseudoB}`,
            bio: '',
            avatarUrl: avatarByUser.get(row.a) ?? null,
            participants: [
              { id: row.a, pseudo: pseudoA, avatarUrl: avatarByUser.get(row.a) ?? null },
              { id: row.b, pseudo: pseudoB, avatarUrl: avatarByUser.get(row.b) ?? null }
            ],
            lastMessage: row.lastMessage,
            lastAt: row.lastAt,
            lastSenderId: row.lastSenderId,
            unreadCount: 0
          }
        })
        .sort((a, b) => {
          const dateDiff = new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime()
          if (dateDiff !== 0) return dateDiff
          return b.userId - a.userId
        })
    }
  }

  const conversationMap = new Map<
    number,
    {
      userId: number
      lastMessage: string
      lastAt: string
      lastSenderId: number
      lastId: number
      unreadCount: number
      matchedSearch: boolean
    }
  >()

  for (const message of messages ?? []) {
    const otherId = message.sender_id === user.id ? message.recipient_id : message.sender_id
    const current = conversationMap.get(otherId) ?? {
      userId: otherId,
      lastMessage: '',
      lastAt: '',
      lastSenderId: user.id,
      lastId: 0,
      unreadCount: 0,
      matchedSearch: false
    }
    current.lastMessage = message.content
    current.lastAt = message.created_at
    current.lastSenderId = message.sender_id
    current.lastId = message.id
    if (search && message.content.toLowerCase().includes(search)) {
      current.matchedSearch = true
    }
    if (message.sender_id === otherId && message.recipient_id === user.id && message.read_at === null) {
      current.unreadCount += 1
    }
    conversationMap.set(otherId, current)
  }

  const rows = [...conversationMap.values()]
  if (!rows.length) return { conversations: [] }

  const otherIds = rows.map((row) => row.userId)
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('id, pseudo, bio')
    .in('id', otherIds)
    .returns<UserRow[]>()
  if (usersError) failSupabase(usersError, 'Impossible de charger les membres.')
  const userById = new Map((users ?? []).map((row) => [row.id, row]))

  const filteredRows = search
    ? rows.filter((row) => {
        const profile = userById.get(row.userId)
        return (
          row.matchedSearch ||
          (profile?.pseudo ?? '').toLowerCase().includes(search) ||
          (profile?.bio ?? '').toLowerCase().includes(search)
        )
      })
    : rows
  if (!filteredRows.length) return { conversations: [] }

  const avatarByUser = await getUsersAvatarUrls(filteredRows.map((row) => row.userId))

  return {
    conversations: filteredRows
      .map((row) => {
        const profile = userById.get(row.userId)
        return {
          userId: row.userId,
          pseudo: profile?.pseudo ?? 'Membre',
          bio: profile?.bio ?? '',
          avatarUrl: avatarByUser.get(row.userId) ?? null,
          lastMessage: row.lastMessage,
          lastAt: row.lastAt,
          lastSenderId: row.lastSenderId,
          unreadCount: row.unreadCount,
          lastId: row.lastId
        }
      })
      .sort((a, b) => {
        const dateDiff = new Date(b.lastAt).getTime() - new Date(a.lastAt).getTime()
        if (dateDiff !== 0) return dateDiff
        return b.lastId - a.lastId
      })
      .map(({ lastId: _lastId, ...conversation }) => conversation)
  }
})
