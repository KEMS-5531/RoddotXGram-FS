import { d as defineEventHandler, e as getQuery } from '../../../nitro/nitro.mjs';
import { r as requireUser } from '../../../_/auth.mjs';
import { c as cleanText } from '../../../_/validation.mjs';
import { u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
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

const search_get = defineEventHandler(async (event) => {
  await requireUser(event);
  const query = getQuery(event);
  const search = cleanText(query.q, 80).replace(/[(),]/g, " ").trim();
  if (search.length < 2) return { messages: [] };
  const supabase = useSupabase();
  const { data, error } = await supabase.from("community_messages").select("id, content, is_help, created_at, user_id, section_id, sections!inner(id, name)").ilike("content", `%${search}%`).order("created_at", { ascending: false }).limit(30).returns();
  if (error) failSupabase(error, "Impossible de rechercher dans les messages.");
  const rows = data != null ? data : [];
  const userIds = [...new Set(rows.map((row) => row.user_id).filter((id) => id !== null))];
  let pseudoById = /* @__PURE__ */ new Map();
  if (userIds.length) {
    const { data: users, error: usersError } = await supabase.from("users").select("id, pseudo").in("id", userIds).returns();
    if (usersError) failSupabase(usersError, "Impossible de charger les auteurs.");
    pseudoById = new Map((users != null ? users : []).map((row) => [row.id, row.pseudo]));
  }
  return {
    messages: rows.map((row) => {
      var _a;
      const section = Array.isArray(row.sections) ? row.sections[0] : row.sections;
      return {
        id: row.id,
        content: row.content,
        isHelp: Boolean(row.is_help),
        createdAt: row.created_at,
        sectionId: row.section_id,
        sectionName: (_a = section == null ? void 0 : section.name) != null ? _a : "Discussion",
        pseudo: (row.user_id !== null ? pseudoById.get(row.user_id) : null) || "\xC9quipe Roddotxgram"
      };
    })
  };
});

export { search_get as default };
//# sourceMappingURL=search.get.mjs.map
