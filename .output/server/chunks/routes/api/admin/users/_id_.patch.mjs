import { d as defineEventHandler, g as getRouterParam, r as readBody, b as getCookie } from '../../../../nitro/nitro.mjs';
import { r as requireAdmin } from '../../../../_/admin.mjs';
import { p as parseId, u as useSupabase, f as failSupabase, a as apiError } from '../../../../_/supabase.mjs';
import { c as cleanText, i as isValidPseudo, a as isValidEmail, b as cleanMultiline } from '../../../../_/validation.mjs';
import { h as hashPassword } from '../../../../_/password.mjs';
import { i as isEmailVerified } from '../../../../_/emailVerification.mjs';
import { g as getUserAvatarUrl } from '../../../../_/auth.mjs';
import 'unhead/server';
import '../../../../_/vue.mjs';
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
import '../../../../_/mail.mjs';

const _id__patch = defineEventHandler(async (event) => {
  var _a, _b, _c;
  const admin = await requireAdmin(event);
  const userId = parseId(getRouterParam(event, "id"));
  const body = (_a = await readBody(event)) != null ? _a : {};
  const supabase = useSupabase();
  const { data: current, error: currentError } = await supabase.from("users").select("id, pseudo, email, bio, role").eq("id", userId).maybeSingle();
  if (currentError) failSupabase(currentError, "Impossible de charger le membre.");
  if (!current) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.");
  const patch = {};
  let emailChanged = false;
  let finalEmail = current.email;
  if (body.pseudo !== void 0) {
    const pseudo = cleanText(body.pseudo, 30);
    if (!isValidPseudo(pseudo)) {
      throw apiError(400, "Pseudo invalide : 3 \xE0 24 caract\xE8res, lettres, chiffres, tirets ou underscores.");
    }
    const { data: rows, error } = await supabase.from("users").select("id, pseudo").neq("id", userId).returns();
    if (error) failSupabase(error, "Impossible de v\xE9rifier ce pseudo.");
    if ((rows != null ? rows : []).some((row2) => row2.pseudo.toLowerCase() === pseudo.toLowerCase())) {
      throw apiError(409, "Ce pseudo est d\xE9j\xE0 utilis\xE9 par un autre membre.");
    }
    patch.pseudo = pseudo;
  }
  if (body.email !== void 0) {
    const email = cleanText(body.email, 120).toLowerCase();
    if (!isValidEmail(email)) throw apiError(400, "Adresse e-mail invalide.");
    if (email !== current.email.toLowerCase()) {
      const { data: existing, error } = await supabase.from("users").select("id").eq("email", email).neq("id", userId).limit(1);
      if (error) failSupabase(error, "Impossible de v\xE9rifier cette adresse e-mail.");
      if (existing == null ? void 0 : existing.length) throw apiError(409, "Un compte utilise d\xE9j\xE0 cette adresse e-mail.");
      patch.email = email;
      finalEmail = email;
      emailChanged = true;
    }
  }
  if (body.bio !== void 0) {
    if (typeof body.bio !== "string") throw apiError(400, "Biographie invalide.");
    if (body.bio.trim().length > 300) {
      throw apiError(400, "La biographie ne doit pas d\xE9passer 300 caract\xE8res.");
    }
    patch.bio = cleanMultiline(body.bio, 300);
  }
  if (body.role !== void 0) {
    if (body.role !== "user" && body.role !== "admin") {
      throw apiError(400, "R\xF4le invalide.");
    }
    patch.role = body.role;
  }
  let passwordChanged = false;
  if (body.password !== void 0 && body.password !== "") {
    if (typeof body.password !== "string") throw apiError(400, "Mot de passe invalide.");
    if (body.password.length < 8) {
      throw apiError(400, "Le mot de passe doit contenir au moins 8 caract\xE8res.");
    }
    if (body.password.length > 200) {
      throw apiError(400, "Le mot de passe est trop long.");
    }
    patch.password_hash = hashPassword(body.password);
    passwordChanged = true;
  }
  if (Object.keys(patch).length) {
    const { error } = await supabase.from("users").update(patch).eq("id", userId);
    if (error) {
      failSupabase(
        error,
        "Impossible de mettre \xE0 jour le membre.",
        "Ce pseudo ou cette adresse e-mail est d\xE9j\xE0 utilis\xE9."
      );
    }
  }
  const wasVerified = await isEmailVerified(userId, current.email);
  const requestedVerified = body.emailVerified === true ? true : body.emailVerified === false ? false : wasVerified;
  if (emailChanged) {
    await supabase.from("activity").delete().eq("user_id", userId).eq("kind", "email_verified");
    await supabase.from("activity").delete().eq("user_id", userId).eq("kind", "email_verification");
  }
  if (emailChanged || body.emailVerified !== void 0) {
    if (requestedVerified) {
      if (!await isEmailVerified(userId, finalEmail)) {
        const { error } = await supabase.from("activity").insert({
          user_id: userId,
          kind: "email_verified",
          label: finalEmail.toLowerCase(),
          created_at: (/* @__PURE__ */ new Date()).toISOString()
        });
        if (error) failSupabase(error, "Impossible de valider l\u2019adresse e-mail.");
      }
    } else {
      const { error } = await supabase.from("activity").delete().eq("user_id", userId).eq("kind", "email_verified").eq("label", finalEmail.toLowerCase());
      if (error) failSupabase(error, "Impossible de retirer la v\xE9rification de l\u2019adresse e-mail.");
    }
  }
  if (passwordChanged) {
    let sessionsQuery = supabase.from("sessions").delete().eq("user_id", userId);
    if (userId === admin.id) {
      const token = getCookie(event, "roddo_session");
      if (token) sessionsQuery = sessionsQuery.neq("token", token);
    }
    const { error } = await sessionsQuery;
    if (error) console.error("[supabase]", (_b = error.code) != null ? _b : "", (_c = error.message) != null ? _c : "");
  }
  const { data: row, error: readError } = await supabase.from("users").select("id, pseudo, email, bio, role, created_at").eq("id", userId).maybeSingle();
  if (readError || !row) failSupabase(readError, "Impossible de recharger le membre.");
  const [emailVerified, avatarUrl] = await Promise.all([
    isEmailVerified(row.id, row.email),
    getUserAvatarUrl(row.id)
  ]);
  return {
    user: {
      id: row.id,
      pseudo: row.pseudo,
      email: row.email,
      bio: row.bio,
      role: row.role,
      emailVerified,
      avatarUrl,
      createdAt: row.created_at
    }
  };
});

export { _id__patch as default };
//# sourceMappingURL=_id_.patch.mjs.map
