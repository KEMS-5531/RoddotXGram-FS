import { d as defineEventHandler, g as getRouterParam } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { r as resolveLessonId, g as getLessonDetail } from '../../../_/lessons.mjs';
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
import '../../../_/emailVerification.mjs';
import '../../../_/mail.mjs';
import '../../../_/validation.mjs';
import '@supabase/supabase-js';

const index_get = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const lesson = await getLessonDetail(user.id, lessonId);
  if (!lesson) throw apiError(404, "Le\xE7on introuvable.");
  return { lesson };
});

export { index_get as default };
//# sourceMappingURL=index.get.mjs.map
