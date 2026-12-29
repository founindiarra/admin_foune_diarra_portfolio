<script setup>
import { computed, ref } from 'vue'
import { CodeXml, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import EditorDialog from '@/components/ui/EditorDialog.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FormField from '@/components/ui/FormField.vue'
import IconButton from '@/components/ui/IconButton.vue'
import IconPicker from '@/components/ui/IconPicker.vue'
import MoveButtons from '@/components/ui/MoveButtons.vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import PageState from '@/components/ui/PageState.vue'
import SearchField from '@/components/ui/SearchField.vue'
import TechIcon from '@/components/ui/TechIcon.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import { useForm } from '@/composables/useForm'
import { moved, useList } from '@/composables/useList'
import { categoriesService, skillsService } from '@/services/contentServices'
import { useConfirmStore } from '@/stores/confirm'
import { techIcons } from '@/utils/techIcons'
import { plural } from '@/utils/format'
import { matches } from '@/utils/text'

const confirm = useConfirmStore()
// L'API donne les catégories, chacune avec ses compétences.
const {
  items: categories,
  error,
  isBusy,
  load,
  run,
  move: moveCategory,
  remove: removeCategory,
} = useList({ ...categoriesService, list: skillsService.list })

const search = ref('')
const shown = computed(() =>
  categories.value
    .map((category, index) => ({
      ...category,
      index,
      found: category.skills.filter((skill) => matches(search.value, skill.name, category.name)),
    }))
    .filter((category) => !search.value.trim() || category.found.length),
)
const isSearching = computed(() => search.value.trim() !== '')

/** L'ordre des compétences est commun à toutes les catégories. */
function moveSkill(category, index, step) {
  const skills = moved(category.skills, index, step)
  categories.value = categories.value.map((item) =>
    item.id === category.id ? { ...item, skills } : item,
  )
  const ids = categories.value.flatMap((item) => item.skills.map((skill) => skill.id))
  return run(() => skillsService.reorder(ids))
}

const setVisible = (category, skill, isVisible) =>
  run(
    () => skillsService.save({ ...skill, categoryId: category.id, isVisible }),
    isVisible ? `${skill.name} est affichée sur le site.` : `${skill.name} est masquée sur le site.`,
  )

async function removeSkill(skill) {
  const isConfirmed = await confirm.ask({
    title: `Supprimer « ${skill.name} » ?`,
    text: 'Pour la retirer du site sans la supprimer, masquez-la avec l’interrupteur.',
    action: 'Supprimer',
    danger: true,
  })
  if (isConfirmed) run(() => skillsService.remove(skill.id), 'Compétence supprimée.')
}

/** Fenêtre ouverte : « skill », « category » ou aucune. */
const editor = ref(null)
const skillForm = useForm({ save: skillsService.save, success: 'Compétence enregistrée.' })
const categoryForm = useForm({ save: categoriesService.save, success: 'Catégorie enregistrée.' })
const { form: skill } = skillForm
const { form: category } = categoryForm

function openSkill(values) {
  skillForm.fill({ name: '', icon: '', isVisible: true, categoryId: categories.value[0]?.id, ...values })
  editor.value = 'skill'
}

function openCategory(values = { name: '' }) {
  categoryForm.fill({ ...(values.id && { id: values.id }), name: values.name })
  editor.value = 'category'
}

async function save(form) {
  if (!(await form.submit())) return
  editor.value = null
  load()
}
</script>

<template>
  <PageState :is-ready="categories !== null" :error="error" @retry="load">
    <PageIntro>
      Les compétences affichées sur le site, par catégorie. Une catégorie sans compétence visible n'y
      apparaît pas.
      <template #action>
        <AppButton variant="secondary" @click="openCategory()">
          <Plus :size="18" aria-hidden="true" /> Catégorie
        </AppButton>
        <AppButton :disabled="!categories.length" @click="openSkill()">
          <Plus :size="18" aria-hidden="true" /> Compétence
        </AppButton>
      </template>
    </PageIntro>
    <SearchField v-model="search" label="Rechercher une compétence" class="mb-6 max-w-md" />

    <EmptyState v-if="!shown.length" :icon="CodeXml">
      {{ isSearching ? 'Aucune compétence trouvée.' : 'Commencez par ajouter une catégorie.' }}
    </EmptyState>
    <div class="grid items-start gap-4 sm:gap-6 xl:grid-cols-2">
      <BaseCard
        v-for="item in shown"
        :key="item.id"
        :title="item.name"
        :description="plural(item.skills.length, 'compétence')"
      >
        <template #action>
          <div class="flex">
            <MoveButtons
              :name="item.name"
              :index="item.index"
              :count="categories.length"
              :disabled="isBusy || isSearching"
              @move="(step) => moveCategory(item.index, step)"
            />
            <IconButton :icon="Pencil" :label="`Renommer ${item.name}`" @click="openCategory(item)" />
            <IconButton
              :icon="Trash2"
              :label="item.skills.length ? 'Supprimez d’abord ses compétences' : `Supprimer ${item.name}`"
              :disabled="item.skills.length > 0"
              danger
              @click="removeCategory(item, item.name)"
            />
          </div>
        </template>
        <p v-if="!item.found.length" class="text-gray-600">Aucune compétence.</p>
        <ul class="divide-y divide-gray-100">
          <li v-for="(entry, index) in item.found" :key="entry.id" class="flex flex-wrap items-center gap-x-3 py-2 last:pb-0">
            <span class="grid size-10 shrink-0 place-items-center rounded-lg border border-gray-200 bg-white">
              <TechIcon :name="entry.icon" :size="20" />
            </span>
            <span class="min-w-0 flex-1 basis-24 font-semibold break-words" :class="{ 'text-gray-500': !entry.isVisible }">
              {{ entry.name }}
            </span>
            <div class="ml-auto flex items-center">
              <ToggleSwitch
                :model-value="entry.isVisible"
                :label="`Afficher ${entry.name} sur le site`"
                hide-label
                :disabled="isBusy"
                class="mr-1"
                @update:model-value="(value) => setVisible(item, entry, value)"
              />
              <MoveButtons
                :name="entry.name"
                :index="index"
                :count="item.found.length"
                :disabled="isBusy || isSearching"
                @move="(step) => moveSkill(item, index, step)"
              />
              <IconButton
                :icon="Pencil"
                :label="`Modifier ${entry.name}`"
                @click="openSkill({ ...entry, categoryId: item.id })"
              />
              <IconButton :icon="Trash2" :label="`Supprimer ${entry.name}`" danger @click="removeSkill(entry)" />
            </div>
          </li>
        </ul>
      </BaseCard>
    </div>

    <EditorDialog
      v-if="editor === 'skill'"
      :title="skill.id ? 'Modifier la compétence' : 'Nouvelle compétence'"
      :message="skillForm.message.value"
      :is-saving="skillForm.isSaving.value"
      @close="editor = null"
      @submit="save(skillForm)"
    >
      <FormField v-model="skill.name" label="Nom" maxlength="80" :error="skillForm.errorOf('name')" />
      <FormField
        v-model="skill.categoryId"
        label="Catégorie"
        :options="categories.map(({ id, name }) => ({ value: id, label: name }))"
        :error="skillForm.errorOf('categoryId')"
      />
      <IconPicker v-slot="{ nameOf }" v-model="skill.icon" label="Logo" :items="techIcons" optional>
        <TechIcon :name="nameOf" />
      </IconPicker>
      <ToggleSwitch v-model="skill.isVisible" label="Afficher sur le site" />
    </EditorDialog>

    <EditorDialog
      v-if="editor === 'category'"
      :title="category.id ? 'Renommer la catégorie' : 'Nouvelle catégorie'"
      :message="categoryForm.message.value"
      :is-saving="categoryForm.isSaving.value"
      @close="editor = null"
      @submit="save(categoryForm)"
    >
      <FormField v-model="category.name" label="Nom" maxlength="100" :error="categoryForm.errorOf('name')" />
    </EditorDialog>
  </PageState>
</template>
