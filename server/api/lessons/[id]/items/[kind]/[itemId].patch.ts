const TABLES: Record<string, string> = {
  chapters: 'lesson_chapters',
  roadmap: 'lesson_roadmap',
  docs: 'lesson_docs',
  videos: 'lesson_videos',
  archives: 'lesson_archives'
}

const VALID_URL = /^(https?:\/\/|\/\S)/

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const kind = getRouterParam(event, 'kind') ?? ''
  const table = TABLES[kind]
  if (!table) throw apiError(404, 'Type de contenu inconnu.')

  const supabase = useSupabase()
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const itemId = parseId(getRouterParam(event, 'itemId'))
  const lessonRow = await requireLesson(user.id, lessonId)

  if (kind === 'chapters' || kind === 'roadmap') {
    await requireOwner(lessonRow, user.id)
  } else {
    await requireContributor(lessonRow, user.id)
  }

  const { data: existing, error: existingError } = await supabase
    .from(table)
    .select('id')
    .eq('id', itemId)
    .eq('lesson_id', lessonId)
    .maybeSingle()
  if (existingError) failSupabase(existingError, 'Impossible de vérifier cet élément.')
  if (!existing) throw apiError(404, 'Élément introuvable.')

  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const patch: Record<string, unknown> = {}

  if (body.title !== undefined) {
    const title = cleanText(body.title, 120)
    if (title.length < 2) throw apiError(400, 'Le titre doit contenir au moins 2 caractères.')
    patch.title = title
  }

  if (kind === 'chapters') {
    if (body.summary !== undefined) {
      patch.summary = cleanText(body.summary, 300)
    }
    if (body.content !== undefined) {
      patch.content = normalizeRichContent(body.content, 12000)
    }
    if (body.durationMin !== undefined) {
      const raw = Number(body.durationMin)
      patch.duration_min = Number.isFinite(raw) && raw > 0 ? Math.min(300, Math.round(raw)) : 10
    }
    if (body.description !== undefined) {
      patch.summary = cleanText(body.description, 300)
    }
  } else if (kind === 'roadmap') {
    if (body.description !== undefined) {
      patch.description = cleanText(body.description, 300)
    }
  } else {
    if (body.description !== undefined) {
      patch.description = cleanText(body.description, 300)
    }
    if (kind === 'docs' && body.content !== undefined) {
      patch.content = normalizeRichContent(body.content, 12000)
    }
    if (body.url !== undefined) {
      const url = typeof body.url === 'string' ? body.url.trim().slice(0, 500) : ''
      if (!url || !VALID_URL.test(url)) {
        throw apiError(400, 'Indiquez un lien valide (https://… ou /…).')
      }
      if (kind === 'videos' && !/^https?:\/\//.test(url)) {
        throw apiError(400, 'Indiquez un lien vidéo valide (https://…).')
      }
      patch.url = url
    }
    if (kind === 'videos' && body.duration !== undefined) {
      patch.duration = cleanText(body.duration, 30)
    }
    if (kind === 'archives') {
      if (body.sizeLabel !== undefined) {
        patch.size_label = cleanText(body.sizeLabel, 20)
      }
      if (body.kind !== undefined) {
        const rawKind = typeof body.kind === 'string' ? body.kind : 'zip'
        patch.kind = ['zip', 'pdf', 'fiche', 'lien'].includes(rawKind) ? rawKind : 'zip'
      }
    }
  }

  if (Object.keys(patch).length) {
    const { error } = await supabase
      .from(table)
      .update(patch)
      .eq('id', itemId)
      .eq('lesson_id', lessonId)
    if (error) failSupabase(error, 'Impossible de mettre à jour cet élément.')
  }

  return { ok: true }
})
