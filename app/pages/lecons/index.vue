<script setup lang="ts">
import type { LessonListItem } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Leçons' })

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

const toast = useToast()
const { data, error, refresh, pending } = await useFetch<{ lessons: LessonListItem[] }>('/api/lessons')
const lessons = computed(() => data.value?.lessons ?? [])

const search = ref('')
const domain = ref('')
const level = ref('')
const filter = ref<'all' | 'enrolled' | 'custom'>('all')

const domainOptions = computed(() => Array.from(new Set(lessons.value.map((l) => l.domain))).sort())

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return lessons.value.filter((lesson) => {
    if (filter.value === 'enrolled' && !lesson.enrolled) return false
    if (filter.value === 'custom' && !lesson.isCustom) return false
    if (domain.value && lesson.domain !== domain.value) return false
    if (level.value && lesson.level !== level.value) return false
    if (q) {
      const haystack = `${lesson.title} ${lesson.tagline} ${lesson.description} ${lesson.domain} ${lesson.level}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
})

const enrolledCount = computed(() => lessons.value.filter((l) => l.enrolled).length)
const customCount = computed(() => lessons.value.filter((l) => l.isCustom).length)

const createOpen = ref(false)
const creating = ref(false)
const createError = ref('')
const form = reactive({
  title: '',
  domain: 'Méthodes & Organisation',
  level: 'Tous niveaux',
  tagline: '',
  description: '',
  duration: 'Rythme libre'
})

function openCreate() {
  createError.value = ''
  createOpen.value = true
}

async function submitCreate() {
  if (creating.value) return
  createError.value = ''
  if (form.title.trim().length < 3) {
    createError.value = 'Le titre doit contenir au moins 3 caractères.'
    return
  }
  creating.value = true
  try {
    const res = await $fetch<{ lesson: LessonListItem }>('/api/lessons', {
      method: 'POST',
      body: {
        title: form.title.trim(),
        domain: form.domain,
        level: form.level,
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        duration: form.duration.trim()
      }
    })
    createOpen.value = false
    toast.success('Leçon créée. Ajoutez vos chapitres et votre feuille de route.')
    await navigateTo(`/lecons/${res.lesson.id}`)
  } catch (e) {
    createError.value = apiErrorText(e, 'Impossible de créer la leçon.')
  } finally {
    creating.value = false
  }
}

function resetFilters() {
  search.value = ''
  domain.value = ''
  level.value = ''
  filter.value = 'all'
}
</script>

<template>
  <div>
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="eyebrow">Catalogue · {{ lessons.length }} leçon{{ lessons.length > 1 ? 's' : '' }}</p>
        <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Les leçons</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">
          Chaque leçon réunit des chapitres à lire, une feuille de route à suivre, de la documentation, des vidéos et
          des fiches à télécharger. Inscrivez-vous pour suivre votre progression.
        </p>
      </div>
      <button type="button" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto" @click="openCreate">
        <AppIcon name="plus" :size="15" />
        Créer une leçon
      </button>
    </div>

    <div v-if="error" role="alert" class="mt-8 flex items-center justify-between gap-4 border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
      <span>Impossible de charger les leçons.</span>
      <button type="button" class="btn btn-ghost btn-xs" @click="refresh()">Réessayer</button>
    </div>

    <div class="mt-9 flex flex-col gap-4 border-y border-base-300 py-5 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filtrer les leçons">
        <button
          type="button"
          class="px-3 py-1.5 text-sm transition-colors"
          :class="filter === 'all' ? 'bg-base-content text-base-100' : 'text-base-content/60 hover:bg-base-200'"
          :aria-pressed="filter === 'all'"
          @click="filter = 'all'"
        >
          Toutes <span class="mono ml-1 text-[10px] opacity-70">{{ lessons.length }}</span>
        </button>
        <button
          type="button"
          class="px-3 py-1.5 text-sm transition-colors"
          :class="filter === 'enrolled' ? 'bg-base-content text-base-100' : 'text-base-content/60 hover:bg-base-200'"
          :aria-pressed="filter === 'enrolled'"
          @click="filter = 'enrolled'"
        >
          En cours <span class="mono ml-1 text-[10px] opacity-70">{{ enrolledCount }}</span>
        </button>
        <button
          type="button"
          class="px-3 py-1.5 text-sm transition-colors"
          :class="filter === 'custom' ? 'bg-base-content text-base-100' : 'text-base-content/60 hover:bg-base-200'"
          :aria-pressed="filter === 'custom'"
          @click="filter = 'custom'"
        >
          Créées par moi <span class="mono ml-1 text-[10px] opacity-70">{{ customCount }}</span>
        </button>
      </div>

      <div class="flex flex-col gap-2 sm:flex-row">
        <input
          v-model="search"
          type="search"
          class="field w-full text-sm sm:w-56"
          placeholder="Rechercher une leçon, un thème…"
          aria-label="Rechercher une leçon"
        />
        <select v-model="domain" class="select select-sm w-full border-base-300 sm:w-48" aria-label="Filtrer par domaine">
          <option value="">Tous les domaines</option>
          <option v-for="item in domainOptions" :key="item" :value="item">{{ item }}</option>
        </select>
        <select v-model="level" class="select select-sm w-full border-base-300 sm:w-40" aria-label="Filtrer par niveau">
          <option value="">Tous les niveaux</option>
          <option v-for="item in LEVELS" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>
    </div>

    <div v-if="pending" class="mt-8 grid animate-pulse gap-3">
      <div v-for="i in 4" :key="i" class="h-32 bg-base-200" />
    </div>

    <div v-else-if="filtered.length === 0" class="mt-10 border border-dashed border-base-300 px-6 py-14 text-center">
      <p class="display text-2xl">Aucune leçon ne correspond.</p>
      <p class="mt-2 text-sm text-base-content/60">Essayez d’élargir votre recherche ou de retirer un filtre.</p>
      <button type="button" class="btn btn-outline btn-sm mt-5" @click="resetFilters">Effacer les filtres</button>
    </div>

    <div v-else class="mt-8 grid gap-5 md:grid-cols-2">
      <article
        v-for="lesson in filtered"
        :key="lesson.id"
        class="group relative flex flex-col border border-base-300 bg-base-100 p-6 transition-colors hover:border-base-content/40"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="flex flex-wrap items-center gap-2">
            <span class="eyebrow">{{ lesson.domain }}</span>
            <span class="text-base-content/25">·</span>
            <span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">{{ lesson.level }}</span>
          </div>
          <span v-if="lesson.isCustom" class="badge badge-outline shrink-0">Perso</span>
          <span v-else-if="lesson.progress === 100 && lesson.enrolled && lesson.chapterCount + lesson.roadmapCount > 0" class="badge badge-outline badge-success shrink-0">
            Terminée
          </span>
        </div>

        <h2 class="display mt-3 text-2xl leading-snug">
          <NuxtLink :to="`/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`" class="after:absolute after:inset-0">
            {{ lesson.title }}
          </NuxtLink>
        </h2>
        <p class="relative mt-2 text-sm leading-relaxed text-base-content/65">{{ lesson.tagline || lesson.description }}</p>

        <div class="mono mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-base-300 pt-4 text-[10px] uppercase tracking-[0.11em] text-base-content/45">
          <span>{{ lesson.chapterCount }} chap.</span>
          <span>{{ lesson.roadmapCount }} étapes</span>
          <span>{{ lesson.docCount }} docs</span>
          <span>{{ lesson.videoCount }} vidéos</span>
          <span>{{ lesson.archiveCount }} fiches</span>
          <span>{{ lesson.duration }}</span>
        </div>

        <div class="mt-5 flex items-center justify-between gap-4">
          <div v-if="lesson.enrolled" class="min-w-0 flex-1">
            <div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45">
              <span>Progression</span>
              <span>{{ lesson.progress }} %</span>
            </div>
            <div class="mt-1.5 h-1 w-full bg-base-300">
              <div class="h-full bg-primary transition-all" :style="{ width: `${lesson.progress}%` }" />
            </div>
          </div>
          <span v-else class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">
            {{ lesson.createdByPseudo && lesson.isCustom ? `Par ${lesson.createdByPseudo}` : 'Non inscrite' }}
          </span>
          <span class="mono relative z-10 inline-flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary">
            {{ lesson.enrolled ? 'Ouvrir' : 'Découvrir' }}
            <AppIcon name="arrow-right" :size="13" />
          </span>
        </div>
      </article>
    </div>

    <AppModal
      :open="createOpen"
      title="Créer une leçon"
      subtitle="Votre leçon reste privée jusqu’à ce que vous choisissiez de la partager plus tard."
      max-width="max-w-xl"
      @close="createOpen = false"
    >
      <form class="space-y-5" novalidate @submit.prevent="submitCreate">
        <div v-if="createError" role="alert" class="border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
          {{ createError }}
        </div>
        <div>
          <label for="lesson-title" class="label-mono">Titre</label>
          <input id="lesson-title" v-model="form.title" type="text" maxlength="80" class="field mt-2" placeholder="ex. Initiation à la généalogie" :disabled="creating" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label for="lesson-domain" class="label-mono">Domaine</label>
            <select id="lesson-domain" v-model="form.domain" class="select mt-2 w-full border-base-300" :disabled="creating">
              <option v-for="item in DOMAINS" :key="item" :value="item">{{ item }}</option>
            </select>
          </div>
          <div>
            <label for="lesson-level" class="label-mono">Niveau</label>
            <select id="lesson-level" v-model="form.level" class="select mt-2 w-full border-base-300" :disabled="creating">
              <option v-for="item in LEVELS" :key="item" :value="item">{{ item }}</option>
            </select>
          </div>
        </div>
        <div>
          <label for="lesson-tagline" class="label-mono">Accroche</label>
          <input id="lesson-tagline" v-model="form.tagline" type="text" maxlength="120" class="field mt-2" placeholder="Une phrase qui résume la leçon" :disabled="creating" />
        </div>
        <div>
          <label for="lesson-desc" class="label-mono">Description</label>
          <textarea id="lesson-desc" v-model="form.description" rows="3" maxlength="600" class="textarea mt-2 w-full border-base-300" placeholder="À qui s’adresse cette leçon, ce que l’on saura faire à la fin…" :disabled="creating" />
        </div>
        <div>
          <label for="lesson-duration" class="label-mono">Rythme</label>
          <input id="lesson-duration" v-model="form.duration" type="text" maxlength="40" class="field mt-2" placeholder="ex. 4 semaines · 2 h / semaine" :disabled="creating" />
        </div>
        <div class="flex justify-end gap-2 border-t border-base-300 pt-5">
          <button type="button" class="btn btn-ghost btn-sm" :disabled="creating" @click="createOpen = false">Annuler</button>
          <button type="submit" class="btn btn-neutral btn-sm gap-2" :disabled="creating">
            <span v-if="creating" class="loading loading-spinner loading-xs" />
            Créer la leçon
          </button>
        </div>
      </form>
    </AppModal>
  </div>
</template>
