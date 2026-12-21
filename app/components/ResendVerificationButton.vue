<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), {
  label: 'Renvoyer l’e-mail de vérification'
})

const { user, resendVerification } = useAuth()
const toast = useToast()
const sending = ref(false)
const devUrl = ref('')

async function resend() {
  if (sending.value) return
  sending.value = true
  try {
    const res = await resendVerification()
    if (res.alreadyVerified) {
      toast.success('Votre adresse e-mail est déjà vérifiée.')
    } else if (res.sent) {
      toast.success('Un nouvel e-mail de vérification vous a été envoyé.')
    } else if (res.devVerificationUrl) {
      devUrl.value = res.devVerificationUrl
      toast.info('Service d’e-mail non configuré : utilisez le lien de vérification ci-dessous.')
    } else {
      toast.info('E-mail non envoyé : le service d’envoi n’est pas configuré sur le serveur.')
    }
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible d’envoyer l’e-mail de vérification.'))
  } finally {
    sending.value = false
  }
}

async function copyDevUrl() {
  if (!devUrl.value) return
  try {
    await navigator.clipboard.writeText(devUrl.value)
    toast.success('Lien de vérification copié.')
  } catch {
    toast.error('Copie impossible : sélectionnez le lien manuellement.')
  }
}
</script>

<template>
  <button
    type="button"
    class="btn btn-outline btn-xs shrink-0 gap-1.5"
    :disabled="sending || !user || user.emailVerified"
    @click="resend"
  >
    <span v-if="sending" class="loading loading-spinner loading-xs" />
    <AppIcon v-else name="mail" :size="13" />
    {{ label }}
  </button>

  <AppModal
    :open="Boolean(devUrl)"
    title="Lien de vérification (développement)"
    subtitle="Aucun e-mail n’a été envoyé : le service d’envoi n’est pas configuré."
    @close="devUrl = ''"
  >
    <p class="break-all border border-base-300 bg-base-200/40 p-3 font-mono text-xs leading-relaxed text-base-content/75">
      {{ devUrl }}
    </p>
    <div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4">
      <button type="button" class="btn btn-ghost btn-sm" @click="devUrl = ''">Fermer</button>
      <button type="button" class="btn btn-outline btn-sm gap-2" @click="copyDevUrl">
        <AppIcon name="file" :size="13" />
        Copier le lien
      </button>
      <a :href="devUrl" class="btn btn-neutral btn-sm gap-2">
        <AppIcon name="check" :size="13" />
        Vérifier maintenant
      </a>
    </div>
  </AppModal>
</template>
