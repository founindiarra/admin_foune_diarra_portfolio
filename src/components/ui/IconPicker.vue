<script setup>
import { useId } from 'vue'
import { Ban } from 'lucide-vue-next'

/** Choix d'une icône par des boutons radio. `items` : { nom: { label, icon } }. */
defineProps({
  label: { type: String, required: true },
  items: { type: Object, required: true },
  /** Ajoute un premier choix « Aucune icône ». */
  optional: { type: Boolean, default: false },
})
const model = defineModel({ type: String, default: '' })
const name = useId()
const choice =
  'grid size-11 cursor-pointer place-items-center rounded-lg border border-gray-300 hover:border-brand-light has-checked:border-brand has-checked:bg-brand-soft has-checked:ring-2 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand'
</script>

<template>
  <fieldset>
    <legend class="mb-1.5 text-sm font-semibold">{{ label }}</legend>
    <div class="flex flex-wrap gap-2">
      <label v-if="optional" :class="choice" title="Aucune icône">
        <input v-model="model" type="radio" value="" :name="name" class="sr-only" />
        <Ban :size="20" class="text-gray-500" aria-hidden="true" />
        <span class="sr-only">Aucune icône</span>
      </label>
      <label v-for="(item, key) in items" :key="key" :class="choice" :title="item.label">
        <input v-model="model" type="radio" :value="key" :name="name" class="sr-only" />
        <slot :name-of="key" :icon="item.icon" />
        <span class="sr-only">{{ item.label }}</span>
      </label>
    </div>
  </fieldset>
</template>
