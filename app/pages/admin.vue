<script setup lang="ts">
import type {
  LessonArchive,
  LessonChapter,
  LessonDetail,
  LessonDoc,
  LessonListItem,
  LessonRoadmapStep,
  LessonVideo
} from '~/types'

definePageMeta({ middleware: 'admin' })
useHead({ title: 'Studio d’écriture' })

type Tab = 'chapters' | 'roadmap' | 'docs' | 'videos' | 'archives'
type ItemKind = Tab

const DOMAINS = [
  'Maths & Sciences',
  'Informatique',
  'Langues',
  'Lettres & Philosophie',
  'Histoire & Société',
  'Économie & Droit',
  'Méthodes & Organisation',
  'Orientation',
  'Autre'
]
const LEVELS = ['Débutant', 'Intermédiaire', 'Avancé', 'Tous niveaux']
const ARCHIVE_KINDS = [
  { value: 'zip', label: 'Archive ZIP' },
  { value: 'pdf', label: 'PDF' },
  { value: 'fiche', label: 'Fiche' },
  { value: 'lien', label: 'Lien utile' }
]

const toast = useToast()
const { user } = useAuth()
const section = ref<'lessons' | 'members'>('lessons')

const route = useRoute()
if (route.query.vue === 'membres') section.value = 'members'

const { data: storageData } = await useFetch<{ configured: boolean; ok: boolean; bucket: string }>(
  '/api/storage/status'
)

const { data: listData, refresh: refreshList } = await useFetch<{ lessons: LessonListItem[] }>('/api/lessons')
const lessons = computed(() => listData.value?.lessons ?? [])

const lesson = ref<LessonDetail | null>(null)
const selectedId = ref<number | null>(lessons.value[0]?.id ?? null)
const loadingLesson = ref(false)
const busy = ref(false)
const activeTab = ref<Tab>('chapters')

const tabs = computed(() => [
  { id: 'chapters' as const, label: 'Chapitres', count: lesson.value?.chapters.length ?? 0 },
  { id: 'roadmap' as const, label: 'Feuille de route', count: lesson.value?.roadmap.length ?? 0 },
  { id: 'docs' as const, label: 'Documents', count: lesson.value?.docs.length ?? 0 },
  { id: 'videos' as const, label: 'Vidéos', count: lesson.value?.videos.length ?? 0 },
  { id: 'archives' as const, label: 'Téléchargements', count: lesson.value?.archives.length ?? 0 }
])

const meta = reactive({
  title: '',
  slug: '',
  domain: DOMAINS[0],
  level: LEVELS[0],
  tagline: '',
  description: '',
  duration: ''
})

const chapterForm = reactive({
  id: null as number | null,
  title: '',
  summary: '',
  content: '',
  durationMin: 10
})

const roadmapForm = reactive({
  id: null as number | null,
  title: '',
  description: ''
})

const docForm = reactive({
  id: null as number | null,
  title: '',
  description: '',
  url: '',
  content: ''
})

const videoForm = reactive({
  id: null as number | null,
  title: '',
  description: '',
  url: '',
  duration: ''
})

const archiveForm = reactive({
  id: null as number | null,
  title: '',
  description: '',
  url: '',
  kind: 'zip',
  sizeLabel: ''
})

const deleteTarget = ref<{ kind: ItemKind; id: number; title: string } | null>(null)
const deletingItem = ref(false)
const deleteLessonOpen = ref(false)
const deletingLesson = ref(false)
const archiveFileInput = ref<HTMLInputElement | null>(null)
const uploadingArchive = ref(false)

const createOpen = ref(false)
const creating = ref(false)
const newLesson = reactive({
  title: '',
  domain: DOMAINS[0],
  level: LEVELS[0],
  tagline: '',
  description: '',
  duration: ''
})

function newChapter() {
  Object.assign(chapterForm, { id: null, title: '', summary: '', content: '', durationMin: 10 })
}
function newRoadmap() {
  Object.assign(roadmapForm, { id: null, title: '', description: '' })
}
function newDoc() {
  Object.assign(docForm, { id: null, title: '', description: '', url: '', content: '' })
}
function newVideo() {
  Object.assign(videoForm, { id: null, title: '', description: '', url: '', duration: '' })
}
function newArchive() {
  Object.assign(archiveForm, { id: null, title: '', description: '', url: '', kind: 'zip', sizeLabel: '' })
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
}

async function uploadArchiveFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || uploadingArchive.value) return
  uploadingArchive.value = true
  try {
    const form = new FormData()
    form.append('file', file)
    const res = await $fetch<{ url: string; name: string; size: number }>('/api/storage/upload', {
      method: 'POST',
      body: form
    })
    archiveForm.url = res.url
    if (!archiveForm.title.trim()) archiveForm.title = file.name.replace(/\.[^.]+$/, '') || file.name
    if (!archiveForm.sizeLabel.trim()) archiveForm.sizeLabel = formatFileSize(res.size)
    toast.success('Fichier importé dans Supabase Storage. Enregistrez le téléchargement pour le publier.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Import du fichier impossible.'))
  } finally {
    uploadingArchive.value = false
  }
}
function resetAllForms() {
  newChapter()
  newRoadmap()
  newDoc()
  newVideo()
  newArchive()
}

function fillMeta() {
  if (!lesson.value) return
  Object.assign(meta, {
    title: lesson.value.title,
    slug: lesson.value.slug ?? '',
    domain: lesson.value.domain,
    level: lesson.value.level,
    tagline: lesson.value.tagline,
    description: lesson.value.description,
    duration: lesson.value.duration
  })
}

async function refreshLesson() {
  if (!lesson.value) return
  const id = lesson.value.id
  const res = await $fetch<{ lesson: LessonDetail }>(`/api/lessons/${id}`)
  lesson.value = res.lesson
}

async function openLesson(id: number) {
  loadingLesson.value = true
  try {
    const res = await $fetch<{ lesson: LessonDetail }>(`/api/lessons/${id}`)
    resetAllForms()
    lesson.value = res.lesson
    selectedId.value = id
    fillMeta()
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible de charger la leçon.'))
  } finally {
    loadingLesson.value = false
  }
}

onMounted(async () => {
  if (selectedId.value) await openLesson(selectedId.value)
})

async function afterContentChange() {
  await Promise.all([refreshLesson(), refreshList()])
}

function editChapter(item: LessonChapter) {
  Object.assign(chapterForm, {
    id: item.id,
    title: item.title,
    summary: item.summary,
    content: item.content,
    durationMin: item.durationMin
  })
  activeTab.value = 'chapters'
}
function editRoadmap(item: LessonRoadmapStep) {
  Object.assign(roadmapForm, { id: item.id, title: item.title, description: item.description })
  activeTab.value = 'roadmap'
}
function editDoc(item: LessonDoc) {
  Object.assign(docForm, {
    id: item.id,
    title: item.title,
    description: item.description,
    url: item.url,
    content: item.content
  })
  activeTab.value = 'docs'
}
function editVideo(item: LessonVideo) {
  Object.assign(videoForm, {
    id: item.id,
    title: item.title,
    description: item.description,
    url: item.url,
    duration: item.duration
  })
  activeTab.value = 'videos'
}
function editArchive(item: LessonArchive) {
  Object.assign(archiveForm, {
    id: item.id,
    title: item.title,
    description: item.description,
    url: item.url,
    kind: item.kind,
    sizeLabel: item.sizeLabel
  })
  activeTab.value = 'archives'
}

function askDelete(kind: ItemKind, id: number, title: string) {
  deleteTarget.value = { kind, id, title }
}

async function saveChapter() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    const body = {
      title: chapterForm.title,
      summary: chapterForm.summary,
      content: chapterForm.content,
      durationMin: chapterForm.durationMin
    }
    if (chapterForm.id) {
      await $fetch(`/api/lessons/${lesson.value.id}/items/chapters/${chapterForm.id}`, {
        method: 'PATCH',
        body
      })
    } else {
      await $fetch(`/api/lessons/${lesson.value.id}/items/chapters`, { method: 'POST', body })
    }
    await afterContentChange()
    newChapter()
    toast.success('Chapitre enregistré.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible d’enregistrer le chapitre.'))
  } finally {
    busy.value = false
  }
}

async function saveRoadmap() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    const body = { title: roadmapForm.title, description: roadmapForm.description }
    if (roadmapForm.id) {
      await $fetch(`/api/lessons/${lesson.value.id}/items/roadmap/${roadmapForm.id}`, {
        method: 'PATCH',
        body
      })
    } else {
      await $fetch(`/api/lessons/${lesson.value.id}/items/roadmap`, { method: 'POST', body })
    }
    await afterContentChange()
    newRoadmap()
    toast.success('Étape enregistrée.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible d’enregistrer l’étape.'))
  } finally {
    busy.value = false
  }
}

async function saveDoc() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    const body = {
      title: docForm.title,
      description: docForm.description,
      url: docForm.url,
      content: docForm.content
    }
    if (docForm.id) {
      await $fetch(`/api/lessons/${lesson.value.id}/items/docs/${docForm.id}`, { method: 'PATCH', body })
    } else {
      await $fetch(`/api/lessons/${lesson.value.id}/items/docs`, { method: 'POST', body })
    }
    await afterContentChange()
    newDoc()
    toast.success('Document enregistré.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible d’enregistrer le document.'))
  } finally {
    busy.value = false
  }
}

async function saveVideo() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    const body = {
      title: videoForm.title,
      description: videoForm.description,
      url: videoForm.url,
      duration: videoForm.duration
    }
    if (videoForm.id) {
      await $fetch(`/api/lessons/${lesson.value.id}/items/videos/${videoForm.id}`, {
        method: 'PATCH',
        body
      })
    } else {
      await $fetch(`/api/lessons/${lesson.value.id}/items/videos`, { method: 'POST', body })
    }
    await afterContentChange()
    newVideo()
    toast.success('Vidéo enregistrée.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible d’enregistrer la vidéo.'))
  } finally {
    busy.value = false
  }
}

async function saveArchive() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    const body = {
      title: archiveForm.title,
      description: archiveForm.description,
      url: archiveForm.url,
      kind: archiveForm.kind,
      sizeLabel: archiveForm.sizeLabel
    }
    if (archiveForm.id) {
      await $fetch(`/api/lessons/${lesson.value.id}/items/archives/${archiveForm.id}`, {
        method: 'PATCH',
        body
      })
    } else {
      await $fetch(`/api/lessons/${lesson.value.id}/items/archives`, { method: 'POST', body })
    }
    await afterContentChange()
    newArchive()
    toast.success('Téléchargement enregistré.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible d’enregistrer le téléchargement.'))
  } finally {
    busy.value = false
  }
}

async function confirmDeleteItem() {
  if (!lesson.value || !deleteTarget.value || deletingItem.value) return
  const target = deleteTarget.value
  deletingItem.value = true
  try {
    await $fetch(`/api/lessons/${lesson.value.id}/items/${target.kind}/${target.id}`, {
      method: 'DELETE'
    })
    if (target.kind === 'chapters' && chapterForm.id === target.id) newChapter()
    if (target.kind === 'roadmap' && roadmapForm.id === target.id) newRoadmap()
    if (target.kind === 'docs' && docForm.id === target.id) newDoc()
    if (target.kind === 'videos' && videoForm.id === target.id) newVideo()
    if (target.kind === 'archives' && archiveForm.id === target.id) newArchive()
    deleteTarget.value = null
    await afterContentChange()
    toast.success('Élément supprimé.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Suppression impossible.'))
  } finally {
    deletingItem.value = false
  }
}

async function saveMeta() {
  if (!lesson.value || busy.value) return
  busy.value = true
  try {
    const res = await $fetch<{ lesson: LessonDetail }>(`/api/lessons/${lesson.value.id}`, {
      method: 'PATCH',
      body: {
        title: meta.title,
        slug: meta.slug,
        domain: meta.domain,
        level: meta.level,
        tagline: meta.tagline,
        description: meta.description,
        duration: meta.duration
      }
    })
    lesson.value = res.lesson
    fillMeta()
    await refreshList()
    toast.success('Fiche de la leçon mise à jour.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible de mettre à jour la leçon.'))
  } finally {
    busy.value = false
  }
}

function openCreate() {
  Object.assign(newLesson, {
    title: '',
    domain: DOMAINS[0],
    level: LEVELS[0],
    tagline: '',
    description: '',
    duration: ''
  })
  createOpen.value = true
}

async function submitCreate() {
  if (creating.value) return
  creating.value = true
  try {
    const res = await $fetch<{ lesson: LessonDetail }>('/api/lessons', {
      method: 'POST',
      body: { ...newLesson }
    })
    createOpen.value = false
    await refreshList()
    resetAllForms()
    lesson.value = res.lesson
    selectedId.value = res.lesson.id
    fillMeta()
    activeTab.value = 'chapters'
    toast.success('Leçon créée. Vous pouvez commencer à écrire.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible de créer la leçon.'))
  } finally {
    creating.value = false
  }
}

async function confirmDeleteLesson() {
  if (!lesson.value || deletingLesson.value) return
  deletingLesson.value = true
  try {
    await $fetch(`/api/lessons/${lesson.value.id}`, { method: 'DELETE' })
    deleteLessonOpen.value = false
    lesson.value = null
    selectedId.value = null
    await refreshList()
    const next = listData.value?.lessons?.[0]
    if (next) await openLesson(next.id)
    toast.success('Leçon supprimée.')
  } catch (error) {
    toast.error(apiErrorText(error, 'Impossible de supprimer la leçon.'))
  } finally {
    deletingLesson.value = false
  }
}

function embedUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'youtu.be') return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`
    if (parsed.hostname.endsWith('youtube.com')) {
      const id = parsed.searchParams.get('v')
      if (id) return `https://www.youtube.com/embed/${id}`
    }
    if (parsed.hostname.endsWith('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`
    }
  } catch {
    return null
  }
  return null
}
</script>

<template>
  <div>
    <div class="mb-6 flex flex-wrap gap-1 border-b border-base-300">
      <button
        type="button"
        class="relative px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"
        :class="section === 'lessons' ? 'text-base-content' : 'text-base-content/45 hover:text-base-content'"
        @click="section = 'lessons'"
      >
        Atelier du carnet
        <span v-if="section === 'lessons'" class="absolute inset-x-2 -bottom-px h-[2px] bg-primary" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="relative px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"
        :class="section === 'members' ? 'text-base-content' : 'text-base-content/45 hover:text-base-content'"
        @click="section = 'members'"
      >
        Membres
        <span v-if="section === 'members'" class="absolute inset-x-2 -bottom-px h-[2px] bg-primary" aria-hidden="true" />
      </button>
    </div>

    <AdminUsers v-if="section === 'members'" />
    <template v-else>
    <header class="border-b-2 border-base-content pb-6">
      <div class="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p class="eyebrow">Studio d’écriture · accès administrateur</p>
          <h1 class="display mt-2 text-4xl sm:text-5xl">Atelier du carnet</h1>
          <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65">
            Rédigez les leçons comme dans un traitement de texte, puis ajoutez vidéos, liens et boutons de téléchargement.
            Tout ce qui est publié ici apparaît dans le catalogue public.
          </p>
        </div>
        <button type="button" class="btn btn-neutral gap-2" @click="openCreate">
          <AppIcon name="plus" :size="16" />
          Nouvelle leçon
        </button>
      </div>
      <div class="mt-5 flex flex-wrap items-center gap-3">
        <span class="stamp">{{ lessons.length }} leçon{{ lessons.length > 1 ? 's' : '' }} au carnet</span>
        <span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">
          {{ user?.pseudo }} · session administrateur
        </span>
      </div>
    </header>

    <div class="mt-8 grid gap-7 lg:grid-cols-[270px_minmax(0,1fr)]">
      <aside>
        <div class="flex items-center justify-between border-b border-base-300 pb-2">
          <p class="eyebrow">Sommaire</p>
          <span class="mono text-[10px] tracking-[0.12em] text-base-content/35">{{ lessons.length }}</span>
        </div>

        <div v-if="!lessons.length" class="mt-4 border border-dashed border-base-300 p-5">
          <p class="font-display text-lg">Carnet vierge</p>
          <p class="mt-1 text-xs leading-relaxed text-base-content/55">
            Aucune leçon pour l’instant. Créez la première pour commencer à écrire.
          </p>
          <button type="button" class="btn btn-outline btn-sm mt-4" @click="openCreate">Créer une leçon</button>
        </div>

        <ul v-else class="mt-2 flex flex-col">
          <li v-for="(item, index) in lessons" :key="item.id" class="border-b border-base-300/70">
            <button
              type="button"
              class="flex w-full items-start gap-3 py-3 text-left transition-colors"
              :class="selectedId === item.id ? 'text-base-content' : 'text-base-content/60 hover:text-base-content'"
              @click="openLesson(item.id)"
            >
              <span class="mono mt-0.5 text-[10px] text-base-content/35">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-sm" :class="selectedId === item.id ? 'font-semibold' : ''">{{ item.title }}</span>
                <span class="mono mt-0.5 block truncate text-[9px] uppercase tracking-[0.1em] text-base-content/40">
                  {{ item.domain }} · {{ item.level }}
                </span>
                <span class="mono mt-1 flex gap-2 text-[9px] text-base-content/40">
                  <span>{{ item.chapterCount }} ch.</span>
                  <span>{{ item.videoCount }} vid.</span>
                  <span>{{ item.archiveCount }} dl.</span>
                </span>
              </span>
              <span v-if="selectedId === item.id" class="mt-1 h-2 w-2 shrink-0 bg-primary" aria-hidden="true" />
            </button>
          </li>
        </ul>
      </aside>

      <section v-if="lesson" class="min-w-0">
        <div class="card-print p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-3 border-b border-base-300 pb-3">
            <div class="min-w-0">
              <p class="eyebrow">Fiche de la leçon</p>
              <h2 class="display mt-1 truncate text-2xl">{{ lesson.title }}</h2>
            </div>
            <button type="button" class="btn btn-ghost btn-xs text-error" @click="deleteLessonOpen = true">
              <AppIcon name="trash" :size="14" />
              Supprimer la leçon
            </button>
          </div>

          <form class="mt-5 grid gap-4 sm:grid-cols-2" novalidate @submit.prevent="saveMeta">
            <div class="sm:col-span-2">
              <label for="admin-title" class="label-mono">Titre</label>
              <input id="admin-title" v-model="meta.title" type="text" maxlength="80" class="field mt-2" :disabled="busy" />
            </div>
            <div class="sm:col-span-2">
              <label for="admin-slug" class="label-mono">Adresse de la leçon</label>
              <div class="mt-2 flex items-center gap-2">
                <span class="mono text-xs text-base-content/40">/lecons/</span>
                <input id="admin-slug" v-model="meta.slug" type="text" maxlength="60" class="field flex-1" :disabled="busy" />
              </div>
            </div>
            <div>
              <label for="admin-domain" class="label-mono">Domaine</label>
              <select id="admin-domain" v-model="meta.domain" class="select mt-2 w-full border-base-300" :disabled="busy">
                <option v-for="item in DOMAINS" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
            <div>
              <label for="admin-level" class="label-mono">Niveau</label>
              <select id="admin-level" v-model="meta.level" class="select mt-2 w-full border-base-300" :disabled="busy">
                <option v-for="item in LEVELS" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
            <div>
              <label for="admin-tagline" class="label-mono">Accroche</label>
              <input id="admin-tagline" v-model="meta.tagline" type="text" maxlength="120" class="field mt-2" :disabled="busy" />
            </div>
            <div>
              <label for="admin-duration" class="label-mono">Rythme</label>
              <input id="admin-duration" v-model="meta.duration" type="text" maxlength="40" class="field mt-2" :disabled="busy" />
            </div>
            <div class="sm:col-span-2">
              <label for="admin-desc" class="label-mono">Description</label>
              <textarea id="admin-desc" v-model="meta.description" rows="3" maxlength="600" class="textarea mt-2 w-full border-base-300" :disabled="busy" />
            </div>
            <div class="flex justify-end border-t border-base-300 pt-4 sm:col-span-2">
              <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="busy">
                <span v-if="busy" class="loading loading-spinner loading-xs" />
                Enregistrer la fiche
              </button>
            </div>
          </form>
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-1 border-b border-base-300">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="relative px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"
            :class="activeTab === tab.id ? 'text-base-content' : 'text-base-content/45 hover:text-base-content'"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
            <span class="ml-1 text-base-content/35">{{ tab.count }}</span>
            <span v-if="activeTab === tab.id" class="absolute inset-x-2 -bottom-px h-[2px] bg-primary" aria-hidden="true" />
          </button>
        </div>

        <p v-if="loadingLesson" class="mt-6 flex items-center gap-2 text-xs text-base-content/50">
          <span class="loading loading-spinner loading-xs" />
          Chargement de la leçon…
        </p>

        <div v-else class="mt-5">
          <div v-if="activeTab === 'chapters'" class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
            <div>
              <div class="flex items-center justify-between border-b border-base-300 pb-2">
                <p class="eyebrow">Chapitres</p>
                <button type="button" class="btn btn-ghost btn-xs gap-1" @click="newChapter">
                  <AppIcon name="plus" :size="12" />
                  Ajouter
                </button>
              </div>
              <p v-if="!lesson.chapters.length" class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55">
                Aucun chapitre. Écrivez le premier à droite.
              </p>
              <ul v-else class="mt-2 flex flex-col">
                <li v-for="(item, index) in lesson.chapters" :key="item.id" class="border-b border-base-300/70">
                  <div
                    class="flex items-start gap-2 py-2.5"
                    :class="chapterForm.id === item.id ? 'text-base-content' : 'text-base-content/65'"
                  >
                    <button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content" @click="editChapter(item)">
                      <span class="mono mt-0.5 text-[10px] text-base-content/35">{{ index + 1 }}</span>
                      <span class="min-w-0">
                        <span class="block truncate text-sm" :class="chapterForm.id === item.id ? 'font-semibold' : ''">{{ item.title }}</span>
                        <span class="mono text-[9px] uppercase tracking-wide text-base-content/40">{{ item.durationMin }} min</span>
                      </span>
                    </button>
                    <button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error" :aria-label="`Supprimer ${item.title}`" @click="askDelete('chapters', item.id, item.title)">
                      <AppIcon name="trash" :size="13" />
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            <form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate @submit.prevent="saveChapter">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
                <div>
                  <p class="eyebrow">{{ chapterForm.id ? 'Modifier le chapitre' : 'Nouveau chapitre' }}</p>
                  <p class="font-display mt-0.5 text-lg">{{ chapterForm.title || 'Sans titre' }}</p>
                </div>
                <button v-if="chapterForm.id" type="button" class="btn btn-ghost btn-xs" @click="newChapter">Nouveau chapitre</button>
              </div>
              <div class="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]">
                <div>
                  <label for="chapter-title" class="label-mono">Titre du chapitre</label>
                  <input id="chapter-title" v-model="chapterForm.title" type="text" maxlength="120" class="field mt-2" :disabled="busy" required />
                </div>
                <div>
                  <label for="chapter-duration" class="label-mono">Durée (min)</label>
                  <input id="chapter-duration" v-model.number="chapterForm.durationMin" type="number" min="1" max="300" class="field mt-2" :disabled="busy" />
                </div>
              </div>
              <div class="mt-4">
                <label for="chapter-summary" class="label-mono">Résumé court</label>
                <input id="chapter-summary" v-model="chapterForm.summary" type="text" maxlength="300" class="field mt-2" :disabled="busy" />
              </div>
              <div class="mt-4">
                <p class="label-mono">Contenu — traitement de texte</p>
                <div class="mt-2">
                  <RichEditor v-model="chapterForm.content" placeholder="Commencez à écrire le chapitre…" />
                </div>
              </div>
              <div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4">
                <button type="button" class="btn btn-ghost btn-sm" :disabled="busy" @click="newChapter">Réinitialiser</button>
                <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="busy">
                  <span v-if="busy" class="loading loading-spinner loading-xs" />
                  {{ chapterForm.id ? 'Mettre à jour' : 'Ajouter le chapitre' }}
                </button>
              </div>
            </form>
          </div>

          <div v-else-if="activeTab === 'roadmap'" class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
            <div>
              <div class="flex items-center justify-between border-b border-base-300 pb-2">
                <p class="eyebrow">Étapes</p>
                <button type="button" class="btn btn-ghost btn-xs gap-1" @click="newRoadmap">
                  <AppIcon name="plus" :size="12" />
                  Ajouter
                </button>
              </div>
              <p v-if="!lesson.roadmap.length" class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55">
                Aucune étape. Découpez la progression en étapes simples.
              </p>
              <ul v-else class="mt-2 flex flex-col">
                <li v-for="(item, index) in lesson.roadmap" :key="item.id" class="border-b border-base-300/70">
                  <div class="flex items-start gap-2 py-2.5" :class="roadmapForm.id === item.id ? 'text-base-content' : 'text-base-content/65'">
                    <button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content" @click="editRoadmap(item)">
                      <span class="mono mt-0.5 text-[10px] text-base-content/35">{{ index + 1 }}</span>
                      <span class="min-w-0">
                        <span class="block truncate text-sm" :class="roadmapForm.id === item.id ? 'font-semibold' : ''">{{ item.title }}</span>
                        <span v-if="item.description" class="block truncate text-[11px] text-base-content/45">{{ item.description }}</span>
                      </span>
                    </button>
                    <button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error" :aria-label="`Supprimer ${item.title}`" @click="askDelete('roadmap', item.id, item.title)">
                      <AppIcon name="trash" :size="13" />
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            <form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate @submit.prevent="saveRoadmap">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
                <p class="eyebrow">{{ roadmapForm.id ? 'Modifier l’étape' : 'Nouvelle étape' }}</p>
                <button v-if="roadmapForm.id" type="button" class="btn btn-ghost btn-xs" @click="newRoadmap">Nouvelle étape</button>
              </div>
              <div class="mt-4">
                <label for="roadmap-title" class="label-mono">Intitulé de l’étape</label>
                <input id="roadmap-title" v-model="roadmapForm.title" type="text" maxlength="120" class="field mt-2" :disabled="busy" required />
              </div>
              <div class="mt-4">
                <label for="roadmap-desc" class="label-mono">Description</label>
                <textarea id="roadmap-desc" v-model="roadmapForm.description" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300" :disabled="busy" />
              </div>
              <div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4">
                <button type="button" class="btn btn-ghost btn-sm" :disabled="busy" @click="newRoadmap">Réinitialiser</button>
                <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="busy">
                  <span v-if="busy" class="loading loading-spinner loading-xs" />
                  {{ roadmapForm.id ? 'Mettre à jour' : 'Ajouter l’étape' }}
                </button>
              </div>
            </form>
          </div>

          <div v-else-if="activeTab === 'docs'" class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
            <div>
              <div class="flex items-center justify-between border-b border-base-300 pb-2">
                <p class="eyebrow">Documents & liens</p>
                <button type="button" class="btn btn-ghost btn-xs gap-1" @click="newDoc">
                  <AppIcon name="plus" :size="12" />
                  Ajouter
                </button>
              </div>
              <p v-if="!lesson.docs.length" class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55">
                Aucun document. Ajoutez une ressource ou un lien commenté.
              </p>
              <ul v-else class="mt-2 flex flex-col">
                <li v-for="item in lesson.docs" :key="item.id" class="border-b border-base-300/70">
                  <div class="flex items-start gap-2 py-2.5" :class="docForm.id === item.id ? 'text-base-content' : 'text-base-content/65'">
                    <button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content" @click="editDoc(item)">
                      <AppIcon name="file" :size="13" class="mt-1 shrink-0 text-base-content/40" />
                      <span class="min-w-0">
                        <span class="block truncate text-sm" :class="docForm.id === item.id ? 'font-semibold' : ''">{{ item.title }}</span>
                        <span class="mono block truncate text-[9px] text-base-content/40">{{ item.url }}</span>
                      </span>
                    </button>
                    <button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error" :aria-label="`Supprimer ${item.title}`" @click="askDelete('docs', item.id, item.title)">
                      <AppIcon name="trash" :size="13" />
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            <form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate @submit.prevent="saveDoc">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
                <p class="eyebrow">{{ docForm.id ? 'Modifier le document' : 'Nouveau document' }}</p>
                <button v-if="docForm.id" type="button" class="btn btn-ghost btn-xs" @click="newDoc">Nouveau document</button>
              </div>
              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label for="doc-title" class="label-mono">Titre</label>
                  <input id="doc-title" v-model="docForm.title" type="text" maxlength="120" class="field mt-2" :disabled="busy" required />
                </div>
                <div>
                  <label for="doc-url" class="label-mono">Lien (https://… ou /…)</label>
                  <input id="doc-url" v-model="docForm.url" type="text" maxlength="500" class="field mt-2" placeholder="https://…" :disabled="busy" required />
                </div>
              </div>
              <div class="mt-4">
                <label for="doc-desc" class="label-mono">Description courte</label>
                <input id="doc-desc" v-model="docForm.description" type="text" maxlength="300" class="field mt-2" :disabled="busy" />
              </div>
              <div class="mt-4">
                <p class="label-mono">Notes et explications (optionnel)</p>
                <div class="mt-2">
                  <RichEditor v-model="docForm.content" placeholder="Expliquez comment utiliser ce document…" min-height="200px" />
                </div>
              </div>
              <div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4">
                <button type="button" class="btn btn-ghost btn-sm" :disabled="busy" @click="newDoc">Réinitialiser</button>
                <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="busy">
                  <span v-if="busy" class="loading loading-spinner loading-xs" />
                  {{ docForm.id ? 'Mettre à jour' : 'Ajouter le document' }}
                </button>
              </div>
            </form>
          </div>

          <div v-else-if="activeTab === 'videos'" class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
            <div>
              <div class="flex items-center justify-between border-b border-base-300 pb-2">
                <p class="eyebrow">Vidéos</p>
                <button type="button" class="btn btn-ghost btn-xs gap-1" @click="newVideo">
                  <AppIcon name="plus" :size="12" />
                  Ajouter
                </button>
              </div>
              <p v-if="!lesson.videos.length" class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55">
                Aucune vidéo. Collez un lien YouTube ou Vimeo.
              </p>
              <ul v-else class="mt-2 flex flex-col">
                <li v-for="item in lesson.videos" :key="item.id" class="border-b border-base-300/70">
                  <div class="flex items-start gap-2 py-2.5" :class="videoForm.id === item.id ? 'text-base-content' : 'text-base-content/65'">
                    <button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content" @click="editVideo(item)">
                      <AppIcon name="video" :size="13" class="mt-1 shrink-0 text-base-content/40" />
                      <span class="min-w-0">
                        <span class="block truncate text-sm" :class="videoForm.id === item.id ? 'font-semibold' : ''">{{ item.title }}</span>
                        <span class="mono block truncate text-[9px] uppercase tracking-wide text-base-content/40">
                          {{ item.duration || 'Vidéo' }}
                        </span>
                      </span>
                    </button>
                    <button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error" :aria-label="`Supprimer ${item.title}`" @click="askDelete('videos', item.id, item.title)">
                      <AppIcon name="trash" :size="13" />
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            <form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate @submit.prevent="saveVideo">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
                <p class="eyebrow">{{ videoForm.id ? 'Modifier la vidéo' : 'Nouvelle vidéo' }}</p>
                <button v-if="videoForm.id" type="button" class="btn btn-ghost btn-xs" @click="newVideo">Nouvelle vidéo</button>
              </div>
              <div class="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_130px]">
                <div>
                  <label for="video-title" class="label-mono">Titre</label>
                  <input id="video-title" v-model="videoForm.title" type="text" maxlength="120" class="field mt-2" :disabled="busy" required />
                </div>
                <div>
                  <label for="video-duration" class="label-mono">Durée</label>
                  <input id="video-duration" v-model="videoForm.duration" type="text" maxlength="30" class="field mt-2" placeholder="12 min" :disabled="busy" />
                </div>
              </div>
              <div class="mt-4">
                <label for="video-url" class="label-mono">Lien de la vidéo (YouTube, Vimeo…)</label>
                <input id="video-url" v-model="videoForm.url" type="text" maxlength="500" class="field mt-2" placeholder="https://www.youtube.com/watch?v=…" :disabled="busy" required />
              </div>
              <div class="mt-4">
                <label for="video-desc" class="label-mono">Description</label>
                <textarea id="video-desc" v-model="videoForm.description" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300" :disabled="busy" />
              </div>
              <div v-if="embedUrl(videoForm.url)" class="mt-4 border border-base-300 bg-base-200 p-2">
                <iframe
                  :src="embedUrl(videoForm.url) ?? ''"
                  class="aspect-video w-full"
                  title="Aperçu de la vidéo"
                  allowfullscreen
                />
              </div>
              <div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4">
                <button type="button" class="btn btn-ghost btn-sm" :disabled="busy" @click="newVideo">Réinitialiser</button>
                <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="busy">
                  <span v-if="busy" class="loading loading-spinner loading-xs" />
                  {{ videoForm.id ? 'Mettre à jour' : 'Ajouter la vidéo' }}
                </button>
              </div>
            </form>
          </div>

          <div v-else class="grid gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
            <div>
              <div class="flex items-center justify-between border-b border-base-300 pb-2">
                <p class="eyebrow">Fichiers & boutons</p>
                <button type="button" class="btn btn-ghost btn-xs gap-1" @click="newArchive">
                  <AppIcon name="plus" :size="12" />
                  Ajouter
                </button>
              </div>
              <p v-if="!lesson.archives.length" class="mt-3 border border-dashed border-base-300 p-3 text-xs text-base-content/55">
                Aucun téléchargement. Ajoutez un fichier ou un lien à télécharger.
              </p>
              <ul v-else class="mt-2 flex flex-col">
                <li v-for="item in lesson.archives" :key="item.id" class="border-b border-base-300/70">
                  <div class="flex items-start gap-2 py-2.5" :class="archiveForm.id === item.id ? 'text-base-content' : 'text-base-content/65'">
                    <button type="button" class="flex min-w-0 flex-1 items-start gap-2 text-left hover:text-base-content" @click="editArchive(item)">
                      <AppIcon name="download" :size="13" class="mt-1 shrink-0 text-base-content/40" />
                      <span class="min-w-0">
                        <span class="block truncate text-sm" :class="archiveForm.id === item.id ? 'font-semibold' : ''">{{ item.title }}</span>
                        <span class="mono block truncate text-[9px] uppercase tracking-wide text-base-content/40">
                          {{ item.kind }}<template v-if="item.sizeLabel"> · {{ item.sizeLabel }}</template>
                        </span>
                      </span>
                    </button>
                    <button type="button" class="mt-0.5 p-1 text-base-content/35 hover:text-error" :aria-label="`Supprimer ${item.title}`" @click="askDelete('archives', item.id, item.title)">
                      <AppIcon name="trash" :size="13" />
                    </button>
                  </div>
                </li>
              </ul>
            </div>

            <form class="border border-base-300 bg-base-100 p-4 sm:p-5" novalidate @submit.prevent="saveArchive">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 pb-3">
                <p class="eyebrow">{{ archiveForm.id ? 'Modifier le téléchargement' : 'Nouveau téléchargement' }}</p>
                <button v-if="archiveForm.id" type="button" class="btn btn-ghost btn-xs" @click="newArchive">Nouveau téléchargement</button>
              </div>
              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label for="archive-title" class="label-mono">Titre du bouton / fichier</label>
                  <input id="archive-title" v-model="archiveForm.title" type="text" maxlength="120" class="field mt-2" :disabled="busy" required />
                </div>
                <div>
                  <label for="archive-url" class="label-mono">Adresse du fichier (https://… ou /…)</label>
                  <input id="archive-url" v-model="archiveForm.url" type="text" maxlength="500" class="field mt-2" placeholder="https://…" :disabled="busy" required />
                  <div class="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      class="btn btn-outline btn-xs gap-1"
                      :disabled="uploadingArchive || busy"
                      @click="archiveFileInput?.click()"
                    >
                      <span v-if="uploadingArchive" class="loading loading-spinner loading-xs" />
                      <AppIcon v-else name="upload" :size="12" />
                      Importer vers Supabase
                    </button>
                    <span class="mono text-[9px] uppercase tracking-[0.1em] text-base-content/40">Taille et formats illimités (admin)</span>
                  </div>
                  <p v-if="storageData && !storageData.ok" class="mono mt-1 text-[9px] uppercase tracking-[0.1em] text-error">
                    Stockage Supabase indisponible (bucket {{ storageData.bucket }})
                  </p>
                  <input
                    ref="archiveFileInput"
                    type="file"
                    class="hidden"
                    @change="uploadArchiveFile"
                  />
                </div>
                <div>
                  <label for="archive-kind" class="label-mono">Type</label>
                  <select id="archive-kind" v-model="archiveForm.kind" class="select mt-2 w-full border-base-300" :disabled="busy">
                    <option v-for="item in ARCHIVE_KINDS" :key="item.value" :value="item.value">{{ item.label }}</option>
                  </select>
                </div>
                <div>
                  <label for="archive-size" class="label-mono">Poids / mention</label>
                  <input id="archive-size" v-model="archiveForm.sizeLabel" type="text" maxlength="20" class="field mt-2" placeholder="ex. 1,2 Mo" :disabled="busy" />
                </div>
                <div class="sm:col-span-2">
                  <label for="archive-desc" class="label-mono">Description</label>
                  <textarea id="archive-desc" v-model="archiveForm.description" rows="3" maxlength="300" class="textarea mt-2 w-full border-base-300" :disabled="busy" />
                </div>
              </div>
              <div class="mt-4 flex flex-wrap justify-end gap-2 border-t border-base-300 pt-4">
                <button type="button" class="btn btn-ghost btn-sm" :disabled="busy" @click="newArchive">Réinitialiser</button>
                <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="busy">
                  <span v-if="busy" class="loading loading-spinner loading-xs" />
                  {{ archiveForm.id ? 'Mettre à jour' : 'Ajouter le téléchargement' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section v-else class="border border-dashed border-base-300 p-8 text-center">
        <p class="eyebrow">Aucune leçon sélectionnée</p>
        <p class="mt-2 font-display text-xl">Choisissez une leçon dans le sommaire ou créez-en une nouvelle.</p>
        <button type="button" class="btn btn-neutral btn-sm mt-4" @click="openCreate">Nouvelle leçon</button>
      </section>
    </div>

    <AppModal :open="createOpen" title="Nouvelle leçon" max-width="max-w-lg" @close="createOpen = false">
      <form class="space-y-4" novalidate @submit.prevent="submitCreate">
        <div>
          <label for="new-title" class="label-mono">Titre</label>
          <input id="new-title" v-model="newLesson.title" type="text" maxlength="80" class="field mt-2" placeholder="ex. Initiation à la généalogie" :disabled="creating" required />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="new-domain" class="label-mono">Domaine</label>
            <select id="new-domain" v-model="newLesson.domain" class="select mt-2 w-full border-base-300" :disabled="creating">
              <option v-for="item in DOMAINS" :key="item" :value="item">{{ item }}</option>
            </select>
          </div>
          <div>
            <label for="new-level" class="label-mono">Niveau</label>
            <select id="new-level" v-model="newLesson.level" class="select mt-2 w-full border-base-300" :disabled="creating">
              <option v-for="item in LEVELS" :key="item" :value="item">{{ item }}</option>
            </select>
          </div>
        </div>
        <div>
          <label for="new-tagline" class="label-mono">Accroche</label>
          <input id="new-tagline" v-model="newLesson.tagline" type="text" maxlength="120" class="field mt-2" :disabled="creating" />
        </div>
        <div>
          <label for="new-desc" class="label-mono">Description</label>
          <textarea id="new-desc" v-model="newLesson.description" rows="3" maxlength="600" class="textarea mt-2 w-full border-base-300" :disabled="creating" />
        </div>
        <div>
          <label for="new-duration" class="label-mono">Rythme</label>
          <input id="new-duration" v-model="newLesson.duration" type="text" maxlength="40" class="field mt-2" placeholder="ex. 4 semaines · 2 h / semaine" :disabled="creating" />
        </div>
        <div class="flex justify-end gap-2 border-t border-base-300 pt-4">
          <button type="button" class="btn btn-ghost btn-sm" :disabled="creating" @click="createOpen = false">Annuler</button>
          <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="creating">
            <span v-if="creating" class="loading loading-spinner loading-xs" />
            Créer la leçon
          </button>
        </div>
      </form>
    </AppModal>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Supprimer cet élément ?"
      :message="`« ${deleteTarget?.title ?? ''} » sera définitivement retiré de la leçon.`"
      confirm-label="Supprimer"
      :loading="deletingItem"
      @close="deleteTarget = null"
      @confirm="confirmDeleteItem"
    />

    <ConfirmDialog
      :open="deleteLessonOpen"
      title="Supprimer la leçon ?"
      :message="`La leçon « ${lesson?.title ?? ''} » et tout son contenu (chapitres, vidéos, documents, téléchargements) seront définitivement supprimés.`"
      confirm-label="Supprimer la leçon"
      :loading="deletingLesson"
      @close="deleteLessonOpen = false"
      @confirm="confirmDeleteLesson"
    />
    </template>
  </div>
</template>
