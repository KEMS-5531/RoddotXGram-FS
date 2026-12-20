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
  const messageId = parseId(getRouterParam(event, "id"));
  const supabase = useSupabase();
  const { data: message, error: messageError } = await supabase.from("community_messages").select("id, user_id, section_id").eq("id", messageId).maybeSingle();
  if (messageError) failSupabase(messageError, "Impossible de v\xE9rifier le message.");
  if (!message) {
    throw apiError(404, "Ce message n'existe pas ou a d\xE9j\xE0 \xE9t\xE9 supprim\xE9.");
  }
  const { data: section, error: sectionError } = await supabase.from("sections").select("created_by").eq("id", message.section_id).maybeSingle();
  if (sectionError) failSupabase(sectionError, "Impossible de v\xE9rifier la section.");
  if (user.role !== "admin" && message.user_id !== user.id && (section == null ? void 0 : section.created_by) !== user.id) {
    throw apiError(403, "Vous ne pouvez pas supprimer ce message.");
  }
  const { error } = await supabase.from("community_messages").delete().eq("id", messageId);
  if (error) failSupabase(error, "Impossible de supprimer le message.");
  return { ok: true };
});

export { _id__delete as default };
//# sourceMappingURL=_id_.delete.mjs.map
