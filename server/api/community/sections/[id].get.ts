interface SectionRow {
  id: number
  name: string
  slug: string
  description: string
  category: string
  created_by: number | null
  created_at: string
}

interface MessageRow {
  id: number
  content: string
  is_help: boolean
  created_at: string
  user_id: number | null
}

interface PseudoRow {
  id: number
  pseudo: string
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const sectionId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: section, error: sectionError } = await supabase
    .from('sections')
    .select('id, name, slug, description, category, created_by, created_at')
    .eq('id', sectionId)
    .maybeSingle<SectionRow>()
  if (sectionError) failSupabase(sectionError, 'Impossible de charger la section.')
  if (!section) {
    throw apiError(404, "Cette section n'existe pas ou a été supprimée.")
  }

  const { data: messages, error: messagesError } = await supabase
    .from('community_messages')
    .select('id, content, is_help, created_at, user_id')
    .eq('section_id', sectionId)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .returns<MessageRow[]>()
  if (messagesError) failSupabase(messagesError, 'Impossible de charger les messages.')

  const messageRows = messages ?? []
  const pseudoIds = [
    ...new Set(
      [section.created_by, ...messageRows.map((message) => message.user_id)].filter(
        (id): id is number => id !== null
      )
    )
  ]

  const { data: users, error: usersError } = pseudoIds.length
    ? await supabase.from('users').select('id, pseudo').in('id', pseudoIds).returns<PseudoRow[]>()
    : { data: [] as PseudoRow[], error: null }
  if (usersError) failSupabase(usersError, 'Impossible de charger les auteurs.')

  const pseudoById = new Map((users ?? []).map((row) => [row.id, row.pseudo]))
  const avatarByUser = await getUsersAvatarUrls(pseudoIds)
  const isOwner = section.created_by !== null && section.created_by === user.id
  const isAdmin = user.role === 'admin'
  const lastMessageAt = messageRows.length ? messageRows[messageRows.length - 1]!.created_at : null

  return {
    section: {
      id: section.id,
      name: section.name,
      slug: section.slug,
      description: section.description,
      category: section.category,
      createdBy: section.created_by,
      creatorPseudo: section.created_by !== null ? (pseudoById.get(section.created_by) ?? null) : null,
      creatorAvatarUrl: section.created_by !== null ? (avatarByUser.get(section.created_by) ?? null) : null,
      createdAt: section.created_at,
      messageCount: messageRows.length,
      lastMessageAt,
      isOwner,
      canModerate: isAdmin
    },
    messages: messageRows.map((row) => ({
      id: row.id,
      content: row.content,
      isHelp: Boolean(row.is_help),
      createdAt: row.created_at,
      userId: row.user_id,
      pseudo: (row.user_id !== null ? pseudoById.get(row.user_id) : null) || 'Équipe Roddotxgram',
      avatarUrl: row.user_id !== null ? (avatarByUser.get(row.user_id) ?? null) : null,
      canDelete: row.user_id === user.id || isOwner || isAdmin
    }))
  }
})
