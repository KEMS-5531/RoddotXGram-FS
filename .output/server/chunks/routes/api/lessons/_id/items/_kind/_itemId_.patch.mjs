import { d as defineEventHandler, g as getRouterParam, r as readBody } from '../../../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../../../_/auth.mjs';
import { a as apiError, u as useSupabase, p as parseId, f as failSupabase } from '../../../../../../_/supabase.mjs';
import { r as resolveLessonId, a as requireLesson, c as requireOwner, d as requireContributor } from '../../../../../../_/lessons.mjs';
import { c as cleanText, n as normalizeRichContent } from '../../../../../../_/validation.mjs';
import 'unhead/server';
import '../../../../../../_/vue.mjs';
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
import '../../../../../../_/emailVerification.mjs';
import '../../../../../../_/mail.mjs';
import '@supabase/supabase-js';

const TABLES = {
  chapters: "lesson_chapters",
  roadmap: "lesson_roadmap",
  docs: "lesson_docs",
  videos: "lesson_videos",
  archives: "lesson_archives"
};
const VALID_URL = /^(https?:\/\/|\/\S)/;
const _itemId__patch = defineEventHandler(async (event) => {
  var _a, _b;
  const user = await requireUser(event);
  const kind = (_a = getRouterParam(event, "kind")) != null ? _a : "";
  const table = TABLES[kind];
  if (!table) throw apiError(404, "Type de contenu inconnu.");
  const supabase = useSupabase();
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const itemId = parseId(getRouterParam(event, "itemId"));
  const lessonRow = await requireLesson(user.id, lessonId);
  if (kind === "chapters" || kind === "roadmap") {
    await requireOwner(lessonRow, user.id);
  } else {
    await requireContributor(lessonRow, user.id);
  }
  const { data: existing, error: existingError } = await supabase.from(table).select("id").eq("id", itemId).eq("lesson_id", lessonId).maybeSingle();
  if (existingError) failSupabase(existingError, "Impossible de v\xE9rifier cet \xE9l\xE9ment.");
  if (!existing) throw apiError(404, "\xC9l\xE9ment introuvable.");
  const body = (_b = await readBody(event)) != null ? _b : {};
  const patch = {};
  if (body.title !== void 0) {
    const title = cleanText(body.title, 120);
    if (title.length < 2) throw apiError(400, "Le titre doit contenir au moins 2 caract\xE8res.");
    patch.title = title;
  }
  if (kind === "chapters") {
    if (body.summary !== void 0) {
      patch.summary = cleanText(body.summary, 300);
    }
    if (body.content !== void 0) {
      patch.content = normalizeRichContent(body.content, 12e3);
    }
    if (body.durationMin !== void 0) {
      const raw = Number(body.durationMin);
      patch.duration_min = Number.isFinite(raw) && raw > 0 ? Math.min(300, Math.round(raw)) : 10;
    }
    if (body.description !== void 0) {
      patch.summary = cleanText(body.description, 300);
    }
  } else if (kind === "roadmap") {
    if (body.description !== void 0) {
      patch.description = cleanText(body.description, 300);
    }
  } else {
    if (body.description !== void 0) {
      patch.description = cleanText(body.description, 300);
    }
    if (kind === "docs" && body.content !== void 0) {
      patch.content = normalizeRichContent(body.content, 12e3);
    }
    if (body.url !== void 0) {
      const url = typeof body.url === "string" ? body.url.trim().slice(0, 500) : "";
      if (!url || !VALID_URL.test(url)) {
        throw apiError(400, "Indiquez un lien valide (https://\u2026 ou /\u2026).");
      }
      if (kind === "videos" && !/^https?:\/\//.test(url)) {
        throw apiError(400, "Indiquez un lien vid\xE9o valide (https://\u2026).");
      }
      patch.url = url;
    }
    if (kind === "videos" && body.duration !== void 0) {
      patch.duration = cleanText(body.duration, 30);
    }
    if (kind === "archives") {
      if (body.sizeLabel !== void 0) {
        patch.size_label = cleanText(body.sizeLabel, 20);
      }
      if (body.kind !== void 0) {
        const rawKind = typeof body.kind === "string" ? body.kind : "zip";
        patch.kind = ["zip", "pdf", "fiche", "lien"].includes(rawKind) ? rawKind : "zip";
      }
    }
  }
  if (Object.keys(patch).length) {
    const { error } = await supabase.from(table).update(patch).eq("id", itemId).eq("lesson_id", lessonId);
    if (error) failSupabase(error, "Impossible de mettre \xE0 jour cet \xE9l\xE9ment.");
  }
  return { ok: true };
});

export { _itemId__patch as default };
//# sourceMappingURL=_itemId_.patch.mjs.map
