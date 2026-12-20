<script setup lang="ts">
const { user } = useAuth()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t-2 border-base-content/80">
    <div class="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] md:justify-between">
      <div class="max-w-sm">
        <AppLogo />
        <p class="mt-4 text-sm leading-relaxed text-base-content/60">
          Un carnet d’études généraliste : des leçons structurées, une feuille de route pour progresser, une place
          particulière pour l’informatique et des gens avec qui réviser.
        </p>
        <p class="stamp mt-5 -rotate-2">Imprimé à la main · révisé ensemble</p>
      </div>

      <div class="flex flex-wrap gap-12 text-sm">
        <div>
          <p class="eyebrow">Explorer</p>
          <ul class="mt-3 space-y-2 text-base-content/65">
            <li v-if="user"><NuxtLink to="/tableau-de-bord" class="hover:text-primary">Tableau de bord</NuxtLink></li>
            <li v-if="user"><NuxtLink to="/lecons" class="hover:text-primary">Leçons</NuxtLink></li>
            <li v-if="user"><NuxtLink to="/communaute" class="hover:text-primary">Communauté</NuxtLink></li>
            <li v-if="user"><NuxtLink to="/messages" class="hover:text-primary">Messages privés</NuxtLink></li>
            <li v-if="user"><NuxtLink to="/membres" class="hover:text-primary">Membres</NuxtLink></li>
            <li v-if="!user"><a href="/#methode" class="hover:text-primary">La méthode</a></li>
            <li v-if="!user"><a href="/#lecons" class="hover:text-primary">Les leçons</a></li>
            <li v-if="!user"><NuxtLink to="/register" class="hover:text-primary">Créer un compte</NuxtLink></li>
            <li v-if="!user"><NuxtLink to="/login" class="hover:text-primary">Se connecter</NuxtLink></li>
          </ul>
        </div>
        <div>
          <p class="eyebrow">Colophon</p>
          <ul class="mt-3 space-y-2 text-base-content/55">
            <li>Fraunces, Public Sans, JetBrains Mono</li>
            <li>Encre, papier et quatre palettes</li>
            <li>Nuxt · DaisyUI · Supabase</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="overflow-hidden border-t border-base-300" aria-hidden="true">
      <p class="display mx-auto max-w-6xl select-none px-5 text-[22vw] leading-[0.78] tracking-[-0.04em] text-base-content/[0.05] sm:px-8 lg:text-[10.5rem]">
        Roddotxgram
      </p>
    </div>

    <div class="border-t border-base-300">
      <div class="mono mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 text-[10px] uppercase tracking-[0.13em] text-base-content/45 sm:flex-row sm:justify-between sm:px-8">
        <p>© {{ year }} Roddotxgram</p>
        <p>Apprendre ensemble, à son rythme.</p>
      </div>
    </div>
  </footer>
</template>
