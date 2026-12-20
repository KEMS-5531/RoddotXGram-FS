import { d as defineEventHandler } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { a as apiError, s as supabaseConfig, u as useSupabase } from '../../../_/supabase.mjs';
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

const status_get = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  if (user.role !== "admin") throw apiError(403, "Acc\xE8s administrateur requis.");
  const { bucket, configured } = supabaseConfig();
  if (!configured) return { configured: false, ok: false, bucket };
  const { data, error } = await useSupabase().storage.getBucket(bucket);
  return { configured: true, ok: !error && Boolean(data), bucket };
});

export { status_get as default };
//# sourceMappingURL=status.get.mjs.map
