<script setup>
import { computed } from 'vue'
import { CircleCheck, CircleDashed } from 'lucide-vue-next'

const props = defineProps({
  profile: { type: Object, required: true },
  counts: { type: Object, required: true },
})

const rows = computed(() => {
  const { photo, cvUrl, contact } = props.profile
  const { projects, publishedProjects, skills, visibleSkills } = props.counts
  const field = (label, value) => ({ label, isDone: Boolean(value), text: value ? 'Renseigné' : 'À compléter' })
  return [
    { label: 'Projets publiés', isDone: publishedProjects > 0, text: `${publishedProjects} sur ${projects}` },
    { label: 'Compétences affichées', isDone: visibleSkills > 0, text: `${visibleSkills} sur ${skills}` },
    field('Photo de profil', photo),
    field('CV', cvUrl),
    field('Adresse e-mail', contact.email),
    field('WhatsApp', contact.whatsapp),
    field('LinkedIn', contact.linkedin),
    field('GitHub', contact.github),
  ]
})
const doneCount = computed(() => rows.value.filter((row) => row.isDone).length)
</script>

<template>
  <p class="mb-2 text-sm text-gray-600">
    <strong class="text-2xl font-bold tracking-tight text-night">{{ doneCount }}</strong>
    sur {{ rows.length }} éléments prêts
  </p>
  <div class="mb-5 h-2 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
    <div class="h-full rounded-full bg-brand" :style="{ width: `${(doneCount / rows.length) * 100}%` }" />
  </div>
  <ul class="divide-y divide-gray-100">
    <li v-for="row in rows" :key="row.label" class="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
      <component
        :is="row.isDone ? CircleCheck : CircleDashed"
        :size="18"
        class="shrink-0"
        :class="row.isDone ? 'text-green-700' : 'text-amber-700'"
        aria-hidden="true"
      />
      <span class="flex-1">{{ row.label }}</span>
      <span class="text-sm" :class="row.isDone ? 'text-gray-600' : 'font-semibold text-amber-800'">
        {{ row.text }}
      </span>
    </li>
  </ul>
</template>
