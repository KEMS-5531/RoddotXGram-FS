export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  requireVerifiedEmail(user)
  const sectionId = parseId(getRouterParam(event, 'id'))
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const supabase = useSupabase()

  const { data: section, error: sectionError } = await supabase
    .from('sections')
    .select('id')
    .eq('id', sectionId)
    .maybeSingle<{ id: number }>()
  if (sectionError) failSupabase(sectionError, 'Impossible de vérifier la section.')
  if (!section) {
    throw apiError(404, "Cette section n'existe pas ou a été supprimée.")
  }

  const contentRaw = typeof body.content === 'string' ? body.content.trim() : ''
  if (!contentRaw) {
    throw apiError(400, 'Écrivez un message avant de l’envoyer.')
  }
  if (contentRaw.length > 1000) {
    throw apiError(400, 'Le message ne doit pas dépasser 1000 caractères.')
  }
  const content = cleanMultiline(contentRaw, 1000)
  const isHelp = body.isHelp === true
  const now = new Date().toISOString()

  const { data: created, error } = await supabase
    .from('community_messages')
    .insert({
      section_id: sectionId,
      user_id: user.id,
      content,
      is_help: isHelp,
      created_at: now
    })
    .select('id')
    .single<{ id: number }>()
  if (error || !created) failSupabase(error, 'Impossible d’envoyer le message.')

  return {
    message: {
      id: created.id,
      sectionId,
      content,
      isHelp,
      createdAt: now,
      userId: user.id,
      pseudo: user.pseudo,
      avatarUrl: user.avatarUrl,
      canDelete: true
    }
  }
})
