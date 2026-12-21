import type { H3Event } from 'h3'
import { randomBytes } from 'node:crypto'
import type { SessionUser } from './auth'
import { failSupabase } from './db'
import { apiError } from './http'
import { appBaseUrl, isMailConfigured, sendTransactionalEmail } from './mail'
import { useSupabase } from './supabase'

// L'état de vérification et les jetons sont stockés dans la table `activity`
// (kind = 'email_verification' pour les jetons, 'email_verified' pour la validation)
// afin de fonctionner avec le schéma Supabase déjà déployé.
const VERIFY_KIND = 'email_verification'
const VERIFIED_KIND = 'email_verified'
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000

interface VerificationRow {
  id: number
  user_id: number
  label: string
  created_at: string
}

interface UserEmailRow {
  id: number
  email: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildVerificationEmail(pseudo: string, url: string) {
  const safePseudo = escapeHtml(pseudo)
  const safeUrl = escapeHtml(url)
  const subject = 'Vérifiez votre adresse e-mail — Roddotxgram'
  const text = [
    `Bonjour ${pseudo},`,
    '',
    'Merci de votre inscription sur Roddotxgram.',
    'Pour pouvoir envoyer des messages, confirmez votre adresse e-mail en ouvrant ce lien :',
    url,
    '',
    'Ce lien est valable 24 heures. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.'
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
          Confirmez votre adresse e-mail
        </h1>
        <p style="margin:18px 0 0;font-size:15px;line-height:1.7;color:#4b5563;">
          Bonjour ${safePseudo},<br>
          Merci de votre inscription. Pour débloquer l’envoi de messages dans la communauté et en privé,
          vérifiez que cette adresse e-mail vous appartient.
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0;">
          <tr>
            <td style="background:#1f2933;">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 26px;font-family:Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#ffffff;text-decoration:none;">
                Vérifier mon adresse e-mail
              </a>
            </td>
          </tr>
        </table>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6b7280;">
          Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
          <a href="${safeUrl}" style="color:#1f2933;word-break:break-all;">${safeUrl}</a>
        </p>
        <p style="margin:18px 0 0;padding-top:18px;border-top:1px solid #ece7dc;font-size:12px;line-height:1.6;color:#6b7280;">
          Ce lien est valable 24 heures. Si vous n’êtes pas à l’origine de cette inscription, ignorez cet e-mail.
        </p>
      </div>
    </div>
  </body>
</html>`

  return { subject, html, text }
}

export async function isEmailVerified(userId: number, email: string): Promise<boolean> {
  const { data, error } = await useSupabase()
    .from('activity')
    .select('id')
    .eq('user_id', userId)
    .eq('kind', VERIFIED_KIND)
    .eq('label', email.toLowerCase())
    .limit(1)
  if (error) failSupabase(error, 'Impossible de vérifier l’adresse e-mail.')
  return (data?.length ?? 0) > 0
}

export async function sendVerificationEmail(
  event: H3Event,
  user: Pick<SessionUser, 'id' | 'email' | 'pseudo'>,
  options: { enforceCooldown?: boolean } = {}
): Promise<{ sent: boolean; devUrl?: string }> {
  const supabase = useSupabase()

  // Le délai anti-spam ne s'applique que si un service d'envoi est configuré :
  // sans fournisseur, on doit pouvoir régénérer immédiatement un lien de dev.
  if (options.enforceCooldown && isMailConfigured()) {
    const { data: latest, error: latestError } = await supabase
      .from('activity')
      .select('id, created_at')
      .eq('user_id', user.id)
      .eq('kind', VERIFY_KIND)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle<{ id: number; created_at: string }>()
    if (latestError) failSupabase(latestError, 'Impossible de préparer l’envoi de l’e-mail.')
    if (latest) {
      const elapsed = Date.now() - new Date(latest.created_at).getTime()
      if (elapsed < RESEND_COOLDOWN_MS) {
        const seconds = Math.max(1, Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000))
        throw apiError(
          429,
          `Un e-mail de vérification a déjà été envoyé. Réessayez dans ${seconds} seconde${seconds > 1 ? 's' : ''}.`
        )
      }
    }
  }

  const { error: cleanupError } = await supabase
    .from('activity')
    .delete()
    .eq('user_id', user.id)
    .eq('kind', VERIFY_KIND)
  if (cleanupError) failSupabase(cleanupError, 'Impossible de préparer la vérification de l’adresse e-mail.')

  const token = randomBytes(32).toString('hex')
  const now = new Date()
  const { data: inserted, error: insertError } = await supabase
    .from('activity')
    .insert({
      user_id: user.id,
      kind: VERIFY_KIND,
      label: token,
      created_at: now.toISOString()
    })
    .select('id')
    .single<{ id: number }>()
  if (insertError || !inserted) failSupabase(insertError, 'Impossible de créer le lien de vérification.')

  const url = `${appBaseUrl(event)}/verifier-email?token=${token}`
  const mail = buildVerificationEmail(user.pseudo, url)

  try {
    const { sent } = await sendTransactionalEmail({ to: user.email, ...mail })
    if (!sent) {
      console.info(`[email] SMTP non configuré — lien de vérification pour ${user.email} : ${url}`)
    }
    return {
      sent,
      ...(sent || process.env.NODE_ENV === 'production' ? {} : { devUrl: url })
    }
  } catch (error) {
    await supabase.from('activity').delete().eq('id', inserted.id)
    throw error
  }
}

/**
 * Valide (ou retire) manuellement l'adresse e-mail d'un compte.
 * Utilisé par le parcours normal et par l'action « sudo » de l'administration.
 */
export async function setEmailVerified(
  userId: number,
  email: string,
  verified: boolean
): Promise<boolean> {
  const supabase = useSupabase()
  const normalized = email.trim().toLowerCase()

  if (verified) {
    if (!(await isEmailVerified(userId, normalized))) {
      const { error } = await supabase.from('activity').insert({
        user_id: userId,
        kind: VERIFIED_KIND,
        label: normalized,
        created_at: new Date().toISOString()
      })
      if (error) failSupabase(error, 'Impossible de valider l’adresse e-mail.')
    }
    // Un e-mail validé n'a plus besoin de lien de confirmation en attente.
    const { error: cleanupError } = await supabase
      .from('activity')
      .delete()
      .eq('user_id', userId)
      .eq('kind', VERIFY_KIND)
    if (cleanupError) {
      console.error('[supabase]', cleanupError.code ?? '', cleanupError.message ?? '')
    }
    return true
  }

  const { error } = await supabase
    .from('activity')
    .delete()
    .eq('user_id', userId)
    .eq('kind', VERIFIED_KIND)
    .eq('label', normalized)
  if (error) failSupabase(error, 'Impossible de retirer la vérification de l’adresse e-mail.')
  return false
}

export async function verifyEmailToken(token: string): Promise<{ userId: number }> {
  const normalized = token.trim().toLowerCase()
  if (!/^[a-f0-9]{64}$/.test(normalized)) {
    throw apiError(400, 'Ce lien de vérification est invalide.')
  }

  const supabase = useSupabase()
  const { data: row, error } = await supabase
    .from('activity')
    .select('id, user_id, label, created_at')
    .eq('kind', VERIFY_KIND)
    .eq('label', normalized)
    .maybeSingle<VerificationRow>()
  if (error) failSupabase(error, 'Impossible de vérifier le lien.')
  if (!row) {
    throw apiError(400, 'Ce lien de vérification est invalide ou a déjà été utilisé.')
  }

  if (Date.now() - new Date(row.created_at).getTime() > TOKEN_TTL_MS) {
    await supabase.from('activity').delete().eq('id', row.id)
    throw apiError(400, 'Ce lien de vérification a expiré. Demandez un nouvel e-mail depuis votre profil.')
  }

  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id, email')
    .eq('id', row.user_id)
    .maybeSingle<UserEmailRow>()
  if (userError) failSupabase(userError, 'Impossible de charger le compte associé au lien.')
  if (!user) {
    await supabase.from('activity').delete().eq('id', row.id)
    throw apiError(400, 'Le compte associé à ce lien n’existe plus.')
  }

  await setEmailVerified(user.id, user.email, true)

  return { userId: user.id }
}

export function requireVerifiedEmail(user: Pick<SessionUser, 'emailVerified' | 'role'>) {
  if (user.role === 'admin') return
  if (!user.emailVerified) {
    throw apiError(
      403,
      'Vérifiez votre adresse e-mail avant de créer une discussion ou d’envoyer des messages. Ouvrez l’e-mail reçu ou demandez un nouveau lien depuis votre profil.'
    )
  }
}
