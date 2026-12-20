import { d as defineEventHandler, r as readBody, b as getCookie } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
import { v as verifyPassword, h as hashPassword } from '../../../_/password.mjs';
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

const password_patch = defineEventHandler(async (event) => {
  var _a, _b, _c;
  const user = await requireUser(event);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  if (!currentPassword) {
    throw apiError(400, "Indiquez votre mot de passe actuel.");
  }
  if (newPassword.length < 8) {
    throw apiError(400, "Le nouveau mot de passe doit contenir au moins 8 caract\xE8res.");
  }
  if (newPassword.length > 200) {
    throw apiError(400, "Le nouveau mot de passe est trop long.");
  }
  if (newPassword === currentPassword) {
    throw apiError(400, "Le nouveau mot de passe doit \xEAtre diff\xE9rent de l\u2019actuel.");
  }
  const supabase = useSupabase();
  const { data: current, error: currentError } = await supabase.from("users").select("password_hash").eq("id", user.id).maybeSingle();
  if (currentError) failSupabase(currentError, "Impossible de v\xE9rifier le mot de passe actuel.");
  if (!current || !verifyPassword(currentPassword, current.password_hash)) {
    throw apiError(401, "Mot de passe actuel incorrect.");
  }
  const { error: updateError } = await supabase.from("users").update({ password_hash: hashPassword(newPassword) }).eq("id", user.id);
  if (updateError) failSupabase(updateError, "Impossible de modifier le mot de passe.");
  const token = getCookie(event, "roddo_session");
  if (token) {
    const { error: sessionError } = await supabase.from("sessions").delete().eq("user_id", user.id).neq("token", token);
    if (sessionError) console.error("[supabase]", (_b = sessionError.code) != null ? _b : "", (_c = sessionError.message) != null ? _c : "");
  }
  return { ok: true };
});

export { password_patch as default };
//# sourceMappingURL=password.patch.mjs.map
