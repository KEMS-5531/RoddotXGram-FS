<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    subtitle?: string
    maxWidth?: string
  }>(),
  { maxWidth: 'max-w-lg' }
)

const emit = defineEmits<{ close: [] }>()

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) emit('close')
}

function updateOverflow() {
  if (!import.meta.client) return
  document.body.style.overflow = props.open ? 'hidden' : ''
}

watch(() => props.open, updateOverflow, { immediate: true })

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
        role="presentation"
        @mousedown.self="emit('close')"
      >
        <div
          class="max-h-[92vh] w-full overflow-hidden border border-base-content bg-base-100 shadow-[6px_6px_0_0_var(--color-primary)] sm:max-h-[88vh]"
          :class="maxWidth"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
        >
          <div class="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4 sm:px-6">
            <div class="min-w-0">
              <h3 class="display text-xl">{{ title }}</h3>
              <p v-if="subtitle" class="mt-1 text-sm text-base-content/55">{{ subtitle }}</p>
            </div>
            <button
              type="button"
              class="p-1 text-base-content/55 transition-colors hover:text-base-content"
              aria-label="Fermer"
              @click="emit('close')"
            >
              <AppIcon name="x" :size="18" />
            </button>
          </div>
          <div class="max-h-[72vh] overflow-y-auto px-5 py-5 sm:px-6">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.14s ease;
}
.modal-fade-enter-active > div,
.modal-fade-leave-active > div {
  transition: transform 0.14s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from > div,
.modal-fade-leave-to > div {
  transform: translateY(8px);
}
</style>
