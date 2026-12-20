const MAX_SIZE = 20 * 1024 * 1024
const ALLOWED_EXTENSIONS = new Set([
  'pdf',
  'zip',
  'rar',
  '7z',
  'doc',
  'docx',
  'odt',
  'rtf',
  'ppt',
  'pptx',
  'xls',
  'xlsx',
  'csv',
  'txt',
  'md',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'mp3',
  'm4a',
  'mp4',
  'webm',
  'mov'
])

function safeBaseName(filename: string): string {
  const base = filename
    .replace(/\.[^.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return base || 'fichier'
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const isAdmin = user.role === 'admin'
  const { bucket, configured } = supabaseConfig()
  if (!configured) {
    throw apiError(503, 'Le stockage Supabase n’est pas configuré sur le serveur.')
  }

  const parts = await readMultipartFormData(event)
  const filePart = parts?.find((part) => part.name === 'file' && part.filename && part.data?.length)
  if (!filePart || !filePart.data || !filePart.filename) {
    throw apiError(400, 'Choisissez un fichier à importer.')
  }
  if (!isAdmin && filePart.data.length > MAX_SIZE) {
    throw apiError(413, 'Fichier trop lourd : 20 Mo maximum.')
  }

  const originalName = filePart.filename
  const ext = originalName.includes('.') ? originalName.split('.').pop()?.toLowerCase() ?? '' : ''
  if (!isAdmin && !ALLOWED_EXTENSIONS.has(ext)) {
    throw apiError(
      415,
      'Format de fichier non accepté. Formats autorisés : PDF, ZIP, RAR, 7Z, DOC(X), ODT, RTF, PPT(X), XLS(X), CSV, TXT, MD, images, audio et vidéo.'
    )
  }

  const now = new Date()
  const day = now.toISOString().slice(0, 10)
  const unique = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`
  const safeExt = (ext || 'bin').replace(/[^a-z0-9]+/g, '')
  const objectPath = `archives/${day}/${unique}-${safeBaseName(originalName)}.${safeExt}`
  const contentType = filePart.type || 'application/octet-stream'

  const supabase = useSupabase()
  const { error } = await supabase.storage.from(bucket).upload(objectPath, filePart.data, {
    contentType,
    upsert: false,
    cacheControl: '31536000'
  })
  if (error) {
    if (/bucket/i.test(error.message)) {
      throw apiError(503, `Bucket Supabase « ${bucket} » introuvable. Créez-le ou exécutez supabase/schema.sql.`)
    }
    throw apiError(502, `Import Supabase impossible : ${error.message}`)
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath)
  return {
    url: data.publicUrl,
    name: originalName,
    path: objectPath,
    size: filePart.data.length,
    type: contentType
  }
})
