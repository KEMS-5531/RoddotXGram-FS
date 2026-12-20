<script setup lang="ts">
import type { AvatarQuota, DashboardData } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Mon profil' })

const { user, updateProfile, logout, changeAvatar } = useAuth()
const toast = useToast()

const { data: dashboard } = await useFetch<DashboardData>('/api/dashboard')
const myLessons = computed(() => dashboard.value?.lessons ?? [])

const { data: avatarData, refresh: refreshAvatarQuota } = await useFetch<{
  avatarUrl: string | null
  quota: AvatarQuota
}>('/api/auth/avatar')
const quota = computed(() => avatarData.value?.quota ?? null)
const avatarInput = ref<HTMLInputElement | null>(null)
const avatarFile = ref<File | null>(null)
const avatarPreview = ref<string | null>(null)
const uploadingAvatar = ref(false)
const avatarError = ref('')

const canChangeAvatar = computed(
  () => user.value?.role === 'admin' || (quota.value?.canChange ?? true)
)

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function pickAvatar() {
  if (!canChangeAvatar.value || uploadingAvatar.value) return
  avatarError.value = ''
  avatarInput.value?.click()
}

function clearAvatarSelection() {
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
  avatarPreview.value = null
  avatarFile.value = null
  if (avatarInput.value) avatarInput.value.value = ''
}

function onAvatarSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  avatarError.value = ''
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowed.includes(file.type.toLowerCase())) {
    avatarError.value = 'Format non accepté. Choisissez une image JPG, PNG, WEBP ou GIF.'
    input.value = ''
    return
  }
  if (file.size > 2 * 1024 * 1024 && user.value?.role !== 'admin') {
    avatarError.value = 'Image trop lourde : 2 Mo maximum.'
    input.value = ''
    return
  }
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
}

async function saveAvatar() {
  const file = avatarFile.value
  if (!file || uploadingAvatar.value) return
  avatarError.value = ''
  uploadingAvatar.value = true
  try {
    const res = await changeAvatar(file)
    avatarData.value = { avatarUrl: res.avatarUrl, quota: res.quota }
    clearAvatarSelection()
    toast.success('Photo de profil mise à jour.')
  } catch (e) {
    avatarError.value = apiErrorText(e, 'Impossible de modifier la photo de profil.')
    await refreshAvatarQuota()
  } finally {
    uploadingAvatar.value = false
  }
}

onBeforeUnmount(clearAvatarSelection)

const stats = computed(() => ({
  count: dashboard.value?.stats.lessonsEnrolled ?? 0,
  doneSteps: dashboard.value?.stats.roadmapDone ?? 0,
  avg: dashboard.value?.stats.overallProgress ?? 0
}))

const pseudo = ref(user.value?.pseudo ?? '')
const bio = ref(user.value?.bio ?? '')
const saving = ref(false)
const error = ref('')
const loggingOut = ref(false)

async function save() {
  if (saving.value) return
  error.value = ''
  const cleanPseudo = pseudo.value.trim()
  if (!/^[\p{L}\p{N}_-]{3,24}$/u.test(cleanPseudo)) {
    error.value = 'Le pseudo doit contenir 3 à 24 caractères : lettres, chiffres, tirets ou underscores.'
    return
  }
  if (bio.value.length > 300) {
    error.value = 'La biographie ne doit pas dépasser 300 caractères.'
    return
  }
  saving.value = true
  try {
    const updated = await updateProfile({ pseudo: cleanPseudo, bio: bio.value })
    pseudo.value = updated.pseudo
    bio.value = updated.bio
    toast.success('Profil mis à jour.')
  } catch (e) {
    error.value = apiErrorText(e, 'Impossible de mettre à jour le profil.')
  } finally {
    saving.value = false
  }
}

async function handleLogout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await logout()
    toast.info('Vous êtes déconnecté. À bientôt.')
    await navigateTo('/')
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <div>
    <div>
      <p class="eyebrow">Compte</p>
      <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Mon profil</h1>
      <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">
        Personnalisez votre présentation et retrouvez un aperçu de votre progression.
      </p>
    </div>

    <div v-if="user" class="mt-10 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14">
      <!-- Identité -->
      <aside class="h-fit">
        <div class="flex items-center gap-4 border-b border-base-300 pb-6">
          <UserAvatar :name="user.pseudo" :src="avatarPreview || user.avatarUrl" size="lg" />
          <div class="min-w-0">
            <h2 class="display truncate text-2xl">{{ user.pseudo }}</h2>
            <p class="mono mt-1 flex items-center gap-1.5 truncate text-[10px] uppercase tracking-[0.1em] text-base-content/45">
              <AppIcon name="mail" :size="12" />
              {{ user.email }}
            </p>
            <p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
              Membre depuis {{ formatDate(user.createdAt) }}
            </p>
          </div>
        </div>

        <div class="mt-5 border-b border-base-300 pb-5">
          <p class="label-mono">Photo de profil</p>
          <input
            ref="avatarInput"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            class="hidden"
            @change="onAvatarSelected"
          />
          <div v-if="avatarFile" class="space-y-2">
            <p class="truncate text-xs text-base-content/60">{{ avatarFile.name }}</p>
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class="btn btn-neutral btn-xs gap-1.5"
                :disabled="uploadingAvatar"
                @click="saveAvatar"
              >
                <span v-if="uploadingAvatar" class="loading loading-spinner loading-xs" />
                <AppIcon v-else name="check" :size="13" />
                Enregistrer la photo
              </button>
              <button type="button" class="btn btn-ghost btn-xs" :disabled="uploadingAvatar" @click="clearAvatarSelection">
                Annuler
              </button>
            </div>
          </div>
          <button
            v-else
            type="button"
            class="btn btn-outline btn-xs w-full gap-1.5"
            :disabled="!canChangeAvatar || uploadingAvatar"
            @click="pickAvatar"
          >
            <AppIcon name="camera" :size="13" />
            {{ user.avatarUrl ? 'Changer la photo' : 'Ajouter une photo' }}
          </button>

          <p v-if="avatarError" role="alert" class="mt-2 text-xs leading-relaxed text-error">{{ avatarError }}</p>
          <div v-if="quota" class="mono mt-2.5 space-y-1 text-[10px] uppercase tracking-[0.08em] text-base-content/45">
            <p v-if="quota.unlimited || user.role === 'admin'">Changements illimités (administrateur)</p>
            <template v-else>
              <p>{{ quota.remaining }} / {{ quota.limit }} changement{{ quota.limit > 1 ? 's' : '' }} restant{{ quota.remaining > 1 ? 's' : '' }} ce mois-ci</p>
              <p v-if="quota.nextChangeAt" class="normal-case tracking-normal text-warning">
                Prochaine modification possible le {{ formatDateTime(quota.nextChangeAt) }}.
              </p>
              <p v-else-if="quota.remaining === 0" class="normal-case tracking-normal text-warning">
                Limite mensuelle atteinte. Nouveau quota le 1er du mois prochain.
              </p>
            </template>
          </div>
          <p class="mt-2 text-[11px] leading-relaxed text-base-content/45">
            <template v-if="user.role === 'admin'">Administrateur : aucune limite de change.</template>
            <template v-else>JPG, PNG, WEBP ou GIF · 2 Mo max. 3 changements gratuits par mois, avec 24 h entre deux modifications.</template>
          </p>
        </div>

        <p v-if="user.bio" class="mt-5 whitespace-pre-line text-sm leading-relaxed text-base-content/70">{{ user.bio }}</p>
        <p v-else class="mt-5 text-sm leading-relaxed text-base-content/50">
          Ajoutez une courte biographie pour vous présenter aux autres membres.
        </p>

        <dl class="mt-6 grid grid-cols-3 border border-base-300">
          <div class="border-r border-base-300 p-3 text-center">
            <dt class="eyebrow">Leçons</dt>
            <dd class="display mt-1.5 text-2xl">{{ stats.count }}</dd>
          </div>
          <div class="border-r border-base-300 p-3 text-center">
            <dt class="eyebrow">Étapes</dt>
            <dd class="display mt-1.5 text-2xl">{{ stats.doneSteps }}</dd>
          </div>
          <div class="p-3 text-center">
            <dt class="eyebrow">Global</dt>
            <dd class="display mt-1.5 text-2xl text-primary">{{ stats.avg }} %</dd>
          </div>
        </dl>

        <button
          type="button"
          class="btn btn-ghost btn-sm mt-5 w-full justify-start gap-2 text-error hover:bg-error/10"
          :disabled="loggingOut"
          @click="handleLogout"
        >
          <span v-if="loggingOut" class="loading loading-spinner loading-xs" />
          <AppIcon v-else name="logout" :size="15" />
          Se déconnecter
        </button>
      </aside>

      <!-- Formulaire et leçons -->
      <div class="space-y-10">
        <section>
          <div class="border-b border-base-300 pb-3">
            <h2 class="display text-2xl">Informations personnelles</h2>
            <p class="mt-1 text-sm text-base-content/55">Ces informations sont visibles par les autres membres.</p>
          </div>

          <form class="mt-6 space-y-6" novalidate @submit.prevent="save">
            <div v-if="error" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
              {{ error }}
            </div>

            <div class="grid gap-6 sm:grid-cols-2">
              <div>
                <label for="profile-pseudo" class="label-mono">Pseudo</label>
                <input
                  id="profile-pseudo"
                  v-model="pseudo"
                  type="text"
                  maxlength="24"
                  autocomplete="username"
                  class="field mt-2"
                  :disabled="saving"
                />
              </div>
              <div>
                <div class="flex items-center justify-between gap-2">
                  <label for="profile-email" class="label-mono">Adresse e-mail</label>
                  <span
                    class="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em]"
                    :class="user.emailVerified ? 'text-success' : 'text-warning'"
                  >
                    <AppIcon :name="user.emailVerified ? 'check' : 'mail'" :size="11" />
                    {{ user.emailVerified ? 'Vérifiée' : 'Non vérifiée' }}
                  </span>
                </div>
                <input id="profile-email" :value="user.email" type="email" class="field mt-2" disabled />
                <p v-if="user.emailVerified || user.role === 'admin'" class="mt-1.5 text-xs text-base-content/45">
                  Pour modifier votre adresse e-mail, rendez-vous dans les
                  <NuxtLink to="/parametres#email" class="font-medium text-base-content underline decoration-base-content/30 underline-offset-2 hover:decoration-base-content">
                    paramètres du compte
                  </NuxtLink>.
                </p>
                <div v-else class="mt-2 space-y-2">
                  <p class="text-xs leading-relaxed text-warning">
                    Confirmez votre adresse e-mail pour pouvoir envoyer des messages et modifier votre adresse.
                  </p>
                  <ResendVerificationButton label="Renvoyer l’e-mail de vérification" />
                </div>
              </div>
            </div>

            <div>
              <label for="profile-bio" class="label-mono">Biographie <span class="normal-case tracking-normal text-base-content/40">(optionnel)</span></label>
              <textarea
                id="profile-bio"
                v-model="bio"
                rows="4"
                maxlength="300"
                class="textarea mt-2 w-full border-base-300"
                placeholder="Ce que vous étudiez, ce que vous aimez apprendre, comment vous pouvez aider…"
                :disabled="saving"
              />
              <p class="mt-1.5 text-right text-xs" :class="bio.length > 280 ? 'text-warning' : 'text-base-content/45'">
                {{ bio.length }} / 300
              </p>
            </div>

            <div class="flex justify-end border-t border-base-300 pt-5">
              <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="saving">
                <span v-if="saving" class="loading loading-spinner loading-xs" />
                <AppIcon v-else name="check" :size="15" />
                Enregistrer les modifications
              </button>
            </div>
          </form>
        </section>

        <section>
          <div class="flex flex-wrap items-end justify-between gap-3 border-b border-base-300 pb-3">
            <div>
              <h2 class="display text-2xl">Mes leçons</h2>
              <p class="mt-1 text-sm text-base-content/55">Vos parcours en cours et votre progression.</p>
            </div>
            <NuxtLink to="/lecons" class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline">
              Gérer mes leçons
              <AppIcon name="arrow-right" :size="13" />
            </NuxtLink>
          </div>

          <div v-if="myLessons.length" class="divide-y divide-base-300">
            <NuxtLink
              v-for="lesson in myLessons"
              :key="lesson.id"
              :to="`/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`"
              class="block py-4 transition-colors hover:text-primary"
            >
              <div class="flex items-center justify-between gap-4">
                <div class="min-w-0">
                  <p class="truncate font-medium">{{ lesson.title }}</p>
                  <p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
                    {{ lesson.domain }} · {{ lesson.chapterDone }} / {{ lesson.chapterCount }} chapitres · {{ lesson.roadmapDone }} / {{ lesson.roadmapCount }} étapes
                  </p>
                </div>
                <span class="mono shrink-0 text-xs text-base-content/60">{{ lesson.progress }} %</span>
              </div>
              <div class="mt-2.5 h-1 w-full bg-base-300">
                <div class="h-full bg-primary transition-all" :style="{ width: `${lesson.progress}%` }" />
              </div>
            </NuxtLink>
          </div>

          <div v-else class="mt-6 border border-dashed border-base-300 px-6 py-10 text-center">
            <p class="display text-2xl">Aucune leçon suivie pour le moment</p>
            <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-base-content/60">
              Choisissez une leçon dans le catalogue pour commencer à suivre votre progression.
            </p>
            <NuxtLink to="/lecons" class="btn btn-neutral btn-sm mt-5 gap-2">
              <AppIcon name="plus" :size="14" />
              Choisir une leçon
            </NuxtLink>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
