<script setup>
import { useTemplateRef } from 'vue'
import { Upload } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toasts'
import { checkFile } from '@/utils/files'
import AppButton from './AppButton.vue'

const props = defineProps({
  accept: { type: String, required: true },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['select'])
const toasts = useToastStore()
const input = useTemplateRef('input')

function onChange() {
  const [file] = input.value.files
  // Permet de choisir le même fichier une seconde fois.
  input.value.value = ''
  if (!file) return
  const problem = checkFile(file, props.accept)
  if (problem) toasts.error(problem)
  else emit('select', file)
}
</script>

<template>
  <AppButton variant="secondary" :loading="loading" @click="input.click()">
    <Upload v-if="!loading" :size="18" aria-hidden="true" />
    <slot />
  </AppButton>
  <input ref="input" type="file" :accept="accept" class="hidden" tabindex="-1" aria-hidden="true" @change="onChange" />
</template>
