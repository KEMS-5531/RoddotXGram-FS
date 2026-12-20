export const SECTION_CATEGORIES = [
  'Général',
  'Maths & Sciences',
  'Langues',
  'Lettres & Philosophie',
  'Méthodes',
  'Orientation',
  'Autre'
]

export const STUDY_DOMAINS = [
  'Maths & Sciences',
  'Informatique',
  'Langues',
  'Lettres & Philosophie',
  'Histoire & Société',
  'Économie & Droit',
  'Méthodes & Organisation',
  'Orientation',
  'Autre'
]

export const STUDY_LEVELS = ['Débutant', 'Intermédiaire', 'Avancé', 'Tous niveaux']

export function isValidPseudo(value: string): boolean {
  return /^[\p{L}\p{N}_-]{3,24}$/u.test(value)
}

export function isValidEmail(value: string): boolean {
  return value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
}

export function cleanText(value: unknown, max = 1000): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, max)
}

export function cleanMultiline(value: unknown, max = 1000): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\r\n/g, '\n').trim().slice(0, max)
}

export function slugify(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'section'
  )
}

const ALLOWED_HTML_TAGS = new Set([
  'p',
  'div',
  'br',
  'hr',
  'h2',
  'h3',
  'h4',
  'strong',
  'em',
  'u',
  's',
  'b',
  'i',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'code',
  'pre'
])

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function sanitizeHtml(input: unknown, max = 50000): string {
  if (typeof input !== 'string') return ''
  let html = input.slice(0, max)
  html = html.replace(/<!--[\s\S]*?-->/g, '')
  html = html.replace(
    /<\s*(script|style|iframe|object|embed|template|svg|math|form|textarea|select|option)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ''
  )
  html = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) => {
    const hrefMatch = anchor.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i)
    const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? '').trim()
    if (!/^(https?:\/\/|\/|mailto:)/i.test(href)) {
      return anchor.replace(/<\/?a\b[^>]*>/gi, '')
    }
    return anchor
  })
  html = html.replace(/<\/?\s*([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, (match, rawTag: string) => {
    const tag = rawTag.toLowerCase()
    if (!ALLOWED_HTML_TAGS.has(tag)) return ''
    const closing = /^<\s*\//.test(match)
    if (closing) return `</${tag}>`
    if (tag === 'br') return '<br>'
    if (tag === 'hr') return '<hr>'
    if (tag === 'a') {
      const hrefMatch = match.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i)
      const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? '').trim()
      if (!/^(https?:\/\/|\/|mailto:)/i.test(href)) return ''
      const isButton =
        /\bclass\s*=\s*(?:"[^"]*\bdl-btn\b[^"]*"|'[^']*\bdl-btn\b[^']*')/i.test(match) ||
        /\bdata-dl\b/i.test(match) ||
        /\bdownload\b/i.test(match)
      const attrs = [`href="${escapeAttribute(href)}"`]
      if (isButton) attrs.push('class="dl-btn"', 'download')
      attrs.push('target="_blank"', 'rel="noopener noreferrer"')
      return `<a ${attrs.join(' ')}>`
    }
    return `<${tag}>`
  })
  return html.trim()
}

export function normalizeRichContent(value: unknown, max = 12000): string {
  if (typeof value !== 'string') return ''
  const raw = value.replace(/\r\n/g, '\n').trim()
  const looksHtml = /<\/?(?:p|div|h[1-6]|ul|ol|li|strong|em|u|s|b|i|blockquote|a|br|hr|code|pre)\b/i.test(raw)
  if (looksHtml) return sanitizeHtml(raw, max)
  return cleanMultiline(raw, max)
}
