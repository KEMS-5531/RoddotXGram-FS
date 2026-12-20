<script setup lang="ts">
import type { CommunitySearchMessage, Section } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Communauté' })

const toast = useToast()
const { user, isAdmin } = useAuth()
const { data, refresh } = await useFetch<{ sections: Section[] }>('/api/community/sections')
const sections = computed(() => data.value?.sections ?? [])

const search = ref('')
const category = ref('Toutes')
const messageResults = ref<CommunitySearchMessage[]>([])
const searchingMessages = ref(false)
let searchTimer: ReturnType<typeof setTimeout> | null = null
let searchSeq = 0

watch(search, (value) => {
  if (searchTimer) clearTimeout(searchTimer)
  const q = value.trim()
  if (q.length < 2) {
    messageResults.value = []
    searchingMessages.value = false
    return
  }
  searchTimer = setTimeout(async () => {
    const seq = ++searchSeq
    searchingMessages.value = true
    try {
      const res = await $fetch<{ messages: CommunitySearchMessage[] }>('/api/community/search', {
        query: { q }
      })
      if (seq === searchSeq) messageResults.value = res.messages
    } catch {
      if (seq === searchSeq) messageResults.value = []
    } finally {
      if (seq === searchSeq) searchingMessages.value = false
    }
  }, 250)
})

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer)
})

const categories = computed(() => [
  'Toutes',
  ...Array.from(new Set(sections.value.map((section) => section.category)))
])

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return sections.value.filter((section) => {
    if (category.value !== 'Toutes' && section.category !== category.value) return false
    if (!query) return true
    return [section.name, section.description, section.category, section.creatorPseudo ?? 'Équipe Roddotxgram'].some(
      (value) => value.toLowerCase().includes(query)
    )
  })
})

const totalMessages = computed(() => sections.value.reduce((sum, section) => sum + section.messageCount, 0))

const createOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const form = reactive({
  name: '',
  category: SECTION_CATEGORIES[0] ?? 'Général',
  description: ''
})

function openCreate() {
  createError.value = ''
  form.name = ''
  form.category = SECTION_CATEGORIES[0] ?? 'Général'
  form.description = ''
  createOpen.value = true
}

async function createSection() {
  if (creating.value) return
  createError.value = ''
  if (form.name.trim().length < 3) {
    createError.value = 'Le nom de la section doit contenir au moins 3 caractères.'
    return
  }
  creating.value = true
  try {
    const res = await $fetch<{ section: Section }>('/api/community/sections', {
      method: 'POST',
      body: {
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim()
      }
    })
    await refresh()
    createOpen.value = false
    toast.success('Section créée. Lancez la discussion.')
    await navigateTo(`/communaute/${res.section.id}`)
  } catch (e) {
    createError.value = apiErrorText(e, 'Impossible de créer la section.')
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div>
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="eyebrow">Entraide publique · {{ sections.length }} section{{ sections.length > 1 ? 's' : '' }} · {{ totalMessages }} message{{ totalMessages > 1 ? 's' : '' }}</p>
        <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Communauté</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">
          Posez vos questions, partagez vos astuces et créez vos propres espaces de discussion pour réviser ensemble.
        </p>
      </div>
      <button type="button" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto" @click="openCreate">
        <AppIcon :name="user?.emailVerified || isAdmin ? 'plus' : 'lock'" :size="15" />
        Créer une section
      </button>
    </div>

    <div class="mt-9 flex flex-col gap-4 border-y border-base-300 py-5 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative w-full lg:w-80">
        <AppIcon name="search" :size="14" class="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input
          v-model="search"
          type="search"
          class="field w-full pl-6 text-sm"
          placeholder="Rechercher une section ou un message…"
          aria-label="Rechercher une section ou un message"
        />
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="item in categories"
          :key="item"
          type="button"
          class="border px-2.5 py-1 text-xs transition-colors"
          :class="category === item ? 'border-base-content bg-base-content text-base-100' : 'border-base-300 text-base-content/60 hover:border-base-content/40 hover:text-base-content'"
          :aria-pressed="category === item"
          @click="category = item"
        >
          {{ item }}
        </button>
      </div>
    </div>

    <section v-if="search.trim().length >= 2" class="mt-7 border border-base-300">
      <div class="flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3">
        <p class="eyebrow">Messages trouvés</p>
        <span v-if="searchingMessages" class="loading loading-spinner loading-xs" />
        <span v-else class="mono text-[10px] text-base-content/45">{{ messageResults.length }}</span>
      </div>
      <div v-if="searchingMessages && !messageResults.length" class="px-4 py-5 text-sm text-base-content/55">
        Recherche dans les discussions…
      </div>
      <div v-else-if="!messageResults.length" class="px-4 py-5 text-sm text-base-content/55">
        Aucun message ne contient « {{ search.trim() }} ».
      </div>
      <ul v-else class="divide-y divide-base-300">
        <li v-for="message in messageResults" :key="message.id">
          <NuxtLink
            :to="`/communaute/${message.sectionId}`"
            class="block px-4 py-3.5 transition-colors hover:bg-base-200/50"
          >
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span class="text-xs font-semibold">{{ message.pseudo }}</span>
              <span class="text-base-content/25">·</span>
              <span class="mono text-[10px] uppercase tracking-[0.1em] text-primary">{{ message.sectionName }}</span>
              <span class="text-base-content/25">·</span>
              <span class="mono text-[10px] text-base-content/40">{{ formatRelative(message.createdAt) }}</span>
              <span v-if="message.isHelp" class="mono border border-warning/60 px-1.5 py-0.5 text-[9px] uppercase text-warning">Aide</span>
            </div>
            <p class="mt-1.5 line-clamp-2 text-sm leading-relaxed text-base-content/70">{{ message.content }}</p>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <div v-if="filtered.length" class="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <NuxtLink
        v-for="section in filtered"
        :key="section.id"
        :to="`/communaute/${section.id}`"
        class="group flex flex-col border border-base-300 bg-base-100 p-5 transition-colors hover:border-base-content/40"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="badge badge-sm border-0 text-[10px] font-semibold uppercase tracking-wider" :class="categoryTone(section.category)">
            {{ section.category }}
          </span>
          <span v-if="section.createdBy === null" class="mono inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
            <AppIcon name="shield" :size="11" />
            Officiel
          </span>
          <span v-else-if="section.isOwner" class="mono text-[10px] uppercase tracking-[0.1em] text-primary">Votre section</span>
          <span v-else-if="section.canModerate" class="mono text-[10px] uppercase tracking-[0.1em] text-accent">Modération</span>
        </div>

        <h2 class="display mt-3 text-xl leading-snug transition-colors group-hover:text-primary">{{ section.name }}</h2>
        <p class="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-base-content/60">
          {{ section.description || 'Aucune description pour cette section.' }}
        </p>

        <div class="mt-5 flex items-center justify-between gap-3 border-t border-base-300 pt-4">
          <span class="inline-flex min-w-0 items-center gap-2 text-xs text-base-content/60">
            <UserAvatar :name="section.creatorPseudo || 'Équipe Roddotxgram'" :src="section.creatorAvatarUrl" size="xs" />
            <span class="truncate">{{ section.creatorPseudo || 'Équipe Roddotxgram' }}</span>
          </span>
          <span class="mono inline-flex shrink-0 items-center gap-3 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
            <span>{{ section.messageCount }} msg</span>
            <span>{{ formatRelative(section.lastMessageAt || section.createdAt) }}</span>
          </span>
        </div>
      </NuxtLink>
    </div>

    <div v-else class="mt-7 border border-dashed border-base-300 px-6 py-14 text-center">
      <p class="display text-2xl">
        {{ sections.length ? 'Aucune section ne correspond à votre recherche' : 'Aucune section pour le moment' }}
      </p>
      <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
        {{
          sections.length
            ? 'Essayez un autre mot-clé ou une autre catégorie.'
            : 'Créez la première section et invitez la communauté à échanger.'
        }}
      </p>
      <div class="mt-5 flex flex-wrap justify-center gap-2">
        <button
          v-if="sections.length"
          type="button"
          class="btn btn-outline btn-sm"
          @click="search = ''; category = 'Toutes'"
        >
          Réinitialiser les filtres
        </button>
        <button type="button" class="btn btn-neutral btn-sm gap-2" @click="openCreate">
          <AppIcon name="plus" :size="14" />
          Créer une section
        </button>
      </div>
    </div>

    <AppModal
      :open="createOpen"
      title="Créer une section"
      subtitle="Un espace public pour échanger, poser des questions et s’entraider."
      @close="createOpen = false"
    >
      <div v-if="user && !user.emailVerified && !isAdmin" class="space-y-4">
        <div class="flex items-start gap-3 border border-warning/50 border-l-2 border-l-warning bg-warning/5 px-4 py-3">
          <AppIcon name="mail" :size="17" class="mt-0.5 shrink-0 text-warning" />
          <div class="space-y-1 text-sm leading-relaxed text-base-content/75">
            <p class="font-medium text-base-content">Vérifiez votre adresse e-mail pour créer une section.</p>
            <p class="text-xs text-base-content/60">
              La création de discussions communautaires est réservée aux comptes dont l’adresse e-mail est confirmée.
            </p>
          </div>
        </div>
        <ResendVerificationButton />
      </div>
      <form v-else class="space-y-5" novalidate @submit.prevent="createSection">
        <div v-if="createError" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
          {{ createError }}
        </div>

        <div>
          <label for="section-name" class="label-mono">Nom de la section</label>
          <input
            id="section-name"
            v-model="form.name"
            type="text"
            maxlength="60"
            class="field mt-2"
            placeholder="ex. Révisions d’algèbre ou Python débutant"
            :disabled="creating"
          />
        </div>

        <div>
          <label for="section-category" class="label-mono">Catégorie</label>
          <select id="section-category" v-model="form.category" class="select mt-2 w-full border-base-300" :disabled="creating">
            <option v-for="item in SECTION_CATEGORIES" :key="item" :value="item">{{ item }}</option>
          </select>
        </div>

        <div>
          <label for="section-description" class="label-mono">Description <span class="normal-case tracking-normal text-base-content/40">(optionnel)</span></label>
          <textarea
            id="section-description"
            v-model="form.description"
            rows="3"
            maxlength="300"
            class="textarea mt-2 w-full resize-none border-base-300"
            placeholder="À quoi sert cette section ? Quelles discussions y sont les bienvenues ?"
            :disabled="creating"
          />
          <p class="mt-1.5 text-right text-xs text-base-content/45">{{ form.description.length }} / 300</p>
        </div>

        <div class="flex justify-end gap-2 border-t border-base-300 pt-5">
          <button type="button" class="btn btn-ghost btn-sm" :disabled="creating" @click="createOpen = false">
            Annuler
          </button>
          <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="creating">
            <span v-if="creating" class="loading loading-spinner loading-xs" />
            Créer la section
          </button>
        </div>
      </form>
    </AppModal>
  </div>
</template>
