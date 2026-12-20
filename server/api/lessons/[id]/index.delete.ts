export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const lessonRow = await requireLesson(user.id, lessonId)

  if (!(await isAdminUser(user.id)) && !(lessonRow.isCustom && lessonRow.createdBy === user.id)) {
    throw apiError(403, 'Vous ne pouvez pas supprimer cette leçon.')
  }

  const { error } = await useSupabase().from('lessons').delete().eq('id', lessonId)
  if (error) failSupabase(error, 'Impossible de supprimer la leçon.')
  return { deleted: true }
})
