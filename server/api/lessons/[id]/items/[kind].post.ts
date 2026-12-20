const VALID_URL = /^(https?:\/\/|\/\S)/

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, 'id'))
  const kind = getRouterParam(event, 'kind')
  if (!kind || !ITEM_KINDS.includes(kind as ItemKind)) {
    throw apiError(404, 'Type de contenu inconnu.')
  }

  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const supabase = useSupabase()
  const lessonRow = await requireLesson(user.id, lessonId)

  if (kind === 'chapters' || kind === 'roadmap') {
    await requireOwner(lessonRow, user.id)
  } else {
    await requireContributor(lessonRow, user.id)
  }

  const title = cleanText(body.title, 120)
  if (title.length < 2) throw apiError(400, 'Le titre doit contenir au moins 2 caractères.')

  const description = cleanText(body.description, 300)

  if (kind === 'chapters') {
    const content = normalizeRichContent(body.content, 12000)
    const durationRaw = Number(body.durationMin)
    const durationMin =
      Number.isFinite(durationRaw) && durationRaw > 0 ? Math.min(300, Math.round(durationRaw)) : 10
    const position = await nextPosition(supabase, 'lesson_chapters', lessonId)
    const { data: created, error } = await supabase
      .from('lesson_chapters')
      .insert({
        lesson_id: lessonId,
        position,
        title,
        summary: description,
        content,
        duration_min: durationMin
      })
      .select('id')
      .single<{ id: number }>()
    if (error || !created) failSupabase(error, 'Impossible d’ajouter le chapitre.')
    return {
      item: { id: created.id, position, title, summary: description, content, durationMin, done: false }
    }
  }

  if (kind === 'roadmap') {
    const position = await nextPosition(supabase, 'lesson_roadmap', lessonId)
    const { data: created, error } = await supabase
      .from('lesson_roadmap')
      .insert({ lesson_id: lessonId, position, title, description })
      .select('id')
      .single<{ id: number }>()
    if (error || !created) failSupabase(error, 'Impossible d’ajouter l’étape.')
    return { item: { id: created.id, position, title, description, done: false } }
  }

  const urlRaw = typeof body.url === 'string' ? body.url.trim().slice(0, 500) : ''
  if (!urlRaw || !VALID_URL.test(urlRaw)) {
    throw apiError(400, 'Indiquez un lien valide (https://… ou /…).')
  }

  if (kind === 'docs') {
    const content = normalizeRichContent(body.content, 12000)
    const position = await nextPosition(supabase, 'lesson_docs', lessonId)
    const { data: created, error } = await supabase
      .from('lesson_docs')
      .insert({ lesson_id: lessonId, position, title, description, content, url: urlRaw })
      .select('id')
      .single<{ id: number }>()
    if (error || !created) failSupabase(error, 'Impossible d’ajouter le document.')
    return {
      item: { id: created.id, position, title, description, content, url: urlRaw }
    }
  }

  if (kind === 'videos') {
    if (!/^https?:\/\//.test(urlRaw)) throw apiError(400, 'Indiquez un lien vidéo valide (https://…).')
    const duration = cleanText(body.duration, 30)
    const position = await nextPosition(supabase, 'lesson_videos', lessonId)
    const { data: created, error } = await supabase
      .from('lesson_videos')
      .insert({ lesson_id: lessonId, position, title, description, url: urlRaw, duration })
      .select('id')
      .single<{ id: number }>()
    if (error || !created) failSupabase(error, 'Impossible d’ajouter la vidéo.')
    return {
      item: { id: created.id, position, title, description, url: urlRaw, duration }
    }
  }

  const kindRaw = typeof body.kind === 'string' ? body.kind : 'zip'
  const archiveKind = ['zip', 'pdf', 'fiche', 'lien'].includes(kindRaw) ? kindRaw : 'zip'
  const sizeLabel = cleanText(body.sizeLabel, 20)
  const position = await nextPosition(supabase, 'lesson_archives', lessonId)
  const { data: created, error } = await supabase
    .from('lesson_archives')
    .insert({
      lesson_id: lessonId,
      position,
      title,
      description,
      url: urlRaw,
      kind: archiveKind,
      size_label: sizeLabel
    })
    .select('id')
    .single<{ id: number }>()
  if (error || !created) failSupabase(error, 'Impossible d’ajouter le téléchargement.')
  return {
    item: {
      id: created.id,
      position,
      title,
      description,
      url: urlRaw,
      kind: archiveKind,
      sizeLabel
    }
  }
})
