export default defineEventHandler(async (event) => {
  const current = await requireUser(event)
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const supabase = useSupabase()
  const patch: Record<string, unknown> = {}

  if (body.pseudo !== undefined) {
    const pseudo = cleanText(body.pseudo, 30)
    if (!isValidPseudo(pseudo)) {
      throw apiError(400, 'Pseudo invalide : 3 à 24 caractères, lettres, chiffres, tirets ou underscores.')
    }
    const { data: rows, error } = await supabase
      .from('users')
      .select('id, pseudo')
      .returns<Array<{ id: number; pseudo: string }>>()
    if (error) failSupabase(error, 'Impossible de vérifier ce pseudo.')
    const taken = (rows ?? []).some(
      (row) => row.id !== current.id && row.pseudo.toLowerCase() === pseudo.toLowerCase()
    )
    if (taken) {
      throw apiError(409, 'Ce pseudo est déjà utilisé par un autre membre.')
    }
    patch.pseudo = pseudo
  }

  if (body.bio !== undefined) {
    if (typeof body.bio !== 'string') {
      throw apiError(400, 'Biographie invalide.')
    }
    if (body.bio.trim().length > 300) {
      throw apiError(400, 'La biographie ne doit pas dépasser 300 caractères.')
    }
    patch.bio = cleanMultiline(body.bio, 300)
  }

  if (Object.keys(patch).length) {
    const { error } = await supabase.from('users').update(patch).eq('id', current.id)
    if (error) {
      failSupabase(error, 'Impossible de mettre à jour le profil.', 'Ce pseudo est déjà utilisé par un autre membre.')
    }
  }

  const { data: row, error: readError } = await supabase
    .from('users')
    .select('id, pseudo, email, bio, role, created_at')
    .eq('id', current.id)
    .single<{
      id: number
      pseudo: string
      email: string
      bio: string
      role: string
      created_at: string
    }>()
  if (readError || !row) failSupabase(readError, 'Impossible de recharger le profil.')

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
