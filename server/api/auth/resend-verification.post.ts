export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  if (user.emailVerified) {
    return { ok: true, alreadyVerified: true, sent: false }
  }

  try {
    const result = await sendVerificationEmail(event, user, { enforceCooldown: true })
    return {
      ok: true,
      alreadyVerified: false,
      sent: result.sent,
      ...(result.devUrl ? { devVerificationUrl: result.devUrl } : {})
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) throw error
    console.error('[email]', error)
    throw apiError(500, 'Impossible d’envoyer l’e-mail de vérification. Réessayez plus tard.')
  }
})
