import { d as defineEventHandler, r as readBody, a as deleteCookie } from '../../../nitro/nitro.mjs';
import { c as cleanText, a as isValidEmail } from '../../../_/validation.mjs';
import { a as apiError } from '../../../_/supabase.mjs';
import { a as resetPasswordWithCode } from '../../../_/passwordReset.mjs';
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
import '../../../_/password.mjs';

const resetPassword_post = defineEventHandler(async (event) => {
  var _a;
  const body = (_a = await readBody(event)) != null ? _a : {};
  const email = cleanText(body.email, 120).toLowerCase();
  const code = typeof body.code === "string" ? body.code.trim() : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  if (!isValidEmail(email)) {
    throw apiError(400, "Adresse e-mail invalide.");
  }
  if (!/^\d{6}$/.test(code)) {
    throw apiError(400, "Le code de v\xE9rification doit contenir 6 chiffres.");
  }
  if (newPassword.length < 8) {
    throw apiError(400, "Le nouveau mot de passe doit contenir au moins 8 caract\xE8res.");
  }
  if (newPassword.length > 200) {
    throw apiError(400, "Le nouveau mot de passe est trop long.");
  }
  await resetPasswordWithCode(email, code, newPassword);
  deleteCookie(event, "roddo_session", { path: "/" });
  return { ok: true };
});

export { resetPassword_post as default };
//# sourceMappingURL=reset-password.post.mjs.map
