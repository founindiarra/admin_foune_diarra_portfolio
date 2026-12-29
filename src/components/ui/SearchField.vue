<script setup>
import { Search } from 'lucide-vue-next'

defineProps({ label: { type: String, required: true } })
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <label class="relative block min-w-0 flex-1 basis-60">
    <span class="sr-only">{{ label }}</span>
    <Search :size="18" class="absolute top-1/2 left-3 -translate-y-1/2 text-gray-500" aria-hidden="true" />
    <input
      v-model="model"
      type="search"
      maxlength="100"
      :placeholder="label"
      class="h-11 w-full rounded-lg border border-gray-300 bg-white pr-3 pl-10 placeholder:text-gray-500 transition-colors hover:border-gray-400 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
    />
  </label>
</template>
