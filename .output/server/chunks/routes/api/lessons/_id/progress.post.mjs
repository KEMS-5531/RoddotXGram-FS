import { d as defineEventHandler, g as getRouterParam, r as readBody } from '../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../_/auth.mjs';
import { r as resolveLessonId, a as requireLesson, b as logActivity } from '../../../../_/lessons.mjs';
import { u as useSupabase, f as failSupabase, a as apiError } from '../../../../_/supabase.mjs';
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

const progress_post = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const body = (_a = await readBody(event)) != null ? _a : {};
  const supabase = useSupabase();
  const lesson = await requireLesson(user.id, lessonId);
  if (user.role !== "admin") {
    const { data: enrollment, error: enrollmentError } = await supabase.from("user_lessons").select("lesson_id").eq("user_id", user.id).eq("lesson_id", lessonId).maybeSingle();
    if (enrollmentError) failSupabase(enrollmentError, "Impossible de v\xE9rifier votre parcours.");
    if (!enrollment) {
      throw apiError(400, "Ajoutez d\u2019abord cette le\xE7on \xE0 votre parcours pour suivre votre progression.");
    }
  }
  const kind = body.kind === "roadmap" ? "roadmap" : body.kind === "chapter" ? "chapter" : "";
  const itemId = body.itemId;
  const done = body.done === true;
  if (!kind || typeof itemId !== "number" || !Number.isInteger(itemId)) {
    throw apiError(400, "\xC9l\xE9ment invalide.");
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const itemTable = kind === "chapter" ? "lesson_chapters" : "lesson_roadmap";
  const { data: item, error: itemError } = await supabase.from(itemTable).select("id, title").eq("id", itemId).eq("lesson_id", lessonId).maybeSingle();
  if (itemError) failSupabase(itemError, "Impossible de v\xE9rifier cet \xE9l\xE9ment.");
  if (!item) throw apiError(400, "\xC9l\xE9ment invalide.");
  if (kind === "chapter") {
    if (done) {
      const { data: inserted, error } = await supabase.from("user_chapter_progress").insert({ user_id: user.id, chapter_id: itemId, completed_at: now }).select("chapter_id");
      if (error && error.code !== "23505") failSupabase(error, "Impossible d\u2019enregistrer la progression.");
      if (inserted == null ? void 0 : inserted.length) {
        await logActivity(user.id, "chapter", `a termin\xE9 \xAB ${item.title} \xBB \u2014 ${lesson.title}`, lessonId);
      }
    } else {
      const { error } = await supabase.from("user_chapter_progress").delete().eq("user_id", user.id).eq("chapter_id", itemId);
      if (error) failSupabase(error, "Impossible de mettre \xE0 jour la progression.");
    }
  } else if (done) {
    const { data: inserted, error } = await supabase.from("user_roadmap_progress").insert({ user_id: user.id, step_id: itemId, completed_at: now }).select("step_id");
    if (error && error.code !== "23505") failSupabase(error, "Impossible d\u2019enregistrer la progression.");
    if (inserted == null ? void 0 : inserted.length) {
      await logActivity(user.id, "roadmap", `a valid\xE9 \xAB ${item.title} \xBB \u2014 ${lesson.title}`, lessonId);
    }
  } else {
    const { error } = await supabase.from("user_roadmap_progress").delete().eq("user_id", user.id).eq("step_id", itemId);
    if (error) failSupabase(error, "Impossible de mettre \xE0 jour la progression.");
  }
  return { ok: true };
});

export { progress_post as default };
//# sourceMappingURL=progress.post.mjs.map
