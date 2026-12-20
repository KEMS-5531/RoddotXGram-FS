import { d as defineEventHandler, g as getRouterParam } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { r as resolveLessonId, a as requireLesson, i as isAdminUser } from '../../../_/lessons.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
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

const index_delete = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const lessonRow = await requireLesson(user.id, lessonId);
  if (!await isAdminUser(user.id) && !(lessonRow.isCustom && lessonRow.createdBy === user.id)) {
    throw apiError(403, "Vous ne pouvez pas supprimer cette le\xE7on.");
  }
  const { error } = await useSupabase().from("lessons").delete().eq("id", lessonId);
  if (error) failSupabase(error, "Impossible de supprimer la le\xE7on.");
  return { deleted: true };
});

export { index_delete as default };
//# sourceMappingURL=index.delete.mjs.map
