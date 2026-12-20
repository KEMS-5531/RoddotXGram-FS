interface UserWithPassword {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  created_at: string
  password_hash: string
}

export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const identifier = cleanText(body.identifier, 120)
  const password = typeof body.password === 'string' ? body.password : ''

  if (!identifier || !password) {
    throw apiError(400, 'Indiquez votre pseudo ou e-mail et votre mot de passe.')
  }

  const supabase = useSupabase()
  const fields = 'id, pseudo, email, bio, role, created_at, password_hash'
  const [pseudoRes, emailRes] = await Promise.all([
    supabase.from('users').select(fields).ilike('pseudo', identifier).limit(10),
    supabase.from('users').select(fields).ilike('email', identifier).limit(10)
  ])
  if (pseudoRes.error) failSupabase(pseudoRes.error, 'Connexion impossible pour le moment.')
  if (emailRes.error) failSupabase(emailRes.error, 'Connexion impossible pour le moment.')

  const wanted = identifier.toLowerCase()
  const rows = [...(pseudoRes.data ?? []), ...(emailRes.data ?? [])] as UserWithPassword[]
  const row = rows.find(
    (item) => item.pseudo.toLowerCase() === wanted || item.email.toLowerCase() === wanted
  )

  if (!row || !verifyPassword(password, row.password_hash)) {
    throw apiError(401, 'Identifiants incorrects. Vérifiez votre pseudo, e-mail et mot de passe.')
  }

  await createSession(event, row.id)
  const [emailVerified, avatarUrl] = await Promise.all([
    isEmailVerified(row.id, row.email),
    getUserAvatarUrl(row.id)
  ])
  const user: SessionUser = {
    id: row.id,
    pseudo: row.pseudo,
    email: row.email,
    bio: row.bio,
    role: row.role,
    emailVerified,
    avatarUrl,
    createdAt: row.created_at
  }
  return { user }
})
