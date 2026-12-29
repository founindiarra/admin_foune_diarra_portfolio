<script setup>
import { LoaderCircle } from 'lucide-vue-next'

defineProps({
  type: { type: String, default: 'button' },
  variant: { type: String, default: 'primary' },
  loading: { type: Boolean, default: false },
})

const variants = {
  primary: 'bg-brand text-white shadow-sm hover:bg-brand-dark',
  secondary: 'border border-gray-300 bg-white text-night hover:border-gray-400 hover:bg-gray-50',
  danger: 'bg-red-700 text-white hover:bg-red-800',
}
</script>

<template>
  <button
    :type="type"
    :disabled="loading"
    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold transition-colors disabled:opacity-60"
    :class="variants[variant]"
  >
    <LoaderCircle v-if="loading" :size="18" class="animate-spin" aria-hidden="true" />
    <slot />
  </button>
</template>
