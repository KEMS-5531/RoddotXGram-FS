const TABLES: Record<string, string> = {
  chapters: 'lesson_chapters',
  roadmap: 'lesson_roadmap',
  docs: 'lesson_docs',
  videos: 'lesson_videos',
  archives: 'lesson_archives'
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const kind = getRouterParam(event, 'kind') ?? ''
  const itemId = parseId(getRouterParam(event, 'itemId'))
  const table = TABLES[kind]
  if (!table) throw apiError(404, 'Type de contenu inconnu.')

  const supabase = useSupabase()
  const lessonRow = await requireLesson(user.id, lessonId)

  if (kind === 'chapters' || kind === 'roadmap') {
    await requireOwner(lessonRow, user.id)
  } else {
    await requireContributor(lessonRow, user.id)
  }

  const { data: deleted, error } = await supabase
    .from(table)
    .delete()
    .eq('id', itemId)
    .eq('lesson_id', lessonId)
    .select('id')
  if (error) failSupabase(error, 'Impossible de supprimer cet élément.')
  if (!deleted?.length) throw apiError(404, 'Élément introuvable.')
  return { ok: true }
})
