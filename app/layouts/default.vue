<script setup lang="ts">
const route = useRoute()
const { user, logout } = useAuth()
const { count: unreadCount, refresh: refreshUnread } = useUnread()
const toast = useToast()

const mobileOpen = ref(false)
let unreadTimer: ReturnType<typeof setInterval> | null = null

const baseAppLinks = [
  { to: '/tableau-de-bord', label: 'Tableau de bord', icon: 'dashboard', num: '01', badge: false },
  { to: '/lecons', label: 'Leçons', icon: 'book-open', num: '02', badge: false },
  { to: '/communaute', label: 'Communauté', icon: 'users', num: '03', badge: false },
  { to: '/messages', label: 'Messages', icon: 'message', num: '04', badge: true },
  { to: '/membres', label: 'Membres', icon: 'search', num: '05', badge: false },
  { to: '/parametres', label: 'Paramètres', icon: 'settings', num: '06', badge: false }
]

const APP_PREFIXES = [
  '/tableau-de-bord',
  '/lecons',
  '/communaute',
  '/messages',
  '/membres',
  '/profil',
  '/parametres',
  '/admin'
]

const isAppRoute = computed(() =>
  APP_PREFIXES.some((prefix) => route.path === prefix || route.path.startsWith(`${prefix}/`))
)
const showAppShell = computed(() => Boolean(user.value) && isAppRoute.value)

const appLinks = computed(() => {
  if (user.value?.role !== 'admin') return baseAppLinks
  return [
    ...baseAppLinks,
    { to: '/admin', label: 'Studio admin', icon: 'pen', num: '07', badge: false }
  ]
})

function isActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

onMounted(() => {
  if (user.value) {
    refreshUnread()
    unreadTimer = setInterval(refreshUnread, 15000)
  }
})

onBeforeUnmount(() => {
  if (unreadTimer) clearInterval(unreadTimer)
})

watch(
  () => user.value?.id,
  (id) => {
    if (id) {
      refreshUnread()
      if (!unreadTimer) unreadTimer = setInterval(refreshUnread, 15000)
    } else {
      unreadCount.value = 0
    }
  }
)

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
    if (user.value) refreshUnread()
  }
)

async function handleLogout() {
  mobileOpen.value = false
  await logout()
  unreadCount.value = 0
  toast.info('Vous êtes déconnecté. À bientôt.')
  await navigateTo('/')
}
</script>

<template>
  <div v-if="showAppShell" class="min-h-screen lg:grid lg:grid-cols-[252px_minmax(0,1fr)]">
    <aside class="hidden border-r border-base-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-7 lg:py-7">
      <AppLogo />

      <div class="mt-10 flex items-center justify-between border-b border-base-300 pb-2">
        <p class="eyebrow">Carnet d’étude</p>
        <span class="mono text-[10px] tracking-[0.14em] text-base-content/35">N° 01</span>
      </div>
      <nav class="mt-1 flex flex-col" aria-label="Navigation principale">
        <NuxtLink
          v-for="link in appLinks"
          :key="link.to"
          :to="link.to"
          class="group relative flex items-center gap-3 border-b border-base-300/70 py-3 text-sm transition-colors last:border-b-0"
          :class="isActive(link.to) ? 'text-base-content' : 'text-base-content/60 hover:text-base-content'"
        >
          <span v-if="isActive(link.to)" class="absolute -left-7 top-1/2 h-5 w-[3px] -translate-y-1/2 bg-primary" aria-hidden="true" />
          <span class="mono w-5 text-[10px] tracking-widest" :class="isActive(link.to) ? 'text-primary' : 'text-base-content/35'">{{ link.num }}</span>
          <span class="flex-1" :class="isActive(link.to) ? 'font-semibold' : ''">{{ link.label }}</span>
          <span
            v-if="link.badge && unreadCount > 0"
            class="mono bg-primary px-1.5 py-0.5 text-[9px] leading-none text-primary-content"
          >
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
        </NuxtLink>
      </nav>

      <div class="mt-auto space-y-5 pt-8">
        <ThemeSwitcher placement="top" />
        <div class="rule pt-4">
          <NuxtLink to="/profil" class="flex items-center gap-3 py-1 transition-colors hover:text-primary">
            <UserAvatar :name="user.pseudo" :src="user.avatarUrl" size="sm" />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-medium">{{ user.pseudo }}</span>
              <span class="eyebrow">Mon profil</span>
            </span>
            <AppIcon name="chevron-right" :size="14" class="text-base-content/35" />
          </NuxtLink>
          <button
            type="button"
            class="mt-3 inline-flex items-center gap-2 text-xs text-base-content/50 transition-colors hover:text-error"
            @click="handleLogout"
          >
            <AppIcon name="logout" :size="14" />
            Se déconnecter
          </button>
        </div>
      </div>
    </aside>

    <div class="min-w-0">
      <EmailVerificationBanner />
      <header class="flex h-14 items-center justify-between border-b border-t-2 border-b-base-300 border-t-primary px-4 lg:hidden">
        <AppLogo />
        <div class="flex items-center gap-1">
          <ThemeSwitcher />
          <button
            type="button"
            class="p-2"
            :aria-label="mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
            :aria-expanded="mobileOpen"
            @click="mobileOpen = !mobileOpen"
          >
            <AppIcon :name="mobileOpen ? 'x' : 'menu'" :size="20" />
          </button>
        </div>
      </header>

      <Transition name="mobile-menu">
        <div v-if="mobileOpen" class="border-b border-base-300 bg-base-100 px-5 py-4 lg:hidden">
          <nav class="flex flex-col" aria-label="Navigation mobile">
            <NuxtLink
              v-for="link in appLinks"
              :key="link.to"
              :to="link.to"
              class="flex items-center gap-3 border-b border-base-300/70 py-3 text-sm last:border-b-0"
              :class="isActive(link.to) ? 'font-semibold text-base-content' : 'text-base-content/65'"
            >
              <span class="mono w-5 text-[10px] text-base-content/35">{{ link.num }}</span>
              {{ link.label }}
              <span v-if="link.badge && unreadCount > 0" class="mono ml-auto text-[10px] text-accent">{{ unreadCount }}</span>
            </NuxtLink>
          </nav>
          <div class="mt-4 flex items-center justify-between border-t border-base-300 pt-4">
            <NuxtLink to="/profil" class="flex items-center gap-2.5 text-sm">
              <UserAvatar :name="user.pseudo" :src="user.avatarUrl" size="xs" />
              {{ user.pseudo }}
            </NuxtLink>
            <button type="button" class="inline-flex items-center gap-1.5 text-xs text-base-content/50 hover:text-error" @click="handleLogout">
              <AppIcon name="logout" :size="14" />
              Déconnexion
            </button>
          </div>
        </div>
      </Transition>

      <main class="mx-auto w-full max-w-[1120px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <slot />
      </main>
    </div>
  </div>

  <div v-else class="flex min-h-screen flex-col">
    <AppNavbar />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: opacity 0.15s ease;
}
.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
}
</style>
