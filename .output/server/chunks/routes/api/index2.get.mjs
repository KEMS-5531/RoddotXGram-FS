import { d as defineEventHandler, e as getQuery } from '../../nitro/nitro.mjs';
import { r as requireUser, c as getUsersAvatarUrls } from '../../_/auth.mjs';
import { c as cleanText } from '../../_/validation.mjs';
import { u as useSupabase, f as failSupabase } from '../../_/supabase.mjs';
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

const index_get = defineEventHandler(async (event) => {
  var _a, _b;
  const user = await requireUser(event);
  const query = getQuery(event);
  const rawSearch = cleanText(query.search, 50);
  const search = rawSearch.replace(/[(),]/g, " ").trim();
  const supabase = useSupabase();
  let usersQuery = supabase.from("users").select("id, pseudo, bio, createdAt:created_at").neq("id", user.id).order("pseudo", { ascending: true }).limit(100);
  if (search) {
    usersQuery = usersQuery.or(`pseudo.ilike.%${search}%,bio.ilike.%${search}%`);
  }
  const { data: users, error: usersError } = await usersQuery.returns();
  if (usersError) failSupabase(usersError, "Impossible de charger les membres.");
  const { data: studyRows, error: studyError } = await supabase.from("user_lessons").select("user_id, lessons!inner(title)").order("created_at", { ascending: true }).returns();
  if (studyError) failSupabase(studyError, "Impossible de charger les \xE9tudes.");
  const studiesByUser = /* @__PURE__ */ new Map();
  for (const row of studyRows != null ? studyRows : []) {
    const lesson = Array.isArray(row.lessons) ? row.lessons[0] : row.lessons;
    const list = (_a = studiesByUser.get(row.user_id)) != null ? _a : [];
    list.push((_b = lesson == null ? void 0 : lesson.title) != null ? _b : "Le\xE7on");
    studiesByUser.set(row.user_id, list);
  }
  const avatarByUser = await getUsersAvatarUrls((users != null ? users : []).map((row) => row.id));
  return {
    users: (users != null ? users : []).map((row) => {
      var _a2, _b2;
      const titles = (_a2 = studiesByUser.get(row.id)) != null ? _a2 : [];
      return {
        ...row,
        avatarUrl: (_b2 = avatarByUser.get(row.id)) != null ? _b2 : null,
        studies: titles.slice(0, 4),
        studyCount: titles.length
      };
    })
  };
});

export { index_get as default };
//# sourceMappingURL=index2.get.mjs.map
