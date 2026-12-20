export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  if (user.role !== 'admin') throw apiError(403, 'Accès administrateur requis.')
  const { bucket, configured } = supabaseConfig()
  if (!configured) return { configured: false, ok: false, bucket }
  const { data, error } = await useSupabase().storage.getBucket(bucket)
  return { configured: true, ok: !error && Boolean(data), bucket }
})
