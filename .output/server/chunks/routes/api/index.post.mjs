import { d as defineEventHandler, r as readBody } from '../../nitro/nitro.mjs';
import { r as requireUser } from '../../_/auth.mjs';
import { c as cleanText, d as STUDY_DOMAINS, e as STUDY_LEVELS, b as cleanMultiline } from '../../_/validation.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../_/supabase.mjs';
import { i as isAdminUser, u as uniqueLessonSlug, b as logActivity, g as getLessonDetail } from '../../_/lessons.mjs';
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
import '../../_/emailVerification.mjs';
import '../../_/mail.mjs';
import '@supabase/supabase-js';

const index_post = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const title = cleanText(body.title, 80);
  if (title.length < 3 || title.length > 80) {
    throw apiError(400, "Le titre doit contenir entre 3 et 80 caract\xE8res.");
  }
  const domain = typeof body.domain === "string" ? body.domain : "";
  if (!STUDY_DOMAINS.includes(domain)) {
    throw apiError(400, "Choisissez un domaine valide.");
  }
  const level = typeof body.level === "string" ? body.level : "";
  if (!STUDY_LEVELS.includes(level)) {
    throw apiError(400, "Choisissez un niveau valide.");
  }
  const descriptionRaw = typeof body.description === "string" ? body.description.trim() : "";
  if (descriptionRaw.length > 600) {
    throw apiError(400, "La description ne doit pas d\xE9passer 600 caract\xE8res.");
  }
  const description = cleanMultiline(descriptionRaw, 600);
  const tagline = cleanText(body.tagline, 120);
  const duration = cleanText(body.duration, 40) || "Rythme libre";
  const supabase = useSupabase();
  const admin = await isAdminUser(user.id);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const slug = admin ? await uniqueLessonSlug(title) : null;
  const { data: created, error } = await supabase.from("lessons").insert({
    slug,
    title,
    domain,
    level,
    tagline,
    description,
    duration,
    is_custom: !admin,
    created_by: user.id,
    created_at: now
  }).select("id").single();
  if (error || !created) failSupabase(error, "Impossible de cr\xE9er la le\xE7on.");
  if (!admin) {
    const { error: enrollError } = await supabase.from("user_lessons").insert({
      user_id: user.id,
      lesson_id: created.id,
      created_at: now
    });
    if (enrollError) {
      await supabase.from("lessons").delete().eq("id", created.id);
      failSupabase(enrollError, "Impossible de cr\xE9er la le\xE7on.");
    }
  }
  await logActivity(user.id, "lesson", `a cr\xE9\xE9 la le\xE7on \xAB ${title} \xBB`, created.id);
  const lesson = await getLessonDetail(user.id, created.id);
  if (!lesson) throw apiError(500, "Impossible de cr\xE9er la le\xE7on.");
  return { lesson };
});

export { index_post as default };
//# sourceMappingURL=index.post.mjs.map
