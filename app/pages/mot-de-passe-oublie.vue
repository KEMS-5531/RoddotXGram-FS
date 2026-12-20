<script setup lang="ts">
definePageMeta({ layout: 'auth', middleware: 'guest' })
useHead({ title: 'Mot de passe oublié' })

const route = useRoute()
const toast = useToast()

const email = ref(typeof route.query.email === 'string' ? route.query.email : '')
const code = ref(typeof route.query.code === 'string' ? route.query.code : '')
const newPassword = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const step = ref<'request' | 'reset' | 'done'>(typeof route.query.code === 'string' && route.query.code ? 'reset' : 'request')
const loading = ref(false)
const resending = ref(false)
const error = ref('')

async function requestCode(resend = false) {
  if (loading.value || resending.value) return
  error.value = ''
  const cleanEmail = email.value.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    error.value = 'Adresse e-mail invalide.'
    return
  }
  if (resend) resending.value = true
  else loading.value = true
  try {
    await $fetch('/api/auth/forgot-password', { method: 'POST', body: { email: cleanEmail } })
    step.value = 'reset'
    toast.success(
      resend ? 'Un nouveau code de confirmation a été envoyé.' : 'Si un compte correspond à cette adresse, un code de confirmation a été envoyé.'
    )
  } catch (e) {
    error.value = apiErrorText(e, 'Impossible d’envoyer le code de confirmation.')
  } finally {
    loading.value = false
    resending.value = false
  }
}

async function resetPassword() {
  if (loading.value) return
  error.value = ''
  const cleanEmail = email.value.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    error.value = 'Adresse e-mail invalide.'
    return
  }
  if (!/^\d{6}$/.test(code.value.trim())) {
    error.value = 'Le code de confirmation doit contenir 6 chiffres.'
    return
  }
  if (newPassword.value.length < 8) {
    error.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    error.value = 'Les deux mots de passe ne correspondent pas.'
    return
  }
  loading.value = true
  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        email: cleanEmail,
        code: code.value.trim(),
        newPassword: newPassword.value
      }
    })
    step.value = 'done'
    toast.success('Mot de passe réinitialisé. Vous pouvez vous connecter.')
  } catch (e) {
    error.value = apiErrorText(e, 'Impossible de réinitialiser le mot de passe.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-sm">
    <p class="eyebrow">Accès au compte</p>

    <template v-if="step === 'request'">
      <h1 class="display mt-3 text-4xl">Mot de passe oublié.</h1>
      <p class="mt-3 text-sm leading-relaxed text-base-content/60">
        Indiquez l’adresse e-mail de votre compte. Nous vous enverrons un code de confirmation à 6 chiffres pour
        choisir un nouveau mot de passe.
      </p>

      <form class="mt-9 space-y-6" novalidate @submit.prevent="requestCode(false)">
        <div v-if="error" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
          {{ error }}
        </div>

        <div>
          <label for="forgot-email" class="label-mono">Adresse e-mail</label>
          <input
            id="forgot-email"
            v-model="email"
            type="email"
            autocomplete="email"
            class="field mt-2"
            placeholder="vous@exemple.fr"
            :disabled="loading"
          />
        </div>

        <button type="submit" class="btn btn-neutral w-full gap-2" :disabled="loading">
          <span v-if="loading" class="loading loading-spinner loading-sm" />
          <AppIcon v-else name="mail" :size="16" />
          Recevoir le code
        </button>
      </form>
    </template>

    <template v-else-if="step === 'reset'">
      <h1 class="display mt-3 text-4xl">Nouveau mot de passe.</h1>
      <p class="mt-3 text-sm leading-relaxed text-base-content/60">
        Saisissez le code à 6 chiffres reçu par e-mail, puis choisissez un nouveau mot de passe.
      </p>

      <form class="mt-9 space-y-5" novalidate @submit.prevent="resetPassword">
        <div v-if="error" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
          {{ error }}
        </div>

        <div>
          <label for="reset-email" class="label-mono">Adresse e-mail</label>
          <input
            id="reset-email"
            v-model="email"
            type="email"
            autocomplete="email"
            class="field mt-2"
            :disabled="loading"
          />
        </div>

        <div>
          <label for="reset-code" class="label-mono">Code de confirmation</label>
          <input
            id="reset-code"
            v-model="code"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            maxlength="6"
            class="field mt-2 font-mono tracking-[0.3em]"
            placeholder="000000"
            :disabled="loading"
          />
          <p class="mt-1.5 text-xs text-base-content/45">Le code est valable 15 minutes.</p>
        </div>

        <div>
          <label for="reset-password" class="label-mono">Nouveau mot de passe</label>
          <div class="relative mt-2">
            <input
              id="reset-password"
              v-model="newPassword"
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
          <label for="reset-confirm" class="label-mono">Confirmer le mot de passe</label>
          <input
            id="reset-confirm"
            v-model="confirmPassword"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            class="field mt-2"
            placeholder="Retapez le nouveau mot de passe"
            :disabled="loading"
          />
        </div>

        <button type="submit" class="btn btn-neutral w-full gap-2" :disabled="loading">
          <span v-if="loading" class="loading loading-spinner loading-sm" />
          <AppIcon v-else name="check" :size="16" />
          Réinitialiser le mot de passe
        </button>

        <div class="flex items-center justify-between gap-3 border-t border-base-300 pt-4 text-xs text-base-content/55">
          <button type="button" class="link link-hover" :disabled="resending || loading" @click="requestCode(true)">
            {{ resending ? 'Envoi…' : 'Renvoyer un code' }}
          </button>
          <button type="button" class="link link-hover" @click="step = 'request'; error = ''">Changer d’adresse</button>
        </div>
      </form>
    </template>

    <template v-else>
      <span class="grid h-12 w-12 place-items-center border border-success/50 text-success">
        <AppIcon name="check" :size="22" />
      </span>
      <h1 class="display mt-5 text-3xl leading-tight">Mot de passe réinitialisé.</h1>
      <p class="mt-3 text-sm leading-relaxed text-base-content/65">
        Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
      </p>
      <NuxtLink to="/login" class="btn btn-neutral mt-7 gap-2">
        <AppIcon name="arrow-right" :size="15" />
        Se connecter
      </NuxtLink>
    </template>

    <p v-if="step !== 'done'" class="mt-8 border-t border-base-300 pt-5 text-sm text-base-content/60">
      <NuxtLink to="/login" class="font-medium text-base-content underline decoration-base-content/30 underline-offset-4 hover:decoration-base-content">
        Retour à la connexion
      </NuxtLink>
    </p>
  </div>
</template>
