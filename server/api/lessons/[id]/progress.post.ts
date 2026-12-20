export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const supabase = useSupabase()
  const lesson = await requireLesson(user.id, lessonId)

  if (user.role !== 'admin') {
    const { data: enrollment, error: enrollmentError } = await supabase
      .from('user_lessons')
      .select('lesson_id')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .maybeSingle()
    if (enrollmentError) failSupabase(enrollmentError, 'Impossible de vérifier votre parcours.')
    if (!enrollment) {
      throw apiError(400, 'Ajoutez d’abord cette leçon à votre parcours pour suivre votre progression.')
    }
  }

  const kind = body.kind === 'roadmap' ? 'roadmap' : body.kind === 'chapter' ? 'chapter' : ''
  const itemId = body.itemId
  const done = body.done === true
  if (!kind || typeof itemId !== 'number' || !Number.isInteger(itemId)) {
    throw apiError(400, 'Élément invalide.')
  }

  const now = new Date().toISOString()
  const itemTable = kind === 'chapter' ? 'lesson_chapters' : 'lesson_roadmap'
  const { data: item, error: itemError } = await supabase
    .from(itemTable)
    .select('id, title')
    .eq('id', itemId)
    .eq('lesson_id', lessonId)
    .maybeSingle<{ id: number; title: string }>()
  if (itemError) failSupabase(itemError, 'Impossible de vérifier cet élément.')
  if (!item) throw apiError(400, 'Élément invalide.')

  if (kind === 'chapter') {
    if (done) {
      const { data: inserted, error } = await supabase
        .from('user_chapter_progress')
        .insert({ user_id: user.id, chapter_id: itemId, completed_at: now })
        .select('chapter_id')
      if (error && error.code !== '23505') failSupabase(error, 'Impossible d’enregistrer la progression.')
      if (inserted?.length) {
        await logActivity(user.id, 'chapter', `a terminé « ${item.title} » — ${lesson.title}`, lessonId)
      }
    } else {
      const { error } = await supabase
        .from('user_chapter_progress')
        .delete()
        .eq('user_id', user.id)
        .eq('chapter_id', itemId)
      if (error) failSupabase(error, 'Impossible de mettre à jour la progression.')
    }
  } else if (done) {
    const { data: inserted, error } = await supabase
      .from('user_roadmap_progress')
      .insert({ user_id: user.id, step_id: itemId, completed_at: now })
      .select('step_id')
    if (error && error.code !== '23505') failSupabase(error, 'Impossible d’enregistrer la progression.')
    if (inserted?.length) {
      await logActivity(user.id, 'roadmap', `a validé « ${item.title} » — ${lesson.title}`, lessonId)
    }
  } else {
    const { error } = await supabase
      .from('user_roadmap_progress')
      .delete()
      .eq('user_id', user.id)
      .eq('step_id', itemId)
    if (error) failSupabase(error, 'Impossible de mettre à jour la progression.')
  }

  return { ok: true }
})
