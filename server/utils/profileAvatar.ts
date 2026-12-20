import { failSupabase } from './db'
import { useSupabase, supabaseConfig } from './supabase'

export const AVATAR_KIND = 'avatar_change'
export const AVATAR_MONTHLY_LIMIT = 3
export const AVATAR_COOLDOWN_MS = 24 * 60 * 60 * 1000

interface AvatarRow {
  id: number
  user_id: number
  label: string
  created_at: string
}

export interface AvatarQuota {
  used: number
  remaining: number
  limit: number
  canChange: boolean
  nextChangeAt: string | null
}

export function avatarPublicUrl(path: string): string {
  const { bucket } = supabaseConfig()
  return useSupabase().storage.from(bucket).getPublicUrl(path).data.publicUrl
}

export async function getUserAvatarPath(userId: number): Promise<string | null> {
  const { data, error } = await useSupabase()
    .from('activity')
    .select('label')
    .eq('user_id', userId)
    .eq('kind', AVATAR_KIND)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle<{ label: string }>()
  if (error) failSupabase(error, 'Impossible de charger la photo de profil.')
  return data?.label || null
}

export async function getUserAvatarUrl(userId: number): Promise<string | null> {
  const path = await getUserAvatarPath(userId)
  return path ? avatarPublicUrl(path) : null
}

export async function getUsersAvatarUrls(userIds: number[]): Promise<Map<number, string>> {
  const map = new Map<number, string>()
  const uniqueIds = [...new Set(userIds.filter((id) => Number.isInteger(id) && id > 0))]
  if (!uniqueIds.length) return map

  const { data, error } = await useSupabase()
    .from('activity')
    .select('id, user_id, label, created_at')
    .eq('kind', AVATAR_KIND)
    .in('user_id', uniqueIds)
    .order('created_at', { ascending: true })
    .order('id', { ascending: true })
    .returns<AvatarRow[]>()
  if (error) failSupabase(error, 'Impossible de charger les photos de profil.')
  for (const row of data ?? []) {
    map.set(row.user_id, avatarPublicUrl(row.label))
  }
  return map
}

export async function getAvatarQuota(userId: number): Promise<AvatarQuota> {
  const now = new Date()
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
  const { data, error } = await useSupabase()
    .from('activity')
    .select('id, created_at')
    .eq('user_id', userId)
    .eq('kind', AVATAR_KIND)
    .gte('created_at', monthStart)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .returns<Array<{ id: number; created_at: string }>>()
  if (error) failSupabase(error, 'Impossible de vérifier les changements de photo de profil.')

  const rows = data ?? []
  const used = rows.length
  const remaining = Math.max(0, AVATAR_MONTHLY_LIMIT - used)
  const lastAt = rows[0] ? new Date(rows[0].created_at).getTime() : null
  const cooldownEndsAt = lastAt !== null ? lastAt + AVATAR_COOLDOWN_MS : null
  const coolingDown = cooldownEndsAt !== null && Date.now() < cooldownEndsAt
  return {
    used,
    remaining,
    limit: AVATAR_MONTHLY_LIMIT,
    canChange: remaining > 0 && !coolingDown,
    nextChangeAt: coolingDown ? new Date(cooldownEndsAt).toISOString() : null
  }
}

export async function deleteAvatarObject(path: string | null): Promise<void> {
  if (!path) return
  const { bucket } = supabaseConfig()
  const { error } = await useSupabase().storage.from(bucket).remove([path])
  if (error) console.error('[storage] suppression avatar impossible :', error.message)
}
