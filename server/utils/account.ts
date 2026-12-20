import { supabaseConfig, useSupabase } from './supabase'

/**
 * Supprime définitivement un compte utilisateur et tout son contenu
 * (fichiers, leçons perso, sections, messages, activité).
 */
export async function deleteUserAccount(userId: number) {
  const supabase = useSupabase()

  // Nettoyer les fichiers de profil et les leçons personnelles de l'utilisateur.
  const { bucket, configured } = supabaseConfig()
  if (configured) {
    const folder = `avatars/${userId}`
    const { data: files } = await supabase.storage.from(bucket).list(folder, { limit: 100 })
    if (files?.length) {
      await supabase.storage.from(bucket).remove(files.map((file) => `${folder}/${file.name}`))
    }
  }

  const { error: lessonsError } = await supabase
    .from('lessons')
    .delete()
    .eq('created_by', userId)
    .eq('is_custom', true)
  if (lessonsError) failSupabase(lessonsError, 'Impossible de supprimer les leçons du compte.')

  const { error: sectionsError } = await supabase
    .from('sections')
    .delete()
    .eq('created_by', userId)
  if (sectionsError) failSupabase(sectionsError, 'Impossible de supprimer les sections du compte.')

  const { error: messagesError } = await supabase
    .from('community_messages')
    .delete()
    .eq('user_id', userId)
  if (messagesError) failSupabase(messagesError, 'Impossible de supprimer les messages du compte.')

  // Supprimer explicitement les jetons de vérification / activité liés au compte.
  const { error: activityError } = await supabase.from('activity').delete().eq('user_id', userId)
  if (activityError) failSupabase(activityError, 'Impossible de supprimer l’activité du compte.')

  const { error: deleteError } = await supabase.from('users').delete().eq('id', userId)
  if (deleteError) failSupabase(deleteError, 'Impossible de supprimer le compte.')
}
