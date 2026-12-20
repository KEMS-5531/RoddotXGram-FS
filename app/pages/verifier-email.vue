<script setup lang="ts">
import type { User } from '~/types'

definePageMeta({ layout: 'auth' })
useHead({ title: 'Vérification de l’adresse e-mail' })

const route = useRoute()
const authUser = useAuthUser()
const token = typeof route.query.token === 'string' ? route.query.token.trim() : ''
const state = ref<'loading' | 'success' | 'error'>(token ? 'loading' : 'error')
const message = ref(
  token ? 'Vérification de votre adresse e-mail…' : 'Ce lien de vérification est incomplet ou invalide.'
)

async function verify() {
  if (!token) return
  state.value = 'loading'
  message.value = 'Vérification de votre adresse e-mail…'
  try {
    await $fetch('/api/auth/verify-email', { method: 'POST', body: { token } })
    state.value = 'success'
    message.value = 'Votre adresse e-mail est maintenant vérifiée.'
    try {
      const res = await $fetch<{ user: User | null }>('/api/auth/me')
      authUser.value = res.user
    } catch {
      // la session sera rechargée à la prochaine navigation
    }
  } catch (e) {
    state.value = 'error'
    message.value = apiErrorText(e, 'Impossible de vérifier votre adresse e-mail. Le lien est peut-être expiré.')
  }
}

onMounted(verify)
</script>

<template>
  <div class="w-full max-w-md">
    <p class="eyebrow">Confirmation d’adresse e-mail</p>

    <div v-if="state === 'loading'" class="mt-6 flex items-center gap-3 border border-base-300 bg-base-100 px-5 py-6">
      <span class="loading loading-spinner loading-sm" />
      <p class="text-sm text-base-content/70">{{ message }}</p>
    </div>

    <div v-else-if="state === 'success'" class="mt-6">
      <span class="grid h-12 w-12 place-items-center border border-success/50 text-success">
        <AppIcon name="check" :size="22" />
      </span>
      <h1 class="display mt-5 text-3xl leading-tight">Adresse e-mail vérifiée.</h1>
      <p class="mt-3 text-sm leading-relaxed text-base-content/65">
        Merci ! Vous pouvez désormais créer des discussions et envoyer des messages dans la communauté et en privé.
      </p>
      <NuxtLink :to="authUser ? '/tableau-de-bord' : '/login'" class="btn btn-neutral mt-7 gap-2">
        <AppIcon name="arrow-right" :size="15" />
        {{ authUser ? 'Aller au tableau de bord' : 'Se connecter' }}
      </NuxtLink>
    </div>

    <div v-else class="mt-6">
      <div role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
        {{ message }}
      </div>
      <p class="mt-4 text-sm leading-relaxed text-base-content/65">
        Connectez-vous puis demandez un nouveau lien de vérification depuis votre profil.
      </p>
      <div class="mt-6 flex flex-wrap gap-2">
        <NuxtLink :to="authUser ? '/profil' : '/login'" class="btn btn-neutral btn-sm gap-2">
          <AppIcon name="arrow-right" :size="14" />
          {{ authUser ? 'Aller à mon profil' : 'Se connecter' }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
