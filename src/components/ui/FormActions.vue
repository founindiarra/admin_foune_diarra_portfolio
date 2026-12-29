<script setup>
import AppButton from './AppButton.vue'

/** Bas d'un formulaire : erreur générale, puis boutons. */
defineProps({
  message: { type: String, default: '' },
  isSaving: { type: Boolean, default: false },
  canCancel: { type: Boolean, default: false },
  /** Rappelle que des changements ne sont pas encore enregistrés. */
  isDirty: { type: Boolean, default: false },
  label: { type: String, default: 'Enregistrer' },
})
defineEmits(['cancel'])
</script>

<template>
  <!-- Dans un long formulaire, la barre reste visible tant qu'il y a un changement à enregistrer. -->
  <div
    :class="isDirty ? 'sticky bottom-3 z-10 -mx-3 mt-3 -mb-3 rounded-lg bg-white p-3 shadow-lg ring-1 ring-gray-200' : 'mt-6'"
  >
    <p v-if="message" class="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
      {{ message }}
    </p>
    <div class="flex flex-wrap items-center justify-end gap-3">
      <span v-if="isDirty" class="mr-auto flex items-center gap-2 text-sm font-semibold text-amber-800">
        <span class="size-2 rounded-full bg-amber-500" aria-hidden="true" /> Changements non enregistrés
      </span>
      <AppButton v-if="canCancel" variant="secondary" @click="$emit('cancel')">Annuler</AppButton>
      <AppButton type="submit" :loading="isSaving">{{ label }}</AppButton>
    </div>
  </div>
</template>
