<script setup>
defineProps({ isOn: { type: Boolean, required: true } })
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
    :class="isOn ? 'bg-green-50 text-green-800' : 'bg-gray-100 text-gray-700'"
  >
    <span class="size-1.5 rounded-full" :class="isOn ? 'bg-green-600' : 'bg-gray-500'" aria-hidden="true" />
    <slot />
  </span>
</template>
