<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { FolderKanban, Image, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import IconButton from '@/components/ui/IconButton.vue'
import MoveButtons from '@/components/ui/MoveButtons.vue'
import PageIntro from '@/components/ui/PageIntro.vue'
import PageState from '@/components/ui/PageState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import SearchField from '@/components/ui/SearchField.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import { useList } from '@/composables/useList'
import { projectsService } from '@/services/projectsService'
import { matches } from '@/utils/text'
import { imageUrl } from '@/utils/urls'

const PAGE_SIZE = 10

const { items, error, isBusy, load, run, move, remove } = useList(projectsService)

const search = ref('')
const type = ref('')
const status = ref('')
const page = ref(1)
const isFiltered = computed(() => Boolean(search.value.trim() || type.value || status.value))

const types = computed(() => [
  { value: '', label: 'Tous les types' },
  ...[...new Set(items.value.map((item) => item.type))].map((name) => ({ value: name, label: name })),
])
const statuses = [
  { value: '', label: 'Tous les statuts' },
  { value: 'published', label: 'Publiés' },
  { value: 'draft', label: 'Brouillons' },
]

const found = computed(() =>
  (items.value ?? [])
    .map((project, index) => ({ project, index }))
    .filter(
      ({ project }) =>
        matches(search.value, project.name, project.description, ...project.technologies) &&
        (!type.value || project.type === type.value) &&
        (!status.value || project.isPublished === (status.value === 'published')),
    ),
)
const pageCount = computed(() => Math.max(1, Math.ceil(found.value.length / PAGE_SIZE)))
const rows = computed(() => found.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
watch([search, type, status], () => {
  page.value = 1
})
watch(pageCount, (count) => {
  page.value = Math.min(page.value, count)
})

const setPublished = (project, isPublished) =>
  run(
    () => projectsService.save({ ...project, isPublished }),
    isPublished ? `${project.name} est publié.` : `${project.name} n'est plus sur le site.`,
  )
</script>

<template>
  <PageState :is-ready="items !== null" :error="error" @retry="load">
    <PageIntro>
      Les projets apparaissent sur le site dans cet ordre. Un brouillon reste visible seulement ici.
      <template #action>
        <RouterLink
          :to="{ name: 'project-new' }"
          class="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          <Plus :size="18" aria-hidden="true" /> Projet
        </RouterLink>
      </template>
    </PageIntro>

    <div class="mb-4 flex flex-wrap gap-3">
      <SearchField v-model="search" label="Rechercher un projet" />
      <FilterSelect v-model="type" label="Type de projet" :options="types" />
      <FilterSelect v-model="status" label="Statut" :options="statuses" />
    </div>

    <EmptyState v-if="!rows.length" :icon="FolderKanban">
      {{ isFiltered ? 'Aucun projet ne correspond.' : 'Aucun projet.' }}
    </EmptyState>
    <!-- Au téléphone, chaque ligne du tableau devient un bloc. -->
    <div v-else class="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
      <table class="w-full text-left max-lg:block">
        <thead class="border-b border-gray-200 bg-gray-50 text-sm text-gray-600 max-lg:sr-only">
          <tr>
            <th class="px-5 py-3 font-semibold">Projet</th>
            <th class="px-3 py-3 font-semibold">Technologies</th>
            <th class="px-3 py-3 font-semibold">Statut</th>
            <th class="px-5 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 max-lg:block">
          <tr v-for="{ project, index } in rows" :key="project.id" class="transition-colors hover:bg-gray-50/70 max-lg:block max-lg:p-4">
            <td class="lg:px-5 lg:py-3 max-lg:block">
              <div class="flex items-center gap-4">
                <img
                  v-if="project.images.length"
                  :src="imageUrl(project.images[0].src)"
                  alt=""
                  class="h-16 w-24 shrink-0 rounded-lg border border-gray-200 object-cover object-top"
                />
                <span v-else class="grid h-16 w-24 shrink-0 place-items-center rounded-lg bg-mist text-gray-500">
                  <Image :size="20" aria-hidden="true" />
                </span>
                <div class="min-w-0">
                  <RouterLink
                    :to="{ name: 'project-edit', params: { id: project.id } }"
                    class="font-bold break-words hover:text-brand hover:underline"
                  >
                    {{ project.name }}
                  </RouterLink>
                  <p class="text-sm text-gray-600">{{ project.type }}</p>
                </div>
              </div>
            </td>
            <td class="text-sm text-gray-600 lg:px-3 lg:py-3 max-lg:mt-3 max-lg:block">
              <span class="flex flex-wrap gap-1.5">
                <span v-for="name in project.technologies" :key="name" class="rounded-md bg-mist px-2 py-0.5 text-gray-700">
                  {{ name }}
                </span>
              </span>
            </td>
            <td class="lg:px-3 lg:py-3 max-lg:mt-2 max-lg:block">
              <span class="inline-flex items-center gap-3">
                <ToggleSwitch
                  :model-value="project.isPublished"
                  :label="`Publier ${project.name}`"
                  hide-label
                  :disabled="isBusy"
                  @update:model-value="(value) => setPublished(project, value)"
                />
                <span class="text-sm font-semibold" :class="project.isPublished ? 'text-night' : 'text-gray-600'">
                  {{ project.isPublished ? 'Publié' : 'Brouillon' }}
                </span>
              </span>
            </td>
            <td class="lg:px-5 lg:py-3 max-lg:block">
              <div class="flex justify-end">
                <MoveButtons
                  :name="project.name"
                  :index="index"
                  :count="items.length"
                  :disabled="isBusy || isFiltered"
                  @move="(step) => move(index, step)"
                />
                <RouterLink
                  :to="{ name: 'project-edit', params: { id: project.id } }"
                  :aria-label="`Modifier ${project.name}`"
                  title="Modifier"
                  class="grid size-10 place-items-center rounded-lg text-gray-500 transition-colors hover:bg-brand-soft hover:text-brand"
                >
                  <Pencil :size="18" aria-hidden="true" />
                </RouterLink>
                <IconButton
                  :icon="Trash2"
                  :label="`Supprimer ${project.name}`"
                  danger
                  @click="remove(project, project.name)"
                />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <PaginationBar v-model="page" :page-count="pageCount" />
  </PageState>
</template>
