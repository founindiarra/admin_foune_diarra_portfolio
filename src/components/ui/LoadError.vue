<script setup>
import { CircleAlert } from 'lucide-vue-next'
import AppButton from './AppButton.vue'

defineProps({ message: { type: String, required: true } })
defineEmits(['retry'])
</script>

<template>
  <div class="flex flex-col items-center gap-4 rounded-xl border border-gray-200/80 bg-white px-6 py-16 text-center" role="alert">
    <CircleAlert :size="32" class="text-red-700" aria-hidden="true" />
    <p class="max-w-md">{{ message }}</p>
    <AppButton variant="secondary" @click="$emit('retry')">Réessayer</AppButton>
  </div>
</template>
