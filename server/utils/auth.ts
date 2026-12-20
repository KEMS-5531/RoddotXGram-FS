import type { H3Event } from 'h3'
import { randomBytes } from 'node:crypto'
import { failSupabase } from './db'
import { isEmailVerified } from './emailVerification'
import { apiError } from './http'
import { getUserAvatarUrl } from './profileAvatar'
import { useSupabase } from './supabase'

export const SESSION_COOKIE = 'roddo_session'
const SESSION_TTL_DAYS = 30

export interface SessionUser {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  emailVerified: boolean
  avatarUrl: string | null
  createdAt: string
}

interface SessionLookup {
  user_id: number
  expires_at: string
}

interface UserRecord {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  created_at: string
}

export async function createSession(event: H3Event, userId: number) {
  const token = randomBytes(32).toString('hex')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 86400000)
  const { error } = await useSupabase()
    .from('sessions')
    .insert({
      token,
      user_id: userId,
      expires_at: expiresAt.toISOString(),
      created_at: now.toISOString()
    })
  if (error) failSupabase(error, 'Impossible d’ouvrir la session.')
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60
  })
}

export async function destroySession(event: H3Event) {
  const token = getCookie(event, SESSION_COOKIE)
  if (token) {
    const { error } = await useSupabase().from('sessions').delete().eq('token', token)
    if (error) console.error('[supabase]', error.code, error.message)
  }
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

export async function getSessionUser(event: H3Event): Promise<SessionUser | null> {
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) return null
  const supabase = useSupabase()
  const { data: session, error } = await supabase
    .from('sessions')
    .select('user_id, expires_at')
    .eq('token', token)
    .maybeSingle<SessionLookup>()
  if (error) failSupabase(error, 'Impossible de vérifier la session.')
  if (!session) return null
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await supabase.from('sessions').delete().eq('token', token)
    return null
  }

  const { data: row, error: userError } = await supabase
    .from('users')
    .select('id, pseudo, email, bio, role, created_at')
    .eq('id', session.user_id)
    .maybeSingle<UserRecord>()
  if (userError) failSupabase(userError, 'Impossible de charger le profil.')
  if (!row) return null

  const [emailVerified, avatarUrl] = await Promise.all([
    isEmailVerified(row.id, row.email),
    getUserAvatarUrl(row.id)
  ])

  return {
    id: row.id,
    pseudo: row.pseudo,
    email: row.email,
    bio: row.bio,
    role: row.role,
    emailVerified,
    avatarUrl,
    createdAt: row.created_at
  }
}

export async function requireUser(event: H3Event): Promise<SessionUser> {
  const user = await getSessionUser(event)
  if (!user) throw apiError(401, 'Vous devez être connecté pour continuer.')
  return user
}

export function publicUser(user: SessionUser): SessionUser {
  return {
    id: user.id,
    pseudo: user.pseudo,
    email: user.email,
    bio: user.bio,
    role: user.role,
    emailVerified: user.emailVerified,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt
  }
}
