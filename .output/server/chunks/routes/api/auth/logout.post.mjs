import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { h as destroySession } from '../../../_/auth.mjs';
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
import '../../../_/supabase.mjs';
import '@supabase/supabase-js';
import '../../../_/emailVerification.mjs';
import '../../../_/mail.mjs';

const logout_post = defineEventHandler(async (event) => {
  await destroySession(event);
  return { ok: true };
});

export { logout_post as default };
//# sourceMappingURL=logout.post.mjs.map
