export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  requireVerifiedEmail(user)
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const recipientId = body.recipientId

  if (typeof recipientId !== 'number' || !Number.isInteger(recipientId) || recipientId <= 0) {
    throw apiError(400, 'Destinataire invalide.')
  }
  if (recipientId === user.id) {
    throw apiError(400, 'Vous ne pouvez pas vous envoyer de message à vous-même.')
  }

  const contentRaw = typeof body.content === 'string' ? body.content.trim() : ''
  if (!contentRaw) {
    throw apiError(400, 'Écrivez un message avant de l’envoyer.')
  }
  if (contentRaw.length > 1000) {
    throw apiError(400, 'Le message ne doit pas dépasser 1000 caractères.')
  }

  const supabase = useSupabase()
  const { data: recipient, error: recipientError } = await supabase
    .from('users')
    .select('id')
    .eq('id', recipientId)
    .maybeSingle<{ id: number }>()
  if (recipientError) failSupabase(recipientError, 'Impossible de vérifier le destinataire.')
  if (!recipient) {
    throw apiError(404, "Ce membre n'existe pas.")
  }

  const content = cleanMultiline(contentRaw, 1000)
  const now = new Date().toISOString()
  const { data: created, error } = await supabase
    .from('direct_messages')
    .insert({
      sender_id: user.id,
      recipient_id: recipientId,
      content,
      read_at: null,
      created_at: now
    })
    .select('id')
    .single<{ id: number }>()
  if (error || !created) failSupabase(error, 'Impossible d’envoyer le message.')

  return {
    message: {
      id: created.id,
      content,
      createdAt: now,
      senderId: user.id,
      mine: true
    }
  }
})
