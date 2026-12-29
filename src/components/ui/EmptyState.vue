<script setup>
/** Cadre affiché quand une liste est vide. */
defineProps({ icon: { type: [Object, Function], required: true } })
</script>

<template>
  <div class="grid justify-items-center gap-3 rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center">
    <component :is="icon" :size="28" :stroke-width="1.5" class="text-brand" aria-hidden="true" />
    <p class="max-w-sm text-gray-600"><slot /></p>
  </div>
</template>
