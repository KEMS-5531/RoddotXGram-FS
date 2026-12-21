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
const DEFAULT_DISPLAY_NAME = 'Roddotxgram'
const FALLBACK_FROM = `${DEFAULT_DISPLAY_NAME} <onboarding@resend.dev>`

// Domaines de messagerie publics : Resend ne peut pas les vérifier et refuse donc
// d'envoyer avec une adresse de ce type. On cherche alors un domaine vérifié sur
// le compte Resend, et à défaut on utilise l'expéditeur de test de Resend.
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
    // Une adresse publique ne peut pas servir d'expéditeur : elle devient la
    // réponse afin que les destinataires puissent quand même répondre.
    ...(isPublicDomain(parsed.domain) ? { replyTo: parsed.address } : {})
  }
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

function mailSendError(status: number, detail: string, domain: string) {
  const normalized = detail.toLowerCase()
  let message: string
  if (normalized.includes('only send testing emails')) {
    message =
      'Resend n’autorise l’expéditeur de test (onboarding@resend.dev) qu’à écrire à l’adresse du propriétaire du compte. Vérifiez un domaine dans Resend puis renseignez NUXT_MAIL_FROM (ex. « Roddotxgram <no-reply@votre-domaine.fr> »).'
  } else if (normalized.includes('domain') && (normalized.includes('not verified') || normalized.includes('verify'))) {
    message = `Le domaine d’envoi${domain ? ` « ${domain} »` : ''} n’est pas vérifié dans Resend. Vérifiez-le dans Resend → Domains, puis mettez à jour NUXT_MAIL_FROM.`
  } else if (status === 401 || status === 403) {
    message =
      'Resend a refusé l’envoi : vérifiez NUXT_RESEND_API_KEY et NUXT_MAIL_FROM (l’expéditeur doit utiliser un domaine vérifié).'
  } else {
    message = 'Le service d’envoi d’e-mails a échoué. Réessayez dans un instant.'
  }
  return apiError(502, message)
}

export async function sendTransactionalEmail(mail: OutgoingMail): Promise<{ sent: boolean }> {
  const { apiKey, configuredFrom, displayName, replyTo } = mailConfig()
  if (!apiKey) {
    // Sans fournisseur configuré, l'appelant journalise le lien de vérification côté serveur.
    console.warn('[email] NUXT_RESEND_API_KEY absent : aucun e-mail envoyé.')
    return { sent: false }
  }

  const configured = configuredFrom ? parseSender(configuredFrom) : null
  const configuredUsable = Boolean(configured?.domain) && !isPublicDomain(configured!.domain)

  let from = configuredUsable ? configuredFrom : FALLBACK_FROM
  let effectiveReplyTo = replyTo

  // Si l'expéditeur configuré est absent ou public (Gmail, Orange…), on essaie
  // d'utiliser un domaine vérifié du compte Resend. C'est ce qui permet à
  // l'envoi de fonctionner sans forcément connaître l'expéditeur exact.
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
  // vérifié du compte Resend (par exemple si NUXT_MAIL_FROM pointe vers un
  // domaine qui n'a pas encore été validé).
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
    throw mailSendError(response.status, detail, configured?.domain ?? '')
  }

  return { sent: true }
}
