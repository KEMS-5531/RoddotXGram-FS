<script setup lang="ts">
interface AdminUser {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  emailVerified: boolean
  avatarUrl: string | null
  createdAt: string
}

const toast = useToast()
const { user: currentUser, refreshUser, logout } = useAuth()

const { data, refresh, pending } = await useFetch<{ users: AdminUser[] }>('/api/admin/users')
const users = computed(() => data.value?.users ?? [])

const search = ref('')
const filteredUsers = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return users.value
  return users.value.filter((item) =>
    [item.pseudo, item.email, item.bio, item.role].some((value) => value.toLowerCase().includes(term))
  )
})

const editOpen = ref(false)
const editingId = ref<number | null>(null)
const editingUser = computed(() => users.value.find((item) => item.id === editingId.value) ?? null)
const saving = ref(false)
const form = reactive({
  pseudo: '',
  email: '',
  bio: '',
  role: 'user',
  emailVerified: false,
  password: ''
})

const avatarInput = ref<HTMLInputElement | null>(null)
const uploadingAvatar = ref(false)
const deletingAvatar = ref(false)

const verifyingId = ref<number | null>(null)
const deleteTarget = ref<AdminUser | null>(null)
const deleting = ref(false)

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function openEdit(item: AdminUser) {
  editingId.value = item.id
  Object.assign(form, {
    pseudo: item.pseudo,
    email: item.email,
    bio: item.bio,
    role: item.role,
    emailVerified: item.emailVerified,
    password: ''
  })
  editOpen.value = true
}

function closeEdit() {
  if (saving.value || uploadingAvatar.value) return
  editOpen.value = false
  editingId.value = null
}

function applyUserUpdate(updated: AdminUser) {
  if (!data.value) return
  data.value = { users: data.value.users.map((item) => (item.id === updated.id ? updated : item)) }
}

async function saveEdit() {
  if (!editingId.value || saving.value) return
  saving.value = true
  try {
    const body: Record<string, unknown> = {
      pseudo: form.pseudo,
      email: form.email,
      bio: form.bio,
      role: form.role,
      emailVerified: form.emailVerified
    }
    if (form.password) body.password = form.password
    const res = await $fetch<{ user: AdminUser }>(`/api/admin/users/${editingId.value}`, {
      method: 'PATCH',
      body
    })
    applyUserUpdate(res.user)
    if (editingId.value === currentUser.value?.id) await refreshUser()
    editOpen.value = false
    editingId.value = null
    toast.success('Compte mis à jour.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible de mettre à jour ce compte.'))
  } finally {
    saving.value = false
  }
}

function pickAvatar() {
  avatarInput.value?.click()
}

async function onAvatarSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || !editingId.value || uploadingAvatar.value) return
  uploadingAvatar.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    const res = await $fetch<{ avatarUrl: string }>(`/api/admin/users/${editingId.value}/avatar`, {
      method: 'POST',
      body: formData
    })
    const target = editingUser.value
    if (target) applyUserUpdate({ ...target, avatarUrl: res.avatarUrl })
    if (editingId.value === currentUser.value?.id) await refreshUser()
    toast.success('Photo de profil mise à jour.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Import de la photo impossible.'))
  } finally {
    uploadingAvatar.value = false
  }
}

async function removeAvatar() {
  if (!editingId.value || deletingAvatar.value) return
  deletingAvatar.value = true
  try {
    await $fetch(`/api/admin/users/${editingId.value}/avatar`, { method: 'DELETE' })
    const target = editingUser.value
    if (target) applyUserUpdate({ ...target, avatarUrl: null })
    if (editingId.value === currentUser.value?.id) await refreshUser()
    toast.success('Photo de profil supprimée.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Suppression de la photo impossible.'))
  } finally {
    deletingAvatar.value = false
  }
}

async function verifyEmail(item: AdminUser) {
  if (verifyingId.value !== null) return
  verifyingId.value = item.id
  try {
    const res = await $fetch<{ user: AdminUser }>(`/api/admin/users/${item.id}/verify-email`, {
      method: 'POST'
    })
    applyUserUpdate(res.user)
    if (item.id === currentUser.value?.id) await refreshUser()
    toast.success(`L’adresse e-mail de ${item.pseudo} est maintenant vérifiée.`)
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible de confirmer cette adresse e-mail.'))
  } finally {
    verifyingId.value = null
  }
}

async function confirmDelete() {
  const target = deleteTarget.value
  if (!target || deleting.value) return
  deleting.value = true
  try {
    await $fetch(`/api/admin/users/${target.id}`, { method: 'DELETE' })
    deleteTarget.value = null
    if (target.id === currentUser.value?.id) {
      await logout()
      await navigateTo('/')
      return
    }
    await refresh()
    toast.success('Compte supprimé.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Suppression du compte impossible.'))
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section>
    <div class="flex flex-wrap items-end justify-between gap-5 border-b-2 border-base-content pb-6">
      <div>
        <p class="eyebrow">Gestion des comptes · accès administrateur</p>
        <h2 class="display mt-2 text-4xl sm:text-5xl">Membres du site</h2>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65">
          Modifiez n’importe quel profil, changez un rôle, validez une adresse e-mail, réinitialisez un mot de passe
          ou supprimez définitivement un compte avec tout son contenu.
        </p>
      </div>
      <button type="button" class="btn btn-outline btn-sm gap-2" :disabled="pending" @click="refresh()">
        <span v-if="pending" class="loading loading-spinner loading-xs" />
        <AppIcon v-else name="refresh" :size="14" />
        Actualiser
      </button>
    </div>

    <div class="mt-6 flex flex-wrap items-center gap-4">
      <label class="relative block w-full max-w-sm">
        <span class="sr-only">Rechercher un membre</span>
        <AppIcon name="search" :size="15" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input
          v-model="search"
          type="search"
          class="field w-full pl-9"
          placeholder="Rechercher par pseudo, e-mail, bio…"
        />
      </label>
      <span class="stamp">{{ filteredUsers.length }} membre{{ filteredUsers.length > 1 ? 's' : '' }}</span>
    </div>

    <p v-if="pending && !users.length" class="mt-6 flex items-center gap-2 text-xs text-base-content/50">
      <span class="loading loading-spinner loading-xs" />
      Chargement des membres…
    </p>

    <p v-else-if="!filteredUsers.length" class="mt-6 border border-dashed border-base-300 p-6 text-sm text-base-content/55">
      Aucun membre ne correspond à cette recherche.
    </p>

    <ul v-else class="mt-5 flex flex-col">
      <li
        v-for="item in filteredUsers"
        :key="item.id"
        class="border-b border-base-300/70 py-4"
      >
        <div class="flex flex-wrap items-start gap-4">
          <UserAvatar :name="item.pseudo" :src="item.avatarUrl" size="md" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-display text-lg leading-none">{{ item.pseudo }}</span>
              <span v-if="item.id === currentUser?.id" class="badge badge-outline badge-sm">Vous</span>
              <span v-if="item.role === 'admin'" class="mono border border-accent px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-accent">
                Admin
              </span>
              <span
                class="mono border px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em]"
                :class="item.emailVerified ? 'border-success text-success' : 'border-warning text-warning'"
              >
                {{ item.emailVerified ? 'E-mail vérifié' : 'E-mail non vérifié' }}
              </span>
            </div>
            <p class="mono mt-1 break-all text-[11px] text-base-content/55">{{ item.email }}</p>
            <p v-if="item.bio" class="mt-1.5 max-w-2xl text-xs leading-relaxed text-base-content/60">{{ item.bio }}</p>
            <p class="mono mt-1.5 text-[10px] uppercase tracking-[0.08em] text-base-content/35">
              Membre n°{{ item.id }} · inscrit le {{ formatDate(item.createdAt) }}
            </p>
          </div>
          <div class="flex shrink-0 flex-wrap gap-2">
            <button
              v-if="!item.emailVerified"
              type="button"
              class="btn btn-outline btn-sm gap-2 border-success/50 text-success hover:border-success hover:bg-success/10"
              :disabled="verifyingId !== null"
              @click="verifyEmail(item)"
            >
              <span v-if="verifyingId === item.id" class="loading loading-spinner loading-xs" />
              <AppIcon v-else name="check" :size="13" />
              Confirmer l’e-mail
            </button>
            <button type="button" class="btn btn-outline btn-sm gap-2" @click="openEdit(item)">
              <AppIcon name="edit" :size="13" />
              Modifier
            </button>
            <button
              type="button"
              class="btn btn-ghost btn-sm gap-2 text-error hover:bg-error/10"
              @click="deleteTarget = item"
            >
              <AppIcon name="trash" :size="13" />
              Supprimer
            </button>
          </div>
        </div>
      </li>
    </ul>

    <AppModal
      :open="editOpen"
      :title="`Modifier ${editingUser?.pseudo ?? 'le membre'}`"
      :subtitle="`Compte n°${editingId ?? ''}`"
      max-width="max-w-2xl"
      @close="closeEdit"
    >
      <form class="space-y-4" novalidate @submit.prevent="saveEdit">
        <div class="flex flex-wrap items-center gap-4 border border-base-300 bg-base-200/30 p-4">
          <UserAvatar :name="editingUser?.pseudo ?? 'Membre'" :src="editingUser?.avatarUrl ?? null" size="lg" />
          <div class="min-w-0 flex-1">
            <p class="label-mono">Photo de profil</p>
            <p class="mt-1 text-xs text-base-content/50">
              Format JPG, PNG, WEBP ou GIF. Taille illimitée pour l’administration.
            </p>
            <div class="mt-2 flex flex-wrap gap-2">
              <button type="button" class="btn btn-outline btn-xs gap-1.5" :disabled="uploadingAvatar" @click="pickAvatar">
                <span v-if="uploadingAvatar" class="loading loading-spinner loading-xs" />
                <AppIcon v-else name="upload" :size="12" />
                Changer la photo
              </button>
              <button
                v-if="editingUser?.avatarUrl"
                type="button"
                class="btn btn-ghost btn-xs gap-1.5 text-error"
                :disabled="deletingAvatar"
                @click="removeAvatar"
              >
                <AppIcon name="trash" :size="12" />
                Retirer
              </button>
            </div>
            <input ref="avatarInput" type="file" class="hidden" accept="image/jpeg,image/png,image/webp,image/gif" @change="onAvatarSelected" />
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="admin-user-pseudo" class="label-mono">Pseudo</label>
            <input
              id="admin-user-pseudo"
              v-model="form.pseudo"
              type="text"
              maxlength="24"
              class="field mt-2"
              :disabled="saving"
              required
            />
          </div>
          <div>
            <label for="admin-user-email" class="label-mono">Adresse e-mail</label>
            <input
              id="admin-user-email"
              v-model="form.email"
              type="email"
              maxlength="120"
              class="field mt-2"
              :disabled="saving"
              required
            />
          </div>
        </div>

        <div>
          <label for="admin-user-bio" class="label-mono">Biographie</label>
          <textarea
            id="admin-user-bio"
            v-model="form.bio"
            rows="3"
            maxlength="300"
            class="textarea mt-2 w-full border-base-300"
            :disabled="saving"
          />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="admin-user-role" class="label-mono">Rôle</label>
            <select id="admin-user-role" v-model="form.role" class="select mt-2 w-full border-base-300" :disabled="saving">
              <option value="user">Membre</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
          <div>
            <label for="admin-user-password" class="label-mono">Nouveau mot de passe</label>
            <input
              id="admin-user-password"
              v-model="form.password"
              type="password"
              minlength="8"
              maxlength="200"
              autocomplete="new-password"
              class="field mt-2"
              placeholder="Laisser vide pour ne pas changer"
              :disabled="saving"
            />
          </div>
        </div>

        <label class="flex items-start gap-3 border border-base-300 bg-base-200/30 p-3.5">
          <input v-model="form.emailVerified" type="checkbox" class="checkbox checkbox-sm mt-0.5" :disabled="saving" />
          <span>
            <span class="block text-sm font-semibold">Adresse e-mail vérifiée</span>
            <span class="mt-0.5 block text-xs text-base-content/55">
              Cochez pour valider manuellement l’adresse e-mail du membre (sans attendre le lien envoyé par e-mail),
              décochez pour retirer la vérification.
            </span>
          </span>
        </label>

        <p v-if="form.password" class="text-xs leading-relaxed text-base-content/50">
          Changer le mot de passe déconnectera toutes les sessions du membre{{ editingId === currentUser?.id ? ' (sauf la vôtre)' : '' }}.
        </p>

        <div class="flex justify-end gap-2 border-t border-base-300 pt-4">
          <button type="button" class="btn btn-ghost btn-sm" :disabled="saving" @click="closeEdit">Annuler</button>
          <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="saving">
            <span v-if="saving" class="loading loading-spinner loading-xs" />
            Enregistrer
          </button>
        </div>
      </form>
    </AppModal>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Supprimer ce compte ?"
      :message="`Le compte « ${deleteTarget?.pseudo ?? ''} » (${deleteTarget?.email ?? ''}), ses leçons personnelles, ses sections, ses messages et sa photo de profil seront définitivement supprimés.`"
      confirm-label="Supprimer le compte"
      :loading="deleting"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </section>
</template>
