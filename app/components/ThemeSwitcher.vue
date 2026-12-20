<script setup lang="ts">
const props = withDefaults(defineProps<{ placement?: 'bottom' | 'top' }>(), { placement: 'bottom' })
const { palette, mode, PALETTES, setMode, setPalette } = useTheme()
const detailsEl = ref<HTMLDetailsElement | null>(null)

function close() {
  if (detailsEl.value) detailsEl.value.open = false
}

function chooseMode(next: 'light' | 'dark') {
  setMode(next)
  close()
}

function choosePalette(id: (typeof PALETTES)[number]['id']) {
  setPalette(id)
  close()
}
</script>

<template>
  <details ref="detailsEl" class="dropdown dropdown-end" :class="props.placement === 'top' ? 'dropdown-top' : 'dropdown-bottom'">
    <summary
      class="inline-flex cursor-pointer list-none items-center gap-2 border border-base-300 px-3 py-1.5 text-xs transition-colors hover:border-base-content/50 [&::-webkit-details-marker]:hidden"
      aria-label="Changer de thème et de palette"
    >
      <span class="mono text-[10px] uppercase tracking-[0.14em]">Apparence</span>
      <span class="h-2 w-2 border border-base-content/30" :style="{ backgroundColor: mode === 'dark' ? '#17140f' : '#f4efe3' }" />
    </summary>

    <div class="dropdown-content z-50 w-72 border border-base-300 bg-base-100 p-4 shadow-sm" :class="props.placement === 'top' ? 'mb-2' : 'mt-2'">
      <p class="eyebrow">Mode d'affichage</p>
      <div class="mt-2 grid grid-cols-2 border border-base-300">
        <button
          type="button"
          class="px-3 py-2 text-xs transition-colors"
          :class="mode === 'light' ? 'bg-base-content text-base-100' : 'text-base-content/65 hover:bg-base-200'"
          :aria-pressed="mode === 'light'"
          @click="chooseMode('light')"
        >
          Clair
        </button>
        <button
          type="button"
          class="border-l border-base-300 px-3 py-2 text-xs transition-colors"
          :class="mode === 'dark' ? 'bg-base-content text-base-100' : 'text-base-content/65 hover:bg-base-200'"
          :aria-pressed="mode === 'dark'"
          @click="chooseMode('dark')"
        >
          Sombre
        </button>
      </div>

      <p class="eyebrow mt-5">Palette</p>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <button
          v-for="item in PALETTES"
          :key="item.id"
          type="button"
          class="border p-2 text-left transition-colors"
          :class="palette === item.id ? 'border-base-content' : 'border-base-300 hover:border-base-content/40'"
          :aria-pressed="palette === item.id"
          @click="choosePalette(item.id)"
        >
          <span class="flex h-5 w-full">
            <span
              v-for="color in item.colors"
              :key="color"
              class="h-full flex-1"
              :style="{ backgroundColor: color }"
            />
          </span>
          <span class="mt-1.5 flex items-center justify-between text-xs">
            <span>{{ item.name }}</span>
            <AppIcon v-if="palette === item.id" name="check" :size="12" />
          </span>
        </button>
      </div>

      <p class="mt-4 font-mono text-[10px] leading-relaxed text-base-content/45">
        Quatre encres d’atelier, claires ou sombres. Choix mémorisé sur cet appareil.
      </p>
    </div>
  </details>
</template>
