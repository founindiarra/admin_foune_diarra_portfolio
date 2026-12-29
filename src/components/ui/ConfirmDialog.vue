<script setup>
import { useTemplateRef, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useConfirmStore } from '@/stores/confirm'
import AppButton from './AppButton.vue'

const confirm = useConfirmStore()
const { question } = storeToRefs(confirm)
const dialog = useTemplateRef('dialog')

watch(
  question,
  (value) => {
    if (value) dialog.value.showModal()
    else dialog.value.close()
  },
  { flush: 'post' },
)
</script>

<template>
  <!-- Échap et un clic à côté de la fenêtre annulent. -->
  <dialog
    ref="dialog"
    aria-labelledby="confirm-title"
    class="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-xl bg-white p-0 text-night shadow-xl backdrop:bg-night/60"
    @cancel.prevent="confirm.answer(false)"
    @click.self="confirm.answer(false)"
  >
    <div v-if="question" class="p-6">
      <h2 id="confirm-title" class="text-xl font-bold">{{ question.title }}</h2>
      <p class="mt-2 text-gray-600">{{ question.text }}</p>
      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <AppButton variant="secondary" @click="confirm.answer(false)">Annuler</AppButton>
        <AppButton :variant="question.danger ? 'danger' : 'primary'" @click="confirm.answer(true)">
          {{ question.action }}
        </AppButton>
      </div>
    </div>
  </dialog>
</template>
