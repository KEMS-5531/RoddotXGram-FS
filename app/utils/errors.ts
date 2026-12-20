export function apiErrorText(error: unknown, fallback = 'Une erreur est survenue. Réessayez.'): string {
  const e = error as {
    data?: { message?: string; data?: { message?: string }; statusMessage?: string }
    statusMessage?: string
  }
  return e?.data?.data?.message || e?.data?.message || e?.data?.statusMessage || e?.statusMessage || fallback
}

export function isApiNotFound(error: unknown): boolean {
  const e = error as { statusCode?: number; status?: number; statusMessage?: string }
  return e?.statusCode === 404 || e?.status === 404 || e?.statusMessage === 'Not Found'
}
