import { d as defineEventHandler, g as getRouterParam } from '../../../../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../../../../_/auth.mjs';
import { r as resolveLessonId, a as requireLesson, c as requireOwner, d as requireContributor } from '../../../../../../_/lessons.mjs';
import { p as parseId, a as apiError, u as useSupabase, f as failSupabase } from '../../../../../../_/supabase.mjs';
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
import '../../../../../../_/validation.mjs';
import '@supabase/supabase-js';

const TABLES = {
  chapters: "lesson_chapters",
  roadmap: "lesson_roadmap",
  docs: "lesson_docs",
  videos: "lesson_videos",
  archives: "lesson_archives"
};
const _itemId__delete = defineEventHandler(async (event) => {
  var _a;
  const user = await requireUser(event);
  const lessonId = await resolveLessonId(user.id, getRouterParam(event, "id"));
  const kind = (_a = getRouterParam(event, "kind")) != null ? _a : "";
  const itemId = parseId(getRouterParam(event, "itemId"));
  const table = TABLES[kind];
  if (!table) throw apiError(404, "Type de contenu inconnu.");
  const supabase = useSupabase();
  const lessonRow = await requireLesson(user.id, lessonId);
  if (kind === "chapters" || kind === "roadmap") {
    await requireOwner(lessonRow, user.id);
  } else {
    await requireContributor(lessonRow, user.id);
  }
  const { data: deleted, error } = await supabase.from(table).delete().eq("id", itemId).eq("lesson_id", lessonId).select("id");
  if (error) failSupabase(error, "Impossible de supprimer cet \xE9l\xE9ment.");
  if (!(deleted == null ? void 0 : deleted.length)) throw apiError(404, "\xC9l\xE9ment introuvable.");
  return { ok: true };
});

export { _itemId__delete as default };
//# sourceMappingURL=_itemId_.delete.mjs.map
