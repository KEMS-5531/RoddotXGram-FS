<script setup lang="ts">
const { themeName } = useTheme()

useHead({
  titleTemplate: (title) => (title ? `${title} · Roddotxgram` : 'Roddotxgram — Étudier ensemble'),
  htmlAttrs: {
    'data-theme': computed(() => themeName.value)
  }
})
</script>

<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ToastHost />
  </div>
</template>
