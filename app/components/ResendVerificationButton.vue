<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), {
  label: 'Renvoyer l’e-mail de vérification'
})

const { user, resendVerification } = useAuth()
const toast = useToast()
const sending = ref(false)

async function resend() {
  if (sending.value) return
  sending.value = true
  try {
    const res = await resendVerification()
    if (res.alreadyVerified) {
      toast.success('Votre adresse e-mail est déjà vérifiée.')
    } else if (res.sent) {
      toast.success('Un nouvel e-mail de vérification vous a été envoyé.')
    } else {
      toast.info('E-mail non envoyé : le service d’envoi n’est pas configuré sur le serveur.')
    }
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible d’envoyer l’e-mail de vérification.'))
  } finally {
    sending.value = false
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
</template>
