import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getMessages } from '@/services/messagesService'
import { useToastStore } from './toasts'

const ONE_MINUTE = 60_000

/** Derniers messages et nombre de non lus, actualisés chaque minute. */
export const useInboxStore = defineStore('inbox', () => {
  const toasts = useToastStore()
  const latest = ref([])
  const unread = ref(0)
  let newestId = null
  let timer = null

  async function refresh() {
    const { items, unread: count } = await getMessages()
    const firstId = items[0]?.id ?? 0
    if (newestId !== null && firstId > newestId) {
      const added = items.filter((item) => item.id > newestId)
      toasts.info(
        added.length === 1
          ? `Nouveau message de ${added[0].name}.`
          : `${added.length} nouveaux messages reçus.`,
      )
    }
    newestId = Math.max(newestId ?? 0, firstId)
    latest.value = items
    unread.value = count
  }

  function start() {
    stop()
    // Une coupure passagère ne dérange pas : l'essai suivant a lieu une minute plus tard.
    timer = setInterval(() => refresh().catch(() => {}), ONE_MINUTE)
  }

  function stop() {
    clearInterval(timer)
    newestId = null
    latest.value = []
    unread.value = 0
  }

  return { latest, unread, refresh, start, stop }
})
