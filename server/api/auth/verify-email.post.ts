export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) ?? {}) as Record<string, unknown>
  const token = typeof body.token === 'string' ? body.token.trim() : ''
  if (!token) {
    throw apiError(400, 'Ce lien de vérification est invalide.')
  }
  await verifyEmailToken(token)
  return { ok: true }
})
