interface SectionRow {
  id: number
  name: string
  slug: string
  description: string
  category: string
  created_by: number | null
  created_at: string
}

interface MessageMetaRow {
  section_id: number
  created_at: string
}

interface UserPseudoRow {
  id: number
  pseudo: string
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const supabase = useSupabase()

  const { data: sections, error: sectionsError } = await supabase
    .from('sections')
    .select('id, name, slug, description, category, created_by, created_at')
    .order('id', { ascending: false })
    .returns<SectionRow[]>()
  if (sectionsError) failSupabase(sectionsError, 'Impossible de charger les sections.')

  const sectionRows = sections ?? []
  if (!sectionRows.length) return { sections: [] }

  const sectionIds = sectionRows.map((section) => section.id)
  const ownerIds = [
    ...new Set(
      sectionRows
        .map((section) => section.created_by)
        .filter((id): id is number => id !== null)
    )
  ]

  const [messagesRes, ownersRes] = await Promise.all([
    supabase
      .from('community_messages')
      .select('section_id, created_at')
      .in('section_id', sectionIds)
      .returns<MessageMetaRow[]>(),
    ownerIds.length
      ? supabase.from('users').select('id, pseudo').in('id', ownerIds).returns<UserPseudoRow[]>()
      : Promise.resolve({ data: [] as UserPseudoRow[], error: null })
  ])

  const messages = unwrap(messagesRes, 'Impossible de charger les messages.')
  const owners = unwrap(ownersRes, 'Impossible de charger les auteurs.')
  const pseudoById = new Map((owners ?? []).map((owner) => [owner.id, owner.pseudo]))
  const avatarByUser = await getUsersAvatarUrls(ownerIds)

  const statsBySection = new Map<number, { count: number; lastMessageAt: string | null }>()
  for (const message of messages ?? []) {
    const stats = statsBySection.get(message.section_id) ?? { count: 0, lastMessageAt: null }
    stats.count += 1
    if (!stats.lastMessageAt || new Date(message.created_at) > new Date(stats.lastMessageAt)) {
      stats.lastMessageAt = message.created_at
    }
    statsBySection.set(message.section_id, stats)
  }

  const rows = sectionRows
    .map((section) => {
      const stats = statsBySection.get(section.id) ?? { count: 0, lastMessageAt: null }
      return {
        id: section.id,
        name: section.name,
        slug: section.slug,
        description: section.description,
        category: section.category,
        createdBy: section.created_by,
        creatorPseudo: section.created_by !== null ? (pseudoById.get(section.created_by) ?? null) : null,
        creatorAvatarUrl: section.created_by !== null ? (avatarByUser.get(section.created_by) ?? null) : null,
        createdAt: section.created_at,
        messageCount: stats.count,
        lastMessageAt: stats.lastMessageAt,
        isOwner: section.created_by !== null && section.created_by === user.id,
        canModerate: user.role === 'admin'
      }
    })
    .sort((a, b) => {
      const aActivity = new Date(a.lastMessageAt ?? a.createdAt).getTime()
      const bActivity = new Date(b.lastMessageAt ?? b.createdAt).getTime()
      if (bActivity !== aActivity) return bActivity - aActivity
      return b.id - a.id
    })

  return { sections: rows }
})
