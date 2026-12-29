<script setup>
import { ref } from 'vue'
import { BriefcaseBusiness, Plus } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import EditorDialog from '@/components/ui/EditorDialog.vue'
import FormField from '@/components/ui/FormField.vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import PageState from '@/components/ui/PageState.vue'
import SortableList from '@/components/ui/SortableList.vue'
import { useForm } from '@/composables/useForm'
import { useList } from '@/composables/useList'
import { experiencesService } from '@/services/contentServices'
import { formatDateRange } from '@/utils/format'
import { initials } from '@/utils/text'

const { items, error, isBusy, load, move, remove } = useList(experiencesService)
const isOpen = ref(false)
const { form, errorOf, message, isSaving, fill, submit } = useForm({
  save: experiencesService.save,
  success: 'Expérience enregistrée.',
})

const empty = {
  company: '',
  role: '',
  location: '',
  startDate: '',
  endDate: '',
  period: '',
  description: '',
}

function open(item = empty) {
  fill(item)
  isOpen.value = true
}

/** Les dates proposent le texte affiché sur le site, qui reste modifiable. */
function setDate(field, value) {
  form[field] = value
  const period = formatDateRange(form.startDate, form.endDate)
  if (period) form.period = period
}

async function save() {
  if (!(await submit())) return
  isOpen.value = false
  load()
}
</script>

<template>
  <PageState :is-ready="items !== null" :error="error" @retry="load">
    <PageIntro>
      Les expériences professionnelles, dans l'ordre où elles s'affichent sur le site.
      <template #action>
        <AppButton @click="open()"><Plus :size="18" aria-hidden="true" /> Expérience</AppButton>
      </template>
    </PageIntro>

    <SortableList
      :items="items"
      :is-busy="isBusy"
      search-label="Rechercher une expérience"
      :empty-icon="BriefcaseBusiness"
      empty-text="Aucune expérience."
      :texts-of="(item) => [item.company, item.role, item.location, item.description]"
      @move="move"
      @edit="open"
      @remove="remove"
    >
      <template #mark="{ item }">{{ initials(item.company) }}</template>
      <template #default="{ item }">
        <p class="text-lg leading-snug font-bold break-words">{{ item.role }}</p>
        <p class="font-semibold break-words text-brand">{{ item.company }}</p>
        <p class="mt-1 text-sm break-words text-gray-600">{{ item.period }}, {{ item.location }}</p>
        <p class="mt-3 line-clamp-3 max-w-3xl leading-relaxed break-words text-gray-700">{{ item.description }}</p>
      </template>
    </SortableList>

    <EditorDialog
      v-if="isOpen"
      :title="form.id ? 'Modifier l\'expérience' : 'Nouvelle expérience'"
      :message="message"
      :is-saving="isSaving"
      @close="isOpen = false"
      @submit="save"
    >
      <FormField v-model="form.company" label="Entreprise" maxlength="150" :error="errorOf('company')" />
      <FormField v-model="form.role" label="Poste occupé" maxlength="150" :error="errorOf('role')" />
      <FormField v-model="form.location" label="Localisation" maxlength="150" :error="errorOf('location')" />
      <div class="grid gap-5 sm:grid-cols-2">
        <FormField
          :model-value="form.startDate"
          label="Date de début"
          type="date"
          :error="errorOf('startDate')"
          @update:model-value="(value) => setDate('startDate', value)"
        />
        <FormField
          :model-value="form.endDate"
          label="Date de fin"
          type="date"
          hint="Vide pour un poste en cours."
          :error="errorOf('endDate')"
          @update:model-value="(value) => setDate('endDate', value)"
        />
      </div>
      <FormField
        v-model="form.period"
        label="Période affichée sur le site"
        maxlength="100"
        hint="Remplie avec les dates. Vous pouvez la réécrire."
        :error="errorOf('period')"
      />
      <FormField
        v-model="form.description"
        label="Description des missions"
        :rows="6"
        maxlength="2000"
        :error="errorOf('description')"
      />
    </EditorDialog>
  </PageState>
</template>
