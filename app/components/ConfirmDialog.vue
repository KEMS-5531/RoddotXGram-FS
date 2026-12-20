<script setup lang="ts">
withDefaults(
  defineProps<{
    open: boolean
    title: string
    message: string
    confirmLabel?: string
    loading?: boolean
  }>(),
  { confirmLabel: 'Confirmer', loading: false }
)

const emit = defineEmits<{ close: []; confirm: [] }>()
</script>

<template>
  <AppModal :open="open" :title="title" max-width="max-w-md" @close="emit('close')">
    <p class="text-sm leading-relaxed text-base-content/70">{{ message }}</p>
    <div class="mt-7 flex justify-end gap-2">
      <button type="button" class="btn btn-ghost btn-sm" :disabled="loading" @click="emit('close')">Annuler</button>
      <button type="button" class="btn btn-error btn-sm gap-2" :disabled="loading" @click="emit('confirm')">
        <span v-if="loading" class="loading loading-spinner loading-xs" />
        {{ confirmLabel }}
      </button>
    </div>
  </AppModal>
</template>
