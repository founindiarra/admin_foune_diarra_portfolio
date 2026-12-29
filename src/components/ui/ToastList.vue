<script setup>
import { CircleAlert, CircleCheck, Info, X } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toasts'

const toasts = useToastStore()
const styles = {
  success: { icon: CircleCheck, color: 'text-green-700' },
  error: { icon: CircleAlert, color: 'text-red-700' },
  info: { icon: Info, color: 'text-brand' },
}
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-end gap-3"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup
      enter-active-class="transition duration-200"
      leave-active-class="transition duration-150"
      enter-from-class="-translate-y-2 opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-for="toast in toasts.items"
        :key="toast.id"
        class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-lg"
      >
        <component
          :is="styles[toast.type].icon"
          :size="20"
          class="mt-0.5 shrink-0"
          :class="styles[toast.type].color"
          aria-hidden="true"
        />
        <p class="min-w-0 flex-1 break-words">{{ toast.text }}</p>
        <button
          type="button"
          class="-m-1.5 rounded-lg p-1.5 text-gray-500 hover:text-night"
          aria-label="Fermer"
          @click="toasts.remove(toast.id)"
        >
          <X :size="18" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
