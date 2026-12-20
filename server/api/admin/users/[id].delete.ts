import { failSupabase } from '../../../utils/db'
import { useSupabase } from '../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const userId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: target, error } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle<{ id: number }>()
  if (error) failSupabase(error, 'Impossible de charger le membre.')
  if (!target) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.")

  await deleteUserAccount(userId)

  if (userId === admin.id) {
    deleteCookie(event, 'roddo_session', { path: '/' })
  }
  return { ok: true }
})
