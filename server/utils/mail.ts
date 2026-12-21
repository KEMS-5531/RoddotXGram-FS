import type { H3Event } from 'h3'
import { apiError } from './http'

export function appBaseUrl(event: H3Event): string {
  const configured = String(useRuntimeConfig().appUrl || '').trim().replace(/\/+$/, '')
  if (configured) return configured
  const forwardedHost = getHeader(event, 'x-forwarded-host')
  const forwardedProto = getHeader(event, 'x-forwarded-proto')
  if (forwardedHost) {
    const host = forwardedHost.split(',')[0]!.trim()
    const proto = (forwardedProto?.split(',')[0] || '').trim() || (host.startsWith('localhost') ? 'http' : 'https')
    return `${proto}://${host}`
  }
  return getRequestURL(event).origin
}

export interface OutgoingMail {
  to: string
  subject: string
  html: string
  text: string
}

const RESEND_API = 'https://api.resend.com'
const BREVO_API = 'https://api.brevo.com/v3'
const DEFAULT_DISPLAY_NAME = 'Roddotxgram'
const FALLBACK_FROM = `${DEFAULT_DISPLAY_NAME} <onboarding@resend.dev>`

// Domaines de messagerie publics : Resend ne peut pas les vérifier et refuse donc
// d'envoyer avec une adresse de ce type. Brevo, lui, accepte une adresse vérifiée
// par code (Senders), ce qui permet d'envoyer sans posséder de domaine.
const PUBLIC_MAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'outlook.fr', 'hotmail.com', 'hotmail.fr',
  'live.com', 'live.fr', 'msn.com', 'yahoo.com', 'yahoo.fr', 'icloud.com', 'me.com',
  'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.fr', 'orange.fr', 'free.fr',
  'laposte.net', 'sfr.fr', 'wanadoo.fr'
])

interface ParsedSender {
  display: string
  address: string
  domain: string
}

interface ResendDomain {
  name?: string
  status?: string
}

export interface MailConfig {
  apiKey: string
  configuredFrom: string
  displayName: string
  replyTo?: string
}

export interface BrevoConfig {
  apiKey: string
}

function parseSender(from: string): ParsedSender {
  const trimmed = from.trim()
  const match = trimmed.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/)
  const address = (match ? match[2]! : trimmed).trim().toLowerCase()
  const display = (match?.[1] || '').trim() || DEFAULT_DISPLAY_NAME
  const domain = address.includes('@') ? address.slice(address.lastIndexOf('@') + 1) : ''
  return { display, address, domain }
}

function isPublicDomain(domain: string): boolean {
  return PUBLIC_MAIL_DOMAINS.has(domain)
}

function formatSender(display: string, address: string): string {
  return display ? `${display} <${address}>` : address
}

export function mailConfig(): MailConfig {
  const config = useRuntimeConfig()
  const apiKey = String(config.resendApiKey || '').trim()
  const configuredFrom = String(config.mailFrom || '').trim()
  if (!configuredFrom) {
    return { apiKey, configuredFrom: '', displayName: DEFAULT_DISPLAY_NAME }
  }
  const parsed = parseSender(configuredFrom)
  return {
    apiKey,
    configuredFrom,
    displayName: parsed.display,
    // Une adresse publique ne peut pas servir d'expéditeur chez Resend : elle
    // devient l'adresse de réponse afin que les destinataires puissent répondre.
    ...(isPublicDomain(parsed.domain) ? { replyTo: parsed.address } : {})
  }
}

export function brevoConfig(): BrevoConfig {
  const config = useRuntimeConfig()
  return { apiKey: String(config.brevoApiKey || '').trim() }
}

export function isMailConfigured(): boolean {
  const resend = mailConfig()
  if (resend.apiKey) return true
  const brevo = brevoConfig()
  return Boolean(brevo.apiKey && resend.configuredFrom)
}

let domainCache: { apiKey: string; domains: string[]; expiresAt: number } | null = null
const DOMAIN_CACHE_TTL_MS = 10 * 60 * 1000

async function listVerifiedDomains(apiKey: string): Promise<string[]> {
  if (domainCache && domainCache.apiKey === apiKey && domainCache.expiresAt > Date.now()) {
    return domainCache.domains
  }
  try {
    const response = await fetch(`${RESEND_API}/domains`, {
      headers: { Authorization: `Bearer ${apiKey}` }
    })
    if (!response.ok) return []
    const payload = (await response.json()) as { data?: ResendDomain[] }
    const domains = (payload.data ?? [])
      .filter((item) => item.status === 'verified' && typeof item.name === 'string' && item.name)
      .map((item) => item.name as string)
    domainCache = { apiKey, domains, expiresAt: Date.now() + DOMAIN_CACHE_TTL_MS }
    return domains
  } catch {
    return []
  }
}

async function postToResend(apiKey: string, payload: Record<string, unknown>) {
  return fetch(`${RESEND_API}/emails`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
}

function resendSendError(status: number, detail: string, domain: string) {
  const normalized = detail.toLowerCase()
  const brevoDetected = Boolean(brevoConfig().apiKey)
  const configuredFrom = String(useRuntimeConfig().mailFrom || '').trim()
  let message: string
  if (normalized.includes('only send testing emails')) {
    if (!brevoDetected) {
      message =
        'Aucun service d’envoi utilisable : NUXT_BREVO_API_KEY n’est pas détecté côté serveur. Dans Netlify → Site configuration → Environment variables, ajoutez NUXT_BREVO_API_KEY et NUXT_MAIL_FROM (adresse vérifiée dans Brevo → Senders), puis redéployez.'
    } else if (!configuredFrom) {
      message =
        'NUXT_MAIL_FROM est manquant : renseignez l’adresse expéditrice vérifiée dans Brevo (ex. « Roddotxgram <ton-adresse@gmail.com> »), puis redéployez.'
    } else {
      message =
        'Resend n’autorise l’expéditeur de test (onboarding@resend.dev) qu’à écrire au propriétaire du compte, et l’envoi de secours via Brevo a échoué. Vérifiez que l’adresse de NUXT_MAIL_FROM est bien vérifiée dans Brevo → Senders.'
    }
  } else if (normalized.includes('domain') && (normalized.includes('not verified') || normalized.includes('verify'))) {
    message = `Le domaine d’envoi${domain ? ` « ${domain} »` : ''} n’est pas vérifié dans Resend. Vérifiez-le dans Resend → Domains, ou utilisez Brevo.`
  } else if (status === 401 || status === 403) {
    message =
      'Resend a refusé l’envoi : vérifiez NUXT_RESEND_API_KEY et NUXT_MAIL_FROM (l’expéditeur doit utiliser un domaine vérifié).'
  } else {
    message = 'Le service d’envoi d’e-mails a échoué. Réessayez dans un instant.'
  }
  return apiError(502, message)
}

async function sendViaResend(resend: MailConfig, mail: OutgoingMail): Promise<void> {
  const { apiKey, configuredFrom, displayName, replyTo } = resend
  const configured = configuredFrom ? parseSender(configuredFrom) : null
  const configuredUsable = Boolean(configured?.domain) && !isPublicDomain(configured!.domain)

  let from = configuredUsable ? configuredFrom : FALLBACK_FROM
  let effectiveReplyTo = replyTo

  // Si l'expéditeur configuré est absent ou public (Gmail, Orange…), on essaie
  // d'utiliser un domaine vérifié du compte Resend.
  if (!configuredUsable) {
    const [domain] = await listVerifiedDomains(apiKey)
    if (domain) {
      from = formatSender(displayName, `no-reply@${domain}`)
      if (!effectiveReplyTo && configured) effectiveReplyTo = configured.address
    } else if (configured) {
      effectiveReplyTo = effectiveReplyTo ?? configured.address
    }
  }

  const payload: Record<string, unknown> = {
    from,
    to: [mail.to],
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    ...(effectiveReplyTo ? { reply_to: effectiveReplyTo } : {})
  }

  let response = await postToResend(apiKey, payload)
  let detail = response.ok ? '' : await response.text().catch(() => '')

  // Domaine d'expédition refusé : on retente une fois avec un autre domaine
  // vérifié du compte Resend.
  if (!response.ok && response.status === 403 && configuredUsable) {
    const domains = await listVerifiedDomains(apiKey)
    const fallbackDomain = domains.find((domain) => domain !== configured!.domain)
    if (fallbackDomain) {
      console.warn(
        `[email] Domaine d'expédition refusé par Resend (${configured!.domain}), envoi via ${fallbackDomain}.`
      )
      response = await postToResend(apiKey, {
        ...payload,
        from: formatSender(displayName, `no-reply@${fallbackDomain}`),
        reply_to: effectiveReplyTo ?? configured!.address
      })
      detail = response.ok ? '' : await response.text().catch(() => '')
    }
  }

  if (!response.ok) {
    console.error(`[email] Resend ${response.status} : ${detail.slice(0, 300)}`)
    throw resendSendError(response.status, detail, configured?.domain ?? '')
  }
}

function brevoSendError(status: number, detail: string) {
  const normalized = detail.toLowerCase()
  const senderIssue =
    status === 401 ||
    status === 403 ||
    normalized.includes('sender') ||
    normalized.includes('not verified') ||
    normalized.includes('unauthorized')
  const message = senderIssue
    ? 'Brevo a refusé l’envoi : vérifiez NUXT_BREVO_API_KEY et que l’adresse de NUXT_MAIL_FROM est bien un expéditeur vérifié dans Brevo (Senders).'
    : 'Brevo n’a pas pu envoyer l’e-mail. Réessayez dans un instant.'
  return apiError(502, message)
}

async function sendViaBrevo(brevo: BrevoConfig, senderFrom: string, mail: OutgoingMail): Promise<void> {
  const sender = parseSender(senderFrom)
  const senderName = sender.display || DEFAULT_DISPLAY_NAME
  const response = await fetch(`${BREVO_API}/smtp/email`, {
    method: 'POST',
    headers: {
      'api-key': brevo.apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      sender: { name: senderName, email: sender.address },
      to: [{ email: mail.to }],
      replyTo: { name: senderName, email: sender.address },
      subject: mail.subject,
      htmlContent: mail.html,
      textContent: mail.text
    })
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    console.error(`[email] Brevo ${response.status} : ${detail.slice(0, 300)}`)
    throw brevoSendError(response.status, detail)
  }
}

export async function sendTransactionalEmail(mail: OutgoingMail): Promise<{ sent: boolean }> {
  const resend = mailConfig()
  const brevo = brevoConfig()
  const parsedFrom = resend.configuredFrom ? parseSender(resend.configuredFrom) : null
  const brevoReady = Boolean(brevo.apiKey && parsedFrom?.address)
  const resendReady = Boolean(resend.apiKey)

  if (!resendReady && !brevo.apiKey) {
    // Sans fournisseur configuré, l'appelant journalise le lien de vérification côté serveur.
    console.warn('[email] Aucun service d’envoi configuré (NUXT_RESEND_API_KEY ou NUXT_BREVO_API_KEY) : aucun e-mail envoyé.')
    return { sent: false }
  }

  console.info(
    `[email] Fournisseurs détectés — Resend: ${resendReady ? 'oui' : 'non'}, Brevo: ${brevo.apiKey ? 'oui' : 'non'}, expéditeur: ${parsedFrom?.domain || 'absent'}.`
  )

  if (!resendReady && brevo.apiKey && !brevoReady) {
    throw apiError(
      502,
      'Brevo est configuré mais NUXT_MAIL_FROM est manquant : renseignez l’adresse expéditrice vérifiée dans Brevo (ex. « Roddotxgram <ton-adresse@gmail.com> »).'
    )
  }

  const sendWithResend = () => sendViaResend(resend, mail)
  const sendWithBrevo = () => sendViaBrevo(brevo, resend.configuredFrom, mail)

  const resendReadySender =
    resendReady && Boolean(parsedFrom?.domain) && !isPublicDomain(parsedFrom!.domain)
  const attempts: Array<() => Promise<void>> = []

  // Priorité à Resend si l'expéditeur configuré est un domaine personnalisé ;
  // sinon Brevo (cas Netlify sans domaine avec une adresse vérifiée).
  if (resendReady && (resendReadySender || !brevoReady)) {
    attempts.push(sendWithResend)
    if (brevoReady) attempts.push(sendWithBrevo)
  } else {
    if (brevoReady) attempts.push(sendWithBrevo)
    if (resendReady) attempts.push(sendWithResend)
  }

  let firstError: unknown
  let lastError: unknown
  for (const attempt of attempts) {
    try {
      await attempt()
      return { sent: true }
    } catch (error) {
      if (!firstError) firstError = error
      lastError = error
    }
  }

  throw (
    firstError ??
    lastError ??
    apiError(502, 'Le service d’envoi d’e-mails a échoué. Réessayez dans un instant.')
  )
}
