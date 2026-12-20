export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  if (!user.emailVerified && user.role !== 'admin') {
    throw apiError(
      403,
      'Vous devez d’abord vérifier votre adresse e-mail actuelle avant de pouvoir la modifier.'
    )
  }

  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const email = cleanText(body.email, 120).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''
  if (!isValidEmail(email)) {
    throw apiError(400, 'Adresse e-mail invalide.')
  }
  if (email === user.email.toLowerCase()) {
    throw apiError(400, 'Indiquez une adresse e-mail différente de l’actuelle.')
  }
  if (!password) {
    throw apiError(400, 'Confirmez votre mot de passe pour modifier l’adresse e-mail.')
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

  const { data: existing, error: existingError } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .neq('id', user.id)
    .limit(1)
  if (existingError) failSupabase(existingError, 'Impossible de vérifier cette adresse e-mail.')
  if (existing?.length) {
    throw apiError(409, 'Un compte utilise déjà cette adresse e-mail.')
  }

  const { error: updateError } = await supabase
    .from('users')
    .update({ email })
    .eq('id', user.id)
  if (updateError) {
    failSupabase(updateError, 'Impossible de modifier l’adresse e-mail.', 'Un compte utilise déjà cette adresse e-mail.')
  }

  await supabase.from('activity').delete().eq('user_id', user.id).eq('kind', 'email_verified')

  const updatedUser: SessionUser = {
    ...user,
    email,
    emailVerified: false
  }

  let emailSent = false
  try {
    const result = await sendVerificationEmail(event, updatedUser)
    emailSent = result.sent
  } catch (mailError) {
    console.error('[email]', mailError)
  }

  return { user: updatedUser, emailSent }
})
