import { d as defineEventHandler, g as getRouterParam, c as readMultipartFormData } from '../../../../../nitro/nitro.mjs';
import { r as requireAdmin } from '../../../../../_/admin.mjs';
import { p as parseId, s as supabaseConfig, a as apiError, u as useSupabase, f as failSupabase } from '../../../../../_/supabase.mjs';
import { a as getUserAvatarPath, A as AVATAR_KIND, d as deleteAvatarObject, b as avatarPublicUrl } from '../../../../../_/auth.mjs';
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
import '@supabase/supabase-js';
import '../../../../../_/emailVerification.mjs';
import '../../../../../_/mail.mjs';

const AVATAR_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif"
};
const avatar_post = defineEventHandler(async (event) => {
  await requireAdmin(event);
  const userId = parseId(getRouterParam(event, "id"));
  const { bucket, configured } = supabaseConfig();
  if (!configured) {
    throw apiError(503, "Le stockage Supabase n\u2019est pas configur\xE9 sur le serveur.");
  }
  const supabase = useSupabase();
  const { data: target, error: targetError } = await supabase.from("users").select("id").eq("id", userId).maybeSingle();
  if (targetError) failSupabase(targetError, "Impossible de charger le membre.");
  if (!target) throw apiError(404, "Ce membre n'existe pas ou n'existe plus.");
  const parts = await readMultipartFormData(event);
  const filePart = parts == null ? void 0 : parts.find((part) => {
    var _a;
    return part.name === "file" && part.filename && ((_a = part.data) == null ? void 0 : _a.length);
  });
  if (!filePart || !filePart.data || !filePart.filename) {
    throw apiError(400, "Choisissez une image \xE0 utiliser comme photo de profil.");
  }
  const contentType = (filePart.type || "").toLowerCase();
  const ext = AVATAR_TYPES[contentType];
  if (!ext) {
    throw apiError(415, "Format d\u2019image non accept\xE9. Formats autoris\xE9s : JPG, PNG, WEBP ou GIF.");
  }
  const oldPath = await getUserAvatarPath(userId);
  const now = /* @__PURE__ */ new Date();
  const unique = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
  const objectPath = `avatars/${userId}/${unique}.${ext}`;
  const { error: uploadError } = await supabase.storage.from(bucket).upload(objectPath, filePart.data, {
    contentType,
    upsert: false,
    cacheControl: "31536000"
  });
  if (uploadError) {
    if (/bucket/i.test(uploadError.message)) {
      throw apiError(503, `Bucket Supabase \xAB ${bucket} \xBB introuvable. Cr\xE9ez-le ou ex\xE9cutez supabase/schema.sql.`);
    }
    throw apiError(502, `Import de la photo impossible : ${uploadError.message}`);
  }
  const { error: insertError } = await supabase.from("activity").insert({
    user_id: userId,
    kind: AVATAR_KIND,
    label: objectPath,
    created_at: now.toISOString()
  });
  if (insertError) {
    await supabase.storage.from(bucket).remove([objectPath]);
    failSupabase(insertError, "Impossible d\u2019enregistrer la photo de profil.");
  }
  if (oldPath && oldPath !== objectPath) {
    await deleteAvatarObject(oldPath);
  }
  return { avatarUrl: avatarPublicUrl(objectPath) };
});

export { avatar_post as default };
//# sourceMappingURL=avatar.post.mjs.map
