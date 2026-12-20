import { d as defineEventHandler, r as readBody, a as deleteCookie } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
import { v as verifyPassword } from '../../../_/password.mjs';
import { d as deleteUserAccount } from '../../../_/account.mjs';
import 'unhead/server';
import '../../../_/vue.mjs';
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
import '../../../_/emailVerification.mjs';
import '../../../_/mail.mjs';
import '@supabase/supabase-js';

const account_delete = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const password = typeof body.password === "string" ? body.password : "";
  if (!password) {
    throw apiError(400, "Confirmez votre mot de passe pour supprimer votre compte.");
  }
  const supabase = useSupabase();
  const { data: current, error: currentError } = await supabase.from("users").select("password_hash").eq("id", user.id).maybeSingle();
  if (currentError) failSupabase(currentError, "Impossible de v\xE9rifier le mot de passe.");
  if (!current || !verifyPassword(password, current.password_hash)) {
    throw apiError(401, "Mot de passe incorrect.");
  }
  await deleteUserAccount(user.id);
  deleteCookie(event, "roddo_session", { path: "/" });
  return { ok: true };
});

export { account_delete as default };
//# sourceMappingURL=account.delete.mjs.map
