<script setup>
import { onMounted, useTemplateRef } from 'vue'
import { X } from 'lucide-vue-next'
import FormActions from './FormActions.vue'
import IconButton from './IconButton.vue'

/** Fenêtre d'ajout ou de modification. À afficher avec `v-if` : elle s'ouvre toute seule. */
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  isSaving: { type: Boolean, default: false },
})
const emit = defineEmits(['close', 'submit'])
const dialog = useTemplateRef('dialog')

onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    aria-labelledby="editor-title"
    class="m-auto max-h-[calc(100dvh-2rem)] w-[min(38rem,calc(100vw-2rem))] rounded-xl bg-white p-0 text-night shadow-xl backdrop:bg-night/60"
    @cancel.prevent="emit('close')"
  >
    <form novalidate class="flex max-h-[calc(100dvh-2rem)] flex-col" @submit.prevent="emit('submit')">
      <header class="flex items-center justify-between gap-3 border-b border-gray-200 py-3 pr-3 pl-5 sm:pl-6">
        <h2 id="editor-title" class="text-lg font-bold">{{ title }}</h2>
        <IconButton :icon="X" label="Fermer" @click="emit('close')" />
      </header>
      <div class="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6"><slot /></div>
      <FormActions
        class="mt-0! border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-6"
        :message="message"
        :is-saving="isSaving"
        can-cancel
        @cancel="emit('close')"
      />
    </form>
  </dialog>
</template>
