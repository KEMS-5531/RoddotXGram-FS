import { failSupabase } from '../../../../utils/db'
import { supabaseConfig, useSupabase } from '../../../../utils/supabase'

const AVATAR_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const userId = parseId(getRouterParam(event, 'id'))
  const { bucket, configured } = supabaseConfig()
  if (!configured) {
    throw apiError(503, 'Le stockage Supabase n’est pas configuré sur le serveur.')
  }

  const supabase = useSupabase()
  const { data: target, error: targetError } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle<{ id: number }>()
  if (targetError) failSupabase(targetError, 'Impossible de charger le membre.')
  if (!target) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.")

  const parts = await readMultipartFormData(event)
  const filePart = parts?.find((part) => part.name === 'file' && part.filename && part.data?.length)
  if (!filePart || !filePart.data || !filePart.filename) {
    throw apiError(400, 'Choisissez une image à utiliser comme photo de profil.')
  }
  const contentType = (filePart.type || '').toLowerCase()
  const ext = AVATAR_TYPES[contentType]
  if (!ext) {
    throw apiError(415, 'Format d’image non accepté. Formats autorisés : JPG, PNG, WEBP ou GIF.')
  }

  const oldPath = await getUserAvatarPath(userId)
  const now = new Date()
  const unique = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`
  const objectPath = `avatars/${userId}/${unique}.${ext}`
  const { error: uploadError } = await supabase.storage.from(bucket).upload(objectPath, filePart.data, {
    contentType,
    upsert: false,
    cacheControl: '31536000'
  })
  if (uploadError) {
    if (/bucket/i.test(uploadError.message)) {
      throw apiError(503, `Bucket Supabase « ${bucket} » introuvable. Créez-le ou exécutez supabase/schema.sql.`)
    }
    throw apiError(502, `Import de la photo impossible : ${uploadError.message}`)
  }

  const { error: insertError } = await supabase.from('activity').insert({
    user_id: userId,
    kind: AVATAR_KIND,
    label: objectPath,
    created_at: now.toISOString()
  })
  if (insertError) {
    await supabase.storage.from(bucket).remove([objectPath])
    failSupabase(insertError, 'Impossible d’enregistrer la photo de profil.')
  }

  if (oldPath && oldPath !== objectPath) {
    await deleteAvatarObject(oldPath)
  }

  return { avatarUrl: avatarPublicUrl(objectPath) }
})
