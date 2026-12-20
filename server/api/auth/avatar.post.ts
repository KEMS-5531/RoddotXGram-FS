const MAX_AVATAR_SIZE = 2 * 1024 * 1024
const AVATAR_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
}

function remainingText(iso: string): string {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now())
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0 && minutes > 0) return `${hours} h ${minutes} min`
  if (hours > 0) return `${hours} h`
  return `${minutes} min`
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const isAdmin = user.role === 'admin'
  const { bucket, configured } = supabaseConfig()
  if (!configured) {
    throw apiError(503, 'Le stockage Supabase n’est pas configuré sur le serveur.')
  }

  if (!isAdmin) {
    const quota = await getAvatarQuota(user.id)
    if (quota.remaining <= 0) {
      throw apiError(
        429,
        `Vous avez atteint la limite de ${quota.limit} changements de photo de profil ce mois-ci.`
      )
    }
    if (quota.nextChangeAt) {
      throw apiError(
        429,
        `Vous pourrez modifier votre photo de profil à nouveau dans ${remainingText(quota.nextChangeAt)}.`
      )
    }
  }

  const parts = await readMultipartFormData(event)
  const filePart = parts?.find((part) => part.name === 'file' && part.filename && part.data?.length)
  if (!filePart || !filePart.data || !filePart.filename) {
    throw apiError(400, 'Choisissez une image à utiliser comme photo de profil.')
  }
  if (!isAdmin && filePart.data.length > MAX_AVATAR_SIZE) {
    throw apiError(413, 'Image trop lourde : 2 Mo maximum.')
  }
  const contentType = (filePart.type || '').toLowerCase()
  const ext = AVATAR_TYPES[contentType]
  if (!ext) {
    throw apiError(415, 'Format d’image non accepté. Formats autorisés : JPG, PNG, WEBP ou GIF.')
  }

  const supabase = useSupabase()
  const oldPath = await getUserAvatarPath(user.id)
  const now = new Date()
  const unique = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`
  const objectPath = `avatars/${user.id}/${unique}.${ext}`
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
    user_id: user.id,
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

  const updatedQuota = await getAvatarQuota(user.id)
  return {
    avatarUrl: avatarPublicUrl(objectPath),
    quota: isAdmin
      ? { ...updatedQuota, remaining: 999, limit: 999, canChange: true, nextChangeAt: null, unlimited: true }
      : updatedQuota
  }
})
