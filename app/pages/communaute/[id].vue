<script setup lang="ts">
import type { CommunityMessage, Section } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Discussion' })

const route = useRoute()
const toast = useToast()
const { user, isAdmin } = useAuth()
const sectionId = computed(() => String(route.params.id))

const { data, error } = await useFetch<{ section: Section; messages: CommunityMessage[] }>(
  () => `/api/community/sections/${route.params.id}`
)

if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Section introuvable', fatal: true })
}

const section = computed(() => data.value!.section)
const messages = computed(() => data.value!.messages)

useHead({ title: computed(() => section.value.name) })

const feedEl = ref<HTMLDivElement | null>(null)
const inputEl = ref<HTMLTextAreaElement | null>(null)

function scrollToBottom(smooth = false) {
  nextTick(() => {
    const el = feedEl.value
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
  })
}

watch(
  () => messages.value.length,
  (next, previous) => {
    if (next > previous) scrollToBottom(true)
  }
)

const newMessage = ref('')
const isHelp = ref(false)
const sending = ref(false)

async function sendMessage() {
  const content = newMessage.value.trim()
  if (!content || sending.value) return
  sending.value = true
  try {
    const res = await $fetch<{ message: CommunityMessage }>(
      `/api/community/sections/${sectionId.value}/messages`,
      { method: 'POST', body: { content, isHelp: isHelp.value } }
    )
    data.value?.messages.push(res.message)
    newMessage.value = ''
    isHelp.value = false
    scrollToBottom(true)
    inputEl.value?.focus()
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible d’envoyer le message.'))
  } finally {
    sending.value = false
  }
}

let pollTimer: ReturnType<typeof setInterval> | null = null
let destroyed = false

async function poll() {
  try {
    const res = await $fetch<{ section: Section; messages: CommunityMessage[] }>(
      `/api/community/sections/${sectionId.value}`
    )
    if (!destroyed) data.value = res
  } catch (e) {
    if (isApiNotFound(e) && !destroyed) {
      destroyed = true
      toast.info('Cette section n’existe plus.')
      await navigateTo('/communaute')
    }
  }
}

onMounted(() => {
  scrollToBottom()
  pollTimer = setInterval(poll, 5000)
})

onBeforeUnmount(() => {
  destroyed = true
  if (pollTimer) clearInterval(pollTimer)
})

const deleteSectionOpen = ref(false)
const deletingSection = ref(false)

async function confirmDeleteSection() {
  if (deletingSection.value) return
  deletingSection.value = true
  try {
    await $fetch(`/api/community/sections/${sectionId.value}`, { method: 'DELETE' })
    destroyed = true
    deleteSectionOpen.value = false
    toast.success('Section supprimée.')
    await navigateTo('/communaute')
  } catch (e) {
    toast.error(apiErrorText(e, 'Suppression impossible.'))
  } finally {
    deletingSection.value = false
  }
}

const messageToDelete = ref<CommunityMessage | null>(null)
const deletingMessage = ref(false)

async function confirmDeleteMessage() {
  const target = messageToDelete.value
  if (!target || deletingMessage.value) return
  deletingMessage.value = true
  try {
    await $fetch(`/api/community/messages/${target.id}`, { method: 'DELETE' })
    if (data.value) {
      data.value.messages = data.value.messages.filter((message) => message.id !== target.id)
    }
    messageToDelete.value = null
    toast.success('Message supprimé.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Suppression impossible.'))
  } finally {
    deletingMessage.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-4xl">
    <NuxtLink
      to="/communaute"
      class="mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-base-content/45 transition-colors hover:text-base-content"
    >
      <AppIcon name="arrow-left" :size="13" />
      Toutes les sections
    </NuxtLink>

    <header class="mt-5 border-b border-base-300 pb-7">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <span class="badge badge-sm border-0 text-[10px] font-semibold uppercase tracking-wider" :class="categoryTone(section.category)">
              {{ section.category }}
            </span>
            <span v-if="section.createdBy === null" class="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
              <AppIcon name="shield" :size="11" />
              Officiel
            </span>
            <span v-else-if="section.isOwner" class="mono text-[10px] uppercase tracking-[0.1em] text-primary">Votre section</span>
          </div>
          <h1 class="display mt-3 text-3xl leading-tight sm:text-4xl">{{ section.name }}</h1>
          <p v-if="section.description" class="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-base-content/65">
            {{ section.description }}
          </p>
          <div class="mono mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
            <span class="inline-flex items-center gap-1.5">
              <UserAvatar :name="section.creatorPseudo || 'Équipe Roddotxgram'" :src="section.creatorAvatarUrl" size="xs" />
              {{ section.creatorPseudo || 'Équipe Roddotxgram' }}
            </span>
            <span>{{ formatShortDate(section.createdAt) }}</span>
            <span>{{ messages.length }} message{{ messages.length > 1 ? 's' : '' }}</span>
          </div>
        </div>

        <button
          v-if="section.isOwner || section.canModerate"
          type="button"
          class="btn btn-ghost btn-sm shrink-0 gap-2 self-start text-error hover:bg-error/10"
          @click="deleteSectionOpen = true"
        >
          <AppIcon name="trash" :size="14" />
          Supprimer
        </button>
      </div>
    </header>

    <div class="mt-7 border border-base-300">
      <div ref="feedEl" class="flex h-[52vh] min-h-[340px] flex-col gap-5 overflow-y-auto p-4 sm:p-6">
        <div v-if="!messages.length" class="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <span class="grid h-12 w-12 place-items-center border border-base-300 text-primary">
            <AppIcon name="message" :size="20" />
          </span>
          <p class="display mt-2 text-2xl">Aucun message pour l’instant</p>
          <p class="max-w-xs text-xs leading-relaxed text-base-content/55">
            Lancez la discussion : posez une question ou partagez une astuce.
          </p>
        </div>

        <template v-for="(message, index) in messages" :key="message.id">
          <div
            v-if="isNewDay(message.createdAt, messages[index - 1]?.createdAt)"
            class="mono flex items-center gap-3 text-[10px] uppercase tracking-[0.12em] text-base-content/40"
          >
            <span class="h-px flex-1 bg-base-300" />
            {{ dayLabel(message.createdAt) }}
            <span class="h-px flex-1 bg-base-300" />
          </div>

          <div class="flex flex-col" :class="message.userId === user?.id ? 'items-end' : 'items-start'">
            <div class="flex max-w-[90%] items-start gap-2.5" :class="message.userId === user?.id ? 'flex-row-reverse' : ''">
              <UserAvatar :name="message.pseudo" :src="message.avatarUrl" size="sm" class="mt-0.5" />
              <div class="min-w-0" :class="message.userId === user?.id ? 'text-right' : ''">
                <div
                  class="mono mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] uppercase tracking-[0.08em] text-base-content/45"
                  :class="message.userId === user?.id ? 'justify-end' : ''"
                >
                  <span class="font-semibold text-base-content/70">{{ message.pseudo }}</span>
                  <time :datetime="message.createdAt">{{ formatRelative(message.createdAt) }}</time>
                  <span
                    v-if="message.isHelp"
                    class="inline-flex items-center gap-1 border border-warning/60 px-1.5 py-0.5 text-[9px] text-warning"
                  >
                    <AppIcon name="help" :size="10" />
                    Aide
                  </span>
                  <button
                    v-if="message.canDelete"
                    type="button"
                    class="p-0.5 text-base-content/40 transition-colors hover:text-error"
                    aria-label="Supprimer ce message"
                    @click="messageToDelete = message"
                  >
                    <AppIcon name="trash" :size="12" />
                  </button>
                </div>
                <div
                  class="whitespace-pre-wrap break-words px-3.5 py-2.5 text-left text-sm leading-relaxed"
                  :class="
                    message.userId === user?.id
                      ? 'bg-neutral text-neutral-content'
                      : 'border border-base-300 bg-base-200/40 text-base-content'
                  "
                >
                  {{ message.content }}
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <div v-if="user && !user.emailVerified && !isAdmin" class="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 bg-warning/5 p-4">
        <p class="flex items-start gap-2 text-sm leading-relaxed text-base-content/75">
          <AppIcon name="mail" :size="16" class="mt-0.5 shrink-0 text-warning" />
          <span>Vérifiez votre adresse e-mail pour pouvoir envoyer un message dans cette discussion.</span>
        </p>
        <ResendVerificationButton />
      </div>
      <form v-else class="border-t border-base-300 bg-base-100 p-3 sm:p-4" @submit.prevent="sendMessage">
        <textarea
          ref="inputEl"
          v-model="newMessage"
          rows="2"
          maxlength="1000"
          class="textarea w-full resize-none border-base-300"
          placeholder="Écrire un message public… (Entrée pour envoyer, Maj+Entrée pour une nouvelle ligne)"
          aria-label="Votre message public"
          :disabled="sending"
          @keydown.enter.exact.prevent="sendMessage"
        />
        <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <label class="flex cursor-pointer items-center gap-2 text-sm text-base-content/70">
            <input v-model="isHelp" type="checkbox" class="checkbox checkbox-primary checkbox-sm" :disabled="sending" />
            <span class="inline-flex items-center gap-1.5">
              <AppIcon name="life-buoy" :size="14" />
              Demande d’aide
            </span>
          </label>
          <div class="flex items-center gap-3">
            <span v-if="newMessage.length > 800" class="text-xs text-base-content/45">{{ newMessage.length }} / 1000</span>
            <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="sending || !newMessage.trim()">
              <span v-if="sending" class="loading loading-spinner loading-xs" />
              <AppIcon v-else name="send" :size="14" />
              Envoyer
            </button>
          </div>
        </div>
      </form>
    </div>

    <p class="mono mt-3 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-base-content/40">
      <AppIcon name="globe" :size="12" />
      Messages publics, visibles par tous les membres
    </p>

    <ConfirmDialog
      :open="deleteSectionOpen"
      title="Supprimer cette section ?"
      :message="`« ${section.name} » et tous ses messages seront définitivement supprimés.`"
      confirm-label="Supprimer la section"
      :loading="deletingSection"
      @close="deleteSectionOpen = false"
      @confirm="confirmDeleteSection"
    />

    <ConfirmDialog
      :open="messageToDelete !== null"
      title="Supprimer ce message ?"
      message="Ce message sera retiré définitivement de la discussion."
      confirm-label="Supprimer"
      :loading="deletingMessage"
      @close="messageToDelete = null"
      @confirm="confirmDeleteMessage"
    />
  </div>
</template>
