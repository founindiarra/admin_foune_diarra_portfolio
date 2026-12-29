<script setup>
defineProps({
  icon: { type: [Object, Function], required: true },
  label: { type: String, required: true },
  danger: { type: Boolean, default: false },
})
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    class="grid size-10 shrink-0 place-items-center rounded-lg text-gray-500 transition-colors disabled:cursor-default disabled:opacity-30"
    :class="danger ? 'enabled:hover:bg-red-50 enabled:hover:text-red-700' : 'enabled:hover:bg-brand-soft enabled:hover:text-brand'"
  >
    <component :is="icon" :size="18" aria-hidden="true" />
  </button>
</template>
