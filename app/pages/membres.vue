<script setup lang="ts">
import type { PublicUser } from '~/types'

definePageMeta({ middleware: 'auth' })
useHead({ title: 'Membres' })

const { data } = await useFetch<{ users: PublicUser[] }>('/api/users')
const users = computed(() => data.value?.users ?? [])

const search = ref('')

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return users.value
  return users.value.filter(
    (person) =>
      person.pseudo.toLowerCase().includes(query) ||
      person.bio.toLowerCase().includes(query) ||
      (person.studies ?? []).some((title) => title.toLowerCase().includes(query))
  )
})
</script>

<template>
  <div>
    <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="eyebrow">La communauté · {{ users.length }} membre{{ users.length > 1 ? 's' : '' }}</p>
        <h1 class="display mt-3 text-4xl leading-tight sm:text-5xl">Membres</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/60">
          Découvrez les autres membres, ce qu’ils apprennent, et écrivez-leur pour réviser ensemble.
        </p>
      </div>
      <div class="w-full sm:w-64">
        <input
          v-model="search"
          type="search"
          class="field text-sm"
          placeholder="Pseudo, bio ou étude…"
          aria-label="Rechercher un membre"
        />
      </div>
    </div>

    <p class="mono mt-8 text-[10px] uppercase tracking-[0.13em] text-base-content/45">
      {{ filtered.length }} membre{{ filtered.length > 1 ? 's' : '' }}
      {{ search.trim() ? 'trouvé' + (filtered.length > 1 ? 's' : '') : 'au total' }}
    </p>

    <div v-if="filtered.length" class="mt-4 grid border-l border-t border-base-300 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="person in filtered"
        :key="person.id"
        class="flex flex-col border-b border-r border-base-300 p-5"
      >
        <div class="flex items-start gap-3">
          <UserAvatar :name="person.pseudo" size="md" />
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-base font-semibold">{{ person.pseudo }}</h2>
            <p class="mono mt-1 text-[10px] uppercase tracking-[0.1em] text-base-content/45">
              Membre depuis {{ formatShortDate(person.createdAt) }}
            </p>
          </div>
        </div>

        <p class="mt-4 line-clamp-3 min-h-[3.75rem] whitespace-pre-line text-sm leading-relaxed text-base-content/65">
          {{ person.bio || 'Pas encore de biographie.' }}
        </p>

        <div v-if="person.studies && person.studies.length" class="mt-4 flex flex-wrap gap-1.5">
          <span
            v-for="title in person.studies.slice(0, 3)"
            :key="title"
            class="max-w-full truncate border border-base-300 px-2 py-0.5 text-[11px] text-base-content/60"
          >
            {{ title }}
          </span>
          <span v-if="(person.studyCount ?? 0) > 3" class="px-1 py-0.5 text-[11px] text-base-content/45">
            +{{ (person.studyCount ?? 0) - 3 }}
          </span>
        </div>
        <p v-else class="mono mt-4 text-[10px] uppercase tracking-[0.1em] text-base-content/40">Aucune leçon suivie pour l’instant</p>

        <NuxtLink :to="`/messages/${person.id}`" class="btn btn-outline btn-sm mt-5 w-full gap-2">
          <AppIcon name="message" :size="14" />
          Envoyer un message
        </NuxtLink>
      </article>
    </div>

    <div v-else class="mt-6 border border-dashed border-base-300 px-6 py-14 text-center">
      <p class="display text-2xl">
        {{ users.length ? 'Aucun membre ne correspond à votre recherche' : 'Aucun autre membre pour le moment' }}
      </p>
      <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-base-content/60">
        {{
          users.length
            ? 'Essayez avec un autre pseudo ou un mot de la bio.'
            : 'Invitez vos camarades à rejoindre Roddotxgram pour réviser ensemble.'
        }}
      </p>
      <button v-if="users.length" type="button" class="btn btn-outline btn-sm mt-5" @click="search = ''">
        Effacer la recherche
      </button>
    </div>
  </div>
</template>
