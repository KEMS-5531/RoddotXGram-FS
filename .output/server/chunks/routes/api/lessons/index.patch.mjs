import { d as defineEventHandler, g as getRouterParam, r as readBody } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { r as resolveLessonId, a as requireLesson, c as requireOwner, i as isAdminUser, g as getLessonDetail } from '../../../_/lessons.mjs';
import { u as useSupabase, a as apiError, f as failSupabase } from '../../../_/supabase.mjs';
import { c as cleanText, d as STUDY_DOMAINS, e as STUDY_LEVELS, b as cleanMultiline, s as slugify } from '../../../_/validation.mjs';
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

const index_patch = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const lessonRow = await requireLesson(user.id, lessonId);
  await requireOwner(lessonRow, user.id);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const patch = {};
  const supabase = useSupabase();
  if (body.title !== void 0) {
    const title = cleanText(body.title, 80);
    if (title.length < 3 || title.length > 80) {
      throw apiError(400, "Le titre doit contenir entre 3 et 80 caract\xE8res.");
    }
    patch.title = title;
  }
  if (body.domain !== void 0) {
    const domain = typeof body.domain === "string" ? body.domain : "";
    if (!STUDY_DOMAINS.includes(domain)) throw apiError(400, "Choisissez un domaine valide.");
    patch.domain = domain;
  }
  if (body.level !== void 0) {
    const level = typeof body.level === "string" ? body.level : "";
    if (!STUDY_LEVELS.includes(level)) throw apiError(400, "Choisissez un niveau valide.");
    patch.level = level;
  }
  if (body.tagline !== void 0) {
    patch.tagline = cleanText(body.tagline, 120);
  }
  if (body.description !== void 0) {
    const raw = typeof body.description === "string" ? body.description.trim() : "";
    if (raw.length > 600) throw apiError(400, "La description ne doit pas d\xE9passer 600 caract\xE8res.");
    patch.description = cleanMultiline(raw, 600);
  }
  if (body.duration !== void 0) {
    patch.duration = cleanText(body.duration, 40) || "Rythme libre";
  }
  if (body.slug !== void 0) {
    if (!await isAdminUser(user.id)) {
      throw apiError(403, "Seul l\u2019administrateur peut modifier l\u2019adresse de la le\xE7on.");
    }
    const raw = typeof body.slug === "string" ? body.slug.trim() : "";
    if (raw.length < 2) throw apiError(400, "Adresse de le\xE7on invalide.");
    const slug = slugify(raw);
    const { data: taken, error: takenError } = await supabase.from("lessons").select("id").eq("slug", slug).neq("id", lessonId).maybeSingle();
    if (takenError) failSupabase(takenError, "Impossible de v\xE9rifier l\u2019adresse de la le\xE7on.");
    if (taken) throw apiError(409, "Cette adresse est d\xE9j\xE0 utilis\xE9e par une autre le\xE7on.");
    patch.slug = slug;
  }
  if (Object.keys(patch).length) {
    const { error } = await supabase.from("lessons").update(patch).eq("id", lessonId);
    if (error) {
      failSupabase(error, "Impossible de mettre \xE0 jour la le\xE7on.", "Cette adresse est d\xE9j\xE0 utilis\xE9e par une autre le\xE7on.");
    }
  }
  const lesson = await getLessonDetail(user.id, lessonId);
  if (!lesson) throw apiError(404, "Le\xE7on introuvable.");
  return { lesson };
});

export { index_patch as default };
//# sourceMappingURL=index.patch.mjs.map
