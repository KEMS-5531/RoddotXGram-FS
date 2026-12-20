import { createError } from 'h3'

export function apiError(statusCode: number, message: string) {
  return createError({
    statusCode,
    statusMessage: message,
    message,
    data: { message }
  })
}

export function parseId(value: string | undefined): number {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) {
    throw apiError(404, 'Ressource introuvable.')
  }
  return id
}
