<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  label: { type: String, required: true },
  value: { type: Number, required: true },
  icon: { type: [Object, Function], required: true },
  to: { type: String, required: true },
  /** Attire l'attention, par exemple sur des messages non lus. */
  isHighlighted: { type: Boolean, default: false },
})
</script>

<template>
  <RouterLink
    :to="{ name: to }"
    class="group flex flex-col gap-2 p-4 transition-colors focus-visible:-outline-offset-2 sm:p-5"
    :class="isHighlighted ? 'bg-brand-soft' : 'bg-white hover:bg-gray-50'"
  >
    <span class="flex items-center justify-between gap-2">
      <span class="text-4xl font-bold tracking-tight" :class="{ 'text-brand': isHighlighted }">{{ value }}</span>
      <component :is="icon" :size="20" class="shrink-0 text-gray-400 group-hover:text-brand" aria-hidden="true" />
    </span>
    <span class="text-sm text-gray-600">{{ label }}</span>
  </RouterLink>
</template>
