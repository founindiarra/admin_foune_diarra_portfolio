import { onMounted, ref } from 'vue'
import { useConfirmStore } from '@/stores/confirm'
import { useToastStore } from '@/stores/toasts'

/** Copie de la liste avec l'élément déplacé d'une place. `step` : -1 vers le haut, 1 vers le bas. */
export function moved(list, index, step) {
  const copy = [...list]
  const [item] = copy.splice(index, 1)
  copy.splice(index + step, 0, item)
  return copy
}

/** Liste de l'API, rechargée après chaque opération. */
export function useList(service) {
  const confirm = useConfirmStore()
  const toasts = useToastStore()
  const items = ref(null)
  const error = ref('')
  const isBusy = ref(false)

  async function load() {
    error.value = ''
    try {
      items.value = await service.list()
    } catch (reason) {
      error.value = reason.message
    }
  }
  onMounted(load)

  /** Exécute une opération, puis recharge la liste, même après une erreur. */
  async function run(work, success) {
    if (isBusy.value) return
    isBusy.value = true
    try {
      await work()
      if (success) toasts.success(success)
    } catch (reason) {
      toasts.error(reason.message)
    }
    try {
      items.value = await service.list()
    } catch (reason) {
      toasts.error(reason.message)
    }
    isBusy.value = false
  }

  function move(index, step) {
    const list = moved(items.value, index, step)
    items.value = list
    return run(() => service.reorder(list.map((item) => item.id)))
  }

  async function remove(item, name) {
    const isConfirmed = await confirm.ask({
      title: `Supprimer « ${name} » ?`,
      text: 'Cet élément disparaîtra aussi du site. Cette action est définitive.',
      action: 'Supprimer',
      danger: true,
    })
    if (isConfirmed) await run(() => service.remove(item.id), 'Élément supprimé.')
  }

  return { items, error, isBusy, load, run, move, remove }
}
