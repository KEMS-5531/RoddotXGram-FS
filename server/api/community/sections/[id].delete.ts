export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const sectionId = parseId(getRouterParam(event, 'id'))
  const supabase = useSupabase()

  const { data: section, error: sectionError } = await supabase
    .from('sections')
    .select('id, created_by')
    .eq('id', sectionId)
    .maybeSingle<{ id: number; created_by: number | null }>()
  if (sectionError) failSupabase(sectionError, 'Impossible de vérifier la section.')
  if (!section) {
    throw apiError(404, "Cette section n'existe pas ou a déjà été supprimée.")
  }
  if (user.role !== 'admin' && (section.created_by === null || section.created_by !== user.id)) {
    throw apiError(403, 'Vous ne pouvez supprimer que les sections que vous avez créées.')
  }

  const { error } = await supabase.from('sections').delete().eq('id', sectionId)
  if (error) failSupabase(error, 'Impossible de supprimer la section.')
  return { ok: true }
})
