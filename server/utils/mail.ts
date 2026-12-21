import type { H3Event } from 'h3'

export function appBaseUrl(event: H3Event): string {
  const configured = String(useRuntimeConfig().appUrl || '').trim().replace(/\/+$/, '')
  if (configured) return configured
  const forwardedHost = getHeader(event, 'x-forwarded-host')
  const forwardedProto = getHeader(event, 'x-forwarded-proto')
  if (forwardedHost) return `${forwardedProto || 'http'}://${forwardedHost}`
  return getRequestURL(event).origin
}

export interface OutgoingMail {
  to: string
  subject: string
  html: string
  text: string
}

const FALLBACK_FROM = 'Roddotxgram <onboarding@resend.dev>'

// Domaines de messagerie publics : Resend refuse d'envoyer depuis ces domaines
// (ils ne peuvent pas être vérifiés). On utilise alors l'expéditeur Resend par
// défaut et l'adresse configurée devient l'adresse de réponse.
const PUBLIC_MAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'outlook.fr', 'hotmail.com', 'hotmail.fr',
  'live.com', 'live.fr', 'msn.com', 'yahoo.com', 'yahoo.fr', 'icloud.com', 'me.com',
  'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.fr', 'orange.fr', 'free.fr',
  'laposte.net', 'sfr.fr', 'wanadoo.fr'
])

function senderAddress(from: string): string {
  const match = from.match(/<([^>]+)>/)
  return (match ? match[1] : from).trim().toLowerCase()
}

function senderDomain(from: string): string {
  return senderAddress(from).split('@')[1] ?? ''
}

export function mailConfig() {
  const config = useRuntimeConfig()
  const apiKey = String(config.resendApiKey || '').trim()
  const configured = String(config.mailFrom || '').trim()
  if (!configured) return { apiKey, from: FALLBACK_FROM, replyTo: undefined as string | undefined }
  if (PUBLIC_MAIL_DOMAINS.has(senderDomain(configured))) {
    const display = configured.match(/^\s*"?([^"<]+?)"?\s*</)?.[1]?.trim() || 'Roddotxgram'
    return { apiKey, from: `${display} <onboarding@resend.dev>`, replyTo: senderAddress(configured) }
  }
  return { apiKey, from: configured, replyTo: undefined as string | undefined }
}

async function postToResend(apiKey: string, payload: Record<string, unknown>) {
  return fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
}

export async function sendTransactionalEmail(mail: OutgoingMail): Promise<{ sent: boolean }> {
  const { apiKey, from, replyTo } = mailConfig()
  if (!apiKey) {
    // Sans fournisseur configuré, l'appelant journalise le lien de vérification côté serveur.
    console.warn('[email] NUXT_RESEND_API_KEY absent : aucun e-mail envoyé.')
    return { sent: false }
  }

  const payload: Record<string, unknown> = {
    from,
    to: [mail.to],
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    ...(replyTo ? { reply_to: replyTo } : {})
  }

  let response = await postToResend(apiKey, payload)
  let detail = response.ok ? '' : await response.text().catch(() => '')

  // Domaine d'expédition non vérifié chez Resend : nouvel essai avec l'expéditeur par défaut.
  if (!response.ok && response.status === 403 && from !== FALLBACK_FROM && /domain/i.test(detail)) {
    console.warn(`[email] Domaine d'expédition refusé par Resend (${senderDomain(from)}), envoi via onboarding@resend.dev.`)
    response = await postToResend(apiKey, {
      ...payload,
      from: FALLBACK_FROM,
      reply_to: replyTo ?? senderAddress(from)
    })
    detail = response.ok ? '' : await response.text().catch(() => '')
  }

  if (!response.ok) {
    console.error(`[email] Resend ${response.status} : ${detail.slice(0, 300)}`)
    throw new Error(`Resend ${response.status}${detail ? ` : ${detail.slice(0, 300)}` : ''}`)
  }

  return { sent: true }
}
