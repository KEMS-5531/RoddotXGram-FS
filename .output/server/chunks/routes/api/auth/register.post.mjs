import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { c as cleanText, i as isValidPseudo, a as isValidEmail } from '../../../_/validation.mjs';
import { a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
import { h as hashPassword } from '../../../_/password.mjs';
import { f as createSession } from '../../../_/auth.mjs';
import { s as sendVerificationEmail } from '../../../_/emailVerification.mjs';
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

const register_post = defineEventHandler(async (event) => {
  var _a;
  const body = (_a = await readBody(event)) != null ? _a : {};
  const pseudo = cleanText(body.pseudo, 30);
  const email = cleanText(body.email, 120).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!isValidPseudo(pseudo)) {
    throw apiError(400, "Le pseudo doit contenir 3 \xE0 24 caract\xE8res : lettres, chiffres, tirets ou underscores.");
  }
  if (!isValidEmail(email)) {
    throw apiError(400, "Adresse e-mail invalide.");
  }
  if (password.length < 8) {
    throw apiError(400, "Le mot de passe doit contenir au moins 8 caract\xE8res.");
  }
  if (password.length > 200) {
    throw apiError(400, "Le mot de passe est trop long.");
  }
  const supabase = useSupabase();
  const { data: existingRows, error: existingError } = await supabase.from("users").select("id, pseudo, email").returns();
  if (existingError) failSupabase(existingError, "Inscription impossible pour le moment.");
  const existing = (existingRows != null ? existingRows : []).some(
    (row) => row.pseudo.toLowerCase() === pseudo.toLowerCase() || row.email.toLowerCase() === email
  );
  if (existing) {
    throw apiError(409, "Un compte existe d\xE9j\xE0 avec ce pseudo ou cette adresse e-mail.");
  }
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { data: created, error } = await supabase.from("users").insert({
    pseudo,
    email,
    password_hash: hashPassword(password),
    bio: "",
    role: "user",
    created_at: now
  }).select("id, pseudo, email, bio, role, created_at").single();
  if (error || !created) {
    failSupabase(
      error,
      "Impossible de cr\xE9er le compte.",
      "Un compte existe d\xE9j\xE0 avec ce pseudo ou cette adresse e-mail."
    );
  }
  const user = {
    id: created.id,
    pseudo: created.pseudo,
    email: created.email,
    bio: created.bio,
    role: created.role,
    emailVerified: false,
    avatarUrl: null,
    createdAt: created.created_at
  };
  await createSession(event, user.id);
  let emailSent = false;
  let devVerificationUrl;
  try {
    const result = await sendVerificationEmail(event, user);
    emailSent = result.sent;
    devVerificationUrl = result.devUrl;
  } catch (mailError) {
    console.error("[email]", mailError);
  }
  return {
    user,
    emailSent,
    ...devVerificationUrl ? { devVerificationUrl } : {}
  };
});

export { register_post as default };
//# sourceMappingURL=register.post.mjs.map
