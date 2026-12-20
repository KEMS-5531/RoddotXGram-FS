<script setup lang="ts">
const { user, logout } = useAuth()
const toast = useToast()
const mobileOpen = ref(false)

async function handleLogout() {
  mobileOpen.value = false
  await logout()
  toast.info('Vous êtes déconnecté. À bientôt.')
  await navigateTo('/')
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-t-2 border-b-base-300 border-t-primary bg-base-100/95 backdrop-blur-sm">
    <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
      <AppLogo />

      <nav class="hidden items-center gap-7 md:flex" aria-label="Navigation publique">
        <a href="/#methode" class="mono text-[11px] uppercase tracking-[0.13em] text-base-content/65 transition-colors hover:text-primary">La méthode</a>
        <a href="/#lecons" class="mono text-[11px] uppercase tracking-[0.13em] text-base-content/65 transition-colors hover:text-primary">Les leçons</a>
        <a href="/#communaute" class="mono text-[11px] uppercase tracking-[0.13em] text-base-content/65 transition-colors hover:text-primary">Communauté</a>
      </nav>

      <div class="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeSwitcher />
        <template v-if="user">
          <NuxtLink
            v-if="user.role === 'admin'"
            to="/admin"
            class="mono hidden px-2 text-[11px] uppercase tracking-[0.13em] text-primary transition-colors hover:text-base-content lg:inline"
          >
            Studio
          </NuxtLink>
          <NuxtLink to="/tableau-de-bord" class="btn btn-neutral btn-sm hidden sm:inline-flex">Mon carnet</NuxtLink>
          <NuxtLink to="/profil" class="hidden sm:inline-flex" aria-label="Mon profil">
            <UserAvatar :name="user.pseudo" :src="user.avatarUrl" size="sm" />
          </NuxtLink>
          <button
            type="button"
            class="p-1.5 md:hidden"
            :aria-label="mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
            :aria-expanded="mobileOpen"
            @click="mobileOpen = !mobileOpen"
          >
            <AppIcon :name="mobileOpen ? 'x' : 'menu'" :size="20" />
          </button>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="mono hidden px-2 text-[11px] uppercase tracking-[0.13em] text-base-content/70 transition-colors hover:text-primary sm:inline">
            Se connecter
          </NuxtLink>
          <NuxtLink to="/register" class="btn btn-neutral btn-sm hidden sm:inline-flex">Commencer</NuxtLink>
          <button
            type="button"
            class="p-1.5 md:hidden"
            :aria-label="mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
            :aria-expanded="mobileOpen"
            @click="mobileOpen = !mobileOpen"
          >
            <AppIcon :name="mobileOpen ? 'x' : 'menu'" :size="20" />
          </button>
        </template>
      </div>
    </div>

    <div v-if="mobileOpen" class="border-t border-base-300 bg-base-100 px-5 py-4 md:hidden">
      <nav class="flex flex-col gap-1" aria-label="Navigation mobile">
        <a href="/#methode" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">La méthode</a>
        <a href="/#lecons" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Les leçons</a>
        <a href="/#communaute" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Communauté</a>
        <div class="my-2 h-px bg-base-300" />
        <template v-if="user">
          <NuxtLink to="/tableau-de-bord" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Tableau de bord</NuxtLink>
          <NuxtLink to="/lecons" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Leçons</NuxtLink>
          <NuxtLink to="/communaute" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Communauté</NuxtLink>
          <NuxtLink to="/messages" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Messages</NuxtLink>
          <NuxtLink to="/profil" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Mon profil ({{ user.pseudo }})</NuxtLink>
          <NuxtLink to="/parametres" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Paramètres</NuxtLink>
          <NuxtLink v-if="user.role === 'admin'" to="/admin" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-primary" @click="mobileOpen = false">Studio admin</NuxtLink>
          <button
            type="button"
            class="mono mt-2 inline-flex items-center gap-2 py-2 text-left text-[11px] uppercase tracking-[0.13em] text-base-content/60 hover:text-error"
            @click="handleLogout"
          >
            <AppIcon name="logout" :size="14" />
            Se déconnecter
          </button>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="mono py-2 text-[11px] uppercase tracking-[0.13em] text-base-content/75" @click="mobileOpen = false">Se connecter</NuxtLink>
          <NuxtLink to="/register" class="btn btn-neutral btn-sm mt-2" @click="mobileOpen = false">Commencer</NuxtLink>
        </template>
      </nav>
    </div>
  </header>
</template>
