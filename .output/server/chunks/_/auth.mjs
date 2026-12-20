import { s as setCookie, b as getCookie, a as deleteCookie } from '../nitro/nitro.mjs';
import { randomBytes } from 'node:crypto';
import { u as useSupabase, f as failSupabase, s as supabaseConfig, a as apiError } from './supabase.mjs';
import { i as isEmailVerified } from './emailVerification.mjs';

const AVATAR_KIND = "avatar_change";
const AVATAR_MONTHLY_LIMIT = 3;
const AVATAR_COOLDOWN_MS = 24 * 60 * 60 * 1e3;
function avatarPublicUrl(path) {
  const { bucket } = supabaseConfig();
  return useSupabase().storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
async function getUserAvatarPath(userId) {
  const { data, error } = await useSupabase().from("activity").select("label").eq("user_id", userId).eq("kind", AVATAR_KIND).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(1).maybeSingle();
  if (error) failSupabase(error, "Impossible de charger la photo de profil.");
  return (data == null ? void 0 : data.label) || null;
}
async function getUserAvatarUrl(userId) {
  const path = await getUserAvatarPath(userId);
  return path ? avatarPublicUrl(path) : null;
}
async function getUsersAvatarUrls(userIds) {
  const map = /* @__PURE__ */ new Map();
  const uniqueIds = [...new Set(userIds.filter((id) => Number.isInteger(id) && id > 0))];
  if (!uniqueIds.length) return map;
  const { data, error } = await useSupabase().from("activity").select("id, user_id, label, created_at").eq("kind", AVATAR_KIND).in("user_id", uniqueIds).order("created_at", { ascending: true }).order("id", { ascending: true }).returns();
  if (error) failSupabase(error, "Impossible de charger les photos de profil.");
  for (const row of data != null ? data : []) {
    map.set(row.user_id, avatarPublicUrl(row.label));
  }
  return map;
}
async function getAvatarQuota(userId) {
  const now = /* @__PURE__ */ new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const { data, error } = await useSupabase().from("activity").select("id, created_at").eq("user_id", userId).eq("kind", AVATAR_KIND).gte("created_at", monthStart).order("created_at", { ascending: false }).order("id", { ascending: false }).returns();
  if (error) failSupabase(error, "Impossible de v\xE9rifier les changements de photo de profil.");
  const rows = data != null ? data : [];
  const used = rows.length;
  const remaining = Math.max(0, AVATAR_MONTHLY_LIMIT - used);
  const lastAt = rows[0] ? new Date(rows[0].created_at).getTime() : null;
  const cooldownEndsAt = lastAt !== null ? lastAt + AVATAR_COOLDOWN_MS : null;
  const coolingDown = cooldownEndsAt !== null && Date.now() < cooldownEndsAt;
  return {
    used,
    remaining,
    limit: AVATAR_MONTHLY_LIMIT,
    canChange: remaining > 0 && !coolingDown,
    nextChangeAt: coolingDown ? new Date(cooldownEndsAt).toISOString() : null
  };
}
async function deleteAvatarObject(path) {
  if (!path) return;
  const { bucket } = supabaseConfig();
  const { error } = await useSupabase().storage.from(bucket).remove([path]);
  if (error) console.error("[storage] suppression avatar impossible :", error.message);
}

const SESSION_COOKIE = "roddo_session";
const SESSION_TTL_DAYS = 30;
async function createSession(event, userId) {
  const token = randomBytes(32).toString("hex");
  const now = /* @__PURE__ */ new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 864e5);
  const { error } = await useSupabase().from("sessions").insert({
    token,
    user_id: userId,
    expires_at: expiresAt.toISOString(),
    created_at: now.toISOString()
  });
  if (error) failSupabase(error, "Impossible d\u2019ouvrir la session.");
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: true,
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60
  });
}
async function destroySession(event) {
  const token = getCookie(event, SESSION_COOKIE);
  if (token) {
    const { error } = await useSupabase().from("sessions").delete().eq("token", token);
    if (error) console.error("[supabase]", error.code, error.message);
  }
  deleteCookie(event, SESSION_COOKIE, { path: "/" });
}
async function getSessionUser(event) {
  const token = getCookie(event, SESSION_COOKIE);
  if (!token) return null;
  const supabase = useSupabase();
  const { data: session, error } = await supabase.from("sessions").select("user_id, expires_at").eq("token", token).maybeSingle();
  if (error) failSupabase(error, "Impossible de v\xE9rifier la session.");
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await supabase.from("sessions").delete().eq("token", token);
    return null;
  }
  const { data: row, error: userError } = await supabase.from("users").select("id, pseudo, email, bio, role, created_at").eq("id", session.user_id).maybeSingle();
  if (userError) failSupabase(userError, "Impossible de charger le profil.");
  if (!row) return null;
  const [emailVerified, avatarUrl] = await Promise.all([
    isEmailVerified(row.id, row.email),
    getUserAvatarUrl(row.id)
  ]);
  return {
    id: row.id,
    pseudo: row.pseudo,
    email: row.email,
    bio: row.bio,
    role: row.role,
    emailVerified,
    avatarUrl,
    createdAt: row.created_at
  };
}
async function requireUser(event) {
  const user = await getSessionUser(event);
  if (!user) throw apiError(401, "Vous devez \xEAtre connect\xE9 pour continuer.");
  return user;
}

export { AVATAR_KIND as A, getUserAvatarPath as a, avatarPublicUrl as b, getUsersAvatarUrls as c, deleteAvatarObject as d, getAvatarQuota as e, createSession as f, getUserAvatarUrl as g, destroySession as h, getSessionUser as i, requireUser as r };
//# sourceMappingURL=auth.mjs.map
