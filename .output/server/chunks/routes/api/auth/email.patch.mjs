import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
import { c as cleanText, a as isValidEmail } from '../../../_/validation.mjs';
import { v as verifyPassword } from '../../../_/password.mjs';
import { s as sendVerificationEmail } from '../../../_/emailVerification.mjs';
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
import '@supabase/supabase-js';
import '../../../_/mail.mjs';

const email_patch = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  if (!user.emailVerified && user.role !== "admin") {
    throw apiError(
      403,
      "Vous devez d\u2019abord v\xE9rifier votre adresse e-mail actuelle avant de pouvoir la modifier."
    );
  }
  const body = (_a = await readBody(event)) != null ? _a : {};
  const email = cleanText(body.email, 120).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!isValidEmail(email)) {
    throw apiError(400, "Adresse e-mail invalide.");
  }
  if (email === user.email.toLowerCase()) {
    throw apiError(400, "Indiquez une adresse e-mail diff\xE9rente de l\u2019actuelle.");
  }
  if (!password) {
    throw apiError(400, "Confirmez votre mot de passe pour modifier l\u2019adresse e-mail.");
  }
  const supabase = useSupabase();
  const { data: current, error: currentError } = await supabase.from("users").select("password_hash").eq("id", user.id).maybeSingle();
  if (currentError) failSupabase(currentError, "Impossible de v\xE9rifier le mot de passe.");
  if (!current || !verifyPassword(password, current.password_hash)) {
    throw apiError(401, "Mot de passe incorrect.");
  }
  const { data: existing, error: existingError } = await supabase.from("users").select("id").eq("email", email).neq("id", user.id).limit(1);
  if (existingError) failSupabase(existingError, "Impossible de v\xE9rifier cette adresse e-mail.");
  if (existing == null ? void 0 : existing.length) {
    throw apiError(409, "Un compte utilise d\xE9j\xE0 cette adresse e-mail.");
  }
  const { error: updateError } = await supabase.from("users").update({ email }).eq("id", user.id);
  if (updateError) {
    failSupabase(updateError, "Impossible de modifier l\u2019adresse e-mail.", "Un compte utilise d\xE9j\xE0 cette adresse e-mail.");
  }
  await supabase.from("activity").delete().eq("user_id", user.id).eq("kind", "email_verified");
  const updatedUser = {
    ...user,
    email,
    emailVerified: false
  };
  let emailSent = false;
  try {
    const result = await sendVerificationEmail(event, updatedUser);
    emailSent = result.sent;
  } catch (mailError) {
    console.error("[email]", mailError);
  }
  return { user: updatedUser, emailSent };
});

export { email_patch as default };
//# sourceMappingURL=email.patch.mjs.map
