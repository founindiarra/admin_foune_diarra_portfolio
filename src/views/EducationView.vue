<script setup>
import { ref } from 'vue'
import { BookOpen, GraduationCap, Plus } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import EditorDialog from '@/components/ui/EditorDialog.vue'
import FormField from '@/components/ui/FormField.vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import PageState from '@/components/ui/PageState.vue'
import SortableList from '@/components/ui/SortableList.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import { useForm } from '@/composables/useForm'
import { useList } from '@/composables/useList'
import { educationService } from '@/services/contentServices'

const { items, error, isBusy, load, move, remove } = useList(educationService)
const isOpen = ref(false)
const { form, errorOf, message, isSaving, fill, submit } = useForm({
  save: educationService.save,
  success: 'Formation enregistrée.',
})

function open(item = { title: '', school: '', period: '', isDegree: false }) {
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
  <PageState :is-ready="items !== null" :error="error" @retry="load">
    <PageIntro>
      Vos diplômes et formations, dans l'ordre où ils s'affichent sur le site.
      <template #action>
        <AppButton @click="open()"><Plus :size="18" aria-hidden="true" /> Formation</AppButton>
      </template>
    </PageIntro>

    <SortableList
      :items="items"
      :is-busy="isBusy"
      search-label="Rechercher une formation"
      :empty-icon="GraduationCap"
      empty-text="Aucune formation."
      :texts-of="(item) => [item.title, item.school, item.period]"
      @move="move"
      @edit="open"
      @remove="remove"
    >
      <template #mark="{ item }"><component :is="item.isDegree ? GraduationCap : BookOpen" :size="22" /></template>
      <template #default="{ item }">
        <p class="text-lg leading-snug font-bold break-words">{{ item.title }}</p>
        <p class="font-semibold text-brand">{{ item.isDegree ? 'Diplôme' : 'Formation' }}</p>
        <p class="mt-1 text-sm break-words text-gray-600">
          <span :class="{ 'text-amber-800': !item.school }">{{ item.school || 'Établissement à compléter' }}</span>
          ·
          <span :class="{ 'text-amber-800': !item.period }">{{ item.period || 'Dates à compléter' }}</span>
        </p>
      </template>
    </SortableList>

    <EditorDialog
      v-if="isOpen"
      :title="form.id ? 'Modifier la formation' : 'Nouvelle formation'"
      :message="message"
      :is-saving="isSaving"
      @close="isOpen = false"
      @submit="save"
    >
      <FormField
        v-model="form.title"
        label="Diplôme, certification ou formation"
        maxlength="200"
        :error="errorOf('title')"
      />
      <FormField
        v-model="form.school"
        label="Établissement"
        maxlength="150"
        hint="Facultatif : une ligne vide n'apparaît pas sur le site."
        :error="errorOf('school')"
      />
      <FormField
        v-model="form.period"
        label="Dates"
        maxlength="100"
        hint="Facultatif. Par exemple : De juin à décembre 2025."
        :error="errorOf('period')"
      />
      <ToggleSwitch v-model="form.isDegree" label="C'est un diplôme obtenu" />
    </EditorDialog>
  </PageState>
</template>
