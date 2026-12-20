<script setup lang="ts">
const props = withDefaults(defineProps<{ tone?: 'base' | 'neutral' }>(), { tone: 'base' })
const isNeutral = computed(() => props.tone === 'neutral')
</script>

<template>
  <NuxtLink to="/" class="group inline-flex items-center gap-2.5" aria-label="Roddotxgram, retour à l'accueil">
    <span
      class="relative grid h-8 w-8 place-items-center border font-serif text-base font-semibold italic leading-none transition-transform duration-200 group-hover:-rotate-3"
      :class="isNeutral ? 'border-neutral-content bg-neutral-content text-neutral' : 'border-base-content bg-base-content text-base-100'"
    >
      R
      <span
        class="absolute -right-1 -top-1 h-2 w-2 border bg-primary"
        :class="isNeutral ? 'border-neutral' : 'border-base-100'"
        aria-hidden="true"
      />
    </span>
    <span class="display text-[19px] leading-none tracking-tight" :class="isNeutral ? 'text-neutral-content' : 'text-base-content'">
      Roddotxgram<span class="text-primary">.</span>
    </span>
  </NuxtLink>
</template>
