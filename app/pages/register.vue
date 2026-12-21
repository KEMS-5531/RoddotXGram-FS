<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Créer un compte' })

const { register } = useAuth()
const route = useRoute()
const toast = useToast()

const pseudo = ref('')
const email = ref('')
const password = ref('')
const confirm = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

async function submit() {
  if (loading.value) return
  error.value = ''
  const cleanPseudo = pseudo.value.trim()
  if (!/^[\p{L}\p{N}_-]{3,24}$/u.test(cleanPseudo)) {
    error.value = 'Le pseudo doit contenir 3 à 24 caractères : lettres, chiffres, tirets ou underscores.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
    error.value = 'Adresse e-mail invalide.'
    return
  }
  if (password.value.length < 8) {
    error.value = 'Le mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (password.value !== confirm.value) {
    error.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }
  loading.value = true
  try {
    const res = await register({
      pseudo: cleanPseudo,
      email: email.value.trim().toLowerCase(),
      password: password.value
    })
    const redirect =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : '/tableau-de-bord'
    if (res.emailSent) {
      toast.success(`Bienvenue, ${res.user.pseudo}. Vérifiez votre e-mail pour débloquer les messages.`)
    } else if (res.emailError) {
      toast.error(`Compte créé, mais l’e-mail de confirmation n’a pas pu être envoyé : ${res.emailError}`)
    } else {
      toast.info(
        'Compte créé. Le service d’envoi d’e-mails n’est pas configuré : demandez à un administrateur de confirmer votre adresse.'
      )
    }
    await navigateTo(redirect)
  } catch (e) {
    error.value = apiErrorText(e, 'Impossible de créer le compte. Réessayez.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-sm">
    <p class="eyebrow">Rejoindre la communauté</p>
    <h1 class="display mt-3 text-4xl">Ouvrir un carnet.</h1>
    <p class="mt-3 text-sm leading-relaxed text-base-content/60">
      Quelques secondes suffisent pour commencer une leçon et rejoindre les discussions.
    </p>

    <form class="mt-9 space-y-5" novalidate @submit.prevent="submit">
      <div v-if="error" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
        {{ error }}
      </div>

      <div>
        <label for="pseudo" class="label-mono">Pseudo</label>
        <input
          id="pseudo"
          v-model="pseudo"
          type="text"
          autocomplete="username"
          maxlength="24"
          class="field mt-2"
          placeholder="3 à 24 caractères"
          :disabled="loading"
        />
      </div>

      <div>
        <label for="email" class="label-mono">Adresse e-mail</label>
        <input
          id="email"
          v-model="email"
          type="email"
          autocomplete="email"
          class="field mt-2"
          placeholder="vous@exemple.fr"
          :disabled="loading"
        />
      </div>

      <div>
        <label for="password" class="label-mono">Mot de passe</label>
        <div class="relative mt-2">
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            class="field pr-10"
            placeholder="8 caractères minimum"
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

      <div>
        <label for="confirm" class="label-mono">Confirmer le mot de passe</label>
        <input
          id="confirm"
          v-model="confirm"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          class="field mt-2"
          placeholder="Retapez votre mot de passe"
          :disabled="loading"
        />
      </div>

      <button type="submit" class="btn btn-neutral w-full gap-2" :disabled="loading">
        <span v-if="loading" class="loading loading-spinner loading-sm" />
        <AppIcon v-else name="arrow-right" :size="16" />
        Créer mon compte
      </button>
    </form>

    <p class="mt-8 border-t border-base-300 pt-5 text-sm text-base-content/60">
      Déjà inscrit ?
      <NuxtLink to="/login" class="ml-1 font-medium text-base-content underline decoration-base-content/30 underline-offset-4 hover:decoration-base-content">
        Se connecter
      </NuxtLink>
    </p>
  </div>
</template>
