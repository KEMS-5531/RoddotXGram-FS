import type { AvatarQuota, User } from '~/types'

export function useAuthUser() {
  return useState<User | null>('auth:user', () => null)
}

export function useAuth() {
  const user = useAuthUser()

  async function login(payload: { identifier: string; password: string }) {
    const res = await $fetch<{ user: User }>('/api/auth/login', { method: 'POST', body: payload })
    user.value = res.user
    return res.user
  }

  async function register(payload: { pseudo: string; email: string; password: string }) {
    const res = await $fetch<{
      user: User
      emailSent: boolean
      emailError?: string
      devVerificationUrl?: string
    }>('/api/auth/register', { method: 'POST', body: payload })
    user.value = res.user
    return res
  }

  async function logout() {
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // on nettoie quand même l'état local
    }
    user.value = null
  }

  async function updateProfile(payload: { pseudo?: string; bio?: string }) {
    const res = await $fetch<{ user: User }>('/api/auth/profile', { method: 'PATCH', body: payload })
    user.value = res.user
    return res.user
  }

  async function refreshUser() {
    try {
      const res = await $fetch<{ user: User | null }>('/api/auth/me')
      user.value = res.user
      return res.user
    } catch {
      return user.value
    }
  }

  async function resendVerification() {
    const res = await $fetch<{
      ok: boolean
      alreadyVerified: boolean
      sent: boolean
      devVerificationUrl?: string
    }>('/api/auth/resend-verification', { method: 'POST' })
    if (res.alreadyVerified) await refreshUser()
    return res
  }

  async function changeEmail(payload: { email: string; password: string }) {
    const res = await $fetch<{ user: User; emailSent: boolean }>('/api/auth/email', {
      method: 'PATCH',
      body: payload
    })
    user.value = res.user
    return res
  }

  async function changePassword(payload: { currentPassword: string; newPassword: string }) {
    return await $fetch<{ ok: boolean }>('/api/auth/password', { method: 'PATCH', body: payload })
  }

  async function deleteAccount(password: string) {
    const res = await $fetch<{ ok: boolean }>('/api/auth/account', {
      method: 'DELETE',
      body: { password }
    })
    user.value = null
    return res
  }

  async function changeAvatar(file: File) {
    const form = new FormData()
    form.append('file', file)
    const res = await $fetch<{ avatarUrl: string; quota: AvatarQuota }>('/api/auth/avatar', {
      method: 'POST',
      body: form
    })
    if (user.value) user.value = { ...user.value, avatarUrl: res.avatarUrl }
    return res
  }

  const isAdmin = computed(() => user.value?.role === 'admin')

  return {
    user,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
    refreshUser,
    resendVerification,
    changeEmail,
    changePassword,
    deleteAccount,
    changeAvatar
  }
}
