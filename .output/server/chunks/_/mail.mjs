import { u as useRuntimeConfig, h as getHeader, i as getRequestURL } from '../nitro/nitro.mjs';

function appBaseUrl(event) {
  const configured = String(useRuntimeConfig().appUrl || "").trim().replace(/\/+$/, "");
  if (configured) return configured;
  const forwardedHost = getHeader(event, "x-forwarded-host");
  const forwardedProto = getHeader(event, "x-forwarded-proto");
  if (forwardedHost) return `${forwardedProto || "http"}://${forwardedHost}`;
  return getRequestURL(event).origin;
}
function mailConfig() {
  const config = useRuntimeConfig();
  const apiKey = String(config.resendApiKey || "").trim();
  const from = String(config.mailFrom || "").trim() || "Roddotxgram <onboarding@resend.dev>";
  return { apiKey, from };
}
async function sendTransactionalEmail(mail) {
  const { apiKey, from } = mailConfig();
  if (!apiKey) {
    return { sent: false };
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      text: mail.text
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend ${response.status}${detail ? ` : ${detail.slice(0, 300)}` : ""}`);
  }
  return { sent: true };
}

export { appBaseUrl as a, sendTransactionalEmail as s };
//# sourceMappingURL=mail.mjs.map
