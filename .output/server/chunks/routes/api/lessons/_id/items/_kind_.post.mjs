import { d as defineEventHandler, g as getRouterParam, r as readBody } from '../../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../../_/auth.mjs';
import { r as resolveLessonId, I as ITEM_KINDS, a as requireLesson, c as requireOwner, d as requireContributor, n as nextPosition } from '../../../../../_/lessons.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../../../_/supabase.mjs';
import { c as cleanText, n as normalizeRichContent } from '../../../../../_/validation.mjs';
import 'unhead/server';
import '../../../../../_/vue.mjs';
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
import '../../../../../_/emailVerification.mjs';
import '../../../../../_/mail.mjs';
import '@supabase/supabase-js';

const VALID_URL = /^(https?:\/\/|\/\S)/;
const _kind__post = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const kind = getRouterParam(event, "kind");
  if (!kind || !ITEM_KINDS.includes(kind)) {
    throw apiError(404, "Type de contenu inconnu.");
  }
  const body = (_a = await readBody(event)) != null ? _a : {};
  const supabase = useSupabase();
  const lessonRow = await requireLesson(user.id, lessonId);
  if (kind === "chapters" || kind === "roadmap") {
    await requireOwner(lessonRow, user.id);
  } else {
    await requireContributor(lessonRow, user.id);
  }
  const title = cleanText(body.title, 120);
  if (title.length < 2) throw apiError(400, "Le titre doit contenir au moins 2 caract\xE8res.");
  const description = cleanText(body.description, 300);
  if (kind === "chapters") {
    const content = normalizeRichContent(body.content, 12e3);
    const durationRaw = Number(body.durationMin);
    const durationMin = Number.isFinite(durationRaw) && durationRaw > 0 ? Math.min(300, Math.round(durationRaw)) : 10;
    const position2 = await nextPosition(supabase, "lesson_chapters", lessonId);
    const { data: created2, error: error2 } = await supabase.from("lesson_chapters").insert({
      lesson_id: lessonId,
      position: position2,
      title,
      summary: description,
      content,
      duration_min: durationMin
    }).select("id").single();
    if (error2 || !created2) failSupabase(error2, "Impossible d\u2019ajouter le chapitre.");
    return {
      item: { id: created2.id, position: position2, title, summary: description, content, durationMin, done: false }
    };
  }
  if (kind === "roadmap") {
    const position2 = await nextPosition(supabase, "lesson_roadmap", lessonId);
    const { data: created2, error: error2 } = await supabase.from("lesson_roadmap").insert({ lesson_id: lessonId, position: position2, title, description }).select("id").single();
    if (error2 || !created2) failSupabase(error2, "Impossible d\u2019ajouter l\u2019\xE9tape.");
    return { item: { id: created2.id, position: position2, title, description, done: false } };
  }
  const urlRaw = typeof body.url === "string" ? body.url.trim().slice(0, 500) : "";
  if (!urlRaw || !VALID_URL.test(urlRaw)) {
    throw apiError(400, "Indiquez un lien valide (https://\u2026 ou /\u2026).");
  }
  if (kind === "docs") {
    const content = normalizeRichContent(body.content, 12e3);
    const position2 = await nextPosition(supabase, "lesson_docs", lessonId);
    const { data: created2, error: error2 } = await supabase.from("lesson_docs").insert({ lesson_id: lessonId, position: position2, title, description, content, url: urlRaw }).select("id").single();
    if (error2 || !created2) failSupabase(error2, "Impossible d\u2019ajouter le document.");
    return {
      item: { id: created2.id, position: position2, title, description, content, url: urlRaw }
    };
  }
  if (kind === "videos") {
    if (!/^https?:\/\//.test(urlRaw)) throw apiError(400, "Indiquez un lien vid\xE9o valide (https://\u2026).");
    const duration = cleanText(body.duration, 30);
    const position2 = await nextPosition(supabase, "lesson_videos", lessonId);
    const { data: created2, error: error2 } = await supabase.from("lesson_videos").insert({ lesson_id: lessonId, position: position2, title, description, url: urlRaw, duration }).select("id").single();
    if (error2 || !created2) failSupabase(error2, "Impossible d\u2019ajouter la vid\xE9o.");
    return {
      item: { id: created2.id, position: position2, title, description, url: urlRaw, duration }
    };
  }
  const kindRaw = typeof body.kind === "string" ? body.kind : "zip";
  const archiveKind = ["zip", "pdf", "fiche", "lien"].includes(kindRaw) ? kindRaw : "zip";
  const sizeLabel = cleanText(body.sizeLabel, 20);
  const position = await nextPosition(supabase, "lesson_archives", lessonId);
  const { data: created, error } = await supabase.from("lesson_archives").insert({
    lesson_id: lessonId,
    position,
    title,
    description,
    url: urlRaw,
    kind: archiveKind,
    size_label: sizeLabel
  }).select("id").single();
  if (error || !created) failSupabase(error, "Impossible d\u2019ajouter le t\xE9l\xE9chargement.");
  return {
    item: {
      id: created.id,
      position,
      title,
      description,
      url: urlRaw,
      kind: archiveKind,
      sizeLabel
    }
  };
});

export { _kind__post as default };
//# sourceMappingURL=_kind_.post.mjs.map
