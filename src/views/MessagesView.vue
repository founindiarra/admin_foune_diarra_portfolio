<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Inbox, Mail, MailOpen, Reply, Trash2, X } from 'lucide-vue-next'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import IconButton from '@/components/ui/IconButton.vue'
import PageState from '@/components/ui/PageState.vue'
import PaginationBar from '@/components/ui/PaginationBar.vue'
import SearchField from '@/components/ui/SearchField.vue'
import { getMessages, removeMessage, setMessageRead } from '@/services/messagesService'
import { useConfirmStore } from '@/stores/confirm'
import { useInboxStore } from '@/stores/inbox'
import { useToastStore } from '@/stores/toasts'
import { formatDateTime, plural } from '@/utils/format'
import { initials } from '@/utils/text'

const inbox = useInboxStore()
const confirm = useConfirmStore()
const toasts = useToastStore()

const data = ref(null)
const error = ref('')
const search = ref('')
const status = ref('')
const page = ref(1)
const statuses = [
  { value: '', label: 'Tous les messages' },
  { value: 'unread', label: 'Non lus' },
  { value: 'read', label: 'Lus' },
]
const isFiltered = computed(() => Boolean(search.value.trim() || status.value))

let lastRequest = 0
async function load() {
  const request = ++lastRequest
  try {
    const result = await getMessages({
      page: page.value,
      ...(search.value.trim() && { search: search.value.trim() }),
      ...(status.value && { [status.value]: true }),
    })
    // Une réponse lente ne doit pas remplacer une recherche plus récente.
    if (request !== lastRequest) return
    data.value = result
    error.value = ''
    // La dernière page peut disparaître après une suppression.
    if (page.value > result.pageCount) page.value = result.pageCount
  } catch (reason) {
    if (request !== lastRequest) return
    if (data.value) toasts.error(reason.message)
    else error.value = reason.message
  }
}
onMounted(load)

function restart() {
  if (page.value === 1) load()
  else page.value = 1
}
let timer = null
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(restart, 300)
})
onBeforeUnmount(() => clearTimeout(timer))
watch(status, restart)
watch(page, load)
// Un nouveau message vient d'arriver.
watch(() => inbox.latest[0]?.id, (id, previous) => previous !== undefined && id !== previous && load())

/** Recharge la liste et le nombre de messages non lus du menu. */
const refresh = () => Promise.all([load(), inbox.refresh().catch(() => {})])

const opened = ref(null)
const dialog = useTemplateRef('dialog')

async function setRead(message, isRead) {
  try {
    await setMessageRead(message.id, isRead)
    message.isRead = isRead
    await refresh()
  } catch (reason) {
    toasts.error(reason.message)
  }
}

function open(message) {
  opened.value = { ...message }
  dialog.value.showModal()
  if (!message.isRead) setRead(opened.value, true)
}

async function markUnread() {
  const message = opened.value
  dialog.value.close()
  await setRead(message, false)
}

async function remove(message) {
  const isConfirmed = await confirm.ask({
    title: 'Supprimer ce message ?',
    text: `Le message de ${message.name} sera supprimé définitivement.`,
    action: 'Supprimer',
    danger: true,
  })
  if (!isConfirmed) return
  try {
    await removeMessage(message.id)
    dialog.value.close()
    toasts.success('Message supprimé.')
  } catch (reason) {
    toasts.error(reason.message)
  }
  await refresh()
}

const replyUrl = computed(
  () =>
    opened.value &&
    `mailto:${encodeURIComponent(opened.value.email)}?subject=${encodeURIComponent(`Re : ${opened.value.subject}`)}`,
)
</script>

<template>
  <PageState :is-ready="data !== null" :error="error" @retry="load">
    <div class="mb-4 flex flex-wrap gap-3">
      <SearchField v-model="search" label="Rechercher un message" />
      <FilterSelect v-model="status" label="Filtrer les messages" :options="statuses" />
    </div>
    <p class="mb-3 text-sm text-gray-600" role="status">
      {{ isFiltered ? plural(data.matching, 'message trouvé', 'messages trouvés') : plural(data.total, 'message') }},
      {{ data.unread }} non lu{{ data.unread > 1 ? 's' : '' }}
    </p>

    <EmptyState v-if="!data.items.length" :icon="Inbox">
      {{ isFiltered ? 'Aucun message ne correspond.' : 'Aucun message pour le moment.' }}
    </EmptyState>
    <ul v-else class="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm">
      <li v-for="message in data.items" :key="message.id" class="flex items-center gap-1 pr-2 hover:bg-gray-50">
        <button
          type="button"
          class="flex min-w-0 flex-1 items-start gap-4 px-4 py-4 text-left focus-visible:-outline-offset-2 sm:px-5"
          @click="open(message)"
        >
          <span
            class="grid size-11 shrink-0 place-items-center rounded-full font-bold"
            :class="message.isRead ? 'bg-mist text-gray-600' : 'bg-brand text-white'"
            aria-hidden="true"
          >
            {{ initials(message.name) }}
          </span>
          <span class="min-w-0 flex-1">
            <span class="flex flex-wrap items-baseline gap-x-2">
              <span :class="{ 'font-semibold': !message.isRead }" class="max-w-full truncate">
                {{ message.name }}<span v-if="!message.isRead" class="sr-only"> (non lu)</span>
              </span>
              <span class="max-w-full truncate text-sm text-gray-600">{{ message.email }}</span>
              <time :datetime="message.createdAt" class="text-sm text-gray-500 sm:ml-auto">
                {{ formatDateTime(message.createdAt) }}
              </time>
            </span>
            <span class="block truncate" :class="{ 'font-semibold': !message.isRead }">{{ message.subject }}</span>
            <span class="block truncate text-sm text-gray-600">{{ message.message }}</span>
          </span>
        </button>
        <IconButton
          :icon="message.isRead ? Mail : MailOpen"
          :label="message.isRead ? 'Marquer comme non lu' : 'Marquer comme lu'"
          class="max-sm:hidden"
          @click="setRead(message, !message.isRead)"
        />
        <IconButton :icon="Trash2" label="Supprimer" danger class="max-sm:hidden" @click="remove(message)" />
      </li>
    </ul>
    <PaginationBar v-model="page" :page-count="data.pageCount" />
  </PageState>

  <dialog
    ref="dialog"
    aria-labelledby="message-title"
    class="m-auto max-h-[calc(100dvh-2rem)] w-[min(44rem,calc(100vw-2rem))] rounded-xl bg-white p-0 text-night shadow-xl backdrop:bg-night/60"
    @click.self="dialog.close()"
  >
    <article v-if="opened" class="p-5 sm:p-6">
      <header class="flex items-start justify-between gap-3">
        <h2 id="message-title" class="min-w-0 text-xl font-bold break-words">{{ opened.subject }}</h2>
        <IconButton :icon="X" label="Fermer" @click="dialog.close()" />
      </header>
      <div class="mt-4 flex items-center gap-3">
        <span class="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-bold text-white" aria-hidden="true">
          {{ initials(opened.name) }}
        </span>
        <div class="min-w-0">
          <p class="font-semibold break-words">{{ opened.name }}</p>
          <p class="text-sm break-words text-gray-600">{{ opened.email }}, {{ formatDateTime(opened.createdAt) }}</p>
        </div>
      </div>
      <!-- Texte écrit par un visiteur : toujours affiché comme du texte, jamais avec v-html. -->
      <p class="mt-5 rounded-lg bg-mist p-4 leading-relaxed break-words whitespace-pre-wrap">{{ opened.message }}</p>
      <footer class="mt-6 flex flex-wrap justify-end gap-3">
        <AppButton variant="secondary" @click="remove(opened)">
          <Trash2 :size="18" aria-hidden="true" /> Supprimer
        </AppButton>
        <AppButton variant="secondary" @click="markUnread">
          <Mail :size="18" aria-hidden="true" /> Marquer comme non lu
        </AppButton>
        <a
          :href="replyUrl"
          class="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          <Reply :size="18" aria-hidden="true" /> Répondre
        </a>
      </footer>
    </article>
  </dialog>
</template>
