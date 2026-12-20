import { d as defineEventHandler, g as getRouterParam } from '../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../_/auth.mjs';
import { r as resolveLessonId, a as requireLesson } from '../../../../_/lessons.mjs';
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

const enroll_delete = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const lesson = await requireLesson(user.id, lessonId);
  const supabase = useSupabase();
  if (lesson.isCustom && lesson.createdBy === user.id) {
    const { error: error2 } = await supabase.from("lessons").delete().eq("id", lessonId);
    if (error2) failSupabase(error2, "Impossible de supprimer la le\xE7on.");
    return { deleted: true };
  }
  const { error } = await supabase.from("user_lessons").delete().eq("user_id", user.id).eq("lesson_id", lessonId);
  if (error) failSupabase(error, "Impossible de quitter cette le\xE7on.");
  return { ok: true };
});

export { enroll_delete as default };
//# sourceMappingURL=enroll.delete.mjs.map
