<script setup>
import { ref } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import BaseCard from '@/components/ui/BaseCard.vue'
import EditorDialog from '@/components/ui/EditorDialog.vue'
import FileButton from '@/components/ui/FileButton.vue'
import FormField from '@/components/ui/FormField.vue'
import IconButton from '@/components/ui/IconButton.vue'
import MoveButtons from '@/components/ui/MoveButtons.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { useForm } from '@/composables/useForm'
import { moved } from '@/composables/useList'
import { projectsService } from '@/services/projectsService'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toasts'
import { IMAGE_TYPES } from '@/utils/files'
import { imageUrl } from '@/utils/urls'

const props = defineProps({ project: { type: Object, required: true } })
/** La page recharge le projet. */
const emit = defineEmits(['change'])
const confirm = useConfirmStore()
const toasts = useToastStore()

const devices = [
  { value: 'desktop', label: 'Ordinateur' },
  { value: 'tablet', label: 'Tablette' },
  { value: 'phone', label: 'Téléphone' },
]
const deviceLabel = (device) => devices.find((item) => item.value === device)?.label

const isBusy = ref(false)
async function run(work, success) {
  isBusy.value = true
  try {
    await work()
    if (success) toasts.success(success)
  } catch (error) {
    toasts.error(error.message)
  } finally {
    isBusy.value = false
    emit('change')
  }
}

const isOpen = ref(false)
// Le fichier reste hors du formulaire, qui ne garde que du texte.
let file = null
const { form, errorOf, message, isSaving, fill, submit } = useForm({
  success: 'Image enregistrée.',
  save: (image) =>
    image.id
      ? projectsService.updateImage(props.project.id, image)
      : projectsService.addImage(props.project.id, { ...image, file }),
})

function add(selected) {
  file = selected
  fill({ alt: '', device: 'desktop' })
  isOpen.value = true
}

function edit({ id, alt, device }) {
  fill({ id, alt, device })
  isOpen.value = true
}

async function save() {
  if (!(await submit())) return
  isOpen.value = false
  emit('change')
}

const move = (index, step) =>
  run(() =>
    projectsService.reorderImages(
      props.project.id,
      moved(props.project.images, index, step).map((image) => image.id),
    ),
  )

async function remove(image) {
  const isConfirmed = await confirm.ask({
    title: 'Supprimer cette image ?',
    text: 'Elle disparaîtra aussi du site. Cette action est définitive.',
    action: 'Supprimer',
    danger: true,
  })
  if (isConfirmed) run(() => projectsService.removeImage(props.project.id, image.id), 'Image supprimée.')
}
</script>

<template>
  <BaseCard title="Images" description="La première est l'image principale. JPG, PNG ou WebP, 10 Mo maximum.">
    <template #action>
      <FileButton :accept="IMAGE_TYPES" :loading="isBusy" @select="add">Ajouter une image</FileButton>
    </template>
    <p v-if="!project.images.length" class="rounded-lg bg-mist py-8 text-center text-gray-600">
      Aucune image : le site affiche « Image à venir ».
    </p>
    <ul class="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
      <li
        v-for="(image, index) in project.images"
        :key="image.id"
        class="overflow-hidden rounded-lg border border-gray-200"
      >
        <img :src="imageUrl(image.src)" :alt="image.alt" class="h-48 w-full bg-mist object-contain p-3" />
        <div class="p-3">
          <p class="flex flex-wrap items-center gap-2 text-sm">
            {{ deviceLabel(image.device) }}
            <StatusBadge v-if="index === 0" is-on>Image principale</StatusBadge>
          </p>
          <p class="mt-1 text-sm break-words text-gray-600">{{ image.alt }}</p>
          <div class="mt-1 -ml-2 flex">
            <MoveButtons
              name="cette image"
              :index="index"
              :count="project.images.length"
              :disabled="isBusy"
              @move="(step) => move(index, step)"
            />
            <IconButton :icon="Pencil" label="Modifier l'image" @click="edit(image)" />
            <IconButton :icon="Trash2" label="Supprimer l'image" danger @click="remove(image)" />
          </div>
        </div>
      </li>
    </ul>

    <EditorDialog
      v-if="isOpen"
      :title="form.id ? 'Modifier l\'image' : 'Nouvelle image'"
      :message="message"
      :is-saving="isSaving"
      @close="isOpen = false"
      @submit="save"
    >
      <FormField
        v-model="form.device"
        label="Appareil"
        :options="devices"
        hint="Le site dessine cet appareil autour de l'image."
        :error="errorOf('device')"
      />
      <FormField
        v-model="form.alt"
        label="Description"
        maxlength="255"
        hint="Par exemple : page d'accueil sur ordinateur."
        :error="errorOf('alt')"
      />
    </EditorDialog>
  </BaseCard>
</template>
