<script setup lang="ts">
import type { PublicUser } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Messages' })

const route = useRoute()
const { user, isAdmin } = useAuth()
const { conversations, loading, search, load } = useConversations()
const { refresh: refreshUnread } = useUnread()

await load()

const hasActive = computed(() => Boolean(route.params.id))

const newOpen = ref(false)
const newSearch = ref('')
const newUsers = ref<PublicUser[]>([])
const searching = ref(false)
const searchError = ref('')

let timer: ReturnType<typeof setInterval> | null = null
let searchTimer: ReturnType<typeof setTimeout> | null = null
let conversationSearchTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  timer = setInterval(async () => {
    await load(true)
    await refreshUnread()
  }, 5000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (searchTimer) clearTimeout(searchTimer)
  if (conversationSearchTimer) clearTimeout(conversationSearchTimer)
})

watch(search, () => {
  if (conversationSearchTimer) clearTimeout(conversationSearchTimer)
  conversationSearchTimer = setTimeout(() => {
    load()
  }, 250)
})

watch(
  () => route.fullPath,
  async () => {
    if (route.path.startsWith('/messages')) {
      await load(true)
      await refreshUnread()
    }
  }
)

async function fetchUsers() {
  searching.value = true
  searchError.value = ''
  try {
    const res = await $fetch<{ users: PublicUser[] }>('/api/users', {
      query: { search: newSearch.value.trim() }
    })
    newUsers.value = res.users
  } catch (e) {
    searchError.value = apiErrorText(e, 'Impossible de charger les membres.')
  } finally {
    searching.value = false
  }
}

async function openNew() {
  newOpen.value = true
  newSearch.value = ''
  await fetchUsers()
}

watch(newSearch, () => {
  if (!newOpen.value) return
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(fetchUsers, 250)
})

function startConversation(person: PublicUser) {
  newOpen.value = false
  navigateTo(`/messages/${person.id}`)
}

function conversationLink(conversation: { userId: number; otherUserId?: number }) {
  return conversation.otherUserId
    ? `/messages/${conversation.userId}?with=${conversation.otherUserId}`
    : `/messages/${conversation.userId}`
}

function isActiveConversation(conversation: { userId: number; otherUserId?: number }) {
  if (isAdmin.value && conversation.otherUserId) {
    return (
      route.path === `/messages/${conversation.userId}` &&
      String(route.query.with ?? '') === String(conversation.otherUserId)
    )
  }
  return route.params.id === String(conversation.userId)
}
</script>

<template>
  <div>
    <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="eyebrow">Échanges privés</p>
        <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Messages</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">
          <template v-if="isAdmin">
            Vue administrateur : toutes les conversations privées du site sont visibles et modérables.
          </template>
          <template v-else>
            Vos conversations privées avec les autres membres. Seuls vous deux voyez ce qui s’écrit ici.
          </template>
        </p>
      </div>
      <button type="button" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto" @click="openNew">
        <AppIcon name="plus" :size="15" />
        Nouveau message
      </button>
    </div>

    <div class="mt-9 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside :class="hasActive ? 'hidden lg:block' : 'block'">
        <div class="border border-base-300">
          <div class="flex items-center justify-between border-b border-base-300 px-4 py-3">
            <p class="eyebrow">Conversations</p>
            <span class="mono text-[10px] text-base-content/45">{{ conversations.length }}</span>
          </div>

          <div class="relative border-b border-base-300 px-4 py-2.5">
            <AppIcon name="search" :size="13" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="search"
              type="search"
              class="field w-full pl-5 text-sm"
              placeholder="Rechercher une personne ou un message…"
              aria-label="Rechercher une conversation ou un message"
            />
          </div>

          <div class="max-h-[58vh] overflow-y-auto">
            <div v-if="loading" class="space-y-2 p-3">
              <div v-for="i in 4" :key="i" class="flex animate-pulse items-center gap-3 p-2">
                <div class="h-8 w-8 shrink-0 bg-base-200" />
                <div class="flex-1 space-y-2">
                  <div class="h-3 w-1/2 bg-base-200" />
                  <div class="h-2.5 w-4/5 bg-base-200" />
                </div>
              </div>
            </div>

            <div v-else-if="!conversations.length" class="px-4 py-10 text-center">
              <AppIcon :name="search.trim() ? 'search' : 'message'" :size="22" class="mx-auto text-base-content/30" />
              <p class="mt-3 text-sm font-medium">
                {{ search.trim() ? 'Aucun résultat' : 'Aucune conversation' }}
              </p>
              <p class="mt-1 text-xs leading-relaxed text-base-content/55">
                {{
                  search.trim()
                    ? 'Aucune conversation ne correspond à votre recherche.'
                    : 'Écrivez à un membre pour démarrer un échange privé.'
                }}
              </p>
              <button v-if="!search.trim()" type="button" class="btn btn-outline btn-xs mt-4 gap-1.5" @click="openNew">
                <AppIcon name="plus" :size="13" />
                Nouveau message
              </button>
            </div>

            <nav v-else aria-label="Liste des conversations" class="divide-y divide-base-300">
              <NuxtLink
                v-for="conversation in conversations"
                :key="conversation.key ?? conversation.userId"
                :to="conversationLink(conversation)"
                class="flex items-center gap-3 border-l-2 px-4 py-3 transition-colors"
                :class="isActiveConversation(conversation) ? 'border-l-accent bg-base-200/60' : 'border-l-transparent hover:bg-base-200/40'"
              >
                <UserAvatar :name="conversation.pseudo" :src="conversation.avatarUrl" size="sm" />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="truncate text-sm font-medium">{{ conversation.pseudo }}</span>
                    <span class="mono shrink-0 text-[10px] text-base-content/40">{{ formatRelative(conversation.lastAt) }}</span>
                  </div>
                  <div class="mt-0.5 flex items-center justify-between gap-2">
                    <p class="truncate text-xs text-base-content/55">
                      <span v-if="conversation.lastSenderId === user?.id" class="text-base-content/40">Vous : </span>
                      {{ conversation.lastMessage }}
                      <span v-if="isAdmin && conversation.participants" class="sr-only">
                        Conversation entre {{ conversation.participants.map((p) => p.pseudo).join(' et ') }}
                      </span>
                    </p>
                    <span
                      v-if="conversation.unreadCount > 0"
                      class="mono shrink-0 border border-accent px-1.5 py-0.5 text-[9px] leading-none text-accent"
                    >
                      {{ conversation.unreadCount > 99 ? '99+' : conversation.unreadCount }}
                    </span>
                  </div>
                </div>
              </NuxtLink>
            </nav>
          </div>
        </div>
      </aside>

      <section :class="hasActive ? 'block' : 'hidden lg:block'">
        <div class="border border-base-300">
          <NuxtPage :key="route.fullPath" />
        </div>
      </section>
    </div>

    <AppModal
      :open="newOpen"
      title="Nouveau message"
      subtitle="Choisissez un membre pour commencer une conversation privée."
      max-width="max-w-lg"
      @close="newOpen = false"
    >
      <input
        v-model="newSearch"
        type="search"
        class="field"
        placeholder="Rechercher un pseudo…"
        aria-label="Rechercher un membre"
      />

      <div class="mt-5 max-h-80 overflow-y-auto">
        <div v-if="searching" class="flex items-center justify-center gap-2 py-8 text-sm text-base-content/55">
          <span class="loading loading-spinner loading-sm" />
          Chargement des membres…
        </div>
        <div v-else-if="searchError" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
          {{ searchError }}
        </div>
        <div v-else-if="!newUsers.length" class="py-8 text-center">
          <p class="text-sm font-medium">Aucun membre trouvé</p>
          <p class="mt-1 text-xs text-base-content/55">Essayez un autre pseudo.</p>
        </div>
        <ul v-else class="divide-y divide-base-300 border-y border-base-300">
          <li v-for="person in newUsers" :key="person.id">
            <button
              type="button"
              class="flex w-full items-center gap-3 px-1 py-3 text-left transition-colors hover:bg-base-200/50"
              @click="startConversation(person)"
            >
              <UserAvatar :name="person.pseudo" :src="person.avatarUrl" size="sm" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm font-medium">{{ person.pseudo }}</span>
                <span class="block truncate text-xs text-base-content/55">
                  {{ person.bio || 'Pas encore de biographie.' }}
                </span>
              </span>
              <AppIcon name="chevron-right" :size="15" class="text-base-content/35" />
            </button>
          </li>
        </ul>
      </div>
    </AppModal>
  </div>
</template>
