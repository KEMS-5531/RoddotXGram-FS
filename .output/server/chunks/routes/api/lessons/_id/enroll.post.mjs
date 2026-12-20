import { d as defineEventHandler, g as getRouterParam } from '../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../_/auth.mjs';
import { r as resolveLessonId, a as requireLesson, b as logActivity } from '../../../../_/lessons.mjs';
import { u as useSupabase, f as failSupabase } from '../../../../_/supabase.mjs';
import 'unhead/server';
import '../../../../_/vue.mjs';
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
import '../../../../_/emailVerification.mjs';
import '../../../../_/mail.mjs';
import '../../../../_/validation.mjs';
import '@supabase/supabase-js';

const enroll_post = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const lesson = await requireLesson(user.id, lessonId);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { error } = await useSupabase().from("user_lessons").insert({
    user_id: user.id,
    lesson_id: lessonId,
    created_at: now
  });
  if (error) {
    if (error.code === "23505") return { ok: true };
    failSupabase(error, "Impossible de rejoindre cette le\xE7on.");
  }
  await logActivity(user.id, "enroll", `a rejoint la le\xE7on \xAB ${lesson.title} \xBB`, lesson.id);
  return { ok: true };
});

export { enroll_post as default };
//# sourceMappingURL=enroll.post.mjs.map
