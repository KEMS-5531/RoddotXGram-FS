export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const lesson = await getLessonDetail(user.id, lessonId)
  if (!lesson) throw apiError(404, 'Leçon introuvable.')
  return { lesson }
})
