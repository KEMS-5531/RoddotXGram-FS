import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { a as apiError } from '../../../_/supabase.mjs';
import { v as verifyEmailToken } from '../../../_/emailVerification.mjs';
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

const verifyEmail_post = defineEventHandler(async (event) => {
  var _a;
  const body = (_a = await readBody(event)) != null ? _a : {};
  const token = typeof body.token === "string" ? body.token.trim() : "";
  if (!token) {
    throw apiError(400, "Ce lien de v\xE9rification est invalide.");
  }
  await verifyEmailToken(token);
  return { ok: true };
});

export { verifyEmail_post as default };
//# sourceMappingURL=verify-email.post.mjs.map
