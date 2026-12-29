<script setup>
import { LoaderCircle } from 'lucide-vue-next'
import LoadError from './LoadError.vue'

/** Affiche le contenu une fois prêt, sinon le chargement ou l'erreur. */
defineProps({
  isReady: { type: Boolean, required: true },
  error: { type: String, default: '' },
})
defineEmits(['retry'])
</script>

<template>
  <slot v-if="isReady" />
  <LoadError v-else-if="error" :message="error" @retry="$emit('retry')" />
  <div v-else class="grid place-items-center py-24" role="status">
    <LoaderCircle :size="32" class="animate-spin text-brand" aria-hidden="true" />
    <span class="sr-only">Chargement…</span>
  </div>
</template>
