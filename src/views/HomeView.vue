<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import {
  BriefcaseBusiness,
  CodeXml,
  FolderKanban,
  GraduationCap,
  Image,
  Mail,
  MailOpen,
} from 'lucide-vue-next'
import MessagesChart from '@/components/home/MessagesChart.vue'
import PortfolioStatus from '@/components/home/PortfolioStatus.vue'
import StatCard from '@/components/home/StatCard.vue'
import WelcomePanel from '@/components/home/WelcomePanel.vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import PageState from '@/components/ui/PageState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { getProfile } from '@/services/profileService'
import { projectsService } from '@/services/projectsService'
import { getStats } from '@/services/statsService'
import { useInboxStore } from '@/stores/inbox'
import { useToastStore } from '@/stores/toasts'
import { formatDateTime } from '@/utils/format'
import { initials } from '@/utils/text'
import { imageUrl } from '@/utils/urls'

const inbox = useInboxStore()
const toasts = useToastStore()

const range = ref('30d')
const ranges = [
  { value: '7d', label: '7 jours' },
  { value: '30d', label: '30 jours' },
  { value: '12m', label: '12 mois' },
]

const data = ref(null)
const error = ref('')

async function load() {
  error.value = ''
  try {
    const [stats, projects, profile] = await Promise.all([
      getStats(range.value),
      projectsService.list(),
      getProfile(),
      inbox.refresh(),
    ])
    data.value = { stats, projects, profile }
  } catch (reason) {
    error.value = reason.message
  }
}

async function refreshStats() {
  const wanted = range.value
  try {
    const stats = await getStats(wanted)
    // Une réponse lente ne doit pas remplacer un choix plus récent.
    if (wanted === range.value && data.value) data.value.stats = stats
  } catch (reason) {
    toasts.error(reason.message)
  }
}

onMounted(load)
watch(range, refreshStats)
// Un nouveau message change aussi les chiffres et le graphique.
watch(
  () => inbox.latest[0]?.id,
  (id, previous) => {
    if (id && previous !== undefined && data.value) refreshStats()
  },
)

const cards = computed(() => {
  const { counts } = data.value.stats
  return [
    { label: 'Projets', value: counts.projects, icon: FolderKanban, to: 'projects' },
    { label: 'Compétences', value: counts.skills, icon: CodeXml, to: 'skills' },
    { label: 'Expériences', value: counts.experiences, icon: BriefcaseBusiness, to: 'experiences' },
    { label: 'Formations', value: counts.education, icon: GraduationCap, to: 'education' },
    { label: 'Messages reçus', value: counts.messages, icon: MailOpen, to: 'messages' },
    { label: 'Messages non lus', value: counts.unreadMessages, icon: Mail, to: 'messages', isHighlighted: counts.unreadMessages > 0 },
  ]
})
const lastMessages = computed(() => inbox.latest.slice(0, 5))
// Le plus grand identifiant est le dernier projet ajouté.
const lastProjects = computed(() => data.value.projects.toSorted((a, b) => b.id - a.id).slice(0, 4))
</script>

<template>
  <PageState :is-ready="data !== null" :error="error" @retry="load">
    <div class="grid gap-4 sm:gap-6 xl:grid-cols-3">
      <WelcomePanel :profile="data.profile" class="xl:col-span-3" />

      <!-- L'espace d'un pixel dessine les filets entre les chiffres. -->
      <div
        class="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 shadow-sm sm:grid-cols-3 xl:col-span-3 xl:grid-cols-6"
      >
        <StatCard v-for="card in cards" :key="card.label" v-bind="card" />
      </div>

      <BaseCard title="Messages reçus" class="xl:col-span-2">
        <template #action>
          <div class="flex rounded-lg bg-mist p-1" role="group" aria-label="Période du graphique">
            <button
              v-for="item in ranges"
              :key="item.value"
              type="button"
              class="min-h-9 rounded-md px-3 text-sm transition-colors"
              :class="range === item.value ? 'bg-white font-semibold text-brand shadow-sm' : 'text-gray-600 hover:text-night'"
              :aria-pressed="range === item.value"
              @click="range = item.value"
            >
              {{ item.label }}
            </button>
          </div>
        </template>
        <MessagesChart :items="data.stats.messages.items" />
      </BaseCard>

      <BaseCard title="État du portfolio">
        <PortfolioStatus :profile="data.profile" :counts="data.stats.counts" />
      </BaseCard>

      <BaseCard title="Derniers messages" class="xl:col-span-2">
        <template #action>
          <RouterLink :to="{ name: 'messages' }" class="rounded text-sm font-semibold text-brand hover:underline">
            Tout voir
          </RouterLink>
        </template>
        <p v-if="!lastMessages.length" class="py-6 text-center text-gray-600">
          Aucun message pour le moment.
        </p>
        <ul v-else class="divide-y divide-gray-100">
          <li v-for="message in lastMessages" :key="message.id" class="flex gap-3 py-3 first:pt-0 last:pb-0">
            <span
              class="grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold"
              :class="message.isRead ? 'bg-mist text-gray-600' : 'bg-brand text-white'"
              aria-hidden="true"
            >
              {{ initials(message.name) }}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-baseline justify-between gap-3">
                <p class="truncate" :class="{ 'font-semibold': !message.isRead }">
                  {{ message.name }}<span v-if="!message.isRead" class="sr-only"> (non lu)</span>
                </p>
                <time :datetime="message.createdAt" class="shrink-0 text-sm text-gray-500">
                  {{ formatDateTime(message.createdAt) }}
                </time>
              </div>
              <p class="truncate text-sm text-gray-600">{{ message.subject }}</p>
            </div>
          </li>
        </ul>
      </BaseCard>

      <BaseCard title="Derniers projets">
        <template #action>
          <RouterLink :to="{ name: 'projects' }" class="rounded text-sm font-semibold text-brand hover:underline">
            Tout voir
          </RouterLink>
        </template>
        <p v-if="!lastProjects.length" class="py-6 text-center text-gray-600">Aucun projet.</p>
        <ul v-else class="space-y-4">
          <li v-for="project in lastProjects" :key="project.id" class="flex items-center gap-3">
            <img
              v-if="project.images.length"
              :src="imageUrl(project.images[0].src)"
              alt=""
              class="h-12 w-16 shrink-0 rounded-lg border border-gray-200 object-cover object-top"
            />
            <span v-else class="grid h-12 w-16 shrink-0 place-items-center rounded-lg bg-mist text-gray-500">
              <Image :size="20" aria-hidden="true" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold">{{ project.name }}</p>
              <p class="truncate text-sm text-gray-600">{{ project.type }}</p>
            </div>
            <StatusBadge :is-on="project.isPublished">
              {{ project.isPublished ? 'Publié' : 'Brouillon' }}
            </StatusBadge>
          </li>
        </ul>
      </BaseCard>
    </div>
  </PageState>
</template>
