<script setup>
import { ArrowDown, ArrowUp } from 'lucide-vue-next'
import IconButton from './IconButton.vue'

/** Range un élément d'une place vers le haut ou vers le bas. */
defineProps({
  name: { type: String, required: true },
  index: { type: Number, required: true },
  count: { type: Number, required: true },
  disabled: { type: Boolean, default: false },
})
defineEmits(['move'])
</script>

<template>
  <span class="flex">
    <IconButton
      :icon="ArrowUp"
      :label="`Monter ${name}`"
      :disabled="disabled || index === 0"
      @click="$emit('move', -1)"
    />
    <IconButton
      :icon="ArrowDown"
      :label="`Descendre ${name}`"
      :disabled="disabled || index === count - 1"
      @click="$emit('move', 1)"
    />
  </span>
</template>
