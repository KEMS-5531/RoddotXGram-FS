import { d as defineEventHandler, e as getQuery } from '../../../nitro/nitro.mjs';
import { r as requireAdmin } from '../../../_/admin.mjs';
import { c as cleanText } from '../../../_/validation.mjs';
import { c as getUsersAvatarUrls } from '../../../_/auth.mjs';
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

const index_get = defineEventHandler(async (event) => {
  var _a;
  await requireAdmin(event);
  const query = getQuery(event);
  const rawSearch = cleanText(query.search, 80);
  const search = rawSearch.replace(/[(),]/g, " ").trim();
  const supabase = useSupabase();
  let usersQuery = supabase.from("users").select("id, pseudo, email, bio, role, created_at").order("created_at", { ascending: false }).limit(500);
  if (search) {
    usersQuery = usersQuery.or(
      `pseudo.ilike.%${search}%,email.ilike.%${search}%,bio.ilike.%${search}%`
    );
  }
  const { data: rows, error } = await usersQuery.returns();
  if (error) failSupabase(error, "Impossible de charger les membres.");
  const users = rows != null ? rows : [];
  const ids = users.map((row) => row.id);
  if (!ids.length) return { users: [] };
  const { data: verifiedRows, error: verifiedError } = await supabase.from("activity").select("user_id, label").eq("kind", "email_verified").in("user_id", ids).returns();
  if (verifiedError) failSupabase(verifiedError, "Impossible de charger les v\xE9rifications.");
  const verifiedByUser = /* @__PURE__ */ new Map();
  for (const row of verifiedRows != null ? verifiedRows : []) {
    const set = (_a = verifiedByUser.get(row.user_id)) != null ? _a : /* @__PURE__ */ new Set();
    set.add(row.label.toLowerCase());
    verifiedByUser.set(row.user_id, set);
  }
  const avatarByUser = await getUsersAvatarUrls(ids);
  return {
    users: users.map((row) => {
      var _a2, _b, _c;
      return {
        id: row.id,
        pseudo: row.pseudo,
        email: row.email,
        bio: row.bio,
        role: row.role,
        emailVerified: (_b = (_a2 = verifiedByUser.get(row.id)) == null ? void 0 : _a2.has(row.email.toLowerCase())) != null ? _b : false,
        avatarUrl: (_c = avatarByUser.get(row.id)) != null ? _c : null,
        createdAt: row.created_at
      };
    })
  };
});

export { index_get as default };
//# sourceMappingURL=index.get.mjs.map
