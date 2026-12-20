<script setup lang="ts">
const { toasts, remove } = useToast()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-4 z-[120] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-5 sm:items-end">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex max-w-sm items-start gap-3 border border-base-content/60 border-l-2 bg-base-100 px-4 py-3 text-sm shadow-[4px_4px_0_0_var(--color-base-300)]"
        :class="{
          'border-l-success': toast.type === 'success',
          'border-l-error': toast.type === 'error',
          'border-l-primary': toast.type === 'info'
        }"
        role="status"
      >
        <span
          class="mt-0.5 font-mono text-[10px] uppercase tracking-widest"
          :class="{
            'text-success': toast.type === 'success',
            'text-error': toast.type === 'error',
            'text-primary': toast.type === 'info'
          }"
        >
          {{ toast.type === 'success' ? 'OK' : toast.type === 'error' ? 'ERR' : 'INFO' }}
        </span>
        <p class="flex-1 leading-snug">{{ toast.message }}</p>
        <button
          type="button"
          class="p-0.5 text-base-content/45 transition-colors hover:text-base-content"
          aria-label="Fermer la notification"
          @click="remove(toast.id)"
        >
          <AppIcon name="x" :size="13" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
