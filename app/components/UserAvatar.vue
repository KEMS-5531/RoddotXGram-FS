<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string
    src?: string | null
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  }>(),
  { size: 'md', src: null }
)

const sizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'h-7 w-7 text-[11px]'
    case 'sm':
      return 'h-8 w-8 text-xs'
    case 'md':
      return 'h-10 w-10 text-sm'
    case 'lg':
      return 'h-14 w-14 text-lg'
    default:
      return 'h-20 w-20 text-2xl'
  }
})

const toneClass = computed(() => {
  const tones = ['bg-primary/12 text-primary', 'bg-accent/15 text-accent', 'bg-secondary/25 text-secondary-content']
  let hash = 0
  for (let i = 0; i < props.name.length; i++) {
    hash = (hash * 31 + props.name.charCodeAt(i)) >>> 0
  }
  return tones[hash % tones.length]
})
</script>

<template>
  <span
    class="inline-grid shrink-0 select-none place-items-center overflow-hidden border border-base-300 font-serif font-semibold italic leading-none"
    :class="[sizeClass, toneClass]"
    :title="props.name"
    aria-hidden="true"
  >
    <img
      v-if="props.src"
      :src="props.src"
      alt=""
      class="h-full w-full object-cover"
      loading="lazy"
    />
    <template v-else>{{ initials(props.name) }}</template>
  </span>
</template>
