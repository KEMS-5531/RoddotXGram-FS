import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { c as cleanText, a as isValidEmail } from '../../../_/validation.mjs';
import { a as apiError } from '../../../_/supabase.mjs';
import { r as requestPasswordReset } from '../../../_/passwordReset.mjs';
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

const forgotPassword_post = defineEventHandler(async (event) => {
  var _a;
  const body = (_a = await readBody(event)) != null ? _a : {};
  const email = cleanText(body.email, 120).toLowerCase();
  if (!isValidEmail(email)) {
    throw apiError(400, "Adresse e-mail invalide.");
  }
  try {
    await requestPasswordReset(event, email);
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error) throw error;
    console.error("[email]", error);
    throw apiError(500, "Impossible d\u2019envoyer le code de v\xE9rification. R\xE9essayez plus tard.");
  }
  return { ok: true };
});

export { forgotPassword_post as default };
//# sourceMappingURL=forgot-password.post.mjs.map
