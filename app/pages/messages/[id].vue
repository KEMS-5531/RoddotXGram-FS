<script setup lang="ts">
import type { DirectMessage, Peer } from '~/types'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const toast = useToast()
const { user, isAdmin } = useAuth()
const { refresh: refreshUnread } = useUnread()
const { load: loadConversations } = useConversations()

const withId = computed(() => (typeof route.query.with === 'string' ? route.query.with.trim() : ''))
const conversationUrl = computed(
  () => `/api/messages/with/${route.params.id}${withId.value ? `?with=${encodeURIComponent(withId.value)}` : ''}`
)

const { data, error } = await useFetch<{ peer: Peer; peer2?: Peer; messages: DirectMessage[] }>(
  () => conversationUrl.value
)

if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Conversation introuvable', fatal: true })
}

const peer = computed(() => data.value!.peer)
const peer2 = computed(() => data.value!.peer2 ?? null)
const messages = computed(() => data.value!.messages)
const pairIncludesMe = computed(
  () =>
    !peer2.value ||
    peer.value.id === user.value?.id ||
    peer2.value.id === user.value?.id
)
const replyTarget = computed(() =>
  peer2.value
    ? peer.value.id === user.value?.id
      ? peer2.value
      : peer.value
    : peer.value
)

useHead({
  title: () =>
    peer2.value
      ? `Conversation ${data.value?.peer.pseudo ?? ''} ↔ ${peer2.value.pseudo}`
      : `Conversation avec ${data.value?.peer.pseudo ?? 'un membre'}`
})

function messageAuthor(message: DirectMessage): Peer {
  if (peer2.value) {
    return message.senderId === peer.value.id ? peer.value : peer2.value
  }
  return peer.value
}

const feedEl = ref<HTMLDivElement | null>(null)
const inputEl = ref<HTMLTextAreaElement | null>(null)
const text = ref('')
const sending = ref(false)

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

let pollTimer: ReturnType<typeof setInterval> | null = null
let destroyed = false
let polling = false

async function poll() {
  if (polling || destroyed) return
  polling = true
  const previousLastId = messages.value[messages.value.length - 1]?.id ?? 0
  try {
    const res = await $fetch<{ peer: Peer; peer2?: Peer; messages: DirectMessage[] }>(
      conversationUrl.value
    )
    if (destroyed) return
    data.value = res
    const newLastId = res.messages[res.messages.length - 1]?.id ?? 0
    if (newLastId !== previousLastId) {
      if (res.messages.some((message) => !message.mine && message.id > previousLastId)) {
        refreshUnread()
      }
      loadConversations(true)
    }
  } catch (e) {
    if (!destroyed && (isApiNotFound(e) || (e as { statusCode?: number }).statusCode === 400)) {
      destroyed = true
      toast.info('Cette conversation n’est plus disponible.')
      await navigateTo('/messages')
    }
  } finally {
    polling = false
  }
}

onMounted(() => {
  scrollToBottom()
  refreshUnread()
  loadConversations(true)
  pollTimer = setInterval(poll, 4000)
  nextTick(() => inputEl.value?.focus())
})

onBeforeUnmount(() => {
  destroyed = true
  if (pollTimer) clearInterval(pollTimer)
})

async function send() {
  if (!pairIncludesMe.value) return
  const content = text.value.trim()
  if (!content || sending.value) return
  sending.value = true
  try {
    const res = await $fetch<{ message: DirectMessage }>('/api/messages', {
      method: 'POST',
      body: { recipientId: replyTarget.value.id, content }
    })
    data.value!.messages.push(res.message)
    text.value = ''
    scrollToBottom(true)
    loadConversations(true)
    inputEl.value?.focus()
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible d’envoyer le message.'))
  } finally {
    sending.value = false
  }
}

async function deleteMessage(message: DirectMessage) {
  if (!window.confirm('Supprimer ce message ?')) return
  try {
    await $fetch(`/api/messages/${message.id}`, { method: 'DELETE' })
    if (data.value) {
      data.value.messages = data.value.messages.filter((item) => item.id !== message.id)
    }
    loadConversations(true)
    toast.success('Message supprimé.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Suppression impossible.'))
  }
}
</script>

<template>
  <div class="flex h-[70dvh] max-h-[760px] min-h-[440px] flex-col">
    <header class="flex items-center gap-3 border-b border-base-300 px-4 py-3 sm:px-5">
      <NuxtLink to="/messages" class="p-1.5 lg:hidden" aria-label="Retour aux conversations">
        <AppIcon name="arrow-left" :size="18" />
      </NuxtLink>
      <UserAvatar :name="peer.pseudo" :src="peer.avatarUrl" size="md" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold sm:text-base">
          <template v-if="peer2">{{ peer.pseudo }} <span class="text-base-content/40">↔</span> {{ peer2.pseudo }}</template>
          <template v-else>{{ peer.pseudo }}</template>
        </p>
        <p class="truncate text-xs text-base-content/55">
          {{ peer2 ? 'Conversation privée entre deux membres' : peer.bio || 'Membre de Roddotxgram' }}
        </p>
      </div>
      <span v-if="peer2" class="mono hidden items-center gap-1.5 border border-accent px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-accent sm:inline-flex">
        <AppIcon name="shield" :size="11" />
        Modération
      </span>
      <span v-else class="mono hidden items-center gap-1.5 border border-base-300 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-base-content/50 sm:inline-flex">
        <AppIcon name="lock" :size="11" />
        Privé
      </span>
    </header>

    <div ref="feedEl" class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
      <div v-if="!messages.length" class="flex h-full flex-col items-center justify-center gap-2 text-center">
        <UserAvatar :name="peer2 ? `${peer.pseudo} ↔ ${peer2.pseudo}` : peer.pseudo" :src="peer.avatarUrl" size="lg" />
        <p class="display mt-2 text-2xl">
          {{ peer2 ? `${peer.pseudo} ↔ ${peer2.pseudo}` : `Écrire à ${peer.pseudo}` }}
        </p>
        <p class="max-w-xs text-xs leading-relaxed text-base-content/55">
          {{
            peer2
              ? 'Aucun message échangé dans cette conversation.'
              : 'Seuls vous deux pouvez voir les messages de cette conversation.'
          }}
        </p>
      </div>

      <template v-for="(message, index) in messages" :key="message.id">
        <div
          v-if="isNewDay(message.createdAt, messages[index - 1]?.createdAt)"
          class="mono flex items-center gap-3 py-1 text-[10px] uppercase tracking-[0.12em] text-base-content/40"
        >
          <span class="h-px flex-1 bg-base-300" />
          {{ dayLabel(message.createdAt) }}
          <span class="h-px flex-1 bg-base-300" />
        </div>

        <div class="flex flex-col" :class="message.mine ? 'items-end' : 'items-start'">
          <div class="flex max-w-[85%] items-end gap-2" :class="message.mine ? 'flex-row-reverse' : 'flex-row'">
            <UserAvatar
              v-if="!message.mine"
              :name="messageAuthor(message).pseudo"
              :src="messageAuthor(message).avatarUrl"
              size="xs"
              class="mb-4"
            />
            <div class="min-w-0">
              <p v-if="peer2 && !message.mine" class="mono mb-1 text-[10px] uppercase tracking-[0.08em] text-base-content/45">
                {{ messageAuthor(message).pseudo }}
              </p>
              <div
                class="whitespace-pre-wrap break-words px-3.5 py-2.5 text-left text-sm leading-relaxed"
                :class="
                  message.mine
                    ? 'bg-neutral text-neutral-content'
                    : 'border border-base-300 bg-base-200/40 text-base-content'
                "
              >
                {{ message.content }}
              </div>
            </div>
          </div>
          <span class="mono mt-1 inline-flex items-center gap-2 px-1 text-[10px] text-base-content/40">
            {{ formatTime(message.createdAt) }}
            <button
              v-if="message.canDelete"
              type="button"
              class="text-base-content/40 transition-colors hover:text-error"
              aria-label="Supprimer ce message privé"
              @click="deleteMessage(message)"
            >
              <AppIcon name="trash" :size="12" />
            </button>
          </span>
        </div>
      </template>
    </div>

    <div v-if="!pairIncludesMe" class="border-t border-base-300 bg-base-200/40 p-4">
      <p class="flex items-start gap-2 text-xs leading-relaxed text-base-content/60">
        <AppIcon name="shield" :size="14" class="mt-0.5 shrink-0 text-accent" />
        <span>Lecture seule : vous consultez cette conversation en tant qu’administrateur. Vous pouvez supprimer les messages.</span>
      </p>
    </div>
    <div v-else-if="user && !user.emailVerified && !isAdmin" class="border-t border-base-300 bg-warning/5 p-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="flex items-start gap-2 text-sm leading-relaxed text-base-content/75">
          <AppIcon name="mail" :size="16" class="mt-0.5 shrink-0 text-warning" />
          <span>Vérifiez votre adresse e-mail pour envoyer un message privé.</span>
        </p>
        <ResendVerificationButton />
      </div>
    </div>
    <form v-else class="flex items-end gap-2 border-t border-base-300 bg-base-100 p-3 sm:p-4" @submit.prevent="send">
      <label for="message-input" class="sr-only">Votre message</label>
      <textarea
        id="message-input"
        ref="inputEl"
        v-model="text"
        rows="1"
        maxlength="1000"
        class="textarea max-h-32 min-h-[44px] flex-1 resize-none border-base-300 py-2.5"
        placeholder="Écrivez votre message…"
        :disabled="sending"
        @keydown.enter.exact.prevent="send"
      />
      <button
        type="submit"
        class="btn btn-neutral btn-square"
        :disabled="sending || !text.trim()"
        aria-label="Envoyer le message"
      >
        <span v-if="sending" class="loading loading-spinner loading-sm" />
        <AppIcon v-else name="send" :size="17" />
      </button>
    </form>
  </div>
</template>
