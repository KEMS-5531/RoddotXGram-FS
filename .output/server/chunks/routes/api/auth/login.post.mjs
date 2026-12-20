import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { c as cleanText } from '../../../_/validation.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
import { v as verifyPassword } from '../../../_/password.mjs';
import { f as createSession, g as getUserAvatarUrl } from '../../../_/auth.mjs';
import { i as isEmailVerified } from '../../../_/emailVerification.mjs';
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
import '@supabase/supabase-js';
import '../../../_/mail.mjs';

const login_post = defineEventHandler(async (event) => {
  var _a, _b, _c;
  const body = (_a = await readBody(event)) != null ? _a : {};
  const identifier = cleanText(body.identifier, 120);
  const password = typeof body.password === "string" ? body.password : "";
  if (!identifier || !password) {
    throw apiError(400, "Indiquez votre pseudo ou e-mail et votre mot de passe.");
  }
  const supabase = useSupabase();
  const fields = "id, pseudo, email, bio, role, created_at, password_hash";
  const [pseudoRes, emailRes] = await Promise.all([
    supabase.from("users").select(fields).ilike("pseudo", identifier).limit(10),
    supabase.from("users").select(fields).ilike("email", identifier).limit(10)
  ]);
  if (pseudoRes.error) failSupabase(pseudoRes.error, "Connexion impossible pour le moment.");
  if (emailRes.error) failSupabase(emailRes.error, "Connexion impossible pour le moment.");
  const wanted = identifier.toLowerCase();
  const rows = [...(_b = pseudoRes.data) != null ? _b : [], ...(_c = emailRes.data) != null ? _c : []];
  const row = rows.find(
    (item) => item.pseudo.toLowerCase() === wanted || item.email.toLowerCase() === wanted
  );
  if (!row || !verifyPassword(password, row.password_hash)) {
    throw apiError(401, "Identifiants incorrects. V\xE9rifiez votre pseudo, e-mail et mot de passe.");
  }
  await createSession(event, row.id);
  const [emailVerified, avatarUrl] = await Promise.all([
    isEmailVerified(row.id, row.email),
    getUserAvatarUrl(row.id)
  ]);
  const user = {
    id: row.id,
    pseudo: row.pseudo,
    email: row.email,
    bio: row.bio,
    role: row.role,
    emailVerified,
    avatarUrl,
    createdAt: row.created_at
  };
  return { user };
});

export { login_post as default };
//# sourceMappingURL=login.post.mjs.map
