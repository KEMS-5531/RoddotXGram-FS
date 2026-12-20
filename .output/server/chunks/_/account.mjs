import { u as useSupabase, s as supabaseConfig, f as failSupabase } from './supabase.mjs';

async function deleteUserAccount(userId) {
  const supabase = useSupabase();
  const { bucket, configured } = supabaseConfig();
  if (configured) {
    const folder = `avatars/${userId}`;
    const { data: files } = await supabase.storage.from(bucket).list(folder, { limit: 100 });
    if (files == null ? void 0 : files.length) {
      await supabase.storage.from(bucket).remove(files.map((file) => `${folder}/${file.name}`));
    }
  }
  const { error: lessonsError } = await supabase.from("lessons").delete().eq("created_by", userId).eq("is_custom", true);
  if (lessonsError) failSupabase(lessonsError, "Impossible de supprimer les le\xE7ons du compte.");
  const { error: sectionsError } = await supabase.from("sections").delete().eq("created_by", userId);
  if (sectionsError) failSupabase(sectionsError, "Impossible de supprimer les sections du compte.");
  const { error: messagesError } = await supabase.from("community_messages").delete().eq("user_id", userId);
  if (messagesError) failSupabase(messagesError, "Impossible de supprimer les messages du compte.");
  const { error: activityError } = await supabase.from("activity").delete().eq("user_id", userId);
  if (activityError) failSupabase(activityError, "Impossible de supprimer l\u2019activit\xE9 du compte.");
  const { error: deleteError } = await supabase.from("users").delete().eq("id", userId);
  if (deleteError) failSupabase(deleteError, "Impossible de supprimer le compte.");
}

export { deleteUserAccount as d };
//# sourceMappingURL=account.mjs.map
