<script setup>
defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
})
</script>

<template>
  <section class="min-w-0 rounded-xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6">
    <header v-if="title" class="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div class="min-w-0">
        <h2 class="text-lg font-bold break-words">{{ title }}</h2>
        <p v-if="description" class="mt-0.5 text-sm text-gray-600">{{ description }}</p>
      </div>
      <slot name="action" />
    </header>
    <slot />
  </section>
</template>
