<script setup>
import { ref } from 'vue'
import { Pencil, Plus, Trash2 } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EditorDialog from '@/components/ui/EditorDialog.vue'
import FormField from '@/components/ui/FormField.vue'
import IconButton from '@/components/ui/IconButton.vue'
import IconPicker from '@/components/ui/IconPicker.vue'
import MoveButtons from '@/components/ui/MoveButtons.vue'
import PageState from '@/components/ui/PageState.vue'
import { useForm } from '@/composables/useForm'
import { useList } from '@/composables/useList'
import { milestonesService } from '@/services/contentServices'
import { milestoneIcons } from '@/utils/milestoneIcons'

const { items, error, isBusy, load, move, remove } = useList(milestonesService)
const isOpen = ref(false)
const { form, errorOf, message, isSaving, fill, submit } = useForm({
  save: milestonesService.save,
  success: 'Repère enregistré.',
})

function open(item = { icon: 'code', title: '', text: '' }) {
  fill(item)
  isOpen.value = true
}

async function save() {
  if (!(await submit())) return
  isOpen.value = false
  load()
}
</script>

<template>
  <BaseCard title="Repères « À propos »" description="Les points forts affichés à côté de votre présentation.">
    <template #action>
      <AppButton variant="secondary" @click="open()">
        <Plus :size="18" aria-hidden="true" /> Ajouter
      </AppButton>
    </template>
    <PageState :is-ready="items !== null" :error="error" @retry="load">
      <p v-if="!items.length" class="py-6 text-center text-gray-600">Aucun repère.</p>
      <ul class="divide-y divide-gray-100">
        <li v-for="(item, index) in items" :key="item.id" class="flex flex-wrap items-center gap-x-3 py-3 last:pb-0">
          <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand" aria-hidden="true">
            <component :is="(milestoneIcons[item.icon] ?? milestoneIcons.code).icon" :size="20" />
          </span>
          <div class="min-w-0 flex-1 basis-28">
            <p class="font-semibold break-words">{{ item.title }}</p>
            <p class="text-sm break-words text-gray-600">{{ item.text }}</p>
          </div>
          <div class="ml-auto flex">
            <MoveButtons
              :name="item.title"
              :index="index"
              :count="items.length"
              :disabled="isBusy"
              @move="(step) => move(index, step)"
            />
            <IconButton :icon="Pencil" :label="`Modifier ${item.title}`" @click="open(item)" />
            <IconButton :icon="Trash2" :label="`Supprimer ${item.title}`" danger @click="remove(item, item.title)" />
          </div>
        </li>
      </ul>
    </PageState>

    <EditorDialog
      v-if="isOpen"
      :title="form.id ? 'Modifier le repère' : 'Nouveau repère'"
      :message="message"
      :is-saving="isSaving"
      @close="isOpen = false"
      @submit="save"
    >
      <FormField v-model="form.title" label="Titre" maxlength="120" :error="errorOf('title')" />
      <FormField v-model="form.text" label="Texte" maxlength="200" :error="errorOf('text')" />
      <IconPicker v-slot="{ icon }" v-model="form.icon" label="Icône" :items="milestoneIcons">
        <component :is="icon" :size="22" class="text-brand" aria-hidden="true" />
      </IconPicker>
    </EditorDialog>
  </BaseCard>
</template>
