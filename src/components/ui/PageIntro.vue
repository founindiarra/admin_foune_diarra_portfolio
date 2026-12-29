<script setup>
/** Phrase d'explication en haut d'une page, avec un bouton à droite. */
</script>

<template>
  <div class="-mt-2 mb-6 flex flex-wrap items-center justify-between gap-4">
    <p class="max-w-2xl text-gray-600"><slot /></p>
    <div class="flex flex-wrap gap-3"><slot name="action" /></div>
  </div>
</template>
