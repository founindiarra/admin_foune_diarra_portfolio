<script setup>
import { computed } from 'vue'
import { techIcons } from '@/utils/techIcons'

const props = defineProps({
  name: { type: String, default: null },
  size: { type: Number, default: 22 },
})
const icon = computed(() => techIcons[props.name]?.icon)
</script>

<template>
  <svg v-if="icon" viewBox="0 0 24 24" :width="size" :height="size" :fill="`#${icon.hex}`" aria-hidden="true">
    <path :d="icon.path" />
  </svg>
</template>
