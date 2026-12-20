interface SectionRow {
  id: number
  name: string
  slug: string
  description: string
  category: string
  created_by: number | null
  created_at: string
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  requireVerifiedEmail(user)
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>

  const nameRaw = typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim() : ''
  if (nameRaw.length < 3 || nameRaw.length > 60) {
    throw apiError(400, 'Le nom de la section doit contenir entre 3 et 60 caractères.')
  }
  const name = cleanText(nameRaw, 60)

  const descriptionRaw = typeof body.description === 'string' ? body.description.trim() : ''
  if (descriptionRaw.length > 300) {
    throw apiError(400, 'La description ne doit pas dépasser 300 caractères.')
  }
  const description = cleanMultiline(descriptionRaw, 300)

  const category = typeof body.category === 'string' ? body.category : 'Général'
  if (!SECTION_CATEGORIES.includes(category)) {
    throw apiError(400, 'Choisissez une catégorie valide.')
  }

  const supabase = useSupabase()
  const { data: existingNames, error: existingError } = await supabase
    .from('sections')
    .select('id, name')
    .returns<Array<{ id: number; name: string }>>()
  if (existingError) failSupabase(existingError, 'Impossible de vérifier les sections.')
  if ((existingNames ?? []).some((section) => section.name.toLowerCase() === name.toLowerCase())) {
    throw apiError(409, 'Une section porte déjà ce nom. Choisissez un titre différent.')
  }

  const base = slugify(name)
  let slug = base
  let suffix = 2
  for (;;) {
    const { data: taken, error: takenError } = await supabase
      .from('sections')
      .select('id')
      .eq('slug', slug)
      .maybeSingle()
    if (takenError) failSupabase(takenError, 'Impossible de vérifier l’adresse de la section.')
    if (!taken) break
    slug = `${base}-${suffix}`
    suffix += 1
  }

  const now = new Date().toISOString()
  const { data: created, error } = await supabase
    .from('sections')
    .insert({
      name,
      slug,
      description,
      category,
      created_by: user.id,
      created_at: now
    })
    .select('id, name, slug, description, category, created_by, created_at')
    .single<SectionRow>()
  if (error || !created) {
    failSupabase(error, 'Impossible de créer la section.', 'Une section porte déjà ce nom. Choisissez un titre différent.')
  }

  return {
    section: {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description,
      category: created.category,
      createdBy: created.created_by,
      creatorPseudo: user.pseudo,
      createdAt: created.created_at,
      messageCount: 0,
      lastMessageAt: null,
      isOwner: true
    }
  }
})
