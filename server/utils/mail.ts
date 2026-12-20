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

export function mailConfig() {
  const config = useRuntimeConfig()
  const apiKey = String(config.resendApiKey || '').trim()
  const from = String(config.mailFrom || '').trim() || 'Roddotxgram <onboarding@resend.dev>'
  return { apiKey, from }
}

export async function sendTransactionalEmail(mail: OutgoingMail): Promise<{ sent: boolean }> {
  const { apiKey, from } = mailConfig()
  if (!apiKey) {
    // Sans fournisseur configuré, l'appelant journalise le lien de vérification côté serveur.
    return { sent: false }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text
    })
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Resend ${response.status}${detail ? ` : ${detail.slice(0, 300)}` : ''}`)
  }

  return { sent: true }
}
