import { d as defineEventHandler, g as getRouterParam } from '../../../../../nitro/nitro.mjs';
import { r as requireAdmin } from '../../../../../_/admin.mjs';
import { p as parseId, u as useSupabase, f as failSupabase, a as apiError, s as supabaseConfig } from '../../../../../_/supabase.mjs';
import { A as AVATAR_KIND } from '../../../../../_/auth.mjs';
import 'unhead/server';
import '../../../../../_/vue.mjs';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '@supabase/supabase-js';
import '../../../../../_/emailVerification.mjs';
import '../../../../../_/mail.mjs';

const avatar_delete = defineEventHandler(async (event) => {
  await requireAdmin(event);
  const userId = parseId(getRouterParam(event, "id"));
  const supabase = useSupabase();
  const { data: target, error: targetError } = await supabase.from("users").select("id").eq("id", userId).maybeSingle();
  if (targetError) failSupabase(targetError, "Impossible de charger le membre.");
  if (!target) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.");
  const { bucket, configured } = supabaseConfig();
  if (configured) {
    const folder = `avatars/${userId}`;
    const { data: files } = await supabase.storage.from(bucket).list(folder, { limit: 100 });
    if (files == null ? void 0 : files.length) {
      await supabase.storage.from(bucket).remove(files.map((file) => `${folder}/${file.name}`));
    }
  }
  const { error } = await supabase.from("activity").delete().eq("user_id", userId).eq("kind", AVATAR_KIND);
  if (error) failSupabase(error, "Impossible de supprimer la photo de profil.");
  return { ok: true };
});

export { avatar_delete as default };
//# sourceMappingURL=avatar.delete.mjs.map
