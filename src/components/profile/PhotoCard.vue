<script setup>
import { ref, watch } from 'vue'
import { Camera, Trash2 } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FileButton from '@/components/ui/FileButton.vue'
import FormField from '@/components/ui/FormField.vue'
import { removePhoto, savePhoto, savePhotoAlt } from '@/services/profileService'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toasts'
import { IMAGE_TYPES } from '@/utils/files'
import { imageUrl } from '@/utils/urls'

const props = defineProps({
  photo: { type: Object, default: null },
  name: { type: String, required: true },
})
const emit = defineEmits(['change'])
const confirm = useConfirmStore()
const toasts = useToastStore()

const isBusy = ref(false)
const alt = ref('')
watch(
  () => props.photo,
  (photo) => {
    alt.value = photo?.alt ?? `Portrait de ${props.name}`
  },
  { immediate: true },
)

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
    title: 'Retirer la photo ?',
    text: 'Vos initiales la remplaceront sur le site.',
    action: 'Retirer',
    danger: true,
  })
  if (isConfirmed) run(removePhoto, 'Photo retirée.')
}
</script>

<template>
  <BaseCard title="Photo de profil">
    <div class="flex flex-wrap items-center gap-5">
      <img
        v-if="photo"
        :src="imageUrl(photo.src)"
        :alt="photo.alt"
        class="size-28 shrink-0 rounded-full border-2 border-brand-light object-cover"
      />
      <span v-else class="grid size-28 shrink-0 place-items-center rounded-full bg-mist text-gray-500">
        <Camera :size="32" aria-hidden="true" />
      </span>
      <div class="min-w-0 flex-1 basis-48">
        <div class="flex flex-wrap gap-3">
          <FileButton
            :accept="IMAGE_TYPES"
            :loading="isBusy"
            @select="(file) => run(() => savePhoto(file, alt), 'Photo enregistrée.')"
          >
            {{ photo ? 'Changer' : 'Ajouter' }}
          </FileButton>
          <AppButton v-if="photo" variant="secondary" :disabled="isBusy" @click="remove">
            <Trash2 :size="18" aria-hidden="true" /> Retirer
          </AppButton>
        </div>
        <p class="mt-3 text-sm text-gray-600">
          JPG, PNG ou WebP, 10 Mo maximum. Une photo carrée s'affiche entière dans le cercle.
        </p>
      </div>
    </div>
    <form
      v-if="photo"
      class="mt-5"
      novalidate
      @submit.prevent="run(() => savePhotoAlt(alt), 'Description enregistrée.')"
    >
      <FormField
        v-model="alt"
        label="Description de la photo"
        maxlength="255"
        hint="Lue aux personnes qui ne voient pas l'image."
      />
      <AppButton v-if="alt !== photo.alt" type="submit" class="mt-3" :loading="isBusy">
        Enregistrer la description
      </AppButton>
    </form>
  </BaseCard>
</template>
