import { ref } from 'vue'
import { defineStore } from 'pinia'

/** Courtes notifications, en bas de l'écran. */
export const useToastStore = defineStore('toasts', () => {
  const items = ref([])
  let nextId = 1

  function remove(id) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function show(type, text) {
    const id = nextId++
    items.value.push({ id, type, text })
    setTimeout(remove, type === 'success' ? 5000 : 10_000, id)
  }

  return {
    items,
    remove,
    success: (text) => show('success', text),
    error: (text) => show('error', text),
    info: (text) => show('info', text),
  }
})
