<script setup>
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import IconButton from './IconButton.vue'

defineProps({ pageCount: { type: Number, required: true } })
const page = defineModel({ type: Number, required: true })
</script>

<template>
  <nav v-if="pageCount > 1" class="mt-4 flex items-center justify-end gap-2" aria-label="Pages">
    <IconButton :icon="ChevronLeft" label="Page précédente" :disabled="page <= 1" @click="page--" />
    <span class="text-sm">Page {{ page }} sur {{ pageCount }}</span>
    <IconButton :icon="ChevronRight" label="Page suivante" :disabled="page >= pageCount" @click="page++" />
  </nav>
</template>
