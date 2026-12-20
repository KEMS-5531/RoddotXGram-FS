interface MessageRow {
  id: number
  content: string
  is_help: boolean
  created_at: string
  user_id: number | null
  section_id: number
  sections: { id: number; name: string } | { id: number; name: string }[] | null
}

interface PseudoRow {
  id: number
  pseudo: string
}

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const search = cleanText(query.q, 80).replace(/[(),]/g, ' ').trim()
  if (search.length < 2) return { messages: [] }

  const supabase = useSupabase()
  const { data, error } = await supabase
    .from('community_messages')
    .select('id, content, is_help, created_at, user_id, section_id, sections!inner(id, name)')
    .ilike('content', `%${search}%`)
    .order('created_at', { ascending: false })
    .limit(30)
    .returns<MessageRow[]>()
  if (error) failSupabase(error, 'Impossible de rechercher dans les messages.')

  const rows = data ?? []
  const userIds = [...new Set(rows.map((row) => row.user_id).filter((id): id is number => id !== null))]
  let pseudoById = new Map<number, string>()
  if (userIds.length) {
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, pseudo')
      .in('id', userIds)
      .returns<PseudoRow[]>()
    if (usersError) failSupabase(usersError, 'Impossible de charger les auteurs.')
    pseudoById = new Map((users ?? []).map((row) => [row.id, row.pseudo]))
  }

  return {
    messages: rows.map((row) => {
      const section = Array.isArray(row.sections) ? row.sections[0] : row.sections
      return {
        id: row.id,
        content: row.content,
        isHelp: Boolean(row.is_help),
        createdAt: row.created_at,
        sectionId: row.section_id,
        sectionName: section?.name ?? 'Discussion',
        pseudo: (row.user_id !== null ? pseudoById.get(row.user_id) : null) || 'Équipe Roddotxgram'
      }
    })
  }
})
