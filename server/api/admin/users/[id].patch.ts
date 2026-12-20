import { failSupabase } from '../../../utils/db'
import { useSupabase } from '../../../utils/supabase'

interface UserRow {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
}

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const userId = parseId(getRouterParam(event, 'id'))
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const supabase = useSupabase()

  const { data: current, error: currentError } = await supabase
    .from('users')
    .select('id, pseudo, email, bio, role')
    .eq('id', userId)
    .maybeSingle<UserRow>()
  if (currentError) failSupabase(currentError, 'Impossible de charger le membre.')
  if (!current) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.")

  const patch: Record<string, unknown> = {}
  let emailChanged = false
  let finalEmail = current.email

  if (body.pseudo !== undefined) {
    const pseudo = cleanText(body.pseudo, 30)
    if (!isValidPseudo(pseudo)) {
      throw apiError(400, 'Pseudo invalide : 3 à 24 caractères, lettres, chiffres, tirets ou underscores.')
    }
    const { data: rows, error } = await supabase
      .from('users')
      .select('id, pseudo')
      .neq('id', userId)
      .returns<Array<{ id: number; pseudo: string }>>()
    if (error) failSupabase(error, 'Impossible de vérifier ce pseudo.')
    if ((rows ?? []).some((row) => row.pseudo.toLowerCase() === pseudo.toLowerCase())) {
      throw apiError(409, 'Ce pseudo est déjà utilisé par un autre membre.')
    }
    patch.pseudo = pseudo
  }

  if (body.email !== undefined) {
    const email = cleanText(body.email, 120).toLowerCase()
    if (!isValidEmail(email)) throw apiError(400, 'Adresse e-mail invalide.')
    if (email !== current.email.toLowerCase()) {
      const { data: existing, error } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .neq('id', userId)
        .limit(1)
      if (error) failSupabase(error, 'Impossible de vérifier cette adresse e-mail.')
      if (existing?.length) throw apiError(409, 'Un compte utilise déjà cette adresse e-mail.')
      patch.email = email
      finalEmail = email
      emailChanged = true
    }
  }

  if (body.bio !== undefined) {
    if (typeof body.bio !== 'string') throw apiError(400, 'Biographie invalide.')
    if (body.bio.trim().length > 300) {
      throw apiError(400, 'La biographie ne doit pas dépasser 300 caractères.')
    }
    patch.bio = cleanMultiline(body.bio, 300)
  }

  if (body.role !== undefined) {
    if (body.role !== 'user' && body.role !== 'admin') {
      throw apiError(400, 'Rôle invalide.')
    }
    patch.role = body.role
  }

  let passwordChanged = false
  if (body.password !== undefined && body.password !== '') {
    if (typeof body.password !== 'string') throw apiError(400, 'Mot de passe invalide.')
    if (body.password.length < 8) {
      throw apiError(400, 'Le mot de passe doit contenir au moins 8 caractères.')
    }
    if (body.password.length > 200) {
      throw apiError(400, 'Le mot de passe est trop long.')
    }
    patch.password_hash = hashPassword(body.password)
    passwordChanged = true
  }

  if (Object.keys(patch).length) {
    const { error } = await supabase.from('users').update(patch).eq('id', userId)
    if (error) {
      failSupabase(
        error,
        'Impossible de mettre à jour le membre.',
        'Ce pseudo ou cette adresse e-mail est déjà utilisé.'
      )
    }
  }

  const wasVerified = await isEmailVerified(userId, current.email)
  const requestedVerified =
    body.emailVerified === true ? true : body.emailVerified === false ? false : wasVerified

  if (emailChanged) {
    await supabase.from('activity').delete().eq('user_id', userId).eq('kind', 'email_verified')
    await supabase.from('activity').delete().eq('user_id', userId).eq('kind', 'email_verification')
  }

  if (emailChanged || body.emailVerified !== undefined) {
    if (requestedVerified) {
      if (!(await isEmailVerified(userId, finalEmail))) {
        const { error } = await supabase.from('activity').insert({
          user_id: userId,
          kind: 'email_verified',
          label: finalEmail.toLowerCase(),
          created_at: new Date().toISOString()
        })
        if (error) failSupabase(error, 'Impossible de valider l’adresse e-mail.')
      }
    } else {
      const { error } = await supabase
        .from('activity')
        .delete()
        .eq('user_id', userId)
        .eq('kind', 'email_verified')
        .eq('label', finalEmail.toLowerCase())
      if (error) failSupabase(error, 'Impossible de retirer la vérification de l’adresse e-mail.')
    }
  }

  if (passwordChanged) {
    let sessionsQuery = supabase.from('sessions').delete().eq('user_id', userId)
    if (userId === admin.id) {
      const token = getCookie(event, 'roddo_session')
      if (token) sessionsQuery = sessionsQuery.neq('token', token)
    }
    const { error } = await sessionsQuery
    if (error) console.error('[supabase]', error.code ?? '', error.message ?? '')
  }

  const { data: row, error: readError } = await supabase
    .from('users')
    .select('id, pseudo, email, bio, role, created_at')
    .eq('id', userId)
    .maybeSingle<{
      id: number
      pseudo: string
      email: string
      bio: string
      role: string
      created_at: string
    }>()
  if (readError || !row) failSupabase(readError, 'Impossible de recharger le membre.')

  const [emailVerified, avatarUrl] = await Promise.all([
    isEmailVerified(row!.id, row!.email),
    getUserAvatarUrl(row!.id)
  ])

  return {
    user: {
      id: row!.id,
      pseudo: row!.pseudo,
      email: row!.email,
      bio: row!.bio,
      role: row!.role,
      emailVerified,
      avatarUrl,
      createdAt: row!.created_at
    }
  }
})
