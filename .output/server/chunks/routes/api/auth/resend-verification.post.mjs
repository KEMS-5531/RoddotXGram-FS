import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { s as sendVerificationEmail } from '../../../_/emailVerification.mjs';
import { a as apiError } from '../../../_/supabase.mjs';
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
import '../../../_/mail.mjs';
import '@supabase/supabase-js';

const resendVerification_post = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  if (user.emailVerified) {
    return { ok: true, alreadyVerified: true, sent: false };
  }
  try {
    const result = await sendVerificationEmail(event, user, { enforceCooldown: true });
    return {
      ok: true,
      alreadyVerified: false,
      sent: result.sent,
      ...result.devUrl ? { devVerificationUrl: result.devUrl } : {}
    };
  } catch (error) {
    if (error && typeof error === "object" && "statusCode" in error) throw error;
    console.error("[email]", error);
    throw apiError(500, "Impossible d\u2019envoyer l\u2019e-mail de v\xE9rification. R\xE9essayez plus tard.");
  }
});

export { resendVerification_post as default };
//# sourceMappingURL=resend-verification.post.mjs.map
