<script setup lang="ts">
import type { LessonDetail } from '~/types'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const { user, isAdmin } = useAuth()
const toast = useToast()

const { data, error, refresh, pending } = await useFetch<{ lesson: LessonDetail }>(() => `/api/lessons/${route.params.id}`)

const lesson = computed(() => data.value?.lesson ?? null)
const lessonId = computed(() => lesson.value?.id)

useHead({ title: computed(() => lesson.value?.title ?? 'Leçon') })

const isOwner = computed(
  () => isAdmin.value || (!!lesson.value?.isCustom && lesson.value?.createdBy === user.value?.id)
)
const canContribute = computed(
  () => !!lesson.value && (isAdmin.value || !lesson.value.isCustom || isOwner.value)
)
const enrolled = computed(() => !!lesson.value?.enrolled)

type TabKey = 'apercu' | 'chapitres' | 'roadmap' | 'docs' | 'videos' | 'fiches'

const tabs = computed(() => {
  const l = lesson.value
  if (!l) return []
  return [
    { key: 'apercu' as TabKey, label: 'Aperçu', count: null as number | null },
    { key: 'chapitres' as TabKey, label: 'Chapitres', count: l.chapters.length },
    { key: 'roadmap' as TabKey, label: 'Feuille de route', count: l.roadmap.length },
    { key: 'docs' as TabKey, label: 'Documentation', count: l.docs.length },
    { key: 'videos' as TabKey, label: 'Vidéos', count: l.videos.length },
    { key: 'fiches' as TabKey, label: 'Fiches', count: l.archives.length }
  ]
})

const validTabs: TabKey[] = ['apercu', 'chapitres', 'roadmap', 'docs', 'videos', 'fiches']
const initialTab = typeof route.query.tab === 'string' && validTabs.includes(route.query.tab as TabKey) ? (route.query.tab as TabKey) : 'apercu'
const activeTab = ref<TabKey>(initialTab)

const selectedChapterId = ref<number | null>(null)
const selectedChapter = computed(() => {
  const l = lesson.value
  if (!l) return null
  return l.chapters.find((c) => c.id === selectedChapterId.value) ?? l.chapters[0] ?? null
})
const selectedChapterIndex = computed(() => {
  const l = lesson.value
  if (!l || !selectedChapter.value) return -1
  return l.chapters.findIndex((c) => c.id === selectedChapter.value?.id)
})

watch(
  () => lesson.value?.chapters,
  (chapters) => {
    if (!chapters || chapters.length === 0) return
    const fromQuery = Number(route.query.chapter)
    if (selectedChapterId.value && chapters.some((c) => c.id === selectedChapterId.value)) return
    const queryChapter = chapters.find((c) => c.id === fromQuery)
    selectedChapterId.value = queryChapter?.id ?? chapters[0].id
  },
  { immediate: true }
)

function selectChapter(id: number) {
  selectedChapterId.value = id
  activeTab.value = 'chapitres'
}

const busy = ref(false)

async function enroll() {
  if (busy.value || !lesson.value) return
  busy.value = true
  try {
    await $fetch(`/api/lessons/${lessonId.value}/enroll`, { method: 'POST' })
    await refresh()
    toast.success('Leçon ajoutée à votre parcours.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible de rejoindre cette leçon.'))
  } finally {
    busy.value = false
  }
}

async function leaveOrDelete() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    if (isOwner.value) {
      await $fetch(`/api/lessons/${lessonId.value}`, { method: 'DELETE' })
      toast.success('Leçon supprimée.')
      await navigateTo('/lecons')
      return
    }
    const res = await $fetch<{ deleted?: boolean }>(`/api/lessons/${lessonId.value}/enroll`, { method: 'DELETE' })
    if (res.deleted) {
      toast.success('Leçon supprimée.')
      await navigateTo('/lecons')
      return
    }
    await refresh()
    toast.info('Leçon retirée de votre parcours.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Action impossible.'))
  } finally {
    busy.value = false
  }
}

const confirmOpen = ref(false)
const confirmState = ref({ title: '', message: '', confirmLabel: 'Confirmer', run: async () => {} })

function askLeave() {
  if (!lesson.value) return
  const deleting = isOwner.value
  confirmState.value = {
    title: deleting ? 'Supprimer cette leçon ?' : 'Retirer cette leçon ?',
    message: deleting
      ? 'La leçon, ses chapitres, sa feuille de route et ses contenus seront définitivement supprimés.'
      : 'La leçon disparaîtra de votre tableau de bord. Votre historique de progression reste enregistré si vous la rejoignez plus tard.',
    confirmLabel: deleting ? 'Supprimer' : 'Retirer',
    run: async () => {
      await leaveOrDelete()
    }
  }
  confirmOpen.value = true
}

async function toggleChapter(chapterId: number, done: boolean) {
  if (!lesson.value) return
  if (!enrolled.value && !isAdmin.value) {
    toast.info('Ajoutez d’abord la leçon à votre parcours pour suivre votre progression.')
    return
  }
  try {
    await $fetch(`/api/lessons/${lessonId.value}/progress`, {
      method: 'POST',
      body: { kind: 'chapter', itemId: chapterId, done }
    })
    await refresh()
    if (done) toast.success('Chapitre marqué comme lu.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible de mettre à jour la progression.'))
  }
}

async function toggleStep(stepId: number, done: boolean) {
  if (!lesson.value) return
  if (!enrolled.value && !isAdmin.value) {
    toast.info('Ajoutez d’abord la leçon à votre parcours pour suivre votre progression.')
    return
  }
  try {
    await $fetch(`/api/lessons/${lessonId.value}/progress`, {
      method: 'POST',
      body: { kind: 'roadmap', itemId: stepId, done }
    })
    await refresh()
    if (done) toast.success('Étape validée.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Impossible de mettre à jour la progression.'))
  }
}

type AddKind = 'chapters' | 'roadmap' | 'docs' | 'videos' | 'archives'

const addKind = ref<AddKind | null>(null)
const addOpen = computed(() => addKind.value !== null)
const addBusy = ref(false)
const addError = ref('')
const addForm = reactive({
  title: '',
  description: '',
  content: '',
  url: '',
  durationMin: 15,
  duration: '',
  kind: 'zip',
  sizeLabel: ''
})

const addTitle = computed(() => {
  switch (addKind.value) {
    case 'chapters':
      return 'Ajouter un chapitre'
    case 'roadmap':
      return 'Ajouter une étape'
    case 'docs':
      return 'Ajouter une documentation'
    case 'videos':
      return 'Ajouter une vidéo'
    case 'archives':
      return 'Ajouter une fiche'
    default:
      return ''
  }
})

const addSubtitle = computed(() => {
  switch (addKind.value) {
    case 'chapters':
      return 'Le chapitre s’ajoute à la fin de la leçon.'
    case 'roadmap':
      return 'L’étape s’ajoute à la fin de la feuille de route.'
    case 'docs':
      return 'Une fiche de lecture ou une documentation textuelle pour la leçon.'
    case 'videos':
      return 'Un lien vers une vidéo pertinente (YouTube, plateforme, etc.).'
    case 'archives':
      return 'Un fichier ou un lien à télécharger (archive ZIP, PDF, fiche).'
    default:
      return ''
  }
})

function openAdd(kind: AddKind) {
  addError.value = ''
  Object.assign(addForm, {
    title: '',
    description: '',
    content: '',
    url: '',
    durationMin: 15,
    duration: '',
    kind: 'zip',
    sizeLabel: ''
  })
  addKind.value = kind
}

function closeConfirm() {
  confirmOpen.value = false
}

async function runConfirm() {
  if (busy.value) return
  await confirmState.value.run()
  confirmOpen.value = false
}

async function submitAdd() {
  if (addBusy.value || !addKind.value || !lesson.value) return
  addError.value = ''
  if (addForm.title.trim().length < 2) {
    addError.value = 'Le titre doit contenir au moins 2 caractères.'
    return
  }
  if (['docs', 'videos', 'archives'].includes(addKind.value) && !addForm.url.trim()) {
    addError.value = 'Indiquez un lien valide.'
    return
  }
  addBusy.value = true
  try {
    await $fetch(`/api/lessons/${lessonId.value}/items/${addKind.value}`, {
      method: 'POST',
      body: {
        title: addForm.title.trim(),
        description: addForm.description.trim(),
        content: addForm.content,
        url: addForm.url.trim(),
        durationMin: Number(addForm.durationMin),
        duration: addForm.duration.trim(),
        kind: addForm.kind,
        sizeLabel: addForm.sizeLabel.trim()
      }
    })
    addKind.value = null
    await refresh()
    toast.success('Contenu ajouté à la leçon.')
  } catch (e) {
    addError.value = apiErrorText(e, 'Impossible d’ajouter ce contenu.')
  } finally {
    addBusy.value = false
  }
}

async function deleteItem(kind: Exclude<AddKind, 'chapters' | 'roadmap'>, itemId: number, label: string) {
  if (!lesson.value) return
  if (!window.confirm(`Supprimer « ${label} » ?`)) return
  try {
    await $fetch(`/api/lessons/${lessonId.value}/items/${kind}/${itemId}`, { method: 'DELETE' })
    await refresh()
    toast.success('Contenu supprimé.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Suppression impossible.'))
  }
}

async function deleteChapterOrStep(kind: 'chapters' | 'roadmap', itemId: number, label: string) {
  if (!lesson.value) return
  if (!window.confirm(`Supprimer « ${label} » ? Cette action est définitive.`)) return
  try {
    await $fetch(`/api/lessons/${lessonId.value}/items/${kind}/${itemId}`, { method: 'DELETE' })
    await refresh()
    toast.success('Élément supprimé.')
  } catch (e) {
    toast.error(apiErrorText(e, 'Suppression impossible.'))
  }
}

function embedUrl(url: string): string | null {
  try {
    const u = new URL(url)
    if (u.hostname === 'youtu.be') return `https://www.youtube.com/embed/${u.pathname.slice(1)}`
    if (u.hostname.endsWith('youtube.com')) {
      const v = u.searchParams.get('v')
      if (v) return `https://www.youtube.com/embed/${v}`
      if (u.pathname.startsWith('/embed/')) return url
    }
    if (u.hostname.endsWith('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean)[0]
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`
    }
  } catch {
    return null
  }
  return null
}

const openDocId = ref<number | null>(null)

function nextChapter() {
  const l = lesson.value
  if (!l) return
  const idx = selectedChapterIndex.value
  if (idx >= 0 && idx < l.chapters.length - 1) selectedChapterId.value = l.chapters[idx + 1].id
}

function prevChapter() {
  const l = lesson.value
  if (!l) return
  const idx = selectedChapterIndex.value
  if (idx > 0) selectedChapterId.value = l.chapters[idx - 1].id
}

</script>

<template>
  <div>
    <div v-if="error" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-6 text-sm text-error">
      <p class="font-medium">Cette leçon est introuvable ou ne vous est pas accessible.</p>
      <NuxtLink to="/lecons" class="btn btn-outline btn-sm mt-4">Retour au catalogue</NuxtLink>
    </div>

    <div v-else-if="pending && !lesson" class="grid animate-pulse gap-4">
      <div class="h-10 w-1/3 bg-base-200" />
      <div class="h-16 w-2/3 bg-base-200" />
      <div class="h-32 bg-base-200" />
    </div>

    <template v-else-if="lesson">
      <NuxtLink to="/lecons" class="mono inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-base-content/45 transition-colors hover:text-base-content">
        <AppIcon name="arrow-left" :size="13" />
        Catalogue
      </NuxtLink>

      <header class="mt-5 border-b border-base-300 pb-8">
        <div class="flex flex-wrap items-center gap-2">
          <span class="eyebrow">{{ lesson.domain }}</span>
          <span class="text-base-content/25">·</span>
          <span class="mono text-[10px] uppercase tracking-[0.13em] text-base-content/45">{{ lesson.level }}</span>
          <span v-if="lesson.isCustom" class="badge badge-outline">Leçon perso</span>
          <span v-if="lesson.enrolled && lesson.progress === 100 && lesson.chapterCount + lesson.roadmapCount > 0" class="badge badge-outline badge-success">Terminée</span>
        </div>

        <div class="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <h1 class="display text-4xl leading-[1.06] sm:text-5xl">{{ lesson.title }}</h1>
            <p v-if="lesson.tagline" class="display-italic mt-4 max-w-2xl text-xl leading-snug text-base-content/60">{{ lesson.tagline }}</p>
            <p v-if="lesson.description" class="mt-4 max-w-2xl text-sm leading-relaxed text-base-content/65">{{ lesson.description }}</p>
            <div class="mono mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] uppercase tracking-[0.11em] text-base-content/45">
              <span>{{ lesson.chapterCount }} chapitres</span>
              <span>{{ lesson.roadmapCount }} étapes</span>
              <span>{{ lesson.docCount }} docs</span>
              <span>{{ lesson.videoCount }} vidéos</span>
              <span>{{ lesson.archiveCount }} fiches</span>
              <span>{{ lesson.duration }}</span>
              <span v-if="lesson.createdByPseudo">par {{ lesson.createdByPseudo }}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 lg:justify-end">
            <template v-if="!enrolled">
              <button
                v-if="isAdmin"
                type="button"
                class="btn btn-outline btn-sm gap-2 text-error hover:bg-error/10"
                :disabled="busy"
                @click="askLeave"
              >
                <AppIcon name="trash" :size="14" />
                Supprimer la leçon
              </button>
              <button type="button" class="btn btn-neutral gap-2" :disabled="busy || (lesson.isCustom && !isAdmin)" @click="enroll">
                <span v-if="busy" class="loading loading-spinner loading-xs" />
                <AppIcon v-else name="plus" :size="15" />
                {{ lesson.isCustom && !isAdmin ? 'Votre leçon' : 'Commencer la leçon' }}
              </button>
            </template>
            <template v-else>
              <button type="button" class="btn btn-outline btn-sm gap-2" :disabled="busy" @click="askLeave">
                <AppIcon :name="isOwner ? 'trash' : 'x'" :size="14" />
                {{ isOwner ? 'Supprimer la leçon' : 'Retirer' }}
              </button>
            </template>
          </div>
        </div>

        <div v-if="enrolled" class="mt-7 grid gap-4 sm:grid-cols-2">
          <div>
            <div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45">
              <span>Chapitres lus</span>
              <span>{{ lesson.chapterDone }} / {{ lesson.chapterCount }} · {{ lesson.chapterProgress }} %</span>
            </div>
            <div class="mt-1.5 h-1 w-full bg-base-300">
              <div class="h-full bg-primary transition-all" :style="{ width: `${lesson.chapterProgress}%` }" />
            </div>
          </div>
          <div>
            <div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45">
              <span>Feuille de route</span>
              <span>{{ lesson.roadmapDone }} / {{ lesson.roadmapCount }} · {{ lesson.roadmapProgress }} %</span>
            </div>
            <div class="mt-1.5 h-1 w-full bg-base-300">
              <div class="h-full bg-accent transition-all" :style="{ width: `${lesson.roadmapProgress}%` }" />
            </div>
          </div>
        </div>
      </header>

      <div v-if="!enrolled && !lesson.isCustom" class="mt-6 flex flex-wrap items-center justify-between gap-3 border border-base-300 bg-base-200/40 px-4 py-3">
        <p class="text-sm text-base-content/70">
          Cette leçon n’est pas encore dans votre parcours. Rejoignez-la pour cocher les chapitres et suivre les étapes.
        </p>
        <button type="button" class="btn btn-neutral btn-sm gap-2" :disabled="busy" @click="enroll">
          <AppIcon name="plus" :size="14" />
          Rejoindre la leçon
        </button>
      </div>

      <nav class="mt-8 flex gap-1 overflow-x-auto border-b border-base-300" aria-label="Sections de la leçon">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="-mb-px shrink-0 border-b-2 px-3 py-3 text-sm transition-colors sm:px-4"
          :class="activeTab === tab.key ? 'border-base-content font-semibold text-base-content' : 'border-transparent text-base-content/55 hover:text-base-content'"
          :aria-current="activeTab === tab.key ? 'page' : undefined"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
          <span v-if="tab.count !== null" class="mono ml-1.5 text-[10px] text-base-content/40">{{ tab.count }}</span>
        </button>
      </nav>

      <!-- Aperçu -->
      <section v-if="activeTab === 'apercu'" class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)] lg:gap-14">
        <div>
          <h2 class="display text-3xl">Ce que vous allez apprendre</h2>
          <p class="mt-4 text-sm leading-relaxed text-base-content/70">
            {{ lesson.description || lesson.tagline }}
          </p>

          <h3 class="eyebrow mt-10">Les chapitres</h3>
          <ol class="mt-4 divide-y divide-base-300 border-y border-base-300">
            <li v-for="(chapter, i) in lesson.chapters" :key="chapter.id">
              <button type="button" class="flex w-full items-start gap-4 py-4 text-left transition-colors hover:text-primary" @click="selectChapter(chapter.id)">
                <span class="mono mt-1 w-6 shrink-0 text-xs text-base-content/40">{{ String(i + 1).padStart(2, '0') }}</span>
                <span class="min-w-0 flex-1">
                  <span class="block font-medium leading-snug">{{ chapter.title }}</span>
                  <span v-if="chapter.summary" class="mt-1 block text-sm leading-relaxed text-base-content/60">{{ chapter.summary }}</span>
                </span>
                <span class="mono mt-1 shrink-0 text-[10px] uppercase tracking-[0.1em] text-base-content/40">{{ chapter.durationMin }} min</span>
              </button>
            </li>
          </ol>
        </div>

        <aside class="space-y-8">
          <div class="border border-base-300 p-5">
            <p class="eyebrow">Commencer</p>
            <p class="display mt-2 text-2xl">{{ lesson.chapters[0]?.title ?? 'Aucun chapitre pour le moment' }}</p>
            <button
              v-if="lesson.chapters.length"
              type="button"
              class="btn btn-neutral btn-sm mt-5 gap-2"
              @click="selectChapter(lesson.chapters[0].id)"
            >
              Lire le premier chapitre
              <AppIcon name="arrow-right" :size="14" />
            </button>
          </div>
          <div>
            <p class="eyebrow">Contenu de la leçon</p>
            <ul class="mt-3 space-y-2 text-sm text-base-content/65">
              <li class="flex justify-between border-b border-base-300 pb-2"><span>Chapitres</span><span class="mono text-xs">{{ lesson.chapterCount }}</span></li>
              <li class="flex justify-between border-b border-base-300 pb-2"><span>Feuille de route</span><span class="mono text-xs">{{ lesson.roadmapCount }} étapes</span></li>
              <li class="flex justify-between border-b border-base-300 pb-2"><span>Documentation</span><span class="mono text-xs">{{ lesson.docCount }} fiches</span></li>
              <li class="flex justify-between border-b border-base-300 pb-2"><span>Vidéos</span><span class="mono text-xs">{{ lesson.videoCount }}</span></li>
              <li class="flex justify-between"><span>Fiches à télécharger</span><span class="mono text-xs">{{ lesson.archiveCount }}</span></li>
            </ul>
          </div>
          <p class="border-t border-base-300 pt-4 text-xs leading-relaxed text-base-content/50">
            Cette leçon est ouverte à tous les membres. Les leçons que vous créez restent privées et visibles de vous seul.
          </p>
        </aside>
      </section>

      <!-- Chapitres -->
      <section v-if="activeTab === 'chapitres'" class="mt-10">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="display text-3xl">Chapitres</h2>
          <button v-if="isOwner" type="button" class="btn btn-outline btn-sm gap-2" @click="openAdd('chapters')">
            <AppIcon name="plus" :size="14" />
            Ajouter un chapitre
          </button>
        </div>

        <div v-if="lesson.chapters.length === 0" class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center">
          <p class="display text-2xl">Aucun chapitre pour l’instant.</p>
          <p class="mt-2 text-sm text-base-content/60">
            {{ isOwner ? 'Ajoutez un premier chapitre pour donner corps à cette leçon.' : 'Le créateur n’a pas encore ajouté de chapitre.' }}
          </p>
          <button v-if="isOwner" type="button" class="btn btn-neutral btn-sm mt-5 gap-2" @click="openAdd('chapters')">
            <AppIcon name="plus" :size="14" />
            Ajouter un chapitre
          </button>
        </div>

        <div v-else class="mt-6 grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10">
          <aside>
            <p class="eyebrow">Sommaire</p>
            <ol class="mt-3 border-t border-base-300">
              <li v-for="(chapter, i) in lesson.chapters" :key="chapter.id" class="border-b border-base-300">
                <button
                  type="button"
                  class="flex w-full items-start gap-3 py-3 text-left transition-colors"
                  :class="selectedChapter?.id === chapter.id ? 'text-base-content' : 'text-base-content/55 hover:text-base-content'"
                  @click="selectedChapterId = chapter.id"
                >
                  <span class="mono mt-0.5 w-5 shrink-0 text-[10px] text-base-content/35">{{ String(i + 1).padStart(2, '0') }}</span>
                  <span class="min-w-0 flex-1 text-sm leading-snug" :class="selectedChapter?.id === chapter.id ? 'font-semibold' : ''">{{ chapter.title }}</span>
                  <AppIcon v-if="chapter.done" name="check" :size="13" class="mt-0.5 shrink-0 text-success" />
                </button>
              </li>
            </ol>
            <p v-if="!enrolled" class="mt-4 text-xs leading-relaxed text-base-content/50">
              Rejoignez la leçon pour marquer les chapitres comme lus.
            </p>
          </aside>

          <article v-if="selectedChapter" class="min-w-0">
            <div class="flex flex-wrap items-start justify-between gap-4 border-b border-base-300 pb-5">
              <div class="min-w-0">
                <p class="eyebrow">
                  Chapitre {{ String(selectedChapterIndex + 1).padStart(2, '0') }}
                  <span class="ml-1 text-base-content/30">·</span>
                  <span class="ml-1">{{ selectedChapter.durationMin }} min</span>
                </p>
                <h3 class="display mt-2 text-3xl leading-tight sm:text-4xl">{{ selectedChapter.title }}</h3>
                <p v-if="selectedChapter.summary" class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">{{ selectedChapter.summary }}</p>
              </div>
              <button
                v-if="isOwner"
                type="button"
                class="p-1.5 text-base-content/40 transition-colors hover:text-error"
                :aria-label="`Supprimer le chapitre ${selectedChapter.title}`"
                @click="deleteChapterOrStep('chapters', selectedChapter.id, selectedChapter.title)"
              >
                <AppIcon name="trash" :size="15" />
              </button>
            </div>

            <div class="mt-7">
              <ProseCarnet v-if="selectedChapter.content" :content="selectedChapter.content" />
              <p v-else class="text-sm italic text-base-content/50">Ce chapitre n’a pas encore de texte.</p>
            </div>

            <div class="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-6">
              <button type="button" class="btn btn-outline btn-sm gap-2" :disabled="selectedChapterIndex <= 0" @click="prevChapter">
                <AppIcon name="arrow-left" :size="14" />
                Précédent
              </button>
              <button
                v-if="enrolled || isAdmin"
                type="button"
                class="btn btn-sm gap-2"
                :class="selectedChapter.done ? 'btn-outline' : 'btn-neutral'"
                @click="toggleChapter(selectedChapter.id, !selectedChapter.done)"
              >
                <AppIcon :name="selectedChapter.done ? 'x' : 'check'" :size="14" />
                {{ selectedChapter.done ? 'Marquer comme non lu' : 'Marquer comme lu' }}
              </button>
              <button
                type="button"
                class="btn btn-outline btn-sm gap-2"
                :disabled="selectedChapterIndex >= lesson.chapters.length - 1"
                @click="nextChapter"
              >
                Suivant
                <AppIcon name="arrow-right" :size="14" />
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- Feuille de route -->
      <section v-if="activeTab === 'roadmap'" class="mt-10">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="display text-3xl">Feuille de route</h2>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60">
              Six étapes pour passer de la lecture à la pratique. Cochez-les au fil des semaines.
            </p>
          </div>
          <button v-if="isOwner" type="button" class="btn btn-outline btn-sm gap-2" @click="openAdd('roadmap')">
            <AppIcon name="plus" :size="14" />
            Ajouter une étape
          </button>
        </div>

        <div v-if="lesson.roadmap.length === 0" class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center">
          <p class="display text-2xl">Pas encore d’étape.</p>
          <button v-if="isOwner" type="button" class="btn btn-neutral btn-sm mt-5 gap-2" @click="openAdd('roadmap')">
            <AppIcon name="plus" :size="14" />
            Ajouter une étape
          </button>
        </div>

        <ol v-else class="mt-7 border-t border-base-300">
          <li v-for="(step, i) in lesson.roadmap" :key="step.id" class="flex items-start gap-4 border-b border-base-300 py-5">
            <button
              type="button"
              class="mt-0.5 grid h-6 w-6 shrink-0 place-items-center border transition-colors"
              :class="step.done ? 'border-success bg-success text-success-content' : 'border-base-300 hover:border-base-content/50'"
              :aria-label="step.done ? `Marquer « ${step.title} » comme à faire` : `Valider « ${step.title} »`"
              :aria-pressed="step.done"
              @click="toggleStep(step.id, !step.done)"
            >
              <AppIcon v-if="step.done" name="check" :size="13" />
            </button>
            <span class="mono mt-1 w-6 shrink-0 text-xs tracking-widest text-base-content/35">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="min-w-0 flex-1">
              <p class="font-medium leading-snug" :class="step.done ? 'text-base-content/50 line-through decoration-base-content/25' : ''">{{ step.title }}</p>
              <p v-if="step.description" class="mt-1 text-sm leading-relaxed text-base-content/60">{{ step.description }}</p>
            </div>
            <button
              v-if="isOwner"
              type="button"
              class="shrink-0 p-1.5 text-base-content/35 transition-colors hover:text-error"
              :aria-label="`Supprimer l’étape ${step.title}`"
              @click="deleteChapterOrStep('roadmap', step.id, step.title)"
            >
              <AppIcon name="trash" :size="14" />
            </button>
          </li>
        </ol>
        <p v-if="!enrolled && lesson.roadmap.length" class="mt-4 text-xs text-base-content/50">
          Rejoignez la leçon pour cocher les étapes.
        </p>
      </section>

      <!-- Documentation -->
      <section v-if="activeTab === 'docs'" class="mt-10">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="display text-3xl">Documentation</h2>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60">
              Des fiches de lecture écrites pour compléter les chapitres et revenir rapidement sur l’essentiel.
            </p>
          </div>
          <button v-if="canContribute" type="button" class="btn btn-outline btn-sm gap-2" @click="openAdd('docs')">
            <AppIcon name="plus" :size="14" />
            Ajouter un document
          </button>
        </div>

        <div v-if="lesson.docs.length === 0" class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center">
          <p class="display text-2xl">Aucune documentation pour l’instant.</p>
          <p v-if="canContribute" class="mt-2 text-sm text-base-content/60">Vous pouvez en ajouter une : elle sera visible par tous les membres.</p>
        </div>

        <div v-else class="mt-7 space-y-4">
          <article v-for="(doc, i) in lesson.docs" :key="doc.id" class="border border-base-300">
            <div class="flex items-start gap-4 p-5">
              <span class="mono mt-1 w-6 shrink-0 text-[10px] tracking-widest text-base-content/35">{{ String(i + 1).padStart(2, '0') }}</span>
              <div class="min-w-0 flex-1">
                <h3 class="display text-2xl leading-snug">{{ doc.title }}</h3>
                <p v-if="doc.description" class="mt-1.5 text-sm leading-relaxed text-base-content/60">{{ doc.description }}</p>
                <div class="mt-3 flex flex-wrap items-center gap-4">
                  <button
                    v-if="doc.content"
                    type="button"
                    class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline"
                    @click="openDocId = openDocId === doc.id ? null : doc.id"
                  >
                    <AppIcon name="book-open" :size="13" />
                    {{ openDocId === doc.id ? 'Masquer' : 'Lire le document' }}
                  </button>
                  <a
                    v-if="doc.url"
                    :href="doc.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline"
                  >
                    <AppIcon name="external" :size="13" />
                    Ouvrir le lien
                  </a>
                </div>
              </div>
              <button
                v-if="canContribute"
                type="button"
                class="shrink-0 p-1.5 text-base-content/35 transition-colors hover:text-error"
                :aria-label="`Supprimer le document ${doc.title}`"
                @click="deleteItem('docs', doc.id, doc.title)"
              >
                <AppIcon name="trash" :size="14" />
              </button>
            </div>
            <div v-if="openDocId === doc.id && doc.content" class="border-t border-base-300 bg-base-200/30 px-5 py-6 sm:px-8">
              <ProseCarnet :content="doc.content" compact />
            </div>
          </article>
        </div>
      </section>

      <!-- Vidéos -->
      <section v-if="activeTab === 'videos'" class="mt-10">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="display text-3xl">Vidéos</h2>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60">
              Une sélection courte pour voir la notion expliquée autrement.
            </p>
          </div>
          <button v-if="canContribute" type="button" class="btn btn-outline btn-sm gap-2" @click="openAdd('videos')">
            <AppIcon name="plus" :size="14" />
            Ajouter une vidéo
          </button>
        </div>

        <div v-if="lesson.videos.length === 0" class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center">
          <p class="display text-2xl">Aucune vidéo pour l’instant.</p>
          <p v-if="canContribute" class="mt-2 text-sm text-base-content/60">Ajoutez un lien YouTube ou Vimeo pertinent pour la leçon.</p>
        </div>

        <div v-else class="mt-7 grid gap-6 md:grid-cols-2">
          <article v-for="video in lesson.videos" :key="video.id" class="flex flex-col border border-base-300">
            <div v-if="embedUrl(video.url)" class="aspect-video w-full border-b border-base-300 bg-black">
              <iframe
                :src="embedUrl(video.url)!"
                :title="video.title"
                class="h-full w-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen
              />
            </div>
            <div class="flex flex-1 flex-col p-5">
              <div class="flex items-start justify-between gap-3">
                <h3 class="display text-xl leading-snug">{{ video.title }}</h3>
                <button
                  v-if="canContribute"
                  type="button"
                  class="shrink-0 p-1 text-base-content/35 transition-colors hover:text-error"
                  :aria-label="`Supprimer la vidéo ${video.title}`"
                  @click="deleteItem('videos', video.id, video.title)"
                >
                  <AppIcon name="trash" :size="14" />
                </button>
              </div>
              <p v-if="video.description" class="mt-2 flex-1 text-sm leading-relaxed text-base-content/60">{{ video.description }}</p>
              <div class="mt-4 flex items-center justify-between gap-3 border-t border-base-300 pt-3">
                <span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/40">{{ video.duration || 'Vidéo' }}</span>
                <a
                  :href="video.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline"
                >
                  <AppIcon name="play" :size="12" />
                  Ouvrir la vidéo
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- Fiches -->
      <section v-if="activeTab === 'fiches'" class="mt-10">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="display text-3xl">Fiches à télécharger</h2>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/60">
              Archives prêtes à imprimer ou à garder sur l’ordinateur : formulaires, trames, glossaires et aides-mémoire.
            </p>
          </div>
          <button v-if="canContribute" type="button" class="btn btn-outline btn-sm gap-2" @click="openAdd('archives')">
            <AppIcon name="plus" :size="14" />
            Ajouter une fiche
          </button>
        </div>

        <div v-if="lesson.archives.length === 0" class="mt-6 border border-dashed border-base-300 px-6 py-12 text-center">
          <p class="display text-2xl">Aucune fiche pour l’instant.</p>
          <p v-if="canContribute" class="mt-2 text-sm text-base-content/60">Ajoutez un fichier ZIP, un PDF ou un lien utile.</p>
        </div>

        <div v-else class="mt-7 divide-y divide-base-300 border-y border-base-300">
          <div v-for="archive in lesson.archives" :key="archive.id" class="flex flex-wrap items-center gap-4 py-5">
            <span class="grid h-10 w-10 shrink-0 place-items-center border border-base-300 text-primary">
              <AppIcon :name="archive.kind === 'pdf' ? 'file' : archive.kind === 'lien' ? 'external' : 'download'" :size="17" />
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="font-medium leading-snug">{{ archive.title }}</h3>
                <span class="mono border border-base-300 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-base-content/50">{{ archive.kind }}</span>
                <span v-if="archive.sizeLabel" class="mono text-[10px] text-base-content/40">{{ archive.sizeLabel }}</span>
              </div>
              <p v-if="archive.description" class="mt-1 text-sm leading-relaxed text-base-content/60">{{ archive.description }}</p>
            </div>
            <div class="flex shrink-0 items-center gap-3">
              <a
                :href="archive.url"
                :download="archive.kind === 'zip' ? '' : undefined"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-neutral btn-sm gap-2"
              >
                <AppIcon name="download" :size="14" />
                Télécharger
              </a>
              <button
                v-if="canContribute"
                type="button"
                class="p-1.5 text-base-content/35 transition-colors hover:text-error"
                :aria-label="`Supprimer la fiche ${archive.title}`"
                @click="deleteItem('archives', archive.id, archive.title)"
              >
                <AppIcon name="trash" :size="14" />
              </button>
            </div>
          </div>
        </div>

        <p v-if="canContribute" class="mt-5 text-xs leading-relaxed text-base-content/50">
          Les leçons officielles sont ouvertes à toutes les contributions des membres (documentation, vidéos, fiches) : ajoutez ce qui vous a servi.
        </p>
      </section>

      <!-- Modale d'ajout -->
      <AppModal :open="addOpen" :title="addTitle" :subtitle="addSubtitle" max-width="max-w-xl" @close="addKind = null">
        <form class="space-y-5" novalidate @submit.prevent="submitAdd">
          <div v-if="addError" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
            {{ addError }}
          </div>

          <div>
            <label for="add-title" class="label-mono">Titre</label>
            <input id="add-title" v-model="addForm.title" type="text" maxlength="120" class="field mt-2" :disabled="addBusy" />
          </div>

          <div>
            <label for="add-desc" class="label-mono">{{ addKind === 'chapters' ? 'Résumé' : 'Description' }}</label>
            <textarea id="add-desc" v-model="addForm.description" rows="2" maxlength="300" class="textarea mt-2 w-full border-base-300" :disabled="addBusy" />
          </div>

          <div v-if="addKind === 'chapters'">
            <label for="add-content" class="label-mono">Contenu du chapitre</label>
            <textarea
              id="add-content"
              v-model="addForm.content"
              rows="8"
              class="textarea mt-2 w-full font-mono text-sm"
              placeholder="Les paragraphes, les titres avec ## et les listes avec - sont reconnus."
              :disabled="addBusy"
            />
            <p class="mt-1.5 text-xs text-base-content/50">Mise en forme simple : paragraphes, titres « ## », listes « - », gras « **texte** ».</p>
          </div>

          <div v-if="addKind === 'chapters'">
            <label for="add-min" class="label-mono">Durée de lecture (minutes)</label>
            <input id="add-min" v-model.number="addForm.durationMin" type="number" min="1" max="300" class="field mt-2 max-w-[8rem]" :disabled="addBusy" />
          </div>

          <template v-if="addKind === 'docs'">
            <div>
              <label for="add-content" class="label-mono">Contenu du document (optionnel)</label>
              <textarea id="add-content" v-model="addForm.content" rows="6" class="textarea mt-2 w-full font-mono text-sm" :disabled="addBusy" />
            </div>
            <div>
              <label for="add-url" class="label-mono">Lien (optionnel)</label>
              <input id="add-url" v-model="addForm.url" type="url" class="field mt-2" placeholder="https://… ou /archives/…" :disabled="addBusy" />
            </div>
          </template>

          <template v-if="addKind === 'videos'">
            <div>
              <label for="add-url" class="label-mono">Lien de la vidéo</label>
              <input id="add-url" v-model="addForm.url" type="url" class="field mt-2" placeholder="https://www.youtube.com/watch?v=…" :disabled="addBusy" />
            </div>
            <div>
              <label for="add-duration" class="label-mono">Durée (optionnel)</label>
              <input id="add-duration" v-model="addForm.duration" type="text" maxlength="30" class="field mt-2" placeholder="ex. 12 min" :disabled="addBusy" />
            </div>
          </template>

          <template v-if="addKind === 'archives'">
            <div>
              <label for="add-url" class="label-mono">Lien du fichier</label>
              <input id="add-url" v-model="addForm.url" type="text" class="field mt-2" placeholder="/archives/ma-fiche.zip ou https://…" :disabled="addBusy" />
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label for="add-kind" class="label-mono">Type</label>
                <select id="add-kind" v-model="addForm.kind" class="select mt-2 w-full border-base-300" :disabled="addBusy">
                  <option value="zip">Archive ZIP</option>
                  <option value="pdf">PDF</option>
                  <option value="fiche">Fiche</option>
                  <option value="lien">Lien</option>
                </select>
              </div>
              <div>
                <label for="add-size" class="label-mono">Poids affiché (optionnel)</label>
                <input id="add-size" v-model="addForm.sizeLabel" type="text" maxlength="20" class="field mt-2" placeholder="ex. 3 Ko" :disabled="addBusy" />
              </div>
            </div>
          </template>

          <div class="flex justify-end gap-2 border-t border-base-300 pt-5">
            <button type="button" class="btn btn-ghost btn-sm" :disabled="addBusy" @click="addKind = null">Annuler</button>
            <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="addBusy">
              <span v-if="addBusy" class="loading loading-spinner loading-xs" />
              Ajouter
            </button>
          </div>
        </form>
      </AppModal>

      <ConfirmDialog
        :open="confirmOpen"
        :title="confirmState.title"
        :message="confirmState.message"
        :confirm-label="confirmState.confirmLabel"
        :loading="busy"
        @close="closeConfirm"
        @confirm="runConfirm"
      />
    </template>
  </div>
</template>
