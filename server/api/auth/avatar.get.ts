export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const isAdmin = user.role === 'admin'
  if (isAdmin) {
    return {
      avatarUrl: await getUserAvatarUrl(user.id),
      quota: { used: 0, remaining: 999, limit: 999, canChange: true, nextChangeAt: null, unlimited: true }
    }
  }
  const [quota, avatarUrl] = await Promise.all([getAvatarQuota(user.id), getUserAvatarUrl(user.id)])
  return { avatarUrl, quota }
})
