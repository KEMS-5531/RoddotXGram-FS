export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : ''
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''

  if (!currentPassword) {
    throw apiError(400, 'Indiquez votre mot de passe actuel.')
  }
  if (newPassword.length < 8) {
    throw apiError(400, 'Le nouveau mot de passe doit contenir au moins 8 caractères.')
  }
  if (newPassword.length > 200) {
    throw apiError(400, 'Le nouveau mot de passe est trop long.')
  }
  if (newPassword === currentPassword) {
    throw apiError(400, 'Le nouveau mot de passe doit être différent de l’actuel.')
  }

  const supabase = useSupabase()
  const { data: current, error: currentError } = await supabase
    .from('users')
    .select('password_hash')
    .eq('id', user.id)
    .maybeSingle<{ password_hash: string }>()
  if (currentError) failSupabase(currentError, 'Impossible de vérifier le mot de passe actuel.')
  if (!current || !verifyPassword(currentPassword, current.password_hash)) {
    throw apiError(401, 'Mot de passe actuel incorrect.')
  }

  const { error: updateError } = await supabase
    .from('users')
    .update({ password_hash: hashPassword(newPassword) })
    .eq('id', user.id)
  if (updateError) failSupabase(updateError, 'Impossible de modifier le mot de passe.')

  const token = getCookie(event, 'roddo_session')
  if (token) {
    const { error: sessionError } = await supabase
      .from('sessions')
      .delete()
      .eq('user_id', user.id)
      .neq('token', token)
    if (sessionError) console.error('[supabase]', sessionError.code ?? '', sessionError.message ?? '')
  }

  return { ok: true }
})
