<script setup lang="ts">
import type { DashboardData } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Tableau de bord' })

const { user } = useAuth()
const { data, error, refresh, pending } = await useFetch<DashboardData>('/api/dashboard')

const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

const greeting = computed(() => {
  const hour = new Date().getHours()
  const moment = hour < 6 ? 'Bonne nuit' : hour < 18 ? 'Bonjour' : 'Bonsoir'
  return `${moment}, ${user.value?.pseudo ?? ''}.`
})

const maxWeek = computed(() => Math.max(1, ...(data.value?.week.map((d) => d.count) ?? [1])))

function formatActivityDate(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  if (diff < 60000) return 'à l’instant'
  if (diff < 3600000) return `il y a ${Math.floor(diff / 60000)} min`
  if (diff < 86400000) return `il y a ${Math.floor(diff / 3600000)} h`
  if (diff < 7 * 86400000) return `il y a ${Math.floor(diff / 86400000)} j`
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

function formatMinutes(total: number) {
  if (total < 60) return `${total} min`
  const h = Math.floor(total / 60)
  const m = total % 60
  return m ? `${h} h ${m}` : `${h} h`
}

const activityMarks: Record<string, string> = {
  chapter: 'Lu',
  roadmap: 'Étape',
  enroll: 'Inscrit',
  lesson: 'Leçon',
  unenroll: 'Retiré'
}

const dateLabel = computed(() => today.charAt(0).toUpperCase() + today.slice(1))
</script>

<template>
  <div>
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="eyebrow">Tableau de bord · {{ dateLabel }}</p>
        <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">{{ greeting }}</h1>
        <p class="mt-3 max-w-xl text-sm leading-relaxed text-base-content/60">
          Voici où vous en êtes. Rien à rattraper : il suffit de reprendre au prochain chapitre.
        </p>
      </div>
      <NuxtLink to="/lecons" class="btn btn-neutral btn-sm shrink-0 gap-2 self-start sm:self-auto">
        <AppIcon name="plus" :size="15" />
        Choisir une leçon
      </NuxtLink>
    </div>

    <div v-if="error" role="alert" class="mt-8 flex items-center justify-between gap-4 border border-error/40 border-l-2 border-l-error bg-error/5 px-4 py-3 text-sm text-error">
      <span>Impossible de charger le tableau de bord.</span>
      <button type="button" class="btn btn-ghost btn-xs" @click="refresh()">Réessayer</button>
    </div>

    <template v-if="data">
      <div class="mt-10 grid grid-cols-2 border-l border-t border-base-300 lg:grid-cols-4">
        <div class="border-b border-r border-base-300 p-5 sm:p-6">
          <p class="eyebrow">Leçons suivies</p>
          <p class="display mt-3 text-4xl">{{ data.stats.lessonsEnrolled }}</p>
          <p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">
            {{ data.stats.lessonsCompleted }} terminée{{ data.stats.lessonsCompleted > 1 ? 's' : '' }}
          </p>
        </div>
        <div class="border-b border-r border-base-300 p-5 sm:p-6">
          <p class="eyebrow">Chapitres lus</p>
          <p class="display mt-3 text-4xl">{{ data.stats.chapterDone }}<span class="text-xl text-base-content/35"> / {{ data.stats.chapterTotal }}</span></p>
          <p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">Avancement des lectures</p>
        </div>
        <div class="border-b border-r border-base-300 p-5 sm:p-6">
          <p class="eyebrow">Étapes faites</p>
          <p class="display mt-3 text-4xl">{{ data.stats.roadmapDone }}<span class="text-xl text-base-content/35"> / {{ data.stats.roadmapTotal }}</span></p>
          <p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">Feuilles de route</p>
        </div>
        <div class="border-b border-r border-base-300 p-5 sm:p-6">
          <p class="eyebrow">Temps de lecture</p>
          <p class="display mt-3 text-4xl">{{ formatMinutes(data.stats.minutesDone) }}</p>
          <p class="mono mt-2 text-[10px] uppercase tracking-[0.13em] text-base-content/45">Chapitres marqués lus</p>
        </div>
      </div>

      <div class="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
        <section>
          <div class="flex items-baseline justify-between border-b border-base-300 pb-3">
            <h2 class="display text-2xl">Reprendre</h2>
            <span class="mono text-[10px] uppercase tracking-[0.14em] text-base-content/45">{{ data.stats.overallProgress }} % global</span>
          </div>

          <div v-if="data.lessons.length === 0" class="mt-8 border border-dashed border-base-300 px-6 py-12 text-center">
            <p class="display text-2xl">Votre carnet est encore vierge.</p>
            <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-base-content/60">
              Choisissez une première leçon dans le catalogue : elle apparaîtra ici avec son prochain chapitre.
            </p>
            <NuxtLink to="/lecons" class="btn btn-neutral btn-sm mt-5 gap-2">
              Parcourir les leçons
              <AppIcon name="arrow-right" :size="14" />
            </NuxtLink>
          </div>

          <div v-else class="divide-y divide-base-300">
            <article v-for="lesson in data.lessons" :key="lesson.id" class="py-6">
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="eyebrow">{{ lesson.domain }}</span>
                    <span class="text-base-content/25">·</span>
                    <span class="mono text-[10px] uppercase tracking-[0.12em] text-base-content/45">{{ lesson.level }}</span>
                  </div>
                  <h3 class="display mt-1.5 text-2xl leading-snug">
                    <NuxtLink :to="`/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`" class="transition-colors hover:text-primary">{{ lesson.title }}</NuxtLink>
                  </h3>
                  <p class="mt-1.5 text-sm leading-relaxed text-base-content/60">{{ lesson.tagline }}</p>
                </div>
                <span
                  v-if="lesson.progress === 100 && lesson.chapterCount + lesson.roadmapCount > 0"
                  class="badge badge-outline badge-success shrink-0"
                >
                  Terminée
                </span>
                <span v-else class="mono shrink-0 text-xs text-base-content/50">{{ lesson.progress }} %</span>
              </div>

              <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45">
                    <span>Chapitres</span>
                    <span>{{ lesson.chapterDone }} / {{ lesson.chapterCount }}</span>
                  </div>
                  <div class="mt-1.5 h-1 w-full bg-base-300">
                    <div class="h-full bg-primary transition-all" :style="{ width: `${lesson.chapterProgress}%` }" />
                  </div>
                </div>
                <div>
                  <div class="mono flex justify-between text-[10px] uppercase tracking-[0.12em] text-base-content/45">
                    <span>Feuille de route</span>
                    <span>{{ lesson.roadmapDone }} / {{ lesson.roadmapCount }}</span>
                  </div>
                  <div class="mt-1.5 h-1 w-full bg-base-300">
                    <div class="h-full bg-accent transition-all" :style="{ width: `${lesson.roadmapProgress}%` }" />
                  </div>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p v-if="lesson.nextChapter" class="text-xs text-base-content/60">
                  Prochain chapitre : <span class="text-base-content">{{ lesson.nextChapter.index }}. {{ lesson.nextChapter.title }}</span>
                  <span class="text-base-content/40"> · {{ lesson.nextChapter.durationMin }} min</span>
                </p>
                <p v-else-if="lesson.roadmapNext" class="text-xs text-base-content/60">
                  Tous les chapitres lus, prochaine étape de la feuille de route.
                </p>
                <p v-else class="text-xs text-base-content/60">Tous les chapitres et toutes les étapes sont validés.</p>
                <NuxtLink
                  :to="lesson.nextChapter ? `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}?chapter=${lesson.nextChapter.id}` : `/lecons/${lesson.isCustom ? lesson.id : lesson.slug}`"
                  class="mono inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-primary hover:underline"
                >
                  {{ lesson.progress === 100 && lesson.nextChapter === null ? 'Relire' : 'Reprendre' }}
                  <AppIcon name="arrow-right" :size="13" />
                </NuxtLink>
              </div>
            </article>
          </div>
        </section>

        <aside class="space-y-10">
          <section>
            <div class="border-b border-base-300 pb-3">
              <h2 class="display text-2xl">À faire ensuite</h2>
            </div>
            <div v-if="data.roadmapNext.length === 0" class="py-5 text-sm text-base-content/55">
              Aucune étape en attente. Inscrivez-vous à une leçon pour débloquer sa feuille de route.
            </div>
            <ol v-else class="divide-y divide-base-300">
              <li v-for="(step, i) in data.roadmapNext" :key="step.id" class="flex gap-4 py-4">
                <span class="mono text-[10px] tracking-[0.14em] text-base-content/35">{{ String(i + 1).padStart(2, '0') }}</span>
                <div class="min-w-0">
                  <p class="text-sm font-medium leading-snug">{{ step.title }}</p>
                  <p class="mt-1 text-xs leading-relaxed text-base-content/55">{{ step.description }}</p>
                  <NuxtLink :to="`/lecons/${step.lessonId}?tab=roadmap`" class="mono mt-2 inline-block text-[10px] uppercase tracking-[0.13em] text-primary hover:underline">
                    {{ step.lessonTitle }}
                  </NuxtLink>
                </div>
              </li>
            </ol>
          </section>

          <section>
            <div class="flex items-baseline justify-between border-b border-base-300 pb-3">
              <h2 class="display text-2xl">Cette semaine</h2>
              <span class="mono text-[10px] uppercase tracking-[0.14em] text-base-content/45">Activité</span>
            </div>
            <div class="mt-5 flex h-28 items-end gap-2">
              <div v-for="day in data.week" :key="day.key" class="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span class="mono text-[10px] text-base-content/45">{{ day.count || '' }}</span>
                <div
                  class="w-full border border-base-300 transition-all"
                  :class="day.isToday ? 'bg-accent' : day.count ? 'bg-primary/70' : 'bg-base-300/40'"
                  :style="{ height: `${Math.max(4, (day.count / maxWeek) * 100)}%` }"
                  :title="`${day.label} : ${day.count} activation${day.count > 1 ? 's' : ''}`"
                />
                <span class="mono text-[10px] uppercase tracking-wider" :class="day.isToday ? 'text-base-content' : 'text-base-content/40'">{{ day.label }}</span>
              </div>
            </div>
            <p class="mt-3 text-xs leading-relaxed text-base-content/50">
              Chaque chapitre lu ou étape validée allume une barre. Les jours vides font partie du rythme.
            </p>
          </section>

          <section>
            <div class="border-b border-base-300 pb-3">
              <h2 class="display text-2xl">Dernières activités</h2>
            </div>
            <ul v-if="data.activity.length" class="divide-y divide-base-300">
              <li v-for="item in data.activity" :key="item.id" class="flex items-start gap-3 py-3.5 text-sm">
                <span class="mono mt-0.5 shrink-0 border border-base-300 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.1em] text-base-content/50">
                  {{ activityMarks[item.kind] ?? 'Note' }}
                </span>
                <div class="min-w-0 flex-1">
                  <p class="leading-snug">
                    <NuxtLink v-if="item.lessonId" :to="`/lecons/${item.lessonId}`" class="hover:text-primary">{{ item.label }}</NuxtLink>
                    <span v-else>{{ item.label }}</span>
                  </p>
                  <p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/40">{{ formatActivityDate(item.createdAt) }}</p>
                </div>
              </li>
            </ul>
            <p v-else class="py-4 text-sm text-base-content/55">Vos lectures et validations apparaîtront ici.</p>
          </section>

          <section class="border border-base-300 bg-base-200/40 p-5">
            <p class="eyebrow">Votre espace</p>
            <p class="display mt-2 text-2xl">Votre carnet est privé.</p>
            <p class="mt-2 text-sm leading-relaxed text-base-content/60">
              Seuls vous voyez votre progression. Les membres voient votre pseudo et vos messages publics.
            </p>
          </section>
        </aside>
      </div>
    </template>

    <div v-else-if="pending" class="mt-10 grid animate-pulse gap-4">
      <div class="h-24 bg-base-200" />
      <div class="h-64 bg-base-200" />
    </div>
  </div>
</template>
