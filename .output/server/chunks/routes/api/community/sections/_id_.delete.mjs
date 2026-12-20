import { d as defineEventHandler, g as getRouterParam } from '../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../_/auth.mjs';
import { p as parseId, u as useSupabase, f as failSupabase, a as apiError } from '../../../../_/supabase.mjs';
import 'unhead/server';
import '../../../../_/vue.mjs';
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
import '../../../../_/emailVerification.mjs';
import '../../../../_/mail.mjs';
import '@supabase/supabase-js';

const _id__delete = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const sectionId = parseId(getRouterParam(event, "id"));
  const supabase = useSupabase();
  const { data: section, error: sectionError } = await supabase.from("sections").select("id, created_by").eq("id", sectionId).maybeSingle();
  if (sectionError) failSupabase(sectionError, "Impossible de v\xE9rifier la section.");
  if (!section) {
    throw apiError(404, "Cette section n'existe pas ou a d\xE9j\xE0 \xE9t\xE9 supprim\xE9e.");
  }
  if (user.role !== "admin" && (section.created_by === null || section.created_by !== user.id)) {
    throw apiError(403, "Vous ne pouvez supprimer que les sections que vous avez cr\xE9\xE9es.");
  }
  const { error } = await supabase.from("sections").delete().eq("id", sectionId);
  if (error) failSupabase(error, "Impossible de supprimer la section.");
  return { ok: true };
});

export { _id__delete as default };
//# sourceMappingURL=_id_.delete.mjs.map
