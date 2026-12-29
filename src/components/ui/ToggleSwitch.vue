<script setup>
defineProps({
  label: { type: String, required: true },
  /** Le nom reste lu par les lecteurs d'écran. */
  hideLabel: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})
const model = defineModel({ type: Boolean, required: true })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="hideLabel ? label : undefined"
    :title="hideLabel ? label : undefined"
    :disabled="disabled"
    class="inline-flex min-h-10 items-center gap-3 rounded-lg text-left disabled:opacity-60"
    @click="model = !model"
  >
    <span
      class="flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors"
      :class="model ? 'bg-brand' : 'bg-gray-400'"
    >
      <span class="size-5 rounded-full bg-white shadow transition-transform" :class="{ 'translate-x-5': model }" />
    </span>
    <span v-if="!hideLabel" class="text-sm font-semibold">{{ label }}</span>
  </button>
</template>
