export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const lessonRow = await requireLesson(user.id, lessonId)
  await requireOwner(lessonRow, user.id)

  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const patch: Record<string, unknown> = {}
  const supabase = useSupabase()

  if (body.title !== undefined) {
    const title = cleanText(body.title, 80)
    if (title.length < 3 || title.length > 80) {
      throw apiError(400, 'Le titre doit contenir entre 3 et 80 caractères.')
    }
    patch.title = title
  }

  if (body.domain !== undefined) {
    const domain = typeof body.domain === 'string' ? body.domain : ''
    if (!STUDY_DOMAINS.includes(domain)) throw apiError(400, 'Choisissez un domaine valide.')
    patch.domain = domain
  }

  if (body.level !== undefined) {
    const level = typeof body.level === 'string' ? body.level : ''
    if (!STUDY_LEVELS.includes(level)) throw apiError(400, 'Choisissez un niveau valide.')
    patch.level = level
  }

  if (body.tagline !== undefined) {
    patch.tagline = cleanText(body.tagline, 120)
  }

  if (body.description !== undefined) {
    const raw = typeof body.description === 'string' ? body.description.trim() : ''
    if (raw.length > 600) throw apiError(400, 'La description ne doit pas dépasser 600 caractères.')
    patch.description = cleanMultiline(raw, 600)
  }

  if (body.duration !== undefined) {
    patch.duration = cleanText(body.duration, 40) || 'Rythme libre'
  }

  if (body.slug !== undefined) {
    if (!(await isAdminUser(user.id))) {
      throw apiError(403, 'Seul l’administrateur peut modifier l’adresse de la leçon.')
    }
    const raw = typeof body.slug === 'string' ? body.slug.trim() : ''
    if (raw.length < 2) throw apiError(400, 'Adresse de leçon invalide.')
    const slug = slugify(raw)
    if (!slug) throw apiError(400, 'Adresse de leçon invalide.')
    const { data: taken, error: takenError } = await supabase
      .from('lessons')
      .select('id')
      .eq('slug', slug)
      .neq('id', lessonId)
      .maybeSingle()
    if (takenError) failSupabase(takenError, 'Impossible de vérifier l’adresse de la leçon.')
    if (taken) throw apiError(409, 'Cette adresse est déjà utilisée par une autre leçon.')
    patch.slug = slug
  }

  if (Object.keys(patch).length) {
    const { error } = await supabase.from('lessons').update(patch).eq('id', lessonId)
    if (error) {
      failSupabase(error, 'Impossible de mettre à jour la leçon.', 'Cette adresse est déjà utilisée par une autre leçon.')
    }
  }

  const lesson = await getLessonDetail(user.id, lessonId)
  if (!lesson) throw apiError(404, 'Leçon introuvable.')
  return { lesson }
})
