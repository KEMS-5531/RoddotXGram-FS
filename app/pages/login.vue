<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Connexion' })

const { login } = useAuth()
const route = useRoute()
const toast = useToast()

const identifier = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  if (loading.value) return
  error.value = ''
  if (!identifier.value.trim() || !password.value) {
    error.value = 'Indiquez votre pseudo ou e-mail et votre mot de passe.'
    return
  }
  loading.value = true
  try {
    const user = await login({ identifier: identifier.value.trim(), password: password.value })
    const redirect =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : '/tableau-de-bord'
    toast.success(`Content de vous revoir, ${user.pseudo}.`)
    await navigateTo(redirect)
  } catch (e) {
    error.value = apiErrorText(e, 'Connexion impossible. Réessayez.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-sm">
    <p class="eyebrow">Espace membre</p>
    <h1 class="display mt-3 text-4xl">Bon retour.</h1>
    <p class="mt-3 text-sm leading-relaxed text-base-content/60">
      Retrouvez vos leçons en cours, votre feuille de route et vos conversations.
    </p>

    <form class="mt-9 space-y-6" novalidate @submit.prevent="submit">
      <div v-if="error" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
        {{ error }}
      </div>

      <div>
        <label for="identifier" class="label-mono">Pseudo ou e-mail</label>
        <input
          id="identifier"
          v-model="identifier"
          type="text"
          autocomplete="username"
          class="field mt-2"
          placeholder="camille ou camille@exemple.fr"
          :disabled="loading"
        />
      </div>

      <div>
        <div class="flex items-center justify-between gap-2">
          <label for="password" class="label-mono">Mot de passe</label>
          <NuxtLink
            to="/mot-de-passe-oublie"
            class="mb-[0.35rem] text-xs text-base-content/55 underline decoration-base-content/25 underline-offset-2 hover:text-base-content"
          >
            Mot de passe oublié ?
          </NuxtLink>
        </div>
        <div class="relative mt-2">
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            class="field pr-10"
            placeholder="Votre mot de passe"
            :disabled="loading"
          />
          <button
            type="button"
            class="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-base-content/45 hover:text-base-content"
            :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
            @click="showPassword = !showPassword"
          >
            <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="17" />
          </button>
        </div>
      </div>

      <button type="submit" class="btn btn-neutral w-full gap-2" :disabled="loading">
        <span v-if="loading" class="loading loading-spinner loading-sm" />
        <AppIcon v-else name="arrow-right" :size="16" />
        Se connecter
      </button>
    </form>

    <p class="mt-8 border-t border-base-300 pt-5 text-sm text-base-content/60">
      Pas encore de carnet ?
      <NuxtLink to="/register" class="ml-1 font-medium text-base-content underline decoration-base-content/30 underline-offset-4 hover:decoration-base-content">
        Créer un compte
      </NuxtLink>
    </p>
  </div>
</template>
