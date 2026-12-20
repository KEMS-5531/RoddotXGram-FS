export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  // La suppression du compte reste possible même si l'adresse e-mail n'est pas vérifiée.
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const password = typeof body.password === 'string' ? body.password : ''
  if (!password) {
    throw apiError(400, 'Confirmez votre mot de passe pour supprimer votre compte.')
  }

  const supabase = useSupabase()
  const { data: current, error: currentError } = await supabase
    .from('users')
    .select('password_hash')
    .eq('id', user.id)
    .maybeSingle<{ password_hash: string }>()
  if (currentError) failSupabase(currentError, 'Impossible de vérifier le mot de passe.')
  if (!current || !verifyPassword(password, current.password_hash)) {
    throw apiError(401, 'Mot de passe incorrect.')
  }

  await deleteUserAccount(user.id)

  deleteCookie(event, 'roddo_session', { path: '/' })
  return { ok: true }
})
