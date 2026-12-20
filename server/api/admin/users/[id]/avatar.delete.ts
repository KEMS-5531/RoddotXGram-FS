import { failSupabase } from '../../../../utils/db'
import { supabaseConfig, useSupabase } from '../../../../utils/supabase'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const userId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: target, error: targetError } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle<{ id: number }>()
  if (targetError) failSupabase(targetError, 'Impossible de charger le membre.')
  if (!target) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.")

  const { bucket, configured } = supabaseConfig()
  if (configured) {
    const folder = `avatars/${userId}`
    const { data: files } = await supabase.storage.from(bucket).list(folder, { limit: 100 })
    if (files?.length) {
      await supabase.storage.from(bucket).remove(files.map((file) => `${folder}/${file.name}`))
    }
  }

  const { error } = await supabase
    .from('activity')
    .delete()
    .eq('user_id', userId)
    .eq('kind', AVATAR_KIND)
  if (error) failSupabase(error, 'Impossible de supprimer la photo de profil.')

  return { ok: true }
})
