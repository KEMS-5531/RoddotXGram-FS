<script setup lang="ts">
definePageMeta({
  middleware: [
    () => {
      return navigateTo('/lecons', { replace: true })
    }
  ]
})
</script>

<template>
  <div />
</template>
