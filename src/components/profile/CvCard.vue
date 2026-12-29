<script setup>
import { ref } from 'vue'
import { Download, FileText, Trash2 } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FileButton from '@/components/ui/FileButton.vue'
import { removeCv, saveCv } from '@/services/profileService'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toasts'
import { imageUrl } from '@/utils/urls'

defineProps({ url: { type: String, default: null } })
const emit = defineEmits(['change'])
const confirm = useConfirmStore()
const toasts = useToastStore()
const isBusy = ref(false)

async function run(work, success) {
  isBusy.value = true
  try {
    emit('change', await work())
    toasts.success(success)
  } catch (error) {
    toasts.error(error.message)
  } finally {
    isBusy.value = false
  }
}

async function remove() {
  const isConfirmed = await confirm.ask({
    title: 'Supprimer le CV ?',
    text: 'Le bouton de téléchargement disparaîtra du site.',
    action: 'Supprimer',
    danger: true,
  })
  if (isConfirmed) run(removeCv, 'CV supprimé.')
}
</script>

<template>
  <BaseCard title="CV">
    <p class="flex items-center gap-3">
      <FileText :size="22" class="shrink-0" :class="url ? 'text-brand' : 'text-gray-500'" aria-hidden="true" />
      {{ url ? 'Votre CV est en ligne.' : "Aucun CV : le bouton de téléchargement n'apparaît pas sur le site." }}
    </p>
    <div class="mt-5 flex flex-wrap gap-3">
      <FileButton
        accept="application/pdf"
        :loading="isBusy"
        @select="(file) => run(() => saveCv(file), 'CV enregistré.')"
      >
        {{ url ? 'Remplacer' : 'Ajouter un PDF' }}
      </FileButton>
      <a
        v-if="url"
        :href="imageUrl(url)"
        class="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 font-semibold hover:bg-gray-50"
      >
        <Download :size="18" aria-hidden="true" /> Télécharger
      </a>
      <AppButton v-if="url" variant="secondary" :disabled="isBusy" @click="remove">
        <Trash2 :size="18" aria-hidden="true" /> Supprimer
      </AppButton>
    </div>
  </BaseCard>
</template>
