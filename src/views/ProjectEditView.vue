<script setup>
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import ProjectImages from '@/components/projects/ProjectImages.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormField from '@/components/ui/FormField.vue'
import PageState from '@/components/ui/PageState.vue'
import TagField from '@/components/ui/TagField.vue'
import ToggleSwitch from '@/components/ui/ToggleSwitch.vue'
import { useForm } from '@/composables/useForm'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { skillsService } from '@/services/contentServices'
import { projectsService } from '@/services/projectsService'
import { slugify } from '@/utils/text'

const route = useRoute()
const router = useRouter()
const isNew = computed(() => route.name === 'project-new')

const project = ref(null)
const suggestions = ref([])
const isReady = ref(false)
const error = ref('')

const element = useTemplateRef('element')
const { form, errorOf, message, isSaving, isDirty, fill, submit } = useForm({
  element,
  success: 'Projet enregistré.',
  save: async (values) => {
    project.value = await projectsService.save(values)
  },
})
useLeaveGuard(() => isDirty.value)

const types = computed(() => {
  const names = new Set(['Application web', 'Application mobile', form.type].filter(Boolean))
  return [...names].map((name) => ({ value: name, label: name }))
})

async function load() {
  error.value = ''
  try {
    const [projects, categories] = await Promise.all([projectsService.list(), skillsService.list()])
    suggestions.value = categories.flatMap((category) => category.skills.map((skill) => skill.name))
    if (isNew.value) {
      fill({
        name: '',
        slug: '',
        type: 'Application web',
        description: '',
        technologies: [],
        demoUrl: '',
        githubUrl: '',
        isPublished: false,
      })
    } else {
      project.value = projects.find((item) => item.id === Number(route.params.id))
      if (!project.value) throw new Error('Projet introuvable.')
      // Les images ont leur propre carte.
      fill({ ...project.value, images: undefined })
    }
    isReady.value = true
  } catch (reason) {
    error.value = reason.message
  }
}
onMounted(load)

/** Après un changement d'image, le texte en cours d'écriture ne doit pas être perdu. */
async function reloadImages() {
  try {
    const projects = await projectsService.list()
    project.value = projects.find((item) => item.id === project.value.id)
  } catch (reason) {
    error.value = reason.message
  }
}

// Le slug suit le nom tant qu'il n'a pas été changé à la main.
watch(
  () => form.name,
  (name, previous) => {
    if (isNew.value && form.slug === slugify(previous ?? '')) form.slug = slugify(name)
  },
)

async function save() {
  const wasNew = isNew.value
  if ((await submit()) && wasNew) {
    await router.replace({ name: 'project-edit', params: { id: project.value.id } })
  }
}
</script>

<template>
  <RouterLink
    :to="{ name: 'projects' }"
    class="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg font-semibold text-brand hover:underline"
  >
    <ArrowLeft :size="18" aria-hidden="true" /> Tous les projets
  </RouterLink>

  <PageState :is-ready="isReady" :error="error" @retry="load">
    <div class="grid items-start gap-4 sm:gap-6 xl:grid-cols-[1.6fr_1fr]">
      <BaseCard :title="isNew ? 'Nouveau projet' : project.name">
        <form ref="element" novalidate class="grid gap-5 sm:grid-cols-2" @submit.prevent="save">
          <FormField v-model="form.name" label="Nom du projet" maxlength="120" :error="errorOf('name')" />
          <FormField
            v-model="form.slug"
            label="Slug"
            maxlength="140"
            hint="Nom court pour une adresse web, rempli tout seul."
            :error="errorOf('slug')"
          />
          <FormField v-model="form.type" label="Type de projet" :options="types" :error="errorOf('type')" />
          <div class="flex items-end">
            <ToggleSwitch v-model="form.isPublished" label="Publier sur le site" />
          </div>
          <div class="space-y-5 sm:col-span-2">
            <FormField
              v-model="form.description"
              label="Description"
              :rows="5"
              maxlength="2000"
              :error="errorOf('description')"
            />
            <TagField
              v-model="form.technologies"
              label="Technologies utilisées"
              hint="Écrivez un nom, puis appuyez sur Entrée."
              :suggestions="suggestions"
              :error="errorOf('technologies')"
            />
          </div>
          <FormField
            v-model="form.demoUrl"
            label="Lien du projet"
            type="url"
            maxlength="500"
            hint="Facultatif. Le bouton « Voir le projet » apparaît alors."
            :error="errorOf('demoUrl')"
          />
          <FormField
            v-model="form.githubUrl"
            label="Lien GitHub"
            type="url"
            maxlength="500"
            hint="Facultatif."
            :error="errorOf('githubUrl')"
          />
          <FormActions class="sm:col-span-2" :message="message" :is-saving="isSaving" :is-dirty="isDirty" />
        </form>
      </BaseCard>

      <BaseCard v-if="isNew" title="Images">
        <p class="text-gray-600">Enregistrez d'abord le projet. Vous pourrez ensuite ajouter ses images ici.</p>
      </BaseCard>
      <ProjectImages v-else :project="project" @change="reloadImages" />
    </div>
  </PageState>
</template>
