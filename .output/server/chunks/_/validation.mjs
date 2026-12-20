const SECTION_CATEGORIES = [
  "G\xE9n\xE9ral",
  "Maths & Sciences",
  "Langues",
  "Lettres & Philosophie",
  "M\xE9thodes",
  "Orientation",
  "Autre"
];
const STUDY_DOMAINS = [
  "Maths & Sciences",
  "Informatique",
  "Langues",
  "Lettres & Philosophie",
  "Histoire & Soci\xE9t\xE9",
  "\xC9conomie & Droit",
  "M\xE9thodes & Organisation",
  "Orientation",
  "Autre"
];
const STUDY_LEVELS = ["D\xE9butant", "Interm\xE9diaire", "Avanc\xE9", "Tous niveaux"];
function isValidPseudo(value) {
  return /^[\p{L}\p{N}_-]{3,24}$/u.test(value);
}
function isValidEmail(value) {
  return value.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}
function cleanText(value, max = 1e3) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}
function cleanMultiline(value, max = 1e3) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, max);
}
function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "section";
}
const ALLOWED_HTML_TAGS = /* @__PURE__ */ new Set([
  "p",
  "div",
  "br",
  "hr",
  "h2",
  "h3",
  "h4",
  "strong",
  "em",
  "u",
  "s",
  "b",
  "i",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "code",
  "pre"
]);
function escapeAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function sanitizeHtml(input, max = 5e4) {
  if (typeof input !== "string") return "";
  let html = input.slice(0, max);
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  html = html.replace(
    /<\s*(script|style|iframe|object|embed|template|svg|math|form|textarea|select|option)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ""
  );
  html = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) => {
    var _a, _b, _c;
    const hrefMatch = anchor.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i);
    const href = ((_c = (_b = (_a = hrefMatch == null ? void 0 : hrefMatch[1]) != null ? _a : hrefMatch == null ? void 0 : hrefMatch[2]) != null ? _b : hrefMatch == null ? void 0 : hrefMatch[3]) != null ? _c : "").trim();
    if (!/^(https?:\/\/|\/|mailto:)/i.test(href)) {
      return anchor.replace(/<\/?a\b[^>]*>/gi, "");
    }
    return anchor;
  });
  html = html.replace(/<\/?\s*([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, (match, rawTag) => {
    var _a, _b, _c;
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) return "";
    const closing = /^<\s*\//.test(match);
    if (closing) return `</${tag}>`;
    if (tag === "br") return "<br>";
    if (tag === "hr") return "<hr>";
    if (tag === "a") {
      const hrefMatch = match.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i);
      const href = ((_c = (_b = (_a = hrefMatch == null ? void 0 : hrefMatch[1]) != null ? _a : hrefMatch == null ? void 0 : hrefMatch[2]) != null ? _b : hrefMatch == null ? void 0 : hrefMatch[3]) != null ? _c : "").trim();
      if (!/^(https?:\/\/|\/|mailto:)/i.test(href)) return "";
      const isButton = /\bclass\s*=\s*(?:"[^"]*\bdl-btn\b[^"]*"|'[^']*\bdl-btn\b[^']*')/i.test(match) || /\bdata-dl\b/i.test(match) || /\bdownload\b/i.test(match);
      const attrs = [`href="${escapeAttribute(href)}"`];
      if (isButton) attrs.push('class="dl-btn"', "download");
      attrs.push('target="_blank"', 'rel="noopener noreferrer"');
      return `<a ${attrs.join(" ")}>`;
    }
    return `<${tag}>`;
  });
  return html.trim();
}
function normalizeRichContent(value, max = 12e3) {
  if (typeof value !== "string") return "";
  const raw = value.replace(/\r\n/g, "\n").trim();
  const looksHtml = /<\/?(?:p|div|h[1-6]|ul|ol|li|strong|em|u|s|b|i|blockquote|a|br|hr|code|pre)\b/i.test(raw);
  if (looksHtml) return sanitizeHtml(raw, max);
  return cleanMultiline(raw, max);
}

export { SECTION_CATEGORIES as S, isValidEmail as a, cleanMultiline as b, cleanText as c, STUDY_DOMAINS as d, STUDY_LEVELS as e, isValidPseudo as i, normalizeRichContent as n, slugify as s };
//# sourceMappingURL=validation.mjs.map
