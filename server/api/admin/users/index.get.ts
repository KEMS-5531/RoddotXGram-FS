import { failSupabase } from '../../../utils/db'
import { useSupabase } from '../../../utils/supabase'

interface UserRow {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  created_at: string
}

interface VerifiedRow {
  user_id: number
  label: string
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  const rawSearch = cleanText(query.search, 80)
  // Retire les caractères qui ont un sens spécial dans les filtres PostgREST.
  const search = rawSearch.replace(/[(),]/g, ' ').trim()
  const supabase = useSupabase()

  let usersQuery = supabase
    .from('users')
    .select('id, pseudo, email, bio, role, created_at')
    .order('created_at', { ascending: false })
    .limit(500)

  if (search) {
    usersQuery = usersQuery.or(
      `pseudo.ilike.%${search}%,email.ilike.%${search}%,bio.ilike.%${search}%`
    )
  }

  const { data: rows, error } = await usersQuery.returns<UserRow[]>()
  if (error) failSupabase(error, 'Impossible de charger les membres.')

  const users = rows ?? []
  const ids = users.map((row) => row.id)
  if (!ids.length) return { users: [] }

  const { data: verifiedRows, error: verifiedError } = await supabase
    .from('activity')
    .select('user_id, label')
    .eq('kind', 'email_verified')
    .in('user_id', ids)
    .returns<VerifiedRow[]>()
  if (verifiedError) failSupabase(verifiedError, 'Impossible de charger les vérifications.')

  const verifiedByUser = new Map<number, Set<string>>()
  for (const row of verifiedRows ?? []) {
    const set = verifiedByUser.get(row.user_id) ?? new Set<string>()
    set.add(row.label.toLowerCase())
    verifiedByUser.set(row.user_id, set)
  }

  const avatarByUser = await getUsersAvatarUrls(ids)

  return {
    users: users.map((row) => ({
      id: row.id,
      pseudo: row.pseudo,
      email: row.email,
      bio: row.bio,
      role: row.role,
      emailVerified: verifiedByUser.get(row.id)?.has(row.email.toLowerCase()) ?? false,
      avatarUrl: avatarByUser.get(row.id) ?? null,
      createdAt: row.created_at
    }))
  }
})
