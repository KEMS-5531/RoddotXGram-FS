import type { H3Event } from 'h3'
import { apiError } from './http'

export async function requireAdmin(event: H3Event) {
  const user = await requireUser(event)
  if (user.role !== 'admin') {
    throw apiError(403, 'Accès administrateur requis.')
  }
  return user
}
