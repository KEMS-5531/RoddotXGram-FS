export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const email = cleanText(body.email, 120).toLowerCase()
  if (!isValidEmail(email)) {
    throw apiError(400, 'Adresse e-mail invalide.')
  }

  try {
    await requestPasswordReset(event, email)
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[email]', error)
    throw apiError(500, 'Impossible d’envoyer le code de vérification. Réessayez plus tard.')
  }

  return { ok: true }
})
