import { d as defineEventHandler, c as readMultipartFormData } from '../../../nitro/nitro.mjs';
import { r as requireUser, e as getAvatarQuota, a as getUserAvatarPath, A as AVATAR_KIND, d as deleteAvatarObject, b as avatarPublicUrl } from '../../../_/auth.mjs';
import { s as supabaseConfig, a as apiError, u as useSupabase, f as failSupabase } from '../../../_/supabase.mjs';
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

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const AVATAR_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif"
};
function remainingText(iso) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const totalMinutes = Math.max(1, Math.ceil(ms / 6e4));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours} h ${minutes} min`;
  if (hours > 0) return `${hours} h`;
  return `${minutes} min`;
}
const avatar_post = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const isAdmin = user.role === "admin";
  const { bucket, configured } = supabaseConfig();
  if (!configured) {
    throw apiError(503, "Le stockage Supabase n\u2019est pas configur\xE9 sur le serveur.");
  }
  if (!isAdmin) {
    const quota = await getAvatarQuota(user.id);
    if (quota.remaining <= 0) {
      throw apiError(
        429,
        `Vous avez atteint la limite de ${quota.limit} changements de photo de profil ce mois-ci.`
      );
    }
    if (quota.nextChangeAt) {
      throw apiError(
        429,
        `Vous pourrez modifier votre photo de profil \xE0 nouveau dans ${remainingText(quota.nextChangeAt)}.`
      );
    }
  }
  const parts = await readMultipartFormData(event);
  const filePart = parts == null ? void 0 : parts.find((part) => {
    var _a;
    return part.name === "file" && part.filename && ((_a = part.data) == null ? void 0 : _a.length);
  });
  if (!filePart || !filePart.data || !filePart.filename) {
    throw apiError(400, "Choisissez une image \xE0 utiliser comme photo de profil.");
  }
  if (!isAdmin && filePart.data.length > MAX_AVATAR_SIZE) {
    throw apiError(413, "Image trop lourde : 2 Mo maximum.");
  }
  const contentType = (filePart.type || "").toLowerCase();
  const ext = AVATAR_TYPES[contentType];
  if (!ext) {
    throw apiError(415, "Format d\u2019image non accept\xE9. Formats autoris\xE9s : JPG, PNG, WEBP ou GIF.");
  }
  const supabase = useSupabase();
  const oldPath = await getUserAvatarPath(user.id);
  const now = /* @__PURE__ */ new Date();
  const unique = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
  const objectPath = `avatars/${user.id}/${unique}.${ext}`;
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
    user_id: user.id,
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
  const updatedQuota = await getAvatarQuota(user.id);
  return {
    avatarUrl: avatarPublicUrl(objectPath),
    quota: isAdmin ? { ...updatedQuota, remaining: 999, limit: 999, canChange: true, nextChangeAt: null, unlimited: true } : updatedQuota
  };
});

export { avatar_post as default };
//# sourceMappingURL=avatar.post.mjs.map
