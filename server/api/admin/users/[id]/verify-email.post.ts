import { failSupabase } from '../../../../utils/db'
import { useSupabase } from '../../../../utils/supabase'

interface UserRow {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  created_at: string
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const userId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: current, error: currentError } = await supabase
    .from('users')
    .select('id, pseudo, email, bio, role, created_at')
    .eq('id', userId)
    .maybeSingle<UserRow>()
  if (currentError) failSupabase(currentError, 'Impossible de charger le membre.')
  if (!current) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.")

  await setEmailVerified(current.id, current.email, true)

  const avatarUrl = await getUserAvatarUrl(current.id)

  return {
    user: {
      id: current.id,
      pseudo: current.pseudo,
      email: current.email,
      bio: current.bio,
      role: current.role,
      emailVerified: true,
      avatarUrl,
      createdAt: current.created_at
    }
  }
})
