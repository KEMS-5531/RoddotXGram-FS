interface MessageRow {
  id: number
  sender_id: number
  recipient_id: number
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const messageId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: message, error: messageError } = await supabase
    .from('direct_messages')
    .select('id, sender_id, recipient_id')
    .eq('id', messageId)
    .maybeSingle<MessageRow>()
  if (messageError) failSupabase(messageError, 'Impossible de vérifier le message.')
  if (!message) throw apiError(404, "Ce message n'existe pas ou a déjà été supprimé.")

  if (user.role !== 'admin' && message.sender_id !== user.id) {
    throw apiError(403, 'Vous ne pouvez pas supprimer ce message.')
  }

  const { error } = await supabase.from('direct_messages').delete().eq('id', messageId)
  if (error) failSupabase(error, 'Impossible de supprimer le message.')
  return { ok: true }
})
