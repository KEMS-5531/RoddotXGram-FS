import type { H3Event } from 'h3'
import { createHash, randomInt } from 'node:crypto'
import { failSupabase } from './db'
import { apiError } from './http'
import { appBaseUrl, sendTransactionalEmail } from './mail'
import { hashPassword } from './password'
import { useSupabase } from './supabase'

export const PASSWORD_RESET_KIND = 'password_reset'
const CODE_TTL_MS = 15 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000

interface UserRow {
  id: number
  pseudo: string
  email: string
}

interface ResetRow {
  id: number
  label: string
  created_at: string
}

function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex')
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildResetEmail(pseudo: string, code: string, url: string) {
  const safePseudo = escapeHtml(pseudo)
  const safeUrl = escapeHtml(url)
  const subject = 'Code de réinitialisation — Roddotxgram'
  const text = [
    `Bonjour ${pseudo},`,
    '',
    'Vous avez demandé à réinitialiser votre mot de passe Roddotxgram.',
    `Votre code de confirmation est : ${code}`,
    '',
    `Vous pouvez aussi ouvrir ce lien : ${url}`,
    '',
    'Ce code est valable 15 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.'
  ].join('\n')

  const html = `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:0;background:#f4efe3;font-family:Georgia,'Times New Roman',serif;color:#1f2933;">
    <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
      <div style="background:#ffffff;border:1px solid #ddd6c8;padding:32px;">
        <p style="margin:0;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#6b7280;">
          Roddotxgram
        </p>
        <h1 style="margin:16px 0 0;font-size:28px;line-height:1.25;font-weight:600;color:#1f2933;">
          Réinitialiser votre mot de passe
        </h1>
        <p style="margin:18px 0 0;font-size:15px;line-height:1.7;color:#4b5563;">
          Bonjour ${safePseudo},<br>
          Voici votre code de confirmation pour choisir un nouveau mot de passe.
        </p>
        <p style="margin:24px 0 0;font-family:Arial,sans-serif;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#1f2933;">
          ${code}
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 0;">
          <tr>
            <td style="background:#1f2933;">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;font-family:Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#ffffff;text-decoration:none;">
                Choisir un nouveau mot de passe
              </a>
            </td>
          </tr>
        </table>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">
          Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
          <a href="${safeUrl}" style="color:#1f2933;word-break:break-all;">${safeUrl}</a>
        </p>
        <p style="margin:18px 0 0;padding-top:18px;border-top:1px solid #ece7dc;font-size:12px;line-height:1.6;color:#6b7280;">
          Ce code est valable 15 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.
        </p>
      </div>
    </div>
  </body>
</html>`

  return { subject, html, text }
}

export async function requestPasswordReset(
  event: H3Event,
  email: string
): Promise<{ sent: boolean }> {
  const supabase = useSupabase()
  const { data: user, error } = await supabase
    .from('users')
    .select('id, pseudo, email')
    .ilike('email', email)
    .maybeSingle<UserRow>()
  if (error) failSupabase(error, 'Impossible de traiter la demande de réinitialisation.')
  if (!user) return { sent: false }

  const { data: latest, error: latestError } = await supabase
    .from('activity')
    .select('id, created_at')
    .eq('user_id', user.id)
    .eq('kind', PASSWORD_RESET_KIND)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle<{ id: number; created_at: string }>()
  if (latestError) failSupabase(latestError, 'Impossible de préparer le code de réinitialisation.')
  if (latest) {
    const elapsed = Date.now() - new Date(latest.created_at).getTime()
    if (elapsed < RESEND_COOLDOWN_MS) {
      const seconds = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000))
      throw apiError(
        429,
        `Un code a déjà été envoyé. Réessayez dans ${seconds} seconde${seconds > 1 ? 's' : ''}.`
      )
    }
  }

  const { error: cleanupError } = await supabase
    .from('activity')
    .delete()
    .eq('user_id', user.id)
    .eq('kind', PASSWORD_RESET_KIND)
  if (cleanupError) failSupabase(cleanupError, 'Impossible de préparer le code de réinitialisation.')

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const now = new Date()
  const { data: inserted, error: insertError } = await supabase
    .from('activity')
    .insert({
      user_id: user.id,
      kind: PASSWORD_RESET_KIND,
      label: hashCode(code),
      created_at: now.toISOString()
    })
    .select('id')
    .single<{ id: number }>()
  if (insertError || !inserted) failSupabase(insertError, 'Impossible de créer le code de réinitialisation.')

  const url = `${appBaseUrl(event)}/mot-de-passe-oublie?email=${encodeURIComponent(user.email)}&code=${code}`
  const mail = buildResetEmail(user.pseudo, code, url)

  try {
    const { sent } = await sendTransactionalEmail({ to: user.email, ...mail })
    if (!sent) {
      console.info(`[email] SMTP non configuré — code de réinitialisation pour ${user.email} : ${code} (${url})`)
    }
    return { sent }
  } catch (error) {
    await supabase.from('activity').delete().eq('id', inserted.id)
    throw error
  }
}

export async function resetPasswordWithCode(
  email: string,
  code: string,
  newPassword: string
): Promise<{ userId: number }> {
  const supabase = useSupabase()
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id')
    .ilike('email', email)
    .maybeSingle<{ id: number }>()
  if (userError) failSupabase(userError, 'Impossible de vérifier le compte.')
  if (!user) {
    throw apiError(400, 'Code de vérification invalide ou expiré.')
  }

  const { data: reset, error: resetError } = await supabase
    .from('activity')
    .select('id, label, created_at')
    .eq('user_id', user.id)
    .eq('kind', PASSWORD_RESET_KIND)
    .eq('label', hashCode(code))
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle<ResetRow>()
  if (resetError) failSupabase(resetError, 'Impossible de vérifier le code.')
  if (!reset) {
    throw apiError(400, 'Code de vérification invalide ou expiré.')
  }
  if (Date.now() - new Date(reset.created_at).getTime() > CODE_TTL_MS) {
    await supabase.from('activity').delete().eq('id', reset.id)
    throw apiError(400, 'Ce code a expiré. Demandez un nouveau code de vérification.')
  }

  const { error: updateError } = await supabase
    .from('users')
    .update({ password_hash: hashPassword(newPassword) })
    .eq('id', user.id)
  if (updateError) failSupabase(updateError, 'Impossible de modifier le mot de passe.')

  await supabase.from('activity').delete().eq('user_id', user.id).eq('kind', PASSWORD_RESET_KIND)
  await supabase.from('sessions').delete().eq('user_id', user.id)

  return { userId: user.id }
}
