import { ref } from 'vue'
import { defineStore } from 'pinia'

/** Fenêtre de confirmation : `if (await confirm.ask({ title, text, action })) …` */
export const useConfirmStore = defineStore('confirm', () => {
  const question = ref(null)
  let resolve = null

  function ask(options) {
    answer(false)
    question.value = options
    return new Promise((done) => {
      resolve = done
    })
  }

  function answer(isConfirmed) {
    question.value = null
    resolve?.(isConfirmed)
    resolve = null
  }

  return { question, ask, answer }
})
