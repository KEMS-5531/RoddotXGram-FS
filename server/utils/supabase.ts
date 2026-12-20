import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

interface SupabaseConfig {
  url: string
  secretKey: string
  bucket: string
  configured: boolean
}

export function supabaseConfig(): SupabaseConfig {
  const config = useRuntimeConfig()
  const url = String(config.supabaseUrl || '').replace(/\/$/, '')
  const secretKey = String(config.supabaseSecretKey || '')
  const bucket = String(config.supabaseBucket || 'roddo-archives')
  return { url, secretKey, bucket, configured: Boolean(url && secretKey) }
}

export function useSupabase(): SupabaseClient {
  if (client) return client
  const { url, secretKey, configured } = supabaseConfig()
  if (!configured) {
    throw apiError(500, 'Configuration Supabase manquante côté serveur.')
  }
  client = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  })
  return client
}
