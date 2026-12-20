import { d as defineEventHandler, g as getRouterParam, a as deleteCookie } from '../../../../nitro/nitro.mjs';
import { r as requireAdmin } from '../../../../_/admin.mjs';
import { p as parseId, u as useSupabase, f as failSupabase, a as apiError } from '../../../../_/supabase.mjs';
import { d as deleteUserAccount } from '../../../../_/account.mjs';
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
import '../../../../_/auth.mjs';
import '../../../../_/emailVerification.mjs';
import '../../../../_/mail.mjs';
import '@supabase/supabase-js';

const _id__delete = defineEventHandler(async (event) => {
  const admin = await requireAdmin(event);
  const userId = parseId(getRouterParam(event, "id"));
  const supabase = useSupabase();
  const { data: target, error } = await supabase.from("users").select("id").eq("id", userId).maybeSingle();
  if (error) failSupabase(error, "Impossible de charger le membre.");
  if (!target) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.");
  await deleteUserAccount(userId);
  if (userId === admin.id) {
    deleteCookie(event, "roddo_session", { path: "/" });
  }
  return { ok: true };
});

export { _id__delete as default };
//# sourceMappingURL=_id_.delete.mjs.map
