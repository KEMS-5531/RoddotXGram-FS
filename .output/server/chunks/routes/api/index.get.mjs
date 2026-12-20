import { d as defineEventHandler } from '../../nitro/nitro.mjs';
import { r as requireUser } from '../../_/auth.mjs';
import { l as listLessons } from '../../_/lessons.mjs';
import 'unhead/server';
import '../../_/vue.mjs';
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
import '../../_/supabase.mjs';
import '@supabase/supabase-js';
import '../../_/emailVerification.mjs';
import '../../_/mail.mjs';
import '../../_/validation.mjs';

const index_get = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  return { lessons: await listLessons(user.id) };
});

export { index_get as default };
//# sourceMappingURL=index.get.mjs.map
