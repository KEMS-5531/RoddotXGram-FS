import { apiError } from './http'

export interface QueryError {
  code?: string
  message?: string
  details?: string
  hint?: string
}

export interface QueryResult<T> {
  data: T | null
  error: QueryError | null
}

export function failSupabase(
  error: QueryError | null | undefined,
  fallback: string,
  conflict?: string
): never {
  console.error('[supabase]', error?.code ?? '', error?.message ?? '')
  if (error?.code === '23505') {
    throw apiError(409, conflict || fallback)
  }
  throw apiError(500, fallback)
}

export function unwrap<T>(result: QueryResult<T>, fallback: string, conflict?: string): T {
  if (result.error) failSupabase(result.error, fallback, conflict)
  return result.data as T
}
