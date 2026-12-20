export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const lesson = await requireLesson(user.id, lessonId)
  const supabase = useSupabase()

  if (lesson.isCustom && lesson.createdBy === user.id) {
    const { error } = await supabase.from('lessons').delete().eq('id', lessonId)
    if (error) failSupabase(error, 'Impossible de supprimer la leçon.')
    return { deleted: true }
  }

  const { error } = await supabase
    .from('user_lessons')
    .delete()
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
  if (error) failSupabase(error, 'Impossible de quitter cette leçon.')
  return { ok: true }
})
