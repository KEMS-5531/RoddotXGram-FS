import { randomBytes } from 'node:crypto';
import { u as useSupabase, f as failSupabase, a as apiError } from './supabase.mjs';
import { a as appBaseUrl, s as sendTransactionalEmail } from './mail.mjs';

const VERIFY_KIND = "email_verification";
const VERIFIED_KIND = "email_verified";
const TOKEN_TTL_MS = 24 * 60 * 60 * 1e3;
const RESEND_COOLDOWN_MS = 60 * 1e3;
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function buildVerificationEmail(pseudo, url) {
  const safePseudo = escapeHtml(pseudo);
  const safeUrl = escapeHtml(url);
  const subject = "V\xE9rifiez votre adresse e-mail \u2014 Roddotxgram";
  const text = [
    `Bonjour ${pseudo},`,
    "",
    "Merci de votre inscription sur Roddotxgram.",
    "Pour pouvoir envoyer des messages, confirmez votre adresse e-mail en ouvrant ce lien :",
    url,
    "",
    "Ce lien est valable 24 heures. Si vous n\u2019\xEAtes pas \xE0 l\u2019origine de cette demande, ignorez cet e-mail."
  ].join("\n");
  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:0;background:#f4efe3;font-family:Georgia,'Times New Roman',serif;color:#1f2933;">
    <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
      <div style="background:#ffffff;border:1px solid #ddd6c8;padding:32px;">
        <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6b7280;">
          Roddotxgram
        </p>
        <h1 style="margin:16px 0 0;font-size:28px;line-height:1.25;font-weight:600;color:#1f2933;">
          Confirmez votre adresse e-mail
        </h1>
        <p style="margin:18px 0 0;font-size:15px;line-height:1.7;color:#4b5563;">
          Bonjour ${safePseudo},<br>
          Merci de votre inscription. Pour d\xE9bloquer l\u2019envoi de messages dans la communaut\xE9 et en priv\xE9,
          v\xE9rifiez que cette adresse e-mail vous appartient.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0;">
          <tr>
            <td style="background:#1f2933;">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;font-family:Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#ffffff;text-decoration:none;">
                V\xE9rifier mon adresse e-mail
              </a>
            </td>
          </tr>
        </table>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">
          Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
          <a href="${safeUrl}" style="color:#1f2933;word-break:break-all;">${safeUrl}</a>
        </p>
        <p style="margin:18px 0 0;padding-top:18px;border-top:1px solid #ece7dc;font-size:12px;line-height:1.6;color:#6b7280;">
          Ce lien est valable 24 heures. Si vous n\u2019\xEAtes pas \xE0 l\u2019origine de cette inscription, ignorez cet e-mail.
        </p>
      </div>
    </div>
  </body>
</html>`;
  return { subject, html, text };
}
async function isEmailVerified(userId, email) {
  var _a;
  const { data, error } = await useSupabase().from("activity").select("id").eq("user_id", userId).eq("kind", VERIFIED_KIND).eq("label", email.toLowerCase()).limit(1);
  if (error) failSupabase(error, "Impossible de v\xE9rifier l\u2019adresse e-mail.");
  return ((_a = data == null ? void 0 : data.length) != null ? _a : 0) > 0;
}
async function sendVerificationEmail(event, user, options = {}) {
  const supabase = useSupabase();
  if (options.enforceCooldown) {
    const { data: latest, error: latestError } = await supabase.from("activity").select("id, created_at").eq("user_id", user.id).eq("kind", VERIFY_KIND).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (latestError) failSupabase(latestError, "Impossible de pr\xE9parer l\u2019envoi de l\u2019e-mail.");
    if (latest) {
      const elapsed = Date.now() - new Date(latest.created_at).getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const seconds = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1e3));
        throw apiError(
          429,
          `Un e-mail de v\xE9rification a d\xE9j\xE0 \xE9t\xE9 envoy\xE9. R\xE9essayez dans ${seconds} seconde${seconds > 1 ? "s" : ""}.`
        );
      }
    }
  }
  const { error: cleanupError } = await supabase.from("activity").delete().eq("user_id", user.id).eq("kind", VERIFY_KIND);
  if (cleanupError) failSupabase(cleanupError, "Impossible de pr\xE9parer la v\xE9rification de l\u2019adresse e-mail.");
  const token = randomBytes(32).toString("hex");
  const now = /* @__PURE__ */ new Date();
  const { data: inserted, error: insertError } = await supabase.from("activity").insert({
    user_id: user.id,
    kind: VERIFY_KIND,
    label: token,
    created_at: now.toISOString()
  }).select("id").single();
  if (insertError || !inserted) failSupabase(insertError, "Impossible de cr\xE9er le lien de v\xE9rification.");
  const url = `${appBaseUrl(event)}/verifier-email?token=${token}`;
  const mail = buildVerificationEmail(user.pseudo, url);
  try {
    const { sent } = await sendTransactionalEmail({ to: user.email, ...mail });
    if (!sent) {
      console.info(`[email] SMTP non configur\xE9 \u2014 lien de v\xE9rification pour ${user.email} : ${url}`);
    }
    return {
      sent,
      ...sent || true ? {} : { devUrl: url }
    };
  } catch (error) {
    await supabase.from("activity").delete().eq("id", inserted.id);
    throw error;
  }
}
async function verifyEmailToken(token) {
  var _a, _b;
  const normalized = token.trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(normalized)) {
    throw apiError(400, "Ce lien de v\xE9rification est invalide.");
  }
  const supabase = useSupabase();
  const { data: row, error } = await supabase.from("activity").select("id, user_id, label, created_at").eq("kind", VERIFY_KIND).eq("label", normalized).maybeSingle();
  if (error) failSupabase(error, "Impossible de v\xE9rifier le lien.");
  if (!row) {
    throw apiError(400, "Ce lien de v\xE9rification est invalide ou a d\xE9j\xE0 \xE9t\xE9 utilis\xE9.");
  }
  if (Date.now() - new Date(row.created_at).getTime() > TOKEN_TTL_MS) {
    await supabase.from("activity").delete().eq("id", row.id);
    throw apiError(400, "Ce lien de v\xE9rification a expir\xE9. Demandez un nouvel e-mail depuis votre profil.");
  }
  const { data: user, error: userError } = await supabase.from("users").select("id, email").eq("id", row.user_id).maybeSingle();
  if (userError) failSupabase(userError, "Impossible de charger le compte associ\xE9 au lien.");
  if (!user) {
    await supabase.from("activity").delete().eq("id", row.id);
    throw apiError(400, "Le compte associ\xE9 \xE0 ce lien n\u2019existe plus.");
  }
  if (!await isEmailVerified(user.id, user.email)) {
    const { error: verifyError } = await supabase.from("activity").insert({
      user_id: user.id,
      kind: VERIFIED_KIND,
      label: user.email.toLowerCase(),
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (verifyError) failSupabase(verifyError, "Impossible de valider l\u2019adresse e-mail.");
  }
  const { error: cleanupError } = await supabase.from("activity").delete().eq("user_id", user.id).eq("kind", VERIFY_KIND);
  if (cleanupError) {
    console.error("[supabase]", (_a = cleanupError.code) != null ? _a : "", (_b = cleanupError.message) != null ? _b : "");
  }
  return { userId: user.id };
}
function requireVerifiedEmail(user) {
  if (user.role === "admin") return;
  if (!user.emailVerified) {
    throw apiError(
      403,
      "V\xE9rifiez votre adresse e-mail avant de cr\xE9er une discussion ou d\u2019envoyer des messages. Ouvrez l\u2019e-mail re\xE7u ou demandez un nouveau lien depuis votre profil."
    );
  }
}

export { isEmailVerified as i, requireVerifiedEmail as r, sendVerificationEmail as s, verifyEmailToken as v };
//# sourceMappingURL=emailVerification.mjs.map
