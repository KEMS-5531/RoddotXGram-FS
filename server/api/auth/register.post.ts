export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const pseudo = cleanText(body.pseudo, 30)
  const email = cleanText(body.email, 120).toLowerCase()
  const password = typeof body.password === 'string' ? body.password : ''

  if (!isValidPseudo(pseudo)) {
    throw apiError(400, 'Le pseudo doit contenir 3 à 24 caractères : lettres, chiffres, tirets ou underscores.')
  }
  if (!isValidEmail(email)) {
    throw apiError(400, 'Adresse e-mail invalide.')
  }
  if (password.length < 8) {
    throw apiError(400, 'Le mot de passe doit contenir au moins 8 caractères.')
  }
  if (password.length > 200) {
    throw apiError(400, 'Le mot de passe est trop long.')
  }

  const supabase = useSupabase()
  const { data: existingRows, error: existingError } = await supabase
    .from('users')
    .select('id, pseudo, email')
    .returns<Array<{ id: number; pseudo: string; email: string }>>()
  if (existingError) failSupabase(existingError, 'Inscription impossible pour le moment.')
  const existing = (existingRows ?? []).some(
    (row) => row.pseudo.toLowerCase() === pseudo.toLowerCase() || row.email.toLowerCase() === email
  )
  if (existing) {
    throw apiError(409, 'Un compte existe déjà avec ce pseudo ou cette adresse e-mail.')
  }

  const now = new Date().toISOString()
  const { data: created, error } = await supabase
    .from('users')
    .insert({
      pseudo,
      email,
      password_hash: hashPassword(password),
      bio: '',
      role: 'user',
      created_at: now
    })
    .select('id, pseudo, email, bio, role, created_at')
    .single<{
      id: number
      pseudo: string
      email: string
      bio: string
      role: string
      created_at: string
    }>()
  if (error || !created) {
    failSupabase(
      error,
      'Impossible de créer le compte.',
      'Un compte existe déjà avec ce pseudo ou cette adresse e-mail.'
    )
  }

  const user: SessionUser = {
    id: created.id,
    pseudo: created.pseudo,
    email: created.email,
    bio: created.bio,
    role: created.role,
    emailVerified: false,
    avatarUrl: null,
    createdAt: created.created_at
  }
  await createSession(event, user.id)

  let emailSent = false
  let emailError: string | undefined
  let devVerificationUrl: string | undefined
  try {
    const result = await sendVerificationEmail(event, user)
    emailSent = result.sent
    devVerificationUrl = result.devUrl
  } catch (mailError) {
    console.error('[email]', mailError)
    emailError = mailError instanceof Error ? mailError.message : undefined
  }

  return {
    user,
    emailSent,
    ...(emailError ? { emailError } : {}),
    ...(devVerificationUrl ? { devVerificationUrl } : {})
  }
})
