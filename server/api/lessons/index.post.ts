export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>

  const title = cleanText(body.title, 80)
  if (title.length < 3 || title.length > 80) {
    throw apiError(400, 'Le titre doit contenir entre 3 et 80 caractères.')
  }

  const domain = typeof body.domain === 'string' ? body.domain : ''
  if (!STUDY_DOMAINS.includes(domain)) {
    throw apiError(400, 'Choisissez un domaine valide.')
  }

  const level = typeof body.level === 'string' ? body.level : ''
  if (!STUDY_LEVELS.includes(level)) {
    throw apiError(400, 'Choisissez un niveau valide.')
  }

  const descriptionRaw = typeof body.description === 'string' ? body.description.trim() : ''
  if (descriptionRaw.length > 600) {
    throw apiError(400, 'La description ne doit pas dépasser 600 caractères.')
  }
  const description = cleanMultiline(descriptionRaw, 600)
  const tagline = cleanText(body.tagline, 120)
  const duration = cleanText(body.duration, 40) || 'Rythme libre'

  const supabase = useSupabase()
  const admin = await isAdminUser(user.id)
  const now = new Date().toISOString()
  const slug = admin ? await uniqueLessonSlug(title) : null

  const { data: created, error } = await supabase
    .from('lessons')
    .insert({
      slug,
      title,
      domain,
      level,
      tagline,
      description,
      duration,
      is_custom: !admin,
      created_by: user.id,
      created_at: now
    })
    .select('id')
    .single<{ id: number }>()
  if (error || !created) failSupabase(error, 'Impossible de créer la leçon.')

  if (!admin) {
    const { error: enrollError } = await supabase.from('user_lessons').insert({
      user_id: user.id,
      lesson_id: created.id,
      created_at: now
    })
    if (enrollError) {
      await supabase.from('lessons').delete().eq('id', created.id)
      failSupabase(enrollError, 'Impossible de créer la leçon.')
    }
  }

  await logActivity(user.id, 'lesson', `a créé la leçon « ${title} »`, created.id)
  const lesson = await getLessonDetail(user.id, created.id)
  if (!lesson) throw apiError(500, 'Impossible de créer la leçon.')
  return { lesson }
})
