<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const title = computed(() => (props.error.statusCode === 404 ? 'Page introuvable' : 'Une erreur est survenue'))
const description = computed(() => {
  if (props.error.statusCode === 404) return "Cette page n’existe pas ou a été déplacée."
  return props.error.statusMessage || 'Un imprévu est survenu. Vous pouvez revenir à l’accueil et réessayer.'
})

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center px-5 text-center">
    <AppLogo />
    <p class="display mt-12 text-7xl text-base-content/20 sm:text-8xl">{{ error.statusCode }}</p>
    <h1 class="display mt-4 text-3xl">{{ title }}</h1>
    <p class="mt-3 max-w-md text-sm leading-relaxed text-base-content/60">{{ description }}</p>
    <button type="button" class="btn btn-neutral mt-8 gap-2" @click="goHome">
      <AppIcon name="arrow-left" :size="16" />
      Retour à l’accueil
    </button>
  </div>
</template>
