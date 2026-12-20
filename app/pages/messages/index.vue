<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
</script>

<template>
  <div class="hidden min-h-[520px] flex-col items-center justify-center gap-3 p-8 text-center lg:flex">
    <span class="grid h-14 w-14 place-items-center border border-base-300 text-primary">
      <AppIcon name="message" :size="24" />
    </span>
    <h2 class="display mt-2 text-2xl">Vos conversations privées</h2>
    <p class="max-w-sm text-sm leading-relaxed text-base-content/60">
      Sélectionnez une conversation dans la liste pour l’ouvrir, ou utilisez « Nouveau message » pour écrire à un
      membre.
    </p>
    <div class="mono mt-3 flex flex-wrap items-center justify-center gap-4 text-[10px] uppercase tracking-[0.12em] text-base-content/45">
      <span class="inline-flex items-center gap-1.5">
        <AppIcon name="lock" :size="12" />
        Échanges privés
      </span>
      <span class="inline-flex items-center gap-1.5">
        <AppIcon name="clock" :size="12" />
        Mise à jour automatique
      </span>
    </div>
  </div>
</template>
