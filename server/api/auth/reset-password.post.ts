export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const email = cleanText(body.email, 120).toLowerCase()
  const code = typeof body.code === 'string' ? body.code.trim() : ''
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''

  if (!isValidEmail(email)) {
    throw apiError(400, 'Adresse e-mail invalide.')
  }
  if (!/^\d{6}$/.test(code)) {
    throw apiError(400, 'Le code de vérification doit contenir 6 chiffres.')
  }
  if (newPassword.length < 8) {
    throw apiError(400, 'Le nouveau mot de passe doit contenir au moins 8 caractères.')
  }
  if (newPassword.length > 200) {
    throw apiError(400, 'Le nouveau mot de passe est trop long.')
  }

  await resetPasswordWithCode(email, code, newPassword)
  deleteCookie(event, 'roddo_session', { path: '/' })
  return { ok: true }
})
