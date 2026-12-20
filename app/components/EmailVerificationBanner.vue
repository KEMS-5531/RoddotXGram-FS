<script setup lang="ts">
const { user } = useAuth()
</script>

<template>
  <div
    v-if="user && !user.emailVerified && user.role !== 'admin'"
    role="status"
    class="flex flex-wrap items-center justify-between gap-3 border-b border-warning/40 bg-warning/10 px-5 py-3 lg:px-12"
  >
    <p class="flex min-w-0 items-start gap-2 text-sm leading-relaxed text-base-content/80">
      <AppIcon name="mail" :size="16" class="mt-0.5 shrink-0 text-warning" />
      <span>
        Votre adresse e-mail n’est pas encore vérifiée. Confirmez-la pour pouvoir créer des discussions et envoyer des
        messages dans la communauté et en privé.
      </span>
    </p>
    <ResendVerificationButton />
  </div>
</template>
