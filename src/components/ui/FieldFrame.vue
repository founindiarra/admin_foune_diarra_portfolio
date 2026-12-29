<script setup>
/** Étiquette, aide et erreur communes à tous les champs. */
defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
})
</script>

<template>
  <div class="min-w-0">
    <label :for="id" class="mb-1.5 block text-sm font-semibold">{{ label }}</label>
    <slot />
    <p v-if="error" :id="`${id}-help`" class="mt-1.5 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="hint" :id="`${id}-help`" class="mt-1.5 text-sm text-gray-600">{{ hint }}</p>
  </div>
</template>
