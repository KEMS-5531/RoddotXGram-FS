interface MessageRow {
  id: number
  user_id: number | null
  section_id: number
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const messageId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: message, error: messageError } = await supabase
    .from('community_messages')
    .select('id, user_id, section_id')
    .eq('id', messageId)
    .maybeSingle<MessageRow>()
  if (messageError) failSupabase(messageError, 'Impossible de vérifier le message.')
  if (!message) {
    throw apiError(404, "Ce message n'existe pas ou a déjà été supprimé.")
  }

  const { data: section, error: sectionError } = await supabase
    .from('sections')
    .select('created_by')
    .eq('id', message.section_id)
    .maybeSingle<{ created_by: number | null }>()
  if (sectionError) failSupabase(sectionError, 'Impossible de vérifier la section.')

  if (user.role !== 'admin' && message.user_id !== user.id && section?.created_by !== user.id) {
    throw apiError(403, 'Vous ne pouvez pas supprimer ce message.')
  }

  const { error } = await supabase.from('community_messages').delete().eq('id', messageId)
  if (error) failSupabase(error, 'Impossible de supprimer le message.')
  return { ok: true }
})
