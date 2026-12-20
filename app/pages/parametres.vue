<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
useHead({ title: 'Paramètres' })

const { user, changeEmail, changePassword, deleteAccount } = useAuth()
const { palette, mode, PALETTES, setMode, setPalette } = useTheme()
const toast = useToast()

const newEmail = ref('')
const emailPassword = ref('')
const emailSaving = ref(false)
const emailError = ref('')

async function submitEmail() {
  if (emailSaving.value) return
  emailError.value = ''
  const cleanEmail = newEmail.value.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    emailError.value = 'Adresse e-mail invalide.'
    return
  }
  if (cleanEmail === user.value?.email.toLowerCase()) {
    emailError.value = 'Indiquez une adresse e-mail différente de l’actuelle.'
    return
  }
  if (!emailPassword.value) {
    emailError.value = 'Confirmez votre mot de passe pour modifier l’adresse e-mail.'
    return
  }
  emailSaving.value = true
  try {
    const res = await changeEmail({ email: cleanEmail, password: emailPassword.value })
    newEmail.value = ''
    emailPassword.value = ''
    if (res.emailSent) {
      toast.success('Adresse e-mail modifiée. Un lien de vérification a été envoyé à la nouvelle adresse.')
    } else {
      toast.success('Adresse e-mail modifiée. Vérifiez la nouvelle adresse pour la confirmer.')
    }
  } catch (e) {
    emailError.value = apiErrorText(e, 'Impossible de modifier l’adresse e-mail.')
  } finally {
    emailSaving.value = false
  }
}

const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const showPasswords = ref(false)
const passwordSaving = ref(false)
const passwordError = ref('')

async function submitPassword() {
  if (passwordSaving.value) return
  passwordError.value = ''
  if (!currentPassword.value) {
    passwordError.value = 'Indiquez votre mot de passe actuel.'
    return
  }
  if (newPassword.value.length < 8) {
    passwordError.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = 'Les deux nouveaux mots de passe ne correspondent pas.'
    return
  }
  if (newPassword.value === currentPassword.value) {
    passwordError.value = 'Le nouveau mot de passe doit être différent de l’actuel.'
    return
  }
  passwordSaving.value = true
  try {
    await changePassword({ currentPassword: currentPassword.value, newPassword: newPassword.value })
    currentPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
    toast.success('Mot de passe modifié. Vos autres sessions ont été déconnectées.')
  } catch (e) {
    passwordError.value = apiErrorText(e, 'Impossible de modifier le mot de passe.')
  } finally {
    passwordSaving.value = false
  }
}

const deletePassword = ref('')
const deleteError = ref('')
const confirmDeleteOpen = ref(false)
const deleting = ref(false)

function askDeleteAccount() {
  deleteError.value = ''
  if (!deletePassword.value) {
    deleteError.value = 'Confirmez votre mot de passe pour supprimer votre compte.'
    return
  }
  confirmDeleteOpen.value = true
}

async function confirmDeleteAccount() {
  if (deleting.value) return
  deleting.value = true
  deleteError.value = ''
  try {
    await deleteAccount(deletePassword.value)
    confirmDeleteOpen.value = false
    toast.info('Votre compte a été supprimé. À bientôt.')
    await navigateTo('/')
  } catch (e) {
    confirmDeleteOpen.value = false
    deleteError.value = apiErrorText(e, 'Impossible de supprimer le compte.')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <div>
      <p class="eyebrow">Compte</p>
      <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Paramètres</h1>
      <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">
        Gérez l’apparence de votre carnet, votre adresse e-mail, votre mot de passe et votre compte.
      </p>
    </div>

    <div v-if="user" class="mt-10 space-y-12">
      <!-- Apparence -->
      <section id="apparence">
        <div class="border-b border-base-300 pb-3">
          <h2 class="display text-2xl">Apparence</h2>
          <p class="mt-1 text-sm text-base-content/55">
            Choisissez le mode d’affichage et la palette d’encres. Vos préférences sont conservées sur cet appareil.
          </p>
        </div>

        <div class="mt-6 grid gap-8 sm:grid-cols-2">
          <div>
            <p class="label-mono">Mode d’affichage</p>
            <div class="mt-2 grid grid-cols-2 border border-base-300">
              <button
                type="button"
                class="px-3 py-2.5 text-sm transition-colors"
                :class="mode === 'light' ? 'bg-base-content text-base-100' : 'text-base-content/65 hover:bg-base-200'"
                :aria-pressed="mode === 'light'"
                @click="setMode('light')"
              >
                <span class="inline-flex items-center gap-2">
                  <AppIcon name="sun" :size="15" />
                  Clair
                </span>
              </button>
              <button
                type="button"
                class="border-l border-base-300 px-3 py-2.5 text-sm transition-colors"
                :class="mode === 'dark' ? 'bg-base-content text-base-100' : 'text-base-content/65 hover:bg-base-200'"
                :aria-pressed="mode === 'dark'"
                @click="setMode('dark')"
              >
                <span class="inline-flex items-center gap-2">
                  <AppIcon name="moon" :size="15" />
                  Sombre
                </span>
              </button>
            </div>
          </div>

          <div>
            <p class="label-mono">Palette</p>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <button
                v-for="item in PALETTES"
                :key="item.id"
                type="button"
                class="border p-2 text-left transition-colors"
                :class="palette === item.id ? 'border-base-content' : 'border-base-300 hover:border-base-content/40'"
                :aria-pressed="palette === item.id"
                @click="setPalette(item.id)"
              >
                <span class="flex h-5 w-full">
                  <span
                    v-for="color in item.colors"
                    :key="color"
                    class="h-full flex-1"
                    :style="{ backgroundColor: color }"
                  />
                </span>
                <span class="mt-1.5 flex items-center justify-between text-xs">
                  <span>{{ item.name }}</span>
                  <AppIcon v-if="palette === item.id" name="check" :size="12" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Adresse e-mail -->
      <section id="email">
        <div class="border-b border-base-300 pb-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="display text-2xl">Adresse e-mail</h2>
            <span
              class="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em]"
              :class="user.emailVerified ? 'text-success' : 'text-warning'"
            >
              <AppIcon :name="user.emailVerified ? 'check' : 'mail'" :size="11" />
              {{ user.emailVerified ? 'Vérifiée' : 'Non vérifiée' }}
            </span>
          </div>
          <p class="mt-1 text-sm text-base-content/55">
            Adresse actuelle : <span class="font-medium text-base-content">{{ user.email }}</span>
          </p>
        </div>

        <div v-if="user.emailVerified || user.role === 'admin'" class="mt-6">
          <form class="space-y-5" novalidate @submit.prevent="submitEmail">
            <div v-if="emailError" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
              {{ emailError }}
            </div>
            <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label for="settings-new-email" class="label-mono">Nouvelle adresse e-mail</label>
                <input
                  id="settings-new-email"
                  v-model="newEmail"
                  type="email"
                  autocomplete="email"
                  class="field mt-2"
                  placeholder="nouvelle@exemple.fr"
                  :disabled="emailSaving"
                />
              </div>
              <div>
                <label for="settings-email-password" class="label-mono">Mot de passe actuel</label>
                <input
                  id="settings-email-password"
                  v-model="emailPassword"
                  type="password"
                  autocomplete="current-password"
                  class="field mt-2"
                  placeholder="Confirmez avec votre mot de passe"
                  :disabled="emailSaving"
                />
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-5">
              <p class="max-w-md text-xs leading-relaxed text-base-content/50">
                Un lien de vérification sera envoyé à la nouvelle adresse. Elle devra être confirmée avant de
                pouvoir modifier à nouveau l’e-mail ou envoyer des messages.
              </p>
              <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="emailSaving">
                <span v-if="emailSaving" class="loading loading-spinner loading-xs" />
                <AppIcon v-else name="mail" :size="14" />
                Modifier l’e-mail
              </button>
            </div>
          </form>
        </div>

        <div v-else class="mt-6 space-y-3 border border-warning/50 border-l-2 border-l-warning bg-warning/5 px-4 py-4">
          <p class="flex items-start gap-2 text-sm leading-relaxed text-base-content/75">
            <AppIcon name="mail" :size="16" class="mt-0.5 shrink-0 text-warning" />
            <span>
              Votre adresse e-mail actuelle doit être vérifiée avant de pouvoir la modifier. Confirmez-la avec le lien
              reçu, ou demandez un nouveau lien.
            </span>
          </p>
          <ResendVerificationButton />
        </div>
      </section>

      <!-- Mot de passe -->
      <section id="mot-de-passe">
        <div class="border-b border-base-300 pb-3">
          <h2 class="display text-2xl">Mot de passe</h2>
          <p class="mt-1 text-sm text-base-content/55">
            Votre mot de passe actuel est demandé pour confirmer tout changement.
          </p>
        </div>

        <form class="mt-6 space-y-5" novalidate @submit.prevent="submitPassword">
          <div v-if="passwordError" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
            {{ passwordError }}
          </div>

          <div>
            <label for="settings-current-password" class="label-mono">Mot de passe actuel</label>
            <input
              id="settings-current-password"
              v-model="currentPassword"
              :type="showPasswords ? 'text' : 'password'"
              autocomplete="current-password"
              class="field mt-2"
              placeholder="Votre mot de passe actuel"
              :disabled="passwordSaving"
            />
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label for="settings-new-password" class="label-mono">Nouveau mot de passe</label>
              <input
                id="settings-new-password"
                v-model="newPassword"
                :type="showPasswords ? 'text' : 'password'"
                autocomplete="new-password"
                class="field mt-2"
                placeholder="8 caractères minimum"
                :disabled="passwordSaving"
              />
            </div>
            <div>
              <label for="settings-confirm-password" class="label-mono">Confirmer le nouveau mot de passe</label>
              <input
                id="settings-confirm-password"
                v-model="confirmPassword"
                :type="showPasswords ? 'text' : 'password'"
                autocomplete="new-password"
                class="field mt-2"
                placeholder="Retapez le nouveau mot de passe"
                :disabled="passwordSaving"
              />
            </div>
          </div>

          <label class="flex cursor-pointer items-center gap-2 text-sm text-base-content/65">
            <input v-model="showPasswords" type="checkbox" class="checkbox checkbox-primary checkbox-sm" />
            Afficher les mots de passe
          </label>

          <div class="flex justify-end border-t border-base-300 pt-5">
            <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="passwordSaving">
              <span v-if="passwordSaving" class="loading loading-spinner loading-xs" />
              <AppIcon v-else name="lock" :size="14" />
              Changer le mot de passe
            </button>
          </div>
        </form>
      </section>

      <!-- Suppression du compte -->
      <section id="suppression">
        <div class="border-b border-error/40 pb-3">
          <h2 class="display text-2xl text-error">Supprimer le compte</h2>
          <p class="mt-1 text-sm text-base-content/55">
            Cette action est définitive : votre profil, vos leçons personnelles, vos sections, vos messages et votre
            photo de profil seront supprimés.
          </p>
        </div>

        <div class="mt-6 space-y-4 border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-5">
          <div v-if="deleteError" role="alert" class="border border-error/40 bg-base-100 px-4 py-3 text-sm text-error">
            {{ deleteError }}
          </div>
          <div>
            <label for="settings-delete-password" class="label-mono">Confirmer avec votre mot de passe</label>
            <input
              id="settings-delete-password"
              v-model="deletePassword"
              type="password"
              autocomplete="current-password"
              class="field mt-2"
              placeholder="Votre mot de passe"
              :disabled="deleting"
            />
          </div>
          <div class="flex justify-end">
            <button
              type="button"
              class="btn btn-error btn-sm gap-2"
              :disabled="deleting"
              @click="askDeleteAccount"
            >
              <AppIcon name="trash" :size="14" />
              Supprimer le compte
            </button>
          </div>
        </div>
      </section>
    </div>

    <ConfirmDialog
      :open="confirmDeleteOpen"
      title="Supprimer définitivement votre compte ?"
      :message="`Le compte ${user?.pseudo ?? ''} (${user?.email ?? ''}) et toutes ses données seront supprimés sans possibilité de retour.`"
      confirm-label="Supprimer mon compte"
      :loading="deleting"
      @close="confirmDeleteOpen = false"
      @confirm="confirmDeleteAccount"
    />
  </div>
</template>
