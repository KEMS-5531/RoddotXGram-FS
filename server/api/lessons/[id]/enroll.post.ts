export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const lesson = await requireLesson(user.id, lessonId)
  const now = new Date().toISOString()
  const { error } = await useSupabase().from('user_lessons').insert({
    user_id: user.id,
    lesson_id: lessonId,
    created_at: now
  })
  if (error) {
    if (error.code === '23505') return { ok: true }
    failSupabase(error, 'Impossible de rejoindre cette leçon.')
  }
  await logActivity(user.id, 'enroll', `a rejoint la leçon « ${lesson.title} »`, lesson.id)
  return { ok: true }
})
