import { d as defineEventHandler, r as readBody } from '../../../nitro/nitro.mjs';
import { r as requireUser, g as getUserAvatarUrl } from '../../../_/auth.mjs';
import { u as useSupabase, a as apiError, f as failSupabase } from '../../../_/supabase.mjs';
import { c as cleanText, i as isValidPseudo, b as cleanMultiline } from '../../../_/validation.mjs';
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

const profile_patch = defineEventHandler(async (event) => {
  var _a;
  const current = await requireUser(event);
  const body = (_a = await readBody(event)) != null ? _a : {};
  const supabase = useSupabase();
  const patch = {};
  if (body.pseudo !== void 0) {
    const pseudo = cleanText(body.pseudo, 30);
    if (!isValidPseudo(pseudo)) {
      throw apiError(400, "Pseudo invalide : 3 \xE0 24 caract\xE8res, lettres, chiffres, tirets ou underscores.");
    }
    const { data: rows, error } = await supabase.from("users").select("id, pseudo").returns();
    if (error) failSupabase(error, "Impossible de v\xE9rifier ce pseudo.");
    const taken = (rows != null ? rows : []).some(
      (row2) => row2.id !== current.id && row2.pseudo.toLowerCase() === pseudo.toLowerCase()
    );
    if (taken) {
      throw apiError(409, "Ce pseudo est d\xE9j\xE0 utilis\xE9 par un autre membre.");
    }
    patch.pseudo = pseudo;
  }
  if (body.bio !== void 0) {
    if (typeof body.bio !== "string") {
      throw apiError(400, "Biographie invalide.");
    }
    if (body.bio.trim().length > 300) {
      throw apiError(400, "La biographie ne doit pas d\xE9passer 300 caract\xE8res.");
    }
    patch.bio = cleanMultiline(body.bio, 300);
  }
  if (Object.keys(patch).length) {
    const { error } = await supabase.from("users").update(patch).eq("id", current.id);
    if (error) {
      failSupabase(error, "Impossible de mettre \xE0 jour le profil.", "Ce pseudo est d\xE9j\xE0 utilis\xE9 par un autre membre.");
    }
  }
  const { data: row, error: readError } = await supabase.from("users").select("id, pseudo, email, bio, role, created_at").eq("id", current.id).single();
  if (readError || !row) failSupabase(readError, "Impossible de recharger le profil.");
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

export { profile_patch as default };
//# sourceMappingURL=profile.patch.mjs.map
