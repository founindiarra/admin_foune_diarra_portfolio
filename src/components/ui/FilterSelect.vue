<script setup>
defineProps({
  label: { type: String, required: true },
  options: { type: Array, required: true },
})
const model = defineModel({ type: String, required: true })
</script>

<template>
  <select
    v-model="model"
    :aria-label="label"
    class="h-11 rounded-lg border border-gray-300 bg-white pr-10 pl-3.5 transition-colors hover:border-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none max-sm:flex-1"
  >
    <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
  </select>
</template>
